"use client";

import {
  createLocalAudioTrack,
  type LocalAudioTrack,
  type Participant,
  ParticipantKind,
  type RemoteParticipant,
  type RemoteTrack,
  Room,
  RoomEvent,
  Track,
  type TextStreamReader,
} from "livekit-client";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  VOICE_AGENT_STATE_ATTRIBUTE,
  VOICE_SEGMENT_ID_ATTRIBUTE,
  VOICE_TRANSCRIPTION_FINAL_ATTRIBUTE,
  VOICE_TRANSCRIPTION_TOPIC,
  type VoiceSessionDto,
} from "@/lib/voice/contracts";

/** How long to wait for the agent to join after we connect. */
export const AGENT_JOIN_TIMEOUT_MS = 15_000;

export type VoicePhase =
  | "idle"
  | "requesting-mic"
  | "connecting"
  | "waiting-agent"
  | "active"
  | "ended"
  | "error";

export type VoiceAgentState = "initializing" | "listening" | "thinking" | "speaking";

export type VoiceErrorKind =
  | "mic-denied"
  | "mic-missing"
  | "session"
  | "rate-limited"
  | "connection"
  | "agent-timeout"
  | "agent-left";

export interface VoiceError {
  kind: VoiceErrorKind;
  message: string;
}

export interface VoiceTranscriptEntry {
  id: string;
  role: "user" | "agent";
  text: string;
  final: boolean;
}

function micError(error: unknown): VoiceError {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return {
      kind: "mic-denied",
      message:
        "OpenMeet can't use your microphone. Allow microphone access for this site in your browser settings, then try again.",
    };
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return {
      kind: "mic-missing",
      message: "No microphone was found. Connect one and try again.",
    };
  }
  return {
    kind: "mic-missing",
    message: "Your microphone could not be started. Check that no other app is using it.",
  };
}

function readAgentState(participant: Participant): VoiceAgentState | null {
  const value = participant.attributes?.[VOICE_AGENT_STATE_ATTRIBUTE];
  return value === "initializing" ||
    value === "listening" ||
    value === "thinking" ||
    value === "speaking"
    ? value
    : null;
}

/** RMS level of an analyser in 0..1. */
function analyserLevel(analyser: AnalyserNode | null, buffer: Uint8Array<ArrayBuffer> | null) {
  if (!analyser || !buffer) return 0;
  analyser.getByteTimeDomainData(buffer);
  let sum = 0;
  for (let index = 0; index < buffer.length; index += 1) {
    const sample = (buffer[index] - 128) / 128;
    sum += sample * sample;
  }
  return Math.min(1, Math.sqrt(sum / buffer.length) * 4);
}

/**
 * One voice conversation with OpenMeet AI over LiveKit. The server mints the
 * token (`POST /api/voice/session`); the provider's agent joins the room,
 * listens to the published microphone and speaks back.
 */
export function useVoiceSession() {
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [agentState, setAgentState] = useState<VoiceAgentState | null>(null);
  const [error, setError] = useState<VoiceError | null>(null);
  const [muted, setMuted] = useState(false);
  const [transcript, setTranscript] = useState<VoiceTranscriptEntry[]>([]);

  const roomRef = useRef<Room | null>(null);
  const micRef = useRef<LocalAudioTrack | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const agentAnalyserRef = useRef<AnalyserNode | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const bufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioElementsRef = useRef<HTMLMediaElement[]>([]);
  const joinTimerRef = useRef<number | null>(null);
  const agentStateRef = useRef<VoiceAgentState | null>(null);
  // Bumped on every start and stop so callbacks from an old session are ignored.
  const generationRef = useRef(0);

  const clearJoinTimer = () => {
    if (joinTimerRef.current !== null) {
      window.clearTimeout(joinTimerRef.current);
      joinTimerRef.current = null;
    }
  };

  const teardown = useCallback(() => {
    clearJoinTimer();
    const room = roomRef.current;
    roomRef.current = null;
    if (room) {
      room.removeAllListeners();
      void room.disconnect();
    }
    micRef.current?.stop();
    micRef.current = null;
    for (const element of audioElementsRef.current) {
      element.pause();
      element.remove();
    }
    audioElementsRef.current = [];
    agentAnalyserRef.current = null;
    micAnalyserRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    void context?.close().catch(() => undefined);
  }, []);

  const fail = useCallback(
    (generation: number, nextError: VoiceError) => {
      if (generation !== generationRef.current) return;
      generationRef.current += 1;
      teardown();
      setAgentState(null);
      setError(nextError);
      setPhase("error");
    },
    [teardown],
  );

  const stop = useCallback(() => {
    generationRef.current += 1;
    teardown();
    setAgentState(null);
    agentStateRef.current = null;
    setPhase((current) => (current === "idle" || current === "error" ? current : "ended"));
  }, [teardown]);

  const reset = useCallback(() => {
    stop();
    setPhase("idle");
    setError(null);
    setTranscript([]);
    setMuted(false);
  }, [stop]);

  const start = useCallback(async () => {
    teardown();
    const generation = ++generationRef.current;
    const stale = () => generation !== generationRef.current;
    setError(null);
    setTranscript([]);
    setMuted(false);
    setAgentState(null);
    agentStateRef.current = null;

    // An AudioContext created inside the click handler is allowed to play.
    const AudioContextCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const audioContext = AudioContextCtor ? new AudioContextCtor() : null;
    audioContextRef.current = audioContext;
    void audioContext?.resume().catch(() => undefined);

    // Ask for the microphone before minting a session, so a denied permission
    // never dispatches an agent.
    setPhase("requesting-mic");
    let mic: LocalAudioTrack;
    try {
      mic = await createLocalAudioTrack({
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression: true,
      });
    } catch (caught) {
      fail(generation, micError(caught));
      return;
    }
    if (stale()) {
      mic.stop();
      return;
    }
    micRef.current = mic;
    if (audioContext) {
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      audioContext
        .createMediaStreamSource(new MediaStream([mic.mediaStreamTrack]))
        .connect(analyser);
      micAnalyserRef.current = analyser;
      bufferRef.current = new Uint8Array(new ArrayBuffer(analyser.fftSize));
    }

    setPhase("connecting");
    let session: VoiceSessionDto;
    try {
      const response = await fetch("/api/voice/session", {
        headers: { Accept: "application/json" },
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as
        | (Partial<VoiceSessionDto> & { error?: string })
        | null;
      if (!response.ok || !payload?.token || !payload.url) {
        fail(generation, {
          kind: response.status === 429 ? "rate-limited" : "session",
          message:
            typeof payload?.error === "string"
              ? payload.error
              : "Could not start a voice session. Try again.",
        });
        return;
      }
      session = payload as VoiceSessionDto;
    } catch {
      fail(generation, {
        kind: "session",
        message: "Could not reach OpenMeet. Check your connection and try again.",
      });
      return;
    }
    if (stale()) return;

    const room = new Room({ adaptiveStream: false, dynacast: false });
    roomRef.current = room;

    const setAgent = (participant: Participant) => {
      const next = readAgentState(participant);
      agentStateRef.current = next;
      setAgentState(next);
    };

    const onAgentJoined = (participant: RemoteParticipant) => {
      clearJoinTimer();
      setAgent(participant);
      setPhase("active");
    };

    room.on(RoomEvent.ParticipantConnected, (participant) => {
      if (stale()) return;
      if (participant.kind === ParticipantKind.AGENT) onAgentJoined(participant);
    });
    room.on(RoomEvent.ParticipantAttributesChanged, (_changed, participant) => {
      if (stale()) return;
      if (participant.kind === ParticipantKind.AGENT) setAgent(participant);
    });
    room.on(RoomEvent.ParticipantDisconnected, (participant) => {
      if (stale()) return;
      if (participant.kind === ParticipantKind.AGENT) {
        fail(generation, {
          kind: "agent-left",
          message: "OpenMeet AI left the conversation. Start again to keep talking.",
        });
      }
    });
    room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack, _publication, participant) => {
      if (stale() || track.kind !== Track.Kind.Audio) return;
      const element = track.attach();
      element.setAttribute("data-voice-agent-audio", participant.identity);
      element.style.display = "none";
      document.body.appendChild(element);
      audioElementsRef.current.push(element);
      if (audioContext && participant.kind === ParticipantKind.AGENT) {
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        audioContext
          .createMediaStreamSource(new MediaStream([track.mediaStreamTrack]))
          .connect(analyser);
        agentAnalyserRef.current = analyser;
      }
    });
    room.on(RoomEvent.Disconnected, () => {
      if (stale()) return;
      fail(generation, {
        kind: "connection",
        message: "The voice connection dropped. Start again to keep talking.",
      });
    });

    room.registerTextStreamHandler(
      VOICE_TRANSCRIPTION_TOPIC,
      (reader: TextStreamReader, participantInfo) => {
        const attributes = reader.info.attributes ?? {};
        const id = attributes[VOICE_SEGMENT_ID_ATTRIBUTE] || reader.info.id;
        const role =
          participantInfo.identity === room.localParticipant.identity ? "user" : "agent";
        // Speech-to-text marks its finals. The agent's own speech arrives as
        // one stream per segment without a "true" final flag, so for the agent
        // a stream that ends normally is the finished line; otherwise "Add to
        // chat" (finals only) dropped every agent reply.
        const final =
          attributes[VOICE_TRANSCRIPTION_FINAL_ATTRIBUTE] === "true" || role === "agent";
        // Each stream carries a segment's full text, sent as deltas. A later
        // stream for the same segment (an interim then a final) replaces it.
        let text = "";
        const write = (done: boolean) => {
          if (stale()) return;
          const value = text.trim();
          if (!value) return;
          setTranscript((current) => {
            const index = current.findIndex((entry) => entry.id === id);
            const entry = { final: done && final, id, role, text: value } as const;
            if (index === -1) return [...current, entry];
            const next = current.slice();
            next[index] = { ...entry, final: entry.final || current[index].final };
            return next;
          });
        };
        void (async () => {
          let complete = false;
          try {
            for await (const chunk of reader) {
              text += chunk;
              write(false);
            }
            complete = true;
          } catch {
            // A cut-off stream keeps whatever text arrived, as an interim.
          }
          write(complete);
        })();
      },
    );

    try {
      await room.connect(session.url, session.token, { autoSubscribe: true });
    } catch {
      fail(generation, {
        kind: "connection",
        message: "Could not connect to the voice service. Try again.",
      });
      return;
    }
    if (stale()) {
      void room.disconnect();
      return;
    }

    try {
      await room.localParticipant.publishTrack(mic, { source: Track.Source.Microphone });
    } catch {
      fail(generation, {
        kind: "connection",
        message: "Could not send your microphone to the voice service. Try again.",
      });
      return;
    }
    if (stale()) return;

    const present = Array.from(room.remoteParticipants.values()).find(
      (participant) => participant.kind === ParticipantKind.AGENT,
    );
    if (present) {
      onAgentJoined(present);
    } else {
      setPhase("waiting-agent");
      joinTimerRef.current = window.setTimeout(() => {
        fail(generation, {
          kind: "agent-timeout",
          message: "OpenMeet AI didn't join the call. The voice service may be busy; try again in a moment.",
        });
      }, AGENT_JOIN_TIMEOUT_MS);
    }
  }, [fail, teardown]);

  const toggleMute = useCallback(async () => {
    const mic = micRef.current;
    if (!mic) return;
    if (mic.isMuted) await mic.unmute();
    else await mic.mute();
    setMuted(mic.isMuted);
  }, []);

  /** Current visualizer level, 0..1: the agent while it speaks, else the mic. */
  const readLevel = useCallback(() => {
    if (agentStateRef.current === "speaking" && agentAnalyserRef.current) {
      return { level: analyserLevel(agentAnalyserRef.current, bufferRef.current), source: "agent" as const };
    }
    if (micRef.current?.isMuted) return { level: 0, source: "user" as const };
    return { level: analyserLevel(micAnalyserRef.current, bufferRef.current), source: "user" as const };
  }, []);

  useEffect(
    () => () => {
      generationRef.current += 1;
      teardown();
    },
    [teardown],
  );

  return {
    agentState,
    error,
    muted,
    phase,
    readLevel,
    reset,
    start,
    stop,
    toggleMute,
    transcript,
  };
}
