"use client";

import { Button, cn } from "@openmeet/ui";
import { Mic, Pause, Play, Send, Trash2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import {
  formatMessagingFileSize,
  messagingFileKind,
  messagingFileProxyId,
} from "@/lib/messaging/files";
import type {
  MessagingMessageAttachmentDto,
  MessagingMessageDto,
  MessagingMessageFileDto,
} from "@/lib/messaging/contracts";

/**
 * Voice messages are ordinary Rocket.Chat uploads: they travel through the
 * existing rooms.media -> rooms.mediaConfirm seam and are played back from the
 * authenticated, message-bound portal proxy URL. Nothing here talks to
 * Rocket.Chat directly and no raw Rocket.Chat URL is ever rendered.
 */

/** Ordered by preference. The first supported candidate wins. */
const RECORDING_MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4",
  "audio/ogg;codecs=opus",
] as const;

const MAX_RECORDING_SECONDS = 300;
const RECORDER_TIMESLICE_MS = 1_000;
const LEVEL_SAMPLE_MS = 100;
const RECORDING_BAR_COUNT = 40;
const PLAYBACK_BAR_COUNT = 32;
const PLAYBACK_SPEEDS = [1, 1.5, 2] as const;

/**
 * Bar heights come from a fixed class list rather than an inline style object so
 * every height Tailwind must emit is statically present in this source file.
 */
const BAR_HEIGHT_CLASSES = [
  "h-1",
  "h-1.5",
  "h-2",
  "h-2.5",
  "h-3",
  "h-4",
  "h-5",
  "h-6",
] as const;

function barHeightClass(level: number) {
  const clamped = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
  const index = Math.round(clamped * (BAR_HEIGHT_CLASSES.length - 1));
  return BAR_HEIGHT_CLASSES[index];
}

function formatClock(totalSeconds: number) {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.floor(totalSeconds) : 0;
  const minutes = String(Math.floor(safe / 60)).padStart(2, "0");
  const seconds = String(safe % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function supportedRecordingMimeType() {
  if (typeof MediaRecorder === "undefined") return null;
  for (const candidate of RECORDING_MIME_CANDIDATES) {
    if (typeof MediaRecorder.isTypeSupported !== "function") break;
    if (MediaRecorder.isTypeSupported(candidate)) return candidate;
  }
  // Some browsers expose MediaRecorder without isTypeSupported. Let the
  // constructor decide instead of refusing to record at all.
  return typeof MediaRecorder.isTypeSupported === "function" ? null : "audio/webm";
}

/** Maps the recorder's container mime type onto an allowlisted upload type. */
function uploadTypeForRecording(mimeType: string) {
  const base = mimeType.split(";", 1)[0]?.trim().toLocaleLowerCase("en") ?? "";
  if (base === "audio/mp4") return { extension: "m4a", type: "audio/mp4" };
  if (base === "audio/ogg") return { extension: "ogg", type: "audio/ogg" };
  return { extension: "webm", type: "audio/webm" };
}

export const VOICE_MESSAGE_FILENAME_PREFIX = "voice-message";

/**
 * Received voice messages carry no waveform metadata, so playback bars are a
 * deterministic decoration derived from the file identity: stable for every
 * viewer and across reloads, and marked aria-hidden because they describe
 * nothing real. Duration, position and seeking all come from the audio element.
 */
function decorativeWaveform(seed: string, bars: number) {
  let hash = 2_166_136_261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16_777_619) >>> 0;
  }
  return Array.from({ length: bars }, (_, index) => {
    hash ^= hash << 13;
    hash >>>= 0;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    hash >>>= 0;
    // Keep the middle of the clip visually taller than its edges so the shape
    // reads as speech rather than noise.
    const envelope = Math.sin((Math.PI * (index + 0.5)) / bars);
    return 0.25 + (hash % 1_000) / 1_000 * 0.55 * (0.4 + envelope * 0.6);
  });
}

/**
 * Only clips recorded in the composer play inline as voice messages. Other
 * audio files are regular attachments that open in the file viewer.
 */
export function isVoiceMessageFile(file: MessagingMessageFileDto) {
  return (
    messagingFileKind(file.type) === "audio" &&
    file.name.startsWith(`${VOICE_MESSAGE_FILENAME_PREFIX}-`)
  );
}

/**
 * Splits audio out of a message so the timeline can render a real player while
 * the shared message renderer keeps everything else. Attachments that merely
 * point at an extracted audio file are dropped with it, otherwise Rocket.Chat's
 * companion attachment would resurface as a bare text card.
 */
export function splitVoiceMessage(message: MessagingMessageDto): {
  rest: MessagingMessageDto;
  voice: MessagingMessageFileDto[];
} {
  const voice = message.files.filter(
    (file) => isVoiceMessageFile(file) && file.url && messagingFileProxyId(file.url),
  );
  if (!voice.length) return { rest: message, voice };

  const voiceFileIds = new Set(
    voice.flatMap((file) => (file.id ? [file.id] : [])),
  );
  const referencesVoice = (attachment: MessagingMessageAttachmentDto) =>
    [attachment.link, attachment.titleLink]
      .map(messagingFileProxyId)
      .some((id) => id && voiceFileIds.has(id));

  return {
    rest: {
      ...message,
      attachments: message.attachments.filter(
        (attachment) => !(!attachment.imageUrl && referencesVoice(attachment)),
      ),
      files: message.files.filter((file) => !voice.includes(file)),
    },
    voice,
  };
}

export function VoiceRecordButton({
  disabled,
  isArabic,
  onClick,
}: {
  disabled?: boolean;
  isArabic: boolean;
  onClick: () => void;
}) {
  const label = isArabic ? "تسجيل رسالة صوتية" : "Record a voice message";
  return (
    <button
      aria-label={label}
      className="portal-messaging-attach-button"
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      <Mic aria-hidden="true" size={18} />
    </button>
  );
}

type RecorderStatus = "denied" | "recording" | "starting" | "unsupported";

/**
 * Owns a real MediaRecorder capture. The parent receives a File and pushes it
 * through the same upload path as any other attachment.
 */
export function VoiceRecorder({
  isArabic,
  onCancel,
  onSend,
}: {
  isArabic: boolean;
  onCancel: () => void;
  onSend: (file: File, durationSeconds: number) => void;
}) {
  const [status, setStatus] = useState<RecorderStatus>("starting");
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);

  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const discardRef = useRef(false);
  const elapsedRef = useRef(0);
  const finishedRef = useRef(false);
  const mimeTypeRef = useRef("audio/webm");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const onCancelRef = useRef(onCancel);
  const onSendRef = useRef(onSend);
  useEffect(() => {
    onCancelRef.current = onCancel;
    onSendRef.current = onSend;
  }, [onCancel, onSend]);

  const copy = isArabic
    ? {
        cancel: "إلغاء التسجيل",
        denied: "تعذّر الوصول إلى الميكروفون. اسمح باستخدام الميكروفون ثم أعد المحاولة.",
        discard: "حذف التسجيل",
        pause: "إيقاف التسجيل مؤقتًا",
        recording: "جارٍ التسجيل",
        resume: "متابعة التسجيل",
        send: "إرسال الرسالة الصوتية",
        starting: "جارٍ تجهيز الميكروفون…",
        unsupported: "لا يدعم هذا المتصفح تسجيل الرسائل الصوتية.",
      }
    : {
        cancel: "Cancel recording",
        denied: "The microphone is unavailable. Allow microphone access and try again.",
        discard: "Discard recording",
        pause: "Pause recording",
        recording: "Recording",
        resume: "Resume recording",
        send: "Send voice message",
        starting: "Preparing the microphone…",
        unsupported: "This browser cannot record voice messages.",
      };

  const releaseCapture = useCallback(() => {
    analyserRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    // A remount (React StrictMode runs effects twice in development) starts a
    // fresh recording; the previous cleanup marked the old one finished, which
    // made Send do nothing.
    finishedRef.current = false;
    discardRef.current = false;

    async function start() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setStatus("unsupported");
        return;
      }
      const mimeType = supportedRecordingMimeType();
      if (!mimeType) {
        setStatus("unsupported");
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        if (!cancelled) setStatus("denied");
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { mimeType });
      } catch {
        stream.getTracks().forEach((track) => track.stop());
        if (!cancelled) setStatus("unsupported");
        return;
      }

      streamRef.current = stream;
      recorderRef.current = recorder;
      mimeTypeRef.current = recorder.mimeType || mimeType;
      chunksRef.current = [];

      recorder.addEventListener("dataavailable", (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
      });
      recorder.addEventListener("stop", () => {
        if (finishedRef.current) return;
        finishedRef.current = true;
        const chunks = chunksRef.current;
        chunksRef.current = [];
        const upload = uploadTypeForRecording(mimeTypeRef.current);
        const blob = new Blob(chunks, { type: upload.type });
        releaseCapture();
        if (discardRef.current || blob.size === 0) {
          onCancelRef.current();
          return;
        }
        const file = new File(
          [blob],
          `${VOICE_MESSAGE_FILENAME_PREFIX}-${Date.now()}.${upload.extension}`,
          { lastModified: Date.now(), type: upload.type },
        );
        onSendRef.current(file, Math.max(1, elapsedRef.current));
      });

      // A real level meter, not a random animation: the bars are the microphone.
      try {
        const AudioContextCtor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioContextCtor) {
          const context = new AudioContextCtor();
          const analyser = context.createAnalyser();
          analyser.fftSize = 512;
          context.createMediaStreamSource(stream).connect(analyser);
          audioContextRef.current = context;
          analyserRef.current = analyser;
        }
      } catch {
        // Level metering is decorative; recording continues without it.
      }

      recorder.start(RECORDER_TIMESLICE_MS);
      if (!cancelled) setStatus("recording");
    }

    void start();

    return () => {
      cancelled = true;
      const recorder = recorderRef.current;
      recorderRef.current = null;
      if (recorder && recorder.state !== "inactive") {
        // Unmounting without an explicit send always discards.
        discardRef.current = true;
        try {
          recorder.stop();
        } catch {
          // Already torn down.
        }
      }
      finishedRef.current = true;
      releaseCapture();
    };
  }, [releaseCapture]);

  // Elapsed clock and auto-stop at the hard cap.
  useEffect(() => {
    if (status !== "recording" || paused) return;
    const interval = window.setInterval(() => {
      setElapsed((current) => {
        const next = current + 1;
        elapsedRef.current = next;
        return next;
      });
    }, 1_000);
    return () => window.clearInterval(interval);
  }, [paused, status]);

  useEffect(() => {
    if (elapsed < MAX_RECORDING_SECONDS) return;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, [elapsed]);

  // Sample the analyser into the visible bar strip.
  useEffect(() => {
    if (status !== "recording" || paused) return;
    const interval = window.setInterval(() => {
      const analyser = analyserRef.current;
      if (!analyser) return;
      const samples = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) {
        const centred = (sample - 128) / 128;
        sum += centred * centred;
      }
      const rms = Math.sqrt(sum / samples.length);
      setLevels((current) =>
        [...current, Math.min(1, rms * 3)].slice(-RECORDING_BAR_COUNT),
      );
    }, LEVEL_SAMPLE_MS);
    return () => window.clearInterval(interval);
  }, [paused, status]);

  function togglePause() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    if (recorder.state === "recording") {
      recorder.pause();
      setPaused(true);
    } else if (recorder.state === "paused") {
      recorder.resume();
      setPaused(false);
    }
  }

  function stopRecorder(discard: boolean) {
    discardRef.current = discard;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
      return;
    }
    if (finishedRef.current) return;
    finishedRef.current = true;
    releaseCapture();
    onCancelRef.current();
  }

  if (status === "denied" || status === "unsupported") {
    return (
      <div
        className="flex w-full items-center gap-3 rounded-full border border-border bg-surface-1 px-4 py-2"
        role="alert"
      >
        <span className="min-w-0 flex-1 text-sm text-secondary-foreground" dir="auto">
          {status === "denied" ? copy.denied : copy.unsupported}
        </span>
        <Button
          appearance="ghost"
          aria-label={copy.cancel}
          onClick={onCancel}
          shape="round"
          size="icon-sm"
          variant="secondary"
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center gap-3 rounded-full border border-border bg-surface-1 px-3 py-2">
      <Button
        appearance="ghost"
        aria-label={copy.discard}
        onClick={() => stopRecorder(true)}
        shape="round"
        size="icon-sm"
        title={copy.discard}
        variant="destructive"
      >
        <Trash2 aria-hidden="true" className="size-4" />
      </Button>
      <span
        className={cn(
          "size-2.5 shrink-0 rounded-full bg-destructive",
          !paused && status === "recording" && "motion-safe:animate-pulse",
        )}
        aria-hidden="true"
      />
      <span aria-live="polite" className="shrink-0 text-sm font-medium tabular-nums">
        <span className="sr-only">{status === "starting" ? copy.starting : copy.recording} </span>
        {formatClock(elapsed)}
      </span>
      <div
        aria-hidden="true"
        className="flex min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden"
      >
        {levels.map((level, index) => (
          <span
            className={cn(
              "w-0.5 shrink-0 rounded-full bg-primary/60",
              barHeightClass(level),
            )}
            key={index}
          />
        ))}
      </div>
      <Button
        appearance="ghost"
        aria-label={paused ? copy.resume : copy.pause}
        disabled={status !== "recording"}
        onClick={togglePause}
        shape="round"
        size="icon-sm"
        title={paused ? copy.resume : copy.pause}
        variant="secondary"
      >
        {paused ? (
          <Play aria-hidden="true" className="size-4" />
        ) : (
          <Pause aria-hidden="true" className="size-4" />
        )}
      </Button>
      <Button
        appearance="solid"
        aria-label={copy.send}
        disabled={status !== "recording" || elapsed < 1}
        onClick={() => stopRecorder(false)}
        shape="round"
        size="icon-sm"
        title={copy.send}
        variant="primary"
      >
        <Send aria-hidden="true" className="size-4" />
      </Button>
    </div>
  );
}

/**
 * Playback for an audio file already stored behind the message-bound proxy.
 * Position, duration and seeking are read from the audio element, so nothing on
 * screen is invented except the decorative bar shape.
 */
export function VoiceMessagePlayer({
  file,
  isArabic,
  own,
}: {
  file: MessagingMessageFileDto;
  isArabic: boolean;
  own?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const durationProbeRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);
  const [position, setPosition] = useState(0);
  const [speed, setSpeed] = useState<(typeof PLAYBACK_SPEEDS)[number]>(1);

  const bars = useMemo(
    () => decorativeWaveform(file.id ?? file.url ?? file.name, PLAYBACK_BAR_COUNT),
    [file.id, file.name, file.url],
  );

  const copy = isArabic
    ? {
        pause: "إيقاف الرسالة الصوتية مؤقتًا",
        play: "تشغيل الرسالة الصوتية",
        seek: "الانتقال داخل الرسالة الصوتية",
        speed: (value: number) => `سرعة التشغيل ${value}×`,
        voiceMessage: "رسالة صوتية",
      }
    : {
        pause: "Pause voice message",
        play: "Play voice message",
        seek: "Seek within the voice message",
        speed: (value: number) => `Playback speed ${value}x`,
        voiceMessage: "Voice message",
      };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
  }, [speed]);

  /**
   * MediaRecorder WebM has no duration in its header, so browsers report
   * Infinity until the media is seeked to the end once. Probe once, then rewind.
   */
  function readDuration(audio: HTMLAudioElement) {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDuration(audio.duration);
      return;
    }
    if (durationProbeRef.current) return;
    durationProbeRef.current = true;
    try {
      audio.currentTime = 1e101;
    } catch {
      // Seeking is not always permitted before metadata settles.
    }
  }

  const remaining = duration === null ? null : Math.max(0, duration - position);
  const progress = duration && duration > 0 ? Math.min(1, position / duration) : 0;
  const activeBars = Math.round(progress * bars.length);
  const sizeLabel = formatMessagingFileSize(file.size);

  function seekToRatio(ratio: number) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = Math.min(duration, Math.max(0, ratio * duration));
  }

  function seekKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      audio.currentTime = Math.min(duration, audio.currentTime + 5);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      audio.currentTime = Math.max(0, audio.currentTime - 5);
    }
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }

  return (
    <div className="portal-messaging-voice-message mt-2 flex min-w-56 max-w-80 items-center gap-2.5">
      <audio
        aria-label={`${copy.voiceMessage}: ${file.name}`}
        onDurationChange={(event) => {
          const audio = event.currentTarget;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            setDuration(audio.duration);
            if (durationProbeRef.current) {
              durationProbeRef.current = false;
              audio.currentTime = 0;
            }
          }
        }}
        onEnded={() => {
          setPlaying(false);
          setPosition(0);
        }}
        onLoadedMetadata={(event) => readDuration(event.currentTarget)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(event) => {
          // Ignore the synthetic jump used to force a duration out of a
          // header-less WebM clip.
          if (durationProbeRef.current) return;
          setPosition(event.currentTarget.currentTime);
        }}
        preload="metadata"
        ref={audioRef}
        src={file.url ?? undefined}
      >
        <a href={file.url ?? undefined}>{file.name}</a>
      </audio>
      <Button
        appearance="soft"
        aria-label={playing ? copy.pause : copy.play}
        onClick={togglePlay}
        shape="round"
        size="icon-sm"
        title={playing ? copy.pause : copy.play}
        variant={own ? "secondary" : "primary"}
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-3.5" />
        ) : (
          <Play aria-hidden="true" className="size-3.5" />
        )}
      </Button>
      <button
        aria-label={copy.seek}
        className="flex min-w-0 flex-1 items-center gap-0.5 rounded-md py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          if (rect.width <= 0) return;
          const offset = event.clientX - rect.left;
          const ratio =
            getComputedStyle(event.currentTarget).direction === "rtl"
              ? 1 - offset / rect.width
              : offset / rect.width;
          seekToRatio(ratio);
        }}
        onKeyDown={seekKeyDown}
        title={copy.seek}
        type="button"
      >
        {bars.map((level, index) => (
          <span
            aria-hidden="true"
            className={cn(
              "w-0.5 shrink-0 rounded-full transition-colors",
              barHeightClass(level),
              index < activeBars
                ? own
                  ? "bg-primary-foreground"
                  : "bg-primary"
                : own
                  ? "bg-primary-foreground/40"
                  : "bg-primary/30",
            )}
            key={index}
          />
        ))}
      </button>
      <span className="shrink-0 text-xs tabular-nums opacity-80">
        {remaining === null ? (sizeLabel ?? "--:--") : formatClock(remaining)}
      </span>
      <button
        aria-label={copy.speed(speed)}
        className={cn(
          "shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors",
          own
            ? "bg-primary-foreground/15 hover:bg-primary-foreground/25"
            : "bg-primary/10 hover:bg-primary/20",
        )}
        onClick={() =>
          setSpeed(
            PLAYBACK_SPEEDS[
              (PLAYBACK_SPEEDS.indexOf(speed) + 1) % PLAYBACK_SPEEDS.length
            ],
          )
        }
        type="button"
      >
        {speed}x
      </button>
    </div>
  );
}
