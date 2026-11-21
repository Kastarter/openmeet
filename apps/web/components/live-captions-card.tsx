"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RoomEvent, Track, type Participant, type RemoteParticipant, type Room } from "livekit-client";
import { Button, SegmentedControl, TranscriptEntry, toast } from "@openmeet/ui";
import { Captions, CaptionsOff } from "lucide-react";

import { useActiveMeetingRoom } from "@/components/meeting/livekit-room";
import {
  CAPTIONS_TOPIC,
  MEETING_AGENT_IDENTITY,
  SPEECH_CONTROL_TOPIC,
  encodePacket,
  parseCaptionsPacket,
  parseTranslationTrackName,
  type SpeechLanguage,
} from "@/lib/speech/protocol";

/**
 * Live captions on LiveKit. The meeting agent ("OpenMeet AI") joins the room,
 * recognizes each speaker and publishes captions as data packets; this hook
 * collects them, asks the agent for translated audio, subscribes only to the
 * translated tracks this listener wants, and ducks the original speakers.
 *
 * `CallSessionProvider` owns the one controller for the active call; the
 * stage caption bar and the transcript panel both read it.
 */

export type CaptionStatus = "connecting" | "idle" | "listening" | "unavailable";
export type CaptionDisplayLanguage = "original" | SpeechLanguage;

export interface CaptionSegment {
  final: boolean;
  id: string;
  language: SpeechLanguage;
  speakerId: string;
  speakerName: string;
  startedAt: number;
  text: string;
  translations: Partial<Record<SpeechLanguage, string>>;
}

export interface LiveCaptionsController {
  /** Overlay and panel are showing captions for this user. */
  active: boolean;
  /** The agent is in the room and transcribing. */
  agentPresent: boolean;
  /** The server has a speech provider. */
  available: boolean;
  displayLanguage: CaptionDisplayLanguage;
  errorText: string | null;
  interim: CaptionSegment[];
  isHost: boolean;
  listenLanguage: SpeechLanguage | null;
  segments: CaptionSegment[];
  setDisplayLanguage: (language: CaptionDisplayLanguage) => void;
  setListenLanguage: (language: SpeechLanguage | null) => void;
  setSpeakLanguage: (language: SpeechLanguage | null) => void;
  speakLanguage: SpeechLanguage | null;
  status: CaptionStatus;
  stopForEveryone: () => void;
  /** Text to show for a segment in the chosen display language. */
  textFor: (segment: CaptionSegment) => string;
  toggle: () => void;
}

interface UseLiveCaptionsOptions {
  enabled: boolean;
  isHost: boolean;
  meetingId: string;
  slug: string;
  userId: string;
}

const MAX_SEGMENTS = 2000;
const DUCKED_VOLUME = 0.2;
const STORAGE_KEY = "openmeet.captions";

interface StoredPrefs {
  display?: CaptionDisplayLanguage;
  speaks?: SpeechLanguage | null;
  visible?: boolean;
}

function readPrefs(): StoredPrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredPrefs) : {};
  } catch {
    return {};
  }
}

function writePrefs(update: StoredPrefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readPrefs(), ...update }));
  } catch {
    // Private mode or blocked storage: preferences last for this page only.
  }
}

declare global {
  interface Window {
    /** Non-production only: caption and translation arrival times for e2e latency checks. */
    __openMeetCaptionLog?: Array<{
      at: number;
      id: string;
      kind: string;
      language: string;
      speakerId?: string;
      startedAt?: number;
      text: string;
    }>;
  }
}

const LOG_ARRIVALS = process.env.NODE_ENV !== "production";

function isAgent(participant: Participant | undefined) {
  return Boolean(participant && (participant.isAgent || participant.identity === MEETING_AGENT_IDENTITY));
}

function findAgent(room: Room | null) {
  if (!room) return null;
  for (const participant of room.remoteParticipants.values()) {
    if (participant.identity === MEETING_AGENT_IDENTITY) return participant;
  }
  return null;
}

export function useLiveCaptions({
  enabled,
  isHost,
  meetingId,
  slug,
  userId,
}: UseLiveCaptionsOptions): LiveCaptionsController {
  const room = useActiveMeetingRoom();
  const live = enabled && Boolean(room) && Boolean(meetingId);
  const [available, setAvailable] = useState(false);
  const [agentPresent, setAgentPresent] = useState(false);
  const [visible, setVisible] = useState(true);
  const [displayLanguage, setDisplayLanguageState] = useState<CaptionDisplayLanguage>("original");
  const [speakLanguage, setSpeakLanguageState] = useState<SpeechLanguage | null>(null);
  const [listenLanguage, setListenLanguageState] = useState<SpeechLanguage | null>(null);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [interimBySpeaker, setInterimBySpeaker] = useState<Record<string, CaptionSegment>>({});
  const [errorText, setErrorText] = useState<string | null>(null);
  const prefsRef = useRef({ listen: listenLanguage, speaks: speakLanguage });
  const pendingTranslations = useRef(new Map<string, Partial<Record<SpeechLanguage, string>>>());

  useEffect(() => {
    prefsRef.current = { listen: listenLanguage, speaks: speakLanguage };
  });

  // Stored preferences (client only, so read after mount).
  useEffect(() => {
    const prefs = readPrefs();
    /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage */
    if (prefs.display) setDisplayLanguageState(prefs.display);
    if (prefs.speaks !== undefined) setSpeakLanguageState(prefs.speaks);
    if (prefs.visible === false) setVisible(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Availability and scrollback when the call connects.
  useEffect(() => {
    if (!live) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(
          `/api/meetings/${encodeURIComponent(meetingId)}/live-captions?slug=${encodeURIComponent(slug)}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (!response.ok) return;
        const body = (await response.json()) as {
          available?: boolean;
          segments?: Array<Omit<CaptionSegment, "final" | "startedAt"> & { startedAt: string }>;
        };
        setAvailable(body.available === true);
        const backlog = (body.segments ?? []).map((segment) => ({
          ...segment,
          final: true,
          startedAt: new Date(segment.startedAt).getTime(),
        }));
        setSegments((current) => {
          const known = new Set(current.map((segment) => segment.id));
          return [...backlog.filter((segment) => !known.has(segment.id)), ...current].slice(-MAX_SEGMENTS);
        });
      } catch {
        // Offline or aborted; captions still arrive live.
      }
    })();
    return () => controller.abort();
  }, [live, meetingId, slug]);

  const sendPrefs = useCallback(() => {
    const current = room;
    const agent = findAgent(current);
    if (!current || !agent || current.state !== "connected") return;
    void current.localParticipant
      .publishData(
        encodePacket({ kind: "listen", language: prefsRef.current.listen, speaks: prefsRef.current.speaks }),
        { destinationIdentities: [agent.identity], reliable: true, topic: SPEECH_CONTROL_TOPIC },
      )
      .catch(() => undefined);
  }, [room]);

  /** Subscribe only to the translated tracks this listener asked for. */
  const applySubscriptions = useCallback(() => {
    if (!room) return;
    const listen = prefsRef.current.listen;
    for (const participant of room.remoteParticipants.values()) {
      if (!isAgent(participant)) continue;
      for (const publication of participant.audioTrackPublications.values()) {
        const parsed = parseTranslationTrackName(publication.trackName);
        if (!parsed) continue;
        const wanted = listen === parsed.language && parsed.speakerId !== userId;
        if (publication.isDesired !== wanted) publication.setSubscribed(wanted);
      }
    }
  }, [room, userId]);

  // Room wiring: agent presence, caption packets, translated-track subscriptions.
  useEffect(() => {
    if (!live || !room) return;

    const syncAgent = () => {
      setAgentPresent(Boolean(findAgent(room)));
    };
    const onConnected = (participant: RemoteParticipant) => {
      syncAgent();
      if (participant.identity === MEETING_AGENT_IDENTITY) {
        // A (re)joined agent has no preferences for us yet.
        window.setTimeout(sendPrefs, 300);
      }
    };
    const onData = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: unknown,
      topic?: string,
    ) => {
      if (topic !== CAPTIONS_TOPIC || !isAgent(participant)) return;
      const packet = parseCaptionsPacket(payload);
      if (!packet) return;
      if (LOG_ARRIVALS) {
        window.__openMeetCaptionLog ??= [];
        if (packet.kind !== "agent-state") {
          window.__openMeetCaptionLog.push({
            at: Date.now(),
            id: packet.id,
            kind: packet.kind === "caption" ? (packet.final ? "final" : "interim") : "translation",
            language: packet.language,
            speakerId: packet.kind === "caption" ? packet.speakerId : undefined,
            startedAt: packet.kind === "caption" ? packet.startedAt : undefined,
            text: packet.text,
          });
        }
      }

      if (packet.kind === "caption") {
        const segment: CaptionSegment = {
          final: packet.final,
          id: packet.id,
          language: packet.language,
          speakerId: packet.speakerId,
          speakerName: packet.speakerName,
          startedAt: packet.startedAt,
          text: packet.text,
          translations: pendingTranslations.current.get(packet.id) ?? {},
        };
        if (packet.final) {
          pendingTranslations.current.delete(packet.id);
          setSegments((current) => {
            const index = current.findIndex((item) => item.id === segment.id);
            if (index >= 0) {
              const next = [...current];
              next[index] = { ...segment, translations: { ...current[index].translations, ...segment.translations } };
              return next;
            }
            return [...current, segment].slice(-MAX_SEGMENTS);
          });
          setInterimBySpeaker((current) => {
            if (current[segment.speakerId]?.id !== segment.id) return current;
            const next = { ...current };
            delete next[segment.speakerId];
            return next;
          });
        } else {
          setInterimBySpeaker((current) => ({ ...current, [segment.speakerId]: segment }));
        }
        return;
      }

      if (packet.kind === "translation") {
        setSegments((current) => {
          const index = current.findIndex((item) => item.id === packet.id);
          if (index < 0) {
            const pending = pendingTranslations.current.get(packet.id) ?? {};
            pendingTranslations.current.set(packet.id, { ...pending, [packet.language]: packet.text });
            return current;
          }
          const next = [...current];
          next[index] = {
            ...next[index],
            translations: { ...next[index].translations, [packet.language]: packet.text },
          };
          return next;
        });
      }
    };

    syncAgent();
    applySubscriptions();
    room
      .on(RoomEvent.ParticipantConnected, onConnected)
      .on(RoomEvent.ParticipantDisconnected, syncAgent)
      .on(RoomEvent.DataReceived, onData)
      .on(RoomEvent.TrackPublished, applySubscriptions)
      .on(RoomEvent.TrackSubscribed, applySubscriptions);
    return () => {
      room
        .off(RoomEvent.ParticipantConnected, onConnected)
        .off(RoomEvent.ParticipantDisconnected, syncAgent)
        .off(RoomEvent.DataReceived, onData)
        .off(RoomEvent.TrackPublished, applySubscriptions)
        .off(RoomEvent.TrackSubscribed, applySubscriptions);
    };
  }, [applySubscriptions, live, room, sendPrefs]);

  // Latest language heard from each speaker, for ducking.
  const speakerLanguages = useMemo(() => {
    const languages: Record<string, SpeechLanguage> = {};
    for (const segment of segments) languages[segment.speakerId] = segment.language;
    return languages;
  }, [segments]);

  // Duck speakers whose speech is being interpreted for this listener.
  useEffect(() => {
    if (!live || !room) return;
    for (const participant of room.remoteParticipants.values()) {
      if (isAgent(participant)) continue;
      const language = speakerLanguages[participant.identity];
      const duck = Boolean(listenLanguage && language && language !== listenLanguage);
      try {
        participant.setVolume(duck ? DUCKED_VOLUME : 1, Track.Source.Microphone);
      } catch {
        // Track not subscribed yet.
      }
    }
  }, [listenLanguage, live, room, speakerLanguages]);

  const requestCaptions = useCallback(
    async (enabledForRoom: boolean) => {
      try {
        const response = await fetch(`/api/meetings/${encodeURIComponent(meetingId)}/live-captions`, {
          body: JSON.stringify({ enabled: enabledForRoom, slug }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (!response.ok) {
          setErrorText(
            response.status === 503
              ? "Live captions are not set up on this server."
              : response.status === 403
                ? "Only the host can stop captions for everyone."
                : "Captions could not be changed. Try again.",
          );
          return false;
        }
        setErrorText(null);
        return true;
      } catch {
        setErrorText("Captions could not be changed. Check your connection.");
        return false;
      }
    },
    [meetingId, slug],
  );

  const toggle = useCallback(() => {
    if (!available) return;
    if (visible && agentPresent) {
      setVisible(false);
      writePrefs({ visible: false });
      return;
    }
    setVisible(true);
    writePrefs({ visible: true });
    if (!agentPresent) void requestCaptions(true);
  }, [agentPresent, available, requestCaptions, visible]);

  const stopForEveryone = useCallback(() => {
    void requestCaptions(false).then((ok) => {
      if (ok) toast.success("Captions stop for everyone unless AI notes are on for this meeting.");
    });
  }, [requestCaptions]);

  const setDisplayLanguage = useCallback((language: CaptionDisplayLanguage) => {
    setDisplayLanguageState(language);
    writePrefs({ display: language });
  }, []);

  const setSpeakLanguage = useCallback(
    (language: SpeechLanguage | null) => {
      setSpeakLanguageState(language);
      prefsRef.current = { ...prefsRef.current, speaks: language };
      writePrefs({ speaks: language });
      sendPrefs();
    },
    [sendPrefs],
  );

  const setListenLanguage = useCallback(
    (language: SpeechLanguage | null) => {
      setListenLanguageState(language);
      prefsRef.current = { ...prefsRef.current, listen: language };
      sendPrefs();
      applySubscriptions();
      if (language && !agentPresent && available) void requestCaptions(true);
    },
    [agentPresent, applySubscriptions, available, requestCaptions, sendPrefs],
  );

  // Leaving the call resets per-call state; preferences stay in storage.
  useEffect(() => {
    if (live) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset when the call ends */
    setSegments([]);
    setInterimBySpeaker({});
    setAgentPresent(false);
    setListenLanguageState(null);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [live]);

  const textFor = useCallback(
    (segment: CaptionSegment) => {
      if (displayLanguage === "original" || segment.language === displayLanguage) return segment.text;
      return segment.translations[displayLanguage] ?? segment.text;
    },
    [displayLanguage],
  );

  const interim = useMemo(
    () => Object.values(interimBySpeaker).sort((a, b) => a.startedAt - b.startedAt),
    [interimBySpeaker],
  );

  const status: CaptionStatus = !available
    ? "unavailable"
    : !visible
      ? "idle"
      : agentPresent
        ? "listening"
        : "connecting";

  return {
    active: available && visible && agentPresent,
    agentPresent,
    available,
    displayLanguage,
    errorText,
    interim,
    isHost,
    listenLanguage,
    segments,
    setDisplayLanguage,
    setListenLanguage,
    setSpeakLanguage,
    speakLanguage,
    status,
    stopForEveryone,
    textFor,
    toggle,
  };
}

export function getLiveCaptionsStatusLabel(status: CaptionStatus) {
  switch (status) {
    case "listening":
      return "Turn captions off";
    case "connecting":
      return "Starting captions";
    case "unavailable":
      return "Live captions are not set up";
    default:
      return "Turn captions on";
  }
}

const LANGUAGE_TAGS: Record<SpeechLanguage, string> = { ar: "AR", en: "EN" };

function formatClock(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

type LanguageChoice = "ar" | "en" | "none";

function toChoice(value: SpeechLanguage | null): LanguageChoice {
  return value ?? "none";
}

function fromChoice(value: LanguageChoice): SpeechLanguage | null {
  return value === "none" ? null : value;
}

/** Transcript side panel: caption settings plus the full scrollback. */
export function LiveCaptionsCard({ captions }: { captions: LiveCaptionsController }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const stickToBottom = useRef(true);
  const entries = useMemo(() => [...captions.segments, ...captions.interim], [captions.interim, captions.segments]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node && stickToBottom.current) node.scrollTop = node.scrollHeight;
  }, [entries]);

  if (!captions.available) {
    return (
      <div className="p-4 text-sm text-muted-foreground" data-testid="live-captions-card">
        Live captions are not set up on this server. An administrator can turn them on with a speech provider.
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="live-captions-card">
      <div className="flex shrink-0 flex-col gap-3 border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            appearance={captions.status === "listening" ? "soft" : "solid"}
            data-testid="live-captions-toggle"
            onClick={captions.toggle}
            size="sm"
            variant={captions.status === "listening" ? "secondary" : "primary"}
          >
            {captions.status === "listening" ? <CaptionsOff className="size-4" /> : <Captions className="size-4" />}
            {captions.status === "listening"
              ? "Hide captions"
              : captions.status === "connecting"
                ? "Starting…"
                : "Show captions"}
          </Button>
          {captions.isHost && captions.agentPresent ? (
            <Button appearance="ghost" onClick={captions.stopForEveryone} size="sm" variant="secondary">
              Stop for everyone
            </Button>
          ) : null}
        </div>
        <LanguageRow label="Show captions in">
          <SegmentedControl<CaptionDisplayLanguage>
            aria-label="Caption language"
            fullWidth
            onValueChange={captions.setDisplayLanguage}
            options={[
              { label: "Original", value: "original" },
              { label: "English", value: "en" },
              { label: "Arabic", value: "ar" },
            ]}
            value={captions.displayLanguage}
          />
        </LanguageRow>
        <LanguageRow label="Hear this meeting in">
          <SegmentedControl<LanguageChoice>
            aria-label="Hear this meeting in"
            data-testid="listen-language"
            fullWidth
            onValueChange={(value) => captions.setListenLanguage(fromChoice(value))}
            options={[
              { label: "Original", value: "none" },
              { label: "English", value: "en" },
              { label: "Arabic", value: "ar" },
            ]}
            value={toChoice(captions.listenLanguage)}
          />
        </LanguageRow>
        <LanguageRow label="I speak">
          <SegmentedControl<LanguageChoice>
            aria-label="Language you speak"
            fullWidth
            onValueChange={(value) => captions.setSpeakLanguage(fromChoice(value))}
            options={[
              { label: "Detect", value: "none" },
              { label: "English", value: "en" },
              { label: "Arabic", value: "ar" },
            ]}
            value={toChoice(captions.speakLanguage)}
          />
        </LanguageRow>
        {captions.listenLanguage ? (
          <p className="text-xs text-muted-foreground">
            Other speakers are turned down while you hear them translated. Translation adds a few seconds of delay.
          </p>
        ) : null}
        {captions.errorText ? <p className="text-xs text-destructive">{captions.errorText}</p> : null}
      </div>
      <div
        className="min-h-0 flex-1 overflow-y-auto py-2"
        data-testid="live-transcript-list"
        onScroll={(event) => {
          const node = event.currentTarget;
          stickToBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 48;
        }}
        ref={scrollRef}
      >
        {entries.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            {captions.agentPresent
              ? "Captions appear here when someone speaks."
              : "Turn captions on to start the live transcript."}
          </p>
        ) : (
          entries.map((segment) => {
            const text = captions.textFor(segment);
            return (
              <TranscriptEntry
                data-testid="live-transcript-entry"
                interim={!segment.final}
                key={`${segment.final ? "f" : "i"}:${segment.id}`}
                languageTag={LANGUAGE_TAGS[segment.language]}
                secondaryText={text !== segment.text ? segment.text : undefined}
                speaker={segment.speakerName}
                text={text}
                time={formatClock(segment.startedAt)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

function LanguageRow({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}
