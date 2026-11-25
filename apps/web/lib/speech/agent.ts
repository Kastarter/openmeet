import "server-only";

import {
  AudioFrame,
  AudioSource,
  AudioStream,
  LocalAudioTrack,
  ParticipantKind,
  Room,
  RoomEvent,
  TrackKind,
  TrackPublishOptions,
  TrackSource,
  type RemoteParticipant,
  type RemoteTrack,
  type RemoteTrackPublication,
} from "@livekit/rtc-node";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";

import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { isHostedLiveKit, requestHostedLiveKitToken } from "@/lib/livekit-token-endpoint";
import { prisma } from "@/lib/prisma";
import {
  appendLiveSegment,
  finalizeLiveTranscript,
  materializeLiveTranscript,
  saveSegmentTranslation,
} from "./live-transcript";
import {
  CAPTIONS_TOPIC,
  MEETING_AGENT_IDENTITY,
  MEETING_AGENT_NAME,
  MEETING_AGENT_ROLE,
  SPEECH_CONTROL_TOPIC,
  SPEECH_LANGUAGES,
  encodePacket,
  otherSpeechLanguage,
  parseListenRequest,
  translationTrackName,
  type CaptionsTopicPacket,
  type SpeechLanguage,
} from "./protocol";
import { getSpeechProvider, isSpeechConfigured, speechProviderName } from "./provider";
import { SPEECH_SAMPLE_RATE, type AsrSession, type SpeechProvider } from "./types";
import { resamplePcm } from "./vad";

/**
 * The meeting agent: one server-side LiveKit participant per active meeting
 * room. It subscribes to every speaker's microphone, streams it to the speech
 * provider, publishes captions on `openmeet.captions`, saves final captions,
 * translates them, and speaks the translation on a per-speaker, per-language
 * audio track that only listeners who asked for that language subscribe to.
 *
 * A supervisor loop decides which rooms to be in: a meeting room with people
 * in it, whose meeting is live, with captions requested or AI notes on.
 */

const ROOM_PREFIX = "om-meeting-";
const OUTPUT_SAMPLE_RATE = 48_000;
const FRAME_MS = 20;
const TRANSCRIPT_DEBOUNCE_MS = 4_000;
const NEW_TRACK_SETTLE_MS = 800;
const CONTEXT_SEGMENTS = 3;

type Log = (message: string, extra?: Record<string, unknown>) => void;

export interface MeetingAgentOptions {
  log?: Log;
  pollMs?: number;
}

interface LiveKitAgentConfig {
  apiKey: string;
  apiSecret: string;
  httpUrl: string;
  wsUrl: string;
}

function readLiveKitConfig(): LiveKitAgentConfig {
  if (isHostedLiveKit()) {
    // Hosted LiveKit: tokens come from the endpoint and there is no server API.
    return { apiKey: "", apiSecret: "", httpUrl: "", wsUrl: "" };
  }
  const url = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();
  if (!url || !apiKey || !apiSecret) {
    throw new Error("LIVEKIT_URL, LIVEKIT_API_KEY and LIVEKIT_API_SECRET are required.");
  }
  return {
    apiKey,
    apiSecret,
    httpUrl: url.replace(/^ws(s?):\/\//iu, "http$1://"),
    wsUrl: url.replace(/^http(s?):\/\//iu, "ws$1://"),
  };
}

async function mintAgentToken(config: LiveKitAgentConfig, room: string) {
  if (isHostedLiveKit()) {
    // The endpoint cannot mark us as an agent participant; clients recognise
    // the "openmeet-ai" identity instead. No agentName: that would dispatch
    // the provider's own AI agent.
    const hosted = await requestHostedLiveKitToken({
      attributes: { "openmeet.role": MEETING_AGENT_ROLE },
      identity: MEETING_AGENT_IDENTITY,
      participantName: MEETING_AGENT_NAME,
      roomName: room,
    });
    if (!hosted) throw new Error("HUMAIN_VOICE_AGENT_TOKEN_URL, _KEY and _SECRET are required.");
    return hosted;
  }
  const token = new AccessToken(config.apiKey, config.apiSecret, {
    attributes: { "openmeet.role": MEETING_AGENT_ROLE },
    identity: MEETING_AGENT_IDENTITY,
    name: MEETING_AGENT_NAME,
    ttl: 10 * 60,
  });
  token.kind = "agent";
  token.addGrant({
    canPublish: true,
    canPublishData: true,
    canSubscribe: true,
    canUpdateOwnMetadata: false,
    room,
    roomJoin: true,
  });
  return { token: await token.toJwt(), url: config.wsUrl };
}

function isHuman(participant: RemoteParticipant) {
  return (
    participant.identity !== MEETING_AGENT_IDENTITY &&
    participant.kind !== ParticipantKind.AGENT &&
    participant.kind !== ParticipantKind.EGRESS
  );
}

interface ListenerPrefs {
  listen: SpeechLanguage | null;
  speaks: SpeechLanguage | null;
}

interface SpeakerState {
  asr: AsrSession;
  history: Array<{ language: SpeechLanguage; text: string }>;
  name: string;
  speaks: SpeechLanguage | null;
  stream: AudioStream;
}

interface OutputTrack {
  chain: Promise<void>;
  ready: Promise<void>;
  source: AudioSource;
}

class MeetingRoomSession {
  readonly room = new Room();
  private readonly speakers = new Map<string, SpeakerState>();
  private readonly listeners = new Map<string, ListenerPrefs>();
  private readonly outputs = new Map<string, OutputTrack>();
  private transcriptTimer: ReturnType<typeof setTimeout> | null = null;
  private closed = false;
  private segmentCounter = 0;
  private readonly sessionTag = Date.now().toString(36);

  constructor(
    readonly meetingId: string,
    readonly roomName: string,
    private readonly provider: SpeechProvider,
    private readonly log: Log,
    private readonly onEnded: (session: MeetingRoomSession) => void,
  ) {}

  async start(config: LiveKitAgentConfig) {
    const grant = await mintAgentToken(config, this.roomName);
    this.room
      .on(RoomEvent.TrackPublished, (publication, participant) =>
        this.subscribeIfMicrophone(publication, participant),
      )
      .on(RoomEvent.TrackSubscribed, (track, publication, participant) =>
        this.onTrackSubscribed(track, publication, participant),
      )
      .on(RoomEvent.TrackUnsubscribed, (_track, publication, participant) => {
        if (publication.source === TrackSource.SOURCE_MICROPHONE) void this.stopSpeaker(participant.identity);
      })
      .on(RoomEvent.ParticipantDisconnected, (participant) => {
        this.listeners.delete(participant.identity);
        void this.stopSpeaker(participant.identity);
        this.publishState();
      })
      .on(RoomEvent.ParticipantConnected, () => this.publishState())
      .on(RoomEvent.DataReceived, (payload, participant, _kind, topic) => {
        if (topic !== SPEECH_CONTROL_TOPIC || !participant || !isHuman(participant)) return;
        const request = parseListenRequest(payload);
        if (!request) return;
        this.onListenRequest(participant, request.language, request.speaks);
      })
      .on(RoomEvent.Disconnected, () => {
        if (!this.closed) {
          this.log("room disconnected", { room: this.roomName });
          void this.close();
        }
      });

    // Microphones only: an auto-subscribed camera made every sender keep its
    // top simulcast layers alive for the agent, even on a starved uplink.
    await this.room.connect(grant.url, grant.token, { autoSubscribe: false, dynacast: false });
    for (const participant of this.room.remoteParticipants.values()) {
      for (const publication of participant.trackPublications.values()) {
        this.subscribeIfMicrophone(publication, participant);
      }
    }
    this.log("joined room", { room: this.roomName });
    this.publishState();
  }

  humanCount() {
    let count = 0;
    for (const participant of this.room.remoteParticipants.values()) {
      if (isHuman(participant)) count += 1;
    }
    return count;
  }

  private publish(packet: CaptionsTopicPacket, reliable = true, destinationIdentities?: string[]) {
    if (this.closed || !this.room.localParticipant) return;
    void this.room.localParticipant
      .publishData(encodePacket(packet), { destination_identities: destinationIdentities, reliable, topic: CAPTIONS_TOPIC })
      .catch(() => undefined);
  }

  private listenLanguages() {
    return SPEECH_LANGUAGES.filter((language) =>
      [...this.listeners.values()].some((prefs) => prefs.listen === language),
    );
  }

  private publishState() {
    this.publish({ kind: "agent-state", listening: this.listenLanguages(), provider: this.provider.name });
  }

  private onListenRequest(
    participant: RemoteParticipant,
    listen: SpeechLanguage | null,
    speaks: SpeechLanguage | null,
  ) {
    const previous = this.listeners.get(participant.identity);
    this.listeners.set(participant.identity, { listen, speaks });
    this.log("listener preference", { identity: participant.identity, listen, speaks });

    // Publish tracks for every other speaker up front, so the track exists
    // (silent) before any translated speech plays.
    if (listen) {
      for (const other of this.room.remoteParticipants.values()) {
        if (isHuman(other) && other.identity !== participant.identity) this.outputTrack(other.identity, listen);
      }
    }

    const speaker = this.speakers.get(participant.identity);
    if (speaker && previous?.speaks !== speaks) {
      // Restart recognition with the new language hint.
      speaker.speaks = speaks;
      void speaker.asr.close().catch(() => undefined);
      speaker.asr = this.openAsr(participant.identity, speaker);
    }
    this.publishState();
  }

  private subscribeIfMicrophone(publication: RemoteTrackPublication, participant: RemoteParticipant) {
    if (
      !this.closed &&
      isHuman(participant) &&
      publication.kind === TrackKind.KIND_AUDIO &&
      publication.source === TrackSource.SOURCE_MICROPHONE
    ) {
      publication.setSubscribed(true);
    }
  }

  private onTrackSubscribed(
    track: RemoteTrack,
    publication: RemoteTrackPublication,
    participant: RemoteParticipant,
  ) {
    if (
      this.closed ||
      track.kind !== TrackKind.KIND_AUDIO ||
      publication.source !== TrackSource.SOURCE_MICROPHONE ||
      !isHuman(participant)
    ) {
      return;
    }
    void this.stopSpeaker(participant.identity).then(() => this.startSpeaker(track, participant));
  }

  private openAsr(speakerId: string, state: Pick<SpeakerState, "history" | "name" | "speaks">) {
    return this.provider.asr.open({
      language: state.speaks,
      onError: (error) => this.log("speech recognition error", { error: error.message, speakerId }),
      onEvent: (event) => {
        const speaker = this.speakers.get(speakerId);
        const name = speaker?.name ?? state.name;
        const id = `${this.sessionTag}-${speakerId.slice(-8)}-${event.id}`;
        this.publish(
          {
            final: event.final,
            id,
            kind: "caption",
            language: event.language,
            speakerId,
            speakerName: name,
            startedAt: event.startedAt,
            text: event.text,
          },
          event.final,
        );
        if (event.final) void this.onFinal(speakerId, name, id, event.language, event.text, event.startedAt);
      },
    });
  }

  private startSpeaker(track: RemoteTrack, participant: RemoteParticipant) {
    if (this.closed) return;
    const stream = new AudioStream(track, SPEECH_SAMPLE_RATE, 1);
    const prefs = this.listeners.get(participant.identity);
    const partial = {
      history: [] as SpeakerState["history"],
      name: participant.name || "Participant",
      speaks: prefs?.speaks ?? null,
    };
    const state: SpeakerState = { ...partial, asr: this.openAsr(participant.identity, partial), stream };
    this.speakers.set(participant.identity, state);
    this.log("listening to speaker", { identity: participant.identity });

    void (async () => {
      try {
        for await (const frame of stream as unknown as AsyncIterable<AudioFrame>) {
          if (this.speakers.get(participant.identity) !== state) break;
          state.asr.write(frame.data);
        }
      } catch (error) {
        this.log("audio stream ended with error", { error: String(error) });
      }
    })();
  }

  private async stopSpeaker(identity: string) {
    const state = this.speakers.get(identity);
    if (!state) return;
    this.speakers.delete(identity);
    try {
      await state.stream.cancel();
    } catch {
      // Already closed.
    }
    await state.asr.close().catch(() => undefined);
  }

  private async onFinal(
    speakerId: string,
    speakerName: string,
    id: string,
    language: SpeechLanguage,
    text: string,
    startedAt: number,
  ) {
    const finalAt = Date.now();
    this.segmentCounter += 1;
    const speaker = this.speakers.get(speakerId);
    const context = speaker?.history.slice(-CONTEXT_SEGMENTS).map((item) => item.text).join("\n");
    speaker?.history.push({ language, text });
    if (speaker && speaker.history.length > 20) speaker.history.shift();

    void appendLiveSegment({
      id,
      language,
      meetingId: this.meetingId,
      speakerId,
      speakerName,
      startedAt: new Date(startedAt),
      text,
    })
      .then(() => this.scheduleTranscript())
      .catch((error: unknown) => this.log("could not save caption", { error: String(error) }));

    const target = otherSpeechLanguage(language);
    let translated: string;
    try {
      translated = await this.provider.translator.translate({ context, from: language, text, to: target });
    } catch (error) {
      this.log("translation failed", { error: String(error) });
      return;
    }
    const translatedAt = Date.now();
    if (!translated || this.closed) return;
    this.publish({ id, kind: "translation", language: target, text: translated });
    void saveSegmentTranslation(id, target, translated).catch(() => undefined);

    const wantsAudio = [...this.listeners.entries()].some(
      ([identity, prefs]) => identity !== speakerId && prefs.listen === target,
    );
    if (!wantsAudio) {
      this.log("caption", { finalToTranslationMs: translatedAt - finalAt, id, language });
      return;
    }

    try {
      const speech = await this.provider.tts.synthesize({ language: target, speakerId, text: translated });
      const synthesizedAt = Date.now();
      const firstFrameAt = await this.play(speakerId, target, speech.pcm, speech.sampleRate);
      this.log("translated speech", {
        finalToTranslationMs: translatedAt - finalAt,
        id,
        synthesisMs: synthesizedAt - translatedAt,
        toFirstAudioMs: firstFrameAt - finalAt,
        language: target,
      });
    } catch (error) {
      this.log("speech synthesis failed", { error: String(error) });
    }
  }

  private outputTrack(speakerId: string, language: SpeechLanguage) {
    const key = translationTrackName(speakerId, language);
    const existing = this.outputs.get(key);
    if (existing) return existing;

    const source = new AudioSource(OUTPUT_SAMPLE_RATE, 1, 1000);
    const track = LocalAudioTrack.createAudioTrack(key, source);
    const ready = this.room.localParticipant!
      .publishTrack(track, new TrackPublishOptions({ source: TrackSource.SOURCE_UNKNOWN }))
      .then(() => new Promise<void>((resolve) => setTimeout(resolve, NEW_TRACK_SETTLE_MS)))
      .then(() => this.log("published translation track", { track: key }));
    const output: OutputTrack = { chain: ready.catch(() => undefined), ready, source };
    this.outputs.set(key, output);
    return output;
  }

  /** Queues PCM on the speaker's translation track. Resolves when the first frame is captured. */
  private play(speakerId: string, language: SpeechLanguage, pcm: Int16Array, sampleRate: number) {
    const output = this.outputTrack(speakerId, language);
    const samples = resamplePcm(pcm, sampleRate, OUTPUT_SAMPLE_RATE);
    const frameSamples = (OUTPUT_SAMPLE_RATE * FRAME_MS) / 1000;
    let resolveFirst: (value: number) => void = () => undefined;
    const firstFrame = new Promise<number>((resolve) => {
      resolveFirst = resolve;
    });

    output.chain = output.chain.then(async () => {
      for (let offset = 0; offset < samples.length && !this.closed; offset += frameSamples) {
        const chunk = new Int16Array(frameSamples);
        chunk.set(samples.subarray(offset, offset + frameSamples));
        await output.source.captureFrame(new AudioFrame(chunk, OUTPUT_SAMPLE_RATE, 1, frameSamples));
        if (offset === 0) resolveFirst(Date.now());
      }
      resolveFirst(Date.now());
    }).catch((error: unknown) => {
      resolveFirst(Date.now());
      this.log("playback failed", { error: String(error) });
    });
    return firstFrame;
  }

  private scheduleTranscript() {
    if (this.transcriptTimer) return;
    this.transcriptTimer = setTimeout(() => {
      this.transcriptTimer = null;
      void materializeLiveTranscript(this.meetingId).catch((error: unknown) =>
        this.log("transcript update failed", { error: String(error) }),
      );
    }, TRANSCRIPT_DEBOUNCE_MS);
  }

  async close() {
    if (this.closed) return;
    this.closed = true;
    if (this.transcriptTimer) clearTimeout(this.transcriptTimer);
    await Promise.all([...this.speakers.keys()].map((identity) => this.stopSpeaker(identity)));
    for (const output of this.outputs.values()) await output.source.close().catch(() => undefined);
    await this.room.disconnect().catch(() => undefined);
    this.log("left room", { room: this.roomName });
    this.onEnded(this);
    // Give in-flight caption writes a moment, then write the final transcript and notes.
    setTimeout(() => {
      void finalizeLiveTranscript(this.meetingId)
        .then((result) => this.log("finalized transcript", { meetingId: this.meetingId, notes: result.notes }))
        .catch((error: unknown) => this.log("finalize failed", { error: String(error) }));
    }, 1500);
  }
}

/** Calls with people in them, from the portal (hosted LiveKit only). */
async function fetchHostedCallCounts(): Promise<{
  calls: Record<string, number>;
  rooms: Record<string, string>;
}> {
  const base =
    process.env.CAPTIONS_PORTAL_INTERNAL_URL?.trim() ||
    process.env.OPENMEET_PORTAL_URL?.trim() ||
    "http://127.0.0.1:3001";
  const secret =
    process.env.AI_JOB_RUNNER_SECRET?.trim() ||
    (process.env.NODE_ENV === "production" ? "" : process.env.CAPTIONS_FINALIZE_SECRET?.trim() ?? "");
  if (!secret) throw new Error("AI_JOB_RUNNER_SECRET is required to find calls on a hosted LiveKit.");
  const response = await fetch(`${base.replace(/\/+$/u, "")}/api/internal/call-presence`, {
    headers: { Authorization: `Bearer ${secret}` },
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`call presence answered ${response.status}`);
  const body = (await response.json()) as { calls?: Record<string, number>; rooms?: Record<string, string> };
  return { calls: body.calls ?? {}, rooms: body.rooms ?? {} };
}

export function createMeetingAgent(options: MeetingAgentOptions = {}) {
  const log: Log =
    options.log ?? ((message, extra) => console.log(`[meeting-agent] ${message}`, extra ? JSON.stringify(extra) : ""));
  const pollMs = options.pollMs ?? 3_000;
  const sessions = new Map<string, MeetingRoomSession>();
  const joining = new Set<string>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;
  let stopped = false;

  async function reconcile() {
    if (!isSpeechConfigured()) return;
    const config = readLiveKitConfig();
    const hosted = isHostedLiveKit();
    const service = hosted ? null : new RoomServiceClient(config.httpUrl, config.apiKey, config.apiSecret);
    const active = new Map<string, number>();
    const hostedRoomNames = new Map<string, string>();
    const roomsBySlug = new Map<string, string[]>();
    if (service) {
      const rooms = (await service.listRooms()).filter((room) => room.name.startsWith(ROOM_PREFIX));
      for (const room of rooms) {
        // "om-meeting-<slug>" or, for a personal room's later session,
        // "om-meeting-<slug>.<generation>" (slugs never contain a dot).
        const rest = room.name.slice(ROOM_PREFIX.length);
        const dot = rest.lastIndexOf(".");
        const slug = dot === -1 ? rest : rest.slice(0, dot);
        roomsBySlug.set(slug, [...(roomsBySlug.get(slug) ?? []), room.name]);
        active.set(slug, (active.get(slug) ?? 0) + room.numParticipants);
      }
    } else {
      // No listRooms on a hosted LiveKit: the portal knows who is in which
      // call from the clients' presence pings.
      const hosted = await fetchHostedCallCounts();
      for (const [slug, people] of Object.entries(hosted.calls)) {
        // Rooms on a hosted server have unguessable names the portal gives us.
        const room = hosted.rooms[slug];
        if (room) {
          active.set(slug, people);
          hostedRoomNames.set(slug, room);
        }
      }
    }

    const meetings = active.size
      ? await prisma.meeting.findMany({
          select: {
            cancelledAt: true,
            createdAt: true,
            durationMinutes: true,
            endedAt: true,
            id: true,
            lastActiveAt: true,
            liveCaptionsRequestedAt: true,
            organizer: { select: { aiNotesDefaultEnabled: true } },
            callGeneration: true,
            scheduledAt: true,
            slug: true,
          },
          where: { slug: { in: [...active.keys()] } },
        })
      : [];

    const wanted = new Map<string, string>();
    for (const meeting of meetings) {
      // Only the current session's room; an ended session's room may linger.
      const roomName =
        hostedRoomNames.get(meeting.slug) ??
        `${ROOM_PREFIX}${meeting.slug}${meeting.callGeneration ? `.${meeting.callGeneration}` : ""}`;
      if (!hostedRoomNames.has(meeting.slug) && !(roomsBySlug.get(meeting.slug) ?? []).includes(roomName)) {
        continue;
      }
      const joined = sessions.get(roomName);
      // listRooms counts the agent and participants still leaving, so ask for the people.
      const humans = joined
        ? joined.humanCount()
        : !service
          ? (active.get(meeting.slug) ?? 0)
          : (active.get(meeting.slug) ?? 0) > 0
          ? (await service.listParticipants(roomName).catch(() => [])).filter(
              (participant) => participant.identity !== MEETING_AGENT_IDENTITY && participant.kind !== 4,
            ).length
          : 0;
      const live = !["cancelled", "ended", "expired"].includes(getMeetingLifecycleStatus(meeting));
      if (live && humans > 0 && (meeting.liveCaptionsRequestedAt || meeting.organizer.aiNotesDefaultEnabled)) {
        wanted.set(roomName, meeting.id);
      }
    }

    for (const [roomName, session] of sessions) {
      if (!wanted.has(roomName)) void session.close();
    }

    const provider = getSpeechProvider();
    for (const [roomName, meetingId] of wanted) {
      if (sessions.has(roomName) || joining.has(roomName)) continue;
      joining.add(roomName);
      const session = new MeetingRoomSession(meetingId, roomName, provider, log, (ended) => {
        if (sessions.get(ended.roomName) === ended) sessions.delete(ended.roomName);
      });
      sessions.set(roomName, session);
      session
        .start(config)
        .catch((error: unknown) => {
          log("could not join room", { error: String(error), room: roomName });
          sessions.delete(roomName);
        })
        .finally(() => joining.delete(roomName));
    }
  }

  async function tick() {
    if (running || stopped) return;
    running = true;
    try {
      await reconcile();
    } catch (error) {
      log("reconcile failed", { error: error instanceof Error ? error.message : String(error) });
    } finally {
      running = false;
      if (!stopped) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => void tick(), pollMs);
      }
    }
  }

  return {
    describe() {
      return {
        configured: isSpeechConfigured(),
        provider: speechProviderName() || "off",
        rooms: [...sessions.values()].map((session) => ({
          humans: session.humanCount(),
          meetingId: session.meetingId,
          room: session.roomName,
        })),
      };
    },
    start() {
      log("starting", { provider: speechProviderName() || "off" });
      void tick();
    },
    async stop() {
      stopped = true;
      if (timer) clearTimeout(timer);
      await Promise.all([...sessions.values()].map((session) => session.close()));
    },
    /** Reconcile now instead of waiting for the next poll. */
    wake() {
      void tick();
    },
  };
}
