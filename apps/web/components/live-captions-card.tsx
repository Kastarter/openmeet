"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Captions, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import {
  classifyLiveCaptionSocketClose,
  liveCaptionReconnectDelay,
  mergeLiveCaptionSegments,
} from "@/lib/live-captions-protocol.mjs";

export type CaptionStatus =
  | "access-denied"
  | "connecting"
  | "error"
  | "idle"
  | "listening"
  | "stopping"
  | "unavailable"
  | "unsupported";

export type CaptionTranslationLanguage = "ar" | "en";
type CaptionTranslationStatus = "idle" | "ready" | "unavailable";

export interface CaptionSegment {
  id: string;
  speaker: string;
  text: string;
  ts: string;
}

interface LiveCaptionsConfig {
  canPublishAudio?: boolean;
  enabled?: boolean;
  reconnectEnabled?: boolean;
  refreshToken?: () => Promise<string | null>;
  room: string;
  speaker: string;
  speakerId: string;
  token?: string;
  translationSourceLanguage?: CaptionTranslationLanguage;
  translationTargetLanguage?: CaptionTranslationLanguage;
  translationUiLanguage?: CaptionTranslationLanguage;
}

interface LiveCaptionsCardProps extends LiveCaptionsConfig {
  captions?: LiveCaptionsController;
  variant?: "notes" | "room";
}

interface CaptionsServerMessage {
  epochId?: string;
  id?: string;
  message?: string;
  reason?: string;
  retryable?: boolean;
  segments?: Array<{
    digest?: string;
    epochId?: string;
    id?: string;
    sequence?: number;
    speaker?: string;
    text?: string;
    timestamp?: string;
    ts?: string;
  }>;
  sequence?: number;
  speaker?: string;
  status?: string;
  sourceCaptionId?: string;
  targetLanguage?: string;
  voice?: string;
  text?: string;
  ts?: string;
  type?: string;
}

type WebkitAudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

type CaptureNode = AudioWorkletNode | null;

const CAPTURE_SAMPLE_RATE = 16_000;
const CAPTURE_FRAME_SAMPLES = 1_600;
const MAX_BROWSER_WS_BUFFERED_BYTES = 256 * 1024;
const MAX_FINAL_SEGMENTS = 24;
const RECONNECT_ERROR_TEXT = "Captions relay is unavailable. Reconnecting…";

const COPY = {
  ar: {
    automatic: "تعمل التسميات التوضيحية تلقائيًا بعد الانضمام. يمكنك إيقافها من شريط الأدوات.",
    captions: "التسميات التوضيحية المباشرة",
    english: "الإنجليزية",
    from: "من",
    liveTranscript: "النص المباشر",
    relayUnavailable: "التسميات التوضيحية المباشرة غير متاحة بدون مرحل محلي.",
    start: "ابدأ",
    stop: "إيقاف",
    to: "إلى",
    translated: "الترجمة",
    translation: "الترجمة المباشرة",
    translationUnavailable: "الترجمة المباشرة غير متاحة حاليًا. سيبقى النص الأصلي متاحًا.",
    translationWaiting: "ستظهر الترجمة هنا عندما يتحدث أحد المشاركين.",
    micLabel: "الميكروفون",
    micSilent: "لا يصل صوت من الميكروفون — تحقق من جهاز الإدخال.",
    roleListening: "استماع فقط — صوت المشاركين الآخرين هو ما تتم ترجمته.",
    voiceLag: "التأخير",
    voiceOff: "الصوت",
    voiceOn: "الصوت",
    voiceUnsupported: "صوت الترجمة غير مدعوم في هذا المتصفح.",
    arabic: "العربية",
  },
  en: {
    automatic: "Captions turn on automatically after you join. You can stop them from the toolbar.",
    captions: "Live captions",
    english: "English",
    from: "From",
    liveTranscript: "Live transcript",
    relayUnavailable: "Live captions are unavailable without the local relay.",
    start: "Start",
    stop: "Stop",
    to: "To",
    translated: "Translation",
    translation: "Live translation",
    translationUnavailable: "Live translation is unavailable right now. The original caption remains available.",
    translationWaiting: "Translation appears here as soon as someone speaks.",
    micLabel: "Mic",
    micSilent: "No audio is reaching the captions mic — check your input device.",
    roleListening: "Listening only — other participants' speech is what gets transcribed.",
    voiceLag: "lag",
    voiceOff: "Voice",
    voiceOn: "Voice",
    voiceUnsupported: "Spoken translation is not supported in this browser.",
    arabic: "Arabic",
  },
} as const;

const CAPTIONS_WORKLET_SOURCE = `
class OpenMeetCaptionsProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.frame = new Int16Array(${CAPTURE_FRAME_SAMPLES});
    this.frameOffset = 0;
    this.pendingInput = [];
    this.ratio = sampleRate / ${CAPTURE_SAMPLE_RATE};
  }

  pushSample(sample) {
    const clamped = Math.max(-1, Math.min(1, sample));
    this.frame[this.frameOffset] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    this.frameOffset += 1;

    if (this.frameOffset >= ${CAPTURE_FRAME_SAMPLES}) {
      const payload = this.frame.buffer;
      this.port.postMessage(payload, [payload]);
      this.frame = new Int16Array(${CAPTURE_FRAME_SAMPLES});
      this.frameOffset = 0;
    }
  }

  process(inputs) {
    const input = inputs[0];
    const channel = input && input[0];

    if (!channel) {
      return true;
    }

    for (let index = 0; index < channel.length; index += 1) {
      this.pendingInput.push(channel[index]);
    }

    const outputLength = Math.floor(this.pendingInput.length / this.ratio);

    for (let outputIndex = 0; outputIndex < outputLength; outputIndex += 1) {
      const start = Math.floor(outputIndex * this.ratio);
      const end = Math.min(Math.floor((outputIndex + 1) * this.ratio), this.pendingInput.length);
      let total = 0;
      let count = 0;

      for (let inputIndex = start; inputIndex < end; inputIndex += 1) {
        total += this.pendingInput[inputIndex];
        count += 1;
      }

      this.pushSample(count > 0 ? total / count : 0);
    }

    const consumed = Math.floor(outputLength * this.ratio);
    this.pendingInput = this.pendingInput.slice(consumed);
    return true;
  }
}

registerProcessor("openmeet-captions-processor", OpenMeetCaptionsProcessor);
`;

export interface LiveCaptionsController {
  active: boolean;
  available: boolean;
  errorText: string | null;
  finalize: () => void;
  latestText: string;
  partialSegment: CaptionSegment | null;
  segments: CaptionSegment[];
  setTranslationSourceLanguage: (language: CaptionTranslationLanguage) => void;
  setTranslationTargetLanguage: (language: CaptionTranslationLanguage) => void;
  start: () => void;
  status: CaptionStatus;
  stop: () => void;
  toggle: () => void;
  translatedTextByCaptionId: Record<string, string>;
  translationErrorText: string | null;
  translationSourceLanguage: CaptionTranslationLanguage;
  translationStatus: CaptionTranslationStatus;
  translationTargetLanguage: CaptionTranslationLanguage;
  translationUiLanguage: CaptionTranslationLanguage;
  setVoiceEnabled: (enabled: boolean) => void;
  voiceEnabled: boolean;
  voiceLagMs: number | null;
  voiceSupported: boolean;
  canPublishAudio: boolean;
  micLevel: number;
  micPeak: number;
}

const DUCKED_REMOTE_VOLUME = 0.15;

/**
 * Interpreter-style ducking: while spoken translation is on, remote
 * participants play quietly under the synthesized voice. Uses the persistent
 * Jitsi iframe API registered by the call session provider.
 */
function applyRemoteParticipantVolume(volume: number) {
  if (typeof window === "undefined") {
    return;
  }

  const api = window.__openMeetJitsiApi as
    | (NonNullable<Window["__openMeetJitsiApi"]> & {
        getParticipantsInfo?: () => unknown;
      })
    | undefined;
  const executeCommand = api?.executeCommand;

  if (!executeCommand || typeof api?.getParticipantsInfo !== "function") {
    return;
  }

  let participants: unknown;

  try {
    participants = api.getParticipantsInfo();
  } catch {
    return;
  }

  if (!Array.isArray(participants)) {
    return;
  }

  for (const participant of participants) {
    const participantId =
      participant && typeof participant === "object"
        ? (participant as { participantId?: unknown }).participantId
        : null;

    if (typeof participantId === "string" && participantId) {
      try {
        executeCommand("setParticipantVolume", participantId, volume);
      } catch {
        // The conference may still be joining; the reapply interval retries.
      }
    }
  }
}

function speechSynthesisAvailable() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function statusLabel(
  status: CaptionStatus,
  language: CaptionTranslationLanguage = "en",
) {
  const labels = language === "ar"
    ? {
        "access-denied": "وصول محدود",
        connecting: "جارٍ الاتصال",
        error: "تنبيه",
        idle: "جاهز",
        listening: "مباشر",
        stopping: "جارٍ الإيقاف",
        unavailable: "غير متاح",
        unsupported: "غير مدعوم",
      }
    : {
        "access-denied": "Access limited",
        connecting: "Connecting",
        error: "Attention",
        idle: "Ready",
        listening: "Live",
        stopping: "Stopping",
        unavailable: "Unavailable",
        unsupported: "Unsupported",
      };

  return labels[status];
}

function otherTranslationLanguage(language: CaptionTranslationLanguage) {
  return language === "ar" ? "en" : "ar";
}

function initialTranslationSelection({
  sourceLanguage,
  targetLanguage,
}: {
  sourceLanguage?: CaptionTranslationLanguage;
  targetLanguage?: CaptionTranslationLanguage;
}) {
  const source = sourceLanguage ?? "en";
  const target = targetLanguage ?? otherTranslationLanguage(source);

  return {
    sourceLanguage: source,
    targetLanguage: source === target ? otherTranslationLanguage(source) : target,
  };
}

function statusStyle(status: CaptionStatus): CSSProperties {
  if (status === "listening") {
    return {
      background: "var(--success-soft)",
      color: "var(--success)",
    };
  }

  if (status === "connecting" || status === "stopping") {
    return {
      background: "var(--warning-soft)",
      color: "var(--warning)",
    };
  }

  if (
    status === "access-denied" ||
    status === "error" ||
    status === "unavailable" ||
    status === "unsupported"
  ) {
    return {
      background: "var(--danger-soft)",
      color: "var(--danger)",
    };
  }

  return {
    background: "var(--s2)",
    color: "var(--secondary-foreground)",
  };
}

function cardStyle(variant: LiveCaptionsCardProps["variant"]): CSSProperties | undefined {
  if (variant === "room") {
    return undefined;
  }

  return {
    background: "var(--card)",
    border: "1px solid var(--border-subtle)",
    borderRadius: "var(--r-md)",
    padding: "13px 14px",
  };
}

function buttonStyle(active: boolean, available: boolean): CSSProperties {
  return {
    alignItems: "center",
    background: active ? "var(--danger-soft)" : available ? "var(--teal)" : "var(--s2)",
    border: active || !available ? "1px solid transparent" : "none",
    borderRadius: "var(--r-md)",
    color: active ? "var(--danger)" : available ? "var(--teal-on)" : "var(--secondary-foreground)",
    cursor: available ? "pointer" : "not-allowed",
    display: "inline-flex",
    fontSize: "12px",
    fontWeight: 700,
    gap: "6px",
    height: "32px",
    padding: "0 10px",
    whiteSpace: "nowrap",
  };
}

function parseServerMessage(event: MessageEvent<string>) {
  try {
    return JSON.parse(event.data) as CaptionsServerMessage;
  } catch {
    return null;
  }
}

function getCaptureSupportError() {
  const AudioContextCtor =
    window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;

  if (!navigator.mediaDevices?.getUserMedia || !AudioContextCtor) {
    return "Live captions need microphone capture. Use a laptop or a browser with microphone support.";
  }

  if (!("AudioWorkletNode" in window)) {
    return "Live captions are not supported in this browser. Use a laptop or a newer browser.";
  }

  return null;
}

function getBrowserCaptureSupportError() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return null;
  }

  return getCaptureSupportError();
}

function formatCaptionTime(ts: string) {
  const value = new Date(ts);
  if (!Number.isFinite(value.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

function createSegment({
  id,
  speaker,
  text,
  ts,
}: {
  id?: string;
  speaker: string;
  text: string;
  ts?: string;
}) {
  const timestamp = ts ?? new Date().toISOString();

  return {
    id: id ?? `${timestamp}:${speaker}:${text}`,
    speaker,
    text,
    ts: timestamp,
  };
}

export function useLiveCaptions({
  canPublishAudio = true,
  enabled = true,
  reconnectEnabled = false,
  refreshToken,
  room,
  speaker,
  speakerId,
  token,
  translationSourceLanguage,
  translationTargetLanguage,
  translationUiLanguage = "en",
}: LiveCaptionsConfig): LiveCaptionsController {
  const relayUrl = process.env.NEXT_PUBLIC_CAPTIONS_WS_URL ?? "";
  const configured = Boolean(enabled && relayUrl && token);
  const configurationErrorText = relayUrl
    ? "Captions token unavailable."
    : "Captions relay not configured.";
  const supportError =
    configured && canPublishAudio ? getBrowserCaptureSupportError() : null;
  const available = configured && !supportError;
  const [status, setStatus] = useState<CaptionStatus>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const [partialSegment, setPartialSegment] = useState<CaptionSegment | null>(null);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [translation, setTranslation] = useState(() =>
    initialTranslationSelection({
      sourceLanguage: translationSourceLanguage,
      targetLanguage: translationTargetLanguage,
    }),
  );
  const [translatedTextByCaptionId, setTranslatedTextByCaptionId] = useState<
    Record<string, string>
  >({});
  const [translationStatus, setTranslationStatus] =
    useState<CaptionTranslationStatus>("idle");
  const [translationErrorText, setTranslationErrorText] = useState<string | null>(
    null,
  );
  const voiceSupported = speechSynthesisAvailable();
  const [micLevel, setMicLevel] = useState(0);
  const [micPeak, setMicPeak] = useState(0);
  const micLevelUpdatedAtRef = useRef(0);
  const [voiceEnabled, setVoiceEnabledState] = useState(false);
  const [voiceLagMs, setVoiceLagMs] = useState<number | null>(null);
  const voiceEnabledRef = useRef(false);
  const voiceGenerationRef = useRef(0);
  const pendingUtterancesRef = useRef(0);
  const spokenCaptionIdsRef = useRef(new Set<string>());
  const audioContextRef = useRef<AudioContext | null>(null);
  const mutedOutputRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const stopTimerRef = useRef<number | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const workletRef = useRef<CaptureNode>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const intentionalSocketsRef = useRef(new WeakSet<WebSocket>());
  const captureGenerationRef = useRef(0);
  const socketGenerationRef = useRef(0);
  const reconnectAttemptRef = useRef(0);
  const reconnectEnabledRef = useRef(reconnectEnabled);
  const refreshTokenRef = useRef(refreshToken);
  const tokenRef = useRef(token);
  const desiredRunningRef = useRef(false);
  const roomKeyRef = useRef<string | null>(null);
  const connectionKeyRef = useRef<string | null>(null);
  const translationRef = useRef(translation);
  const active =
    available &&
    (status === "connecting" || status === "listening" || status === "stopping");
  const effectiveStatus: CaptionStatus = !configured
    ? "unavailable"
    : supportError
      ? "unsupported"
      : status;
  const effectiveErrorText = !configured
    ? configurationErrorText
    : supportError ?? errorText;

  const cleanupCapture = useCallback((closeSocket: boolean) => {
    captureGenerationRef.current += 1;

    if (stopTimerRef.current !== null) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }

    if (closeSocket && reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    workletRef.current?.disconnect();
    workletRef.current = null;
    mutedOutputRef.current?.disconnect();
    mutedOutputRef.current = null;
    sourceRef.current?.disconnect();
    sourceRef.current = null;

    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    // Deferred: cleanupCapture runs inside effects, where synchronous
    // setState would cascade renders.
    window.setTimeout(() => {
      setMicLevel(0);
      setMicPeak(0);
    }, 0);

    if (closeSocket) {
      desiredRunningRef.current = false;
      reconnectAttemptRef.current = 0;
      socketGenerationRef.current += 1;
      const socket = wsRef.current;

      if (socket) {
        intentionalSocketsRef.current.add(socket);
        socket.close(1000, "captions stopped");
      }

      wsRef.current = null;
    }
  }, []);

  const updateTranslationSelection = useCallback((selection: {
    sourceLanguage: CaptionTranslationLanguage;
    targetLanguage: CaptionTranslationLanguage;
  }) => {
    translationRef.current = selection;
    setTranslation(selection);
    setTranslatedTextByCaptionId({});
    setTranslationErrorText(null);
    setTranslationStatus("idle");
    spokenCaptionIdsRef.current.clear();

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        translation: selection,
        type: "translation",
      }));
    }
  }, []);

  const speakTranslation = useCallback((text: string, segmentTs?: string) => {
    if (!voiceEnabledRef.current || !speechSynthesisAvailable()) {
      return;
    }

    const synth = window.speechSynthesis;

    // Lag governor: never queue more than one utterance behind the current
    // one. Falling behind live speech is worse than skipping a clause — the
    // caption text still carries anything the voice drops.
    if (pendingUtterancesRef.current >= 2) {
      voiceGenerationRef.current += 1;
      pendingUtterancesRef.current = 0;
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const targetLanguage = translationRef.current.targetLanguage;
    utterance.lang = targetLanguage === "ar" ? "ar-SA" : "en-US";
    utterance.rate = 1.05;
    const languagePrefix = utterance.lang.slice(0, 2);
    const voices = synth.getVoices();
    const preferredVoice =
      voices.find(
        (voice) => voice.lang.startsWith(languagePrefix) && voice.localService,
      ) ?? voices.find((voice) => voice.lang.startsWith(languagePrefix));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    const segmentCapturedAt = segmentTs ? Date.parse(segmentTs) : Number.NaN;
    utterance.onstart = () => {
      if (Number.isFinite(segmentCapturedAt)) {
        const lagMs = Math.max(0, Date.now() - segmentCapturedAt);
        setVoiceLagMs(lagMs);
        console.debug(
          `[live-translation] segment→voice lag ${String(lagMs)}ms (queue ${String(pendingUtterancesRef.current)})`,
        );
      }
    };
    const generation = voiceGenerationRef.current;
    const settle = () => {
      if (voiceGenerationRef.current === generation) {
        pendingUtterancesRef.current = Math.max(
          0,
          pendingUtterancesRef.current - 1,
        );
      }
    };
    utterance.onend = settle;
    utterance.onerror = settle;
    pendingUtterancesRef.current += 1;
    synth.speak(utterance);
  }, []);

  const setVoiceEnabled = useCallback((enabled: boolean) => {
    if (enabled && !speechSynthesisAvailable()) {
      return;
    }

    voiceEnabledRef.current = enabled;
    setVoiceEnabledState(enabled);

    if (!enabled) {
      voiceGenerationRef.current += 1;
      pendingUtterancesRef.current = 0;
      setVoiceLagMs(null);

      if (speechSynthesisAvailable()) {
        window.speechSynthesis.cancel();
      }

      return;
    }

    // Some browsers populate the voice list asynchronously; warm it now so the
    // first utterance already has a resolved voice.
    void window.speechSynthesis.getVoices();
  }, []);

  useEffect(() => {
    if (!voiceEnabled) {
      return;
    }

    applyRemoteParticipantVolume(DUCKED_REMOTE_VOLUME);
    const reapplyTimer = window.setInterval(() => {
      applyRemoteParticipantVolume(DUCKED_REMOTE_VOLUME);
    }, 8_000);

    return () => {
      window.clearInterval(reapplyTimer);
      applyRemoteParticipantVolume(1);

      if (speechSynthesisAvailable()) {
        window.speechSynthesis.cancel();
      }
    };
  }, [voiceEnabled]);

  useEffect(() => {
    return () => cleanupCapture(true);
  }, [cleanupCapture]);

  useEffect(() => {
    reconnectEnabledRef.current = reconnectEnabled;
    refreshTokenRef.current = refreshToken;
    tokenRef.current = token;
  }, [reconnectEnabled, refreshToken, token]);

  useEffect(() => {
    translationRef.current = translation;
  }, [translation]);

  useEffect(() => {
    const nextRoomKey = enabled && room ? room : null;
    const nextConnectionKey = nextRoomKey
      ? `${nextRoomKey}\u0000${canPublishAudio ? "publisher" : "subscriber"}\u0000${token ?? ""}`
      : null;

    if (roomKeyRef.current !== nextRoomKey) {
      cleanupCapture(true);
      roomKeyRef.current = nextRoomKey;
      connectionKeyRef.current = nextConnectionKey;
      setErrorText(null);
      setPartialSegment(null);
      setSegments([]);
      setTranslatedTextByCaptionId({});
      setTranslationErrorText(null);
      setTranslationStatus("idle");
      setStatus("idle");
      return;
    }

    if (connectionKeyRef.current !== nextConnectionKey) {
      cleanupCapture(true);
      connectionKeyRef.current = nextConnectionKey;
      setErrorText(null);
      setPartialSegment(null);
      setTranslatedTextByCaptionId({});
      setTranslationErrorText(null);
      setTranslationStatus("idle");
      setStatus("idle");
    }
  }, [canPublishAudio, cleanupCapture, enabled, room, token]);

  useEffect(() => {
    if (!available) {
      cleanupCapture(true);
    }
  }, [available, cleanupCapture]);

  useEffect(() => {
    if (reconnectEnabled) {
      return;
    }

    cleanupCapture(true);
  }, [cleanupCapture, reconnectEnabled]);

  const handleServerMessage = useCallback((event: MessageEvent<string>) => {
    const message = parseServerMessage(event);

    if (!message) {
      return;
    }

    if (message.type === "status") {
      if (message.status === "ready") {
        reconnectAttemptRef.current = 0;
        setStatus((current) => current === "stopping" ? current : "listening");
        setErrorText(null);
        return;
      }

      if (message.status === "reconnecting" || message.status === "connecting") {
        setStatus((current) => current === "stopping" ? current : "connecting");
        return;
      }
    }

    if (message.type === "translation-status") {
      if (message.status === "selected") {
        setTranslationErrorText(null);
        setTranslationStatus("idle");
        return;
      }

      if (message.status === "unavailable") {
        setTranslationErrorText(message.reason ?? "provider-unavailable");
        setTranslationStatus("unavailable");
      }

      return;
    }

    if (
      message.type === "translation" &&
      message.sourceCaptionId &&
      message.targetLanguage === translationRef.current.targetLanguage &&
      message.text
    ) {
      const sourceCaptionId = message.sourceCaptionId;
      setTranslatedTextByCaptionId((current) => ({
        ...current,
        [sourceCaptionId]: message.text as string,
      }));
      setTranslationErrorText(null);
      setTranslationStatus("ready");

      if (
        voiceEnabledRef.current &&
        message.voice !== "skip" &&
        !spokenCaptionIdsRef.current.has(sourceCaptionId)
      ) {
        spokenCaptionIdsRef.current.add(sourceCaptionId);

        if (spokenCaptionIdsRef.current.size > 200) {
          spokenCaptionIdsRef.current = new Set(
            [...spokenCaptionIdsRef.current].slice(-100),
          );
        }

        speakTranslation(message.text, message.ts);
      }

      return;
    }

    if (message.type === "partial" && message.text) {
      setPartialSegment(createSegment({
        id: message.id,
        speaker: message.speaker ?? speaker,
        text: message.text,
        ts: message.ts,
      }));
      return;
    }

    if (message.type === "final" && message.text) {
      const finalSegment = createSegment({
        id:
          message.id ??
          (message.epochId && message.sequence
            ? `${message.epochId}:${message.sequence}`
            : undefined),
        speaker: message.speaker ?? speaker,
        text: message.text,
        ts: message.ts,
      });

      setPartialSegment((current) => (
        current?.speaker === finalSegment.speaker ? null : current
      ));
      setSegments((current) =>
        mergeLiveCaptionSegments(
          current,
          [finalSegment],
          MAX_FINAL_SEGMENTS,
        ),
      );
      return;
    }

    if (message.type === "history" && Array.isArray(message.segments)) {
      setSegments((current) =>
        mergeLiveCaptionSegments(
          current,
          message.segments ?? [],
          MAX_FINAL_SEGMENTS,
        ),
      );
      return;
    }

    if (message.type === "finalized") {
      cleanupCapture(true);
      setPartialSegment(null);
      setStatus("idle");
      return;
    }

    if (message.type === "error") {
      if (message.retryable) {
        setStatus((current) => current === "stopping" ? current : "connecting");
        setErrorText(message.message ?? "Live captions are reconnecting.");
        return;
      }

      cleanupCapture(true);
      setStatus("error");
      setErrorText(message.message ?? "Live caption processing stopped.");
    }
  }, [cleanupCapture, speakTranslation, speaker]);

  const start = useCallback(() => {
    if (active) {
      return;
    }

    if (!available) {
      setStatus("unavailable");
      setErrorText(configurationErrorText);
      return;
    }

    const AudioContextCtor = canPublishAudio
      ? window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext
      : null;

    if (canPublishAudio) {
      const supportError = getCaptureSupportError();

      if (supportError || !AudioContextCtor) {
        setStatus("unsupported");
        setErrorText(supportError ?? "Live captions are not supported in this browser.");
        return;
      }
    }

    cleanupCapture(true);
    const socketGeneration = socketGenerationRef.current;
    desiredRunningRef.current = true;
    reconnectAttemptRef.current = 0;
    setStatus("connecting");
    setErrorText(null);

    function scheduleReconnect(code: number, errorMessage = RECONNECT_ERROR_TEXT) {
      const attempt = reconnectAttemptRef.current;
      const delay = liveCaptionReconnectDelay({
        attempt,
        code,
        currentGeneration: socketGenerationRef.current,
        desiredRunning: desiredRunningRef.current,
        reconnectEnabled: reconnectEnabledRef.current,
        socketGeneration,
      });

      if (delay === null) {
        return false;
      }

      reconnectAttemptRef.current = attempt + 1;
      setStatus("connecting");
      setErrorText(errorMessage);
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        void connectSocket(true);
      }, delay);
      return true;
    }

    async function connectSocket(useFreshToken: boolean) {
      if (
        !desiredRunningRef.current ||
        socketGeneration !== socketGenerationRef.current
      ) {
        return;
      }

      let connectionToken = tokenRef.current;

      if (useFreshToken && refreshTokenRef.current) {
        try {
          const refreshedToken = await refreshTokenRef.current();

          if (!refreshedToken) {
            throw new Error("Captions token refresh returned no token.");
          }

          connectionToken = refreshedToken;
          tokenRef.current = refreshedToken;
        } catch {
          scheduleReconnect(
            1006,
            "Captions access refresh is unavailable. Retrying…",
          );
          return;
        }
      }

      if (
        !connectionToken ||
        !desiredRunningRef.current ||
        socketGeneration !== socketGenerationRef.current
      ) {
        return;
      }

      const captureGeneration = captureGenerationRef.current;
      const ws = new WebSocket(relayUrl);
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      const isCurrentSocket = () => (
        socketGeneration === socketGenerationRef.current && wsRef.current === ws
      );

      ws.onmessage = (event) => {
        if (isCurrentSocket()) {
          handleServerMessage(event);
        }
      };
      ws.onerror = () => {
        // The close event carries the policy/transport distinction. Classifying
        // here would briefly misreport an authorization close as relay downtime.
      };
      ws.onclose = (event) => {
        const wasIntentional = intentionalSocketsRef.current.has(ws);

        if (!isCurrentSocket()) {
          return;
        }

        cleanupCapture(false);
        wsRef.current = null;

        if (wasIntentional || !desiredRunningRef.current) {
          setStatus("idle");
          return;
        }

        if (scheduleReconnect(event.code)) {
          return;
        }

        desiredRunningRef.current = false;
        const classification = classifyLiveCaptionSocketClose({
          code: event.code,
          reason: event.reason,
        });
        setStatus(classification.status);
        setErrorText(classification.errorText);
      };
      ws.onopen = () => {
        if (!isCurrentSocket()) {
          return;
        }

        ws.send(JSON.stringify({
          displayName: speaker,
          role: canPublishAudio ? "publisher" : "subscriber",
          room,
          speakerId,
          token: connectionToken,
          type: "start",
          translation: translationRef.current,
        }));

        if (!canPublishAudio || !AudioContextCtor) {
          return;
        }

        void (async () => {
          let stream: MediaStream | null = null;
          let audioContext: AudioContext | null = null;
          let workletUrl: string | null = null;

          try {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: {
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                sampleRate: CAPTURE_SAMPLE_RATE,
              },
              video: false,
            });

            if (
              captureGeneration !== captureGenerationRef.current ||
              wsRef.current !== ws ||
              ws.readyState !== WebSocket.OPEN
            ) {
              stream.getTracks().forEach((track) => track.stop());
              return;
            }

            audioContext = new AudioContextCtor();
            workletUrl = URL.createObjectURL(
              new Blob([CAPTIONS_WORKLET_SOURCE], { type: "text/javascript" }),
            );
            await audioContext.audioWorklet.addModule(workletUrl);
            URL.revokeObjectURL(workletUrl);
            workletUrl = null;

            if (
              captureGeneration !== captureGenerationRef.current ||
              wsRef.current !== ws ||
              ws.readyState !== WebSocket.OPEN
            ) {
              stream.getTracks().forEach((track) => track.stop());
              await audioContext.close();
              return;
            }

            const source = audioContext.createMediaStreamSource(stream);
            const worklet = new AudioWorkletNode(
              audioContext,
              "openmeet-captions-processor",
              {
                numberOfInputs: 1,
                numberOfOutputs: 1,
                outputChannelCount: [1],
              },
            );
            const mutedOutput = audioContext.createGain();
            mutedOutput.gain.value = 0;

            worklet.port.onmessage = (messageEvent: MessageEvent<ArrayBuffer>) => {
              if (
                ws.readyState === WebSocket.OPEN &&
                ws.bufferedAmount <= MAX_BROWSER_WS_BUFFERED_BYTES
              ) {
                ws.send(messageEvent.data);
              }

              // Surface capture loudness so a silent input device is visible
              // instead of an inexplicably empty transcript.
              const now = Date.now();
              if (now - micLevelUpdatedAtRef.current >= 400) {
                micLevelUpdatedAtRef.current = now;
                const samples = new Int16Array(messageEvent.data);
                let sumSquares = 0;
                for (let index = 0; index < samples.length; index += 8) {
                  const sample = samples[index] / 0x8000;
                  sumSquares += sample * sample;
                }
                const rms = Math.sqrt(sumSquares / Math.max(1, samples.length / 8));
                const level = Math.min(1, rms * 8);
                setMicLevel(level);
                setMicPeak((peak) => Math.max(level, peak * 0.9));
              }
            };

            source.connect(worklet);
            worklet.connect(mutedOutput);
            mutedOutput.connect(audioContext.destination);

            audioContextRef.current = audioContext;
            mutedOutputRef.current = mutedOutput;
            sourceRef.current = source;
            streamRef.current = stream;
            workletRef.current = worklet;
            await audioContext.resume();

            if (captureGeneration === captureGenerationRef.current && wsRef.current === ws) {
              setStatus("listening");
            }
          } catch (error: unknown) {
            if (workletUrl) {
              URL.revokeObjectURL(workletUrl);
            }

            stream?.getTracks().forEach((track) => track.stop());

            if (audioContext && audioContextRef.current !== audioContext) {
              await audioContext.close().catch(() => undefined);
            }

            if (captureGeneration !== captureGenerationRef.current) {
              return;
            }

            cleanupCapture(true);
            setStatus("error");
            setErrorText(error instanceof Error ? error.message : "Microphone unavailable.");
          }
        })();
      };
    }

    void connectSocket(false);
  }, [
    active,
    available,
    canPublishAudio,
    cleanupCapture,
    configurationErrorText,
    handleServerMessage,
    relayUrl,
    room,
    speaker,
    speakerId,
  ]);

  const stop = useCallback(() => {
    if (!active && !streamRef.current && !audioContextRef.current && !wsRef.current) {
      return;
    }

    desiredRunningRef.current = false;

    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    setStatus("stopping");

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "end" }));
    }

    cleanupCapture(false);

    if (!wsRef.current) {
      setStatus("idle");
      return;
    }

    stopTimerRef.current = window.setTimeout(() => {
      const socket = wsRef.current;

      if (socket) {
        intentionalSocketsRef.current.add(socket);
        socket.close(1000, "captions stopped");
      }

      wsRef.current = null;
      setStatus("idle");
    }, 7000);
  }, [active, cleanupCapture]);

  const finalize = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "finalize" }));
    }

    stop();
  }, [stop]);

  const toggle = useCallback(() => {
    if (active) {
      stop();
      return;
    }

    start();
  }, [active, start, stop]);

  const setTranslationSourceLanguage = useCallback((sourceLanguage: CaptionTranslationLanguage) => {
    const current = translationRef.current;
    updateTranslationSelection({
      sourceLanguage,
      targetLanguage:
        current.targetLanguage === sourceLanguage
          ? otherTranslationLanguage(sourceLanguage)
          : current.targetLanguage,
    });
  }, [updateTranslationSelection]);

  const setTranslationTargetLanguage = useCallback((targetLanguage: CaptionTranslationLanguage) => {
    const current = translationRef.current;
    updateTranslationSelection({
      sourceLanguage:
        current.sourceLanguage === targetLanguage
          ? otherTranslationLanguage(targetLanguage)
          : current.sourceLanguage,
      targetLanguage,
    });
  }, [updateTranslationSelection]);

  const latestText = useMemo(() => {
    if (partialSegment?.text) {
      return partialSegment.text;
    }

    return segments.at(-1)?.text ?? "";
  }, [partialSegment, segments]);

  return {
    active,
    available: available && status !== "access-denied",
    errorText: effectiveErrorText,
    finalize,
    latestText,
    partialSegment,
    segments,
    setTranslationSourceLanguage,
    setTranslationTargetLanguage,
    start,
    status: effectiveStatus,
    stop,
    toggle,
    translatedTextByCaptionId,
    translationErrorText,
    translationSourceLanguage: translation.sourceLanguage,
    translationStatus,
    translationTargetLanguage: translation.targetLanguage,
    translationUiLanguage,
    setVoiceEnabled,
    voiceEnabled,
    voiceLagMs,
    voiceSupported,
    canPublishAudio: Boolean(canPublishAudio),
    micLevel,
    micPeak,
  };
}

export function LiveCaptionsCard({
  captions: externalCaptions,
  room,
  speaker,
  speakerId,
  token,
  translationSourceLanguage,
  translationTargetLanguage,
  translationUiLanguage,
  variant = "notes",
}: LiveCaptionsCardProps) {
  if (externalCaptions) {
    return (
      <LiveCaptionsCardView
        captions={externalCaptions}
        showInlineControl={false}
        variant={variant}
      />
    );
  }

  return (
    <OwnedLiveCaptionsCard
      room={room}
      speaker={speaker}
      speakerId={speakerId}
      token={token}
      translationSourceLanguage={translationSourceLanguage}
      translationTargetLanguage={translationTargetLanguage}
      translationUiLanguage={translationUiLanguage}
      variant={variant}
    />
  );
}

function OwnedLiveCaptionsCard({
  room,
  speaker,
  speakerId,
  token,
  translationSourceLanguage,
  translationTargetLanguage,
  translationUiLanguage,
  variant,
}: LiveCaptionsCardProps) {
  const captions = useLiveCaptions({
    room,
    speaker,
    speakerId,
    token,
    translationSourceLanguage,
    translationTargetLanguage,
    translationUiLanguage,
  });

  return (
    <LiveCaptionsCardView
      captions={captions}
      showInlineControl
      variant={variant}
    />
  );
}

function LiveCaptionsCardView({
  captions,
  showInlineControl,
  variant,
}: {
  captions: LiveCaptionsController;
  showInlineControl: boolean;
  variant: LiveCaptionsCardProps["variant"];
}) {
  const copy = COPY[captions.translationUiLanguage];

  return (
    <section
      className={variant === "room" ? "portal-room-detail-card" : undefined}
      data-testid="live-captions-card"
      style={cardStyle(variant)}
    >
      <div
        style={{
          alignItems: "center",
          display: "flex",
          gap: "10px",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            alignItems: "center",
            color: "var(--secondary-foreground)",
            display: "flex",
            fontSize: "12.5px",
            fontWeight: 600,
            gap: "8px",
            minWidth: 0,
          }}
        >
          <Captions size={15} stroke="var(--secondary-foreground)" />
          <span>{variant === "room" ? copy.liveTranscript : copy.captions}</span>
        </div>
        <div style={{ alignItems: "center", display: "flex", gap: "8px" }}>
          <span
            style={{
              ...statusStyle(captions.status),
              borderRadius: "var(--r-pill)",
              fontSize: "10.5px",
              fontWeight: 700,
              padding: "2px 8px",
              whiteSpace: "nowrap",
            }}
          >
            {statusLabel(captions.status, captions.translationUiLanguage)}
          </span>
          {showInlineControl ? (
            <button
              disabled={!captions.available}
              onClick={captions.toggle}
              style={buttonStyle(captions.active, captions.available)}
              type="button"
            >
              {captions.active ? <MicOff size={13} /> : <Mic size={13} />}
              {captions.active ? copy.stop : copy.start}
            </button>
          ) : null}
        </div>
      </div>

      <div
        style={{
          alignItems: "center",
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          justifyContent: "space-between",
          marginTop: "11px",
          paddingTop: "10px",
        }}
      >
        <span
          style={{
            color: "var(--secondary-foreground)",
            fontSize: "11.5px",
            fontWeight: 700,
          }}
        >
          {copy.translation}
        </span>
        <div style={{ alignItems: "center", display: "flex", gap: "8px" }}>
          <label
            style={{
              alignItems: "center",
              color: "var(--secondary-foreground)",
              display: "flex",
              fontSize: "10.5px",
              gap: "4px",
            }}
          >
            {copy.from}
            <select
              aria-label={copy.from}
              onChange={(event) =>
                captions.setTranslationSourceLanguage(
                  event.target.value as CaptionTranslationLanguage,
                )
              }
              style={{ borderRadius: "var(--r-sm)", fontSize: "11px" }}
              value={captions.translationSourceLanguage}
            >
              <option value="en">{copy.english}</option>
              <option value="ar">{copy.arabic}</option>
            </select>
          </label>
          <label
            style={{
              alignItems: "center",
              color: "var(--secondary-foreground)",
              display: "flex",
              fontSize: "10.5px",
              gap: "4px",
            }}
          >
            {copy.to}
            <select
              aria-label={copy.to}
              onChange={(event) =>
                captions.setTranslationTargetLanguage(
                  event.target.value as CaptionTranslationLanguage,
                )
              }
              style={{ borderRadius: "var(--r-sm)", fontSize: "11px" }}
              value={captions.translationTargetLanguage}
            >
              <option value="en">{copy.english}</option>
              <option value="ar">{copy.arabic}</option>
            </select>
          </label>
          <button
            aria-pressed={captions.voiceEnabled}
            disabled={!captions.voiceSupported}
            onClick={() => captions.setVoiceEnabled(!captions.voiceEnabled)}
            style={{
              alignItems: "center",
              background: captions.voiceEnabled ? "var(--teal)" : "var(--s2)",
              border: "none",
              borderRadius: "var(--r-md)",
              color: captions.voiceEnabled ? "var(--teal-on)" : "var(--secondary-foreground)",
              cursor: captions.voiceSupported ? "pointer" : "not-allowed",
              display: "inline-flex",
              fontSize: "11px",
              fontWeight: 700,
              gap: "5px",
              height: "26px",
              padding: "0 9px",
              whiteSpace: "nowrap",
            }}
            title={
              captions.voiceSupported ? copy.voiceOn : copy.voiceUnsupported
            }
            type="button"
          >
            {captions.voiceEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
            {captions.voiceEnabled ? copy.voiceOn : copy.voiceOff}
          </button>
          {captions.voiceEnabled && captions.voiceLagMs !== null ? (
            <span
              style={{
                color: "var(--secondary-foreground)",
                fontSize: "10.5px",
                fontVariantNumeric: "tabular-nums",
                whiteSpace: "nowrap",
              }}
            >
              {copy.voiceLag} {(captions.voiceLagMs / 1000).toFixed(1)}s
            </span>
          ) : null}
        </div>
        {captions.canPublishAudio && captions.active ? (
          <div
            style={{
              alignItems: "center",
              display: "flex",
              flexBasis: "100%",
              gap: "7px",
              marginTop: "2px",
            }}
          >
            <span style={{ color: "var(--secondary-foreground)", fontSize: "10.5px" }}>
              {copy.micLabel}
            </span>
            <div
              aria-hidden
              style={{
                background: "var(--s2)",
                borderRadius: "999px",
                flex: "0 1 110px",
                height: "5px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  background: captions.micPeak < 0.01 ? "var(--danger)" : "var(--success)",
                  borderRadius: "999px",
                  height: "100%",
                  transition: "width 150ms ease-out",
                  width: `${String(Math.max(4, Math.round(captions.micLevel * 100)))}%`,
                }}
              />
            </div>
            {captions.micPeak < 0.01 ? (
              <span style={{ color: "var(--danger)", fontSize: "10.5px" }}>
                {copy.micSilent}
              </span>
            ) : null}
          </div>
        ) : null}
        {!captions.canPublishAudio && captions.active ? (
          <span
            style={{
              color: "var(--secondary-foreground)",
              flexBasis: "100%",
              fontSize: "10.5px",
            }}
          >
            {copy.roleListening}
          </span>
        ) : null}
        <p
          aria-live="polite"
          style={{
            color:
              captions.translationStatus === "unavailable"
                ? "var(--danger)"
                : "var(--secondary-foreground)",
            flexBasis: "100%",
            fontSize: "10.5px",
            lineHeight: 1.4,
          }}
        >
          {captions.translationStatus === "unavailable"
            ? copy.translationUnavailable
            : copy.translationWaiting}
        </p>
      </div>

      <div
        aria-live="polite"
        // The height cap lives in CSS so the room side panel can drop it and let
        // the transcript stretch to fill the panel instead of stopping halfway.
        className={
          variant === "room"
            ? "portal-room-transcript-scroll"
            : "portal-focus-transcript-scroll"
        }
        style={{
          display: "grid",
          gap: "8px",
          marginTop: "9px",
          overflowY: "auto",
          paddingTop: "10px",
        }}
      >
        {captions.segments.length === 0 && !captions.partialSegment ? (
          <p
            style={{
              color: "var(--secondary-foreground)",
              fontSize: "11.5px",
              lineHeight: 1.5,
            }}
          >
            {captions.errorText ??
              (captions.available
                ? copy.automatic
                : copy.relayUnavailable)}
          </p>
        ) : null}

        {captions.segments.map((segment, index) => {
          const previous = captions.segments[index - 1];
          const showSpeaker = !previous || previous.speaker !== segment.speaker;
          const translated = captions.translatedTextByCaptionId[segment.id];

          return (
            <div
              className="portal-transcript-line"
              data-continued={showSpeaker ? undefined : "true"}
              key={segment.id}
            >
              {showSpeaker ? (
                <span aria-hidden="true" className="portal-transcript-avatar">
                  {segment.speaker.trim().charAt(0).toUpperCase() || "?"}
                </span>
              ) : (
                <span aria-hidden="true" className="portal-transcript-avatar-spacer" />
              )}
              <div className="portal-transcript-line-body">
                {showSpeaker ? (
                  <span className="portal-transcript-line-head">
                    <span className="portal-transcript-speaker" dir="auto">
                      {segment.speaker}
                    </span>
                    <time className="portal-transcript-time" dateTime={segment.ts}>
                      {formatCaptionTime(segment.ts)}
                    </time>
                  </span>
                ) : null}
                <p className="portal-transcript-text" dir="auto">
                  {segment.text}
                </p>
                {translated ? (
                  <p
                    className="portal-transcript-translation"
                    dir={captions.translationTargetLanguage === "ar" ? "rtl" : "ltr"}
                  >
                    <span style={{ fontWeight: 700 }}>{copy.translated}: </span>
                    {translated}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}

        {captions.partialSegment ? (
          <div className="portal-transcript-line" style={{ opacity: 0.72 }}>
            <span aria-hidden="true" className="portal-transcript-avatar">
              {captions.partialSegment.speaker.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <div className="portal-transcript-line-body">
              <span className="portal-transcript-line-head">
                <span className="portal-transcript-speaker" dir="auto">
                  {captions.partialSegment.speaker}
                </span>
              </span>
              <p className="portal-transcript-text" dir="auto">
                {captions.partialSegment.text}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function getLiveCaptionsStatusLabel(status: CaptionStatus) {
  return statusLabel(status);
}
