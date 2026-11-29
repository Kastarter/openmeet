"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import {
  Badge,
  Button,
  Dialog,
  Select,
  SelectItem,
  Separator,
  Switch,
  Tooltip,
} from "@openmeet/ui";
import {
  Mic,
  MicOff,
  Sparkles,
  Video,
  VideoOff,
  Volume2,
} from "lucide-react";

import { MeetingBackgroundPicker } from "@/components/meeting-background-picker";
import {
  MEDIA_PREFERENCE_KEYS,
  readStoredPreference,
  resolveDeviceSelection,
  writeStoredPreference,
} from "@/components/settings/media-preferences";

/** Device choices by label; the call resolves them to device ids on connect. */
export interface MeetingDeviceLabels {
  audioInput?: string;
  audioOutput?: string;
  videoInput?: string;
}

export interface MeetingPrejoinSettings {
  devices: MeetingDeviceLabels;
  noiseSuppression: boolean;
  startWithAudioMuted: boolean;
  startWithVideoMuted: boolean;
}

interface DeviceOption {
  deviceId: string;
  label: string;
}

interface MeetingPrejoinProps {
  displayName: string;
  durationMinutes: number | null;
  /**
   * When set, a completed join is stored for this meeting slug so the room's own
   * pre-join can be skipped once (see MEETING_PREJOIN_HANDOFF_KEY).
   */
  handoffSlug?: string | null;
  initialAudioMuted: boolean;
  initialVideoMuted: boolean;
  /** Renders the "Joining as guest" badge next to the meeting title. */
  isGuest?: boolean;
  joinLabel?: string;
  meetingTitle: string;
  onCancel: () => void;
  onJoin: (settings: MeetingPrejoinSettings) => void | Promise<void>;
  organizerName: string;
  preferredLanguage?: "ar" | "en";
  scheduledAt: string | null;
}

const NOISE_SUPPRESSION_STORAGE_KEY = "openmeet-connect-noise-suppression";
/**
 * A join completed on /join hands its device choices to the room so the room
 * shell's own pre-join does not ask the same questions twice. The handoff is
 * single-use and short lived, so a later direct visit to /m/<slug> still shows
 * the pre-join.
 */
const MEETING_PREJOIN_HANDOFF_KEY = "openmeet-connect-prejoin-handoff";
const HANDOFF_MAX_AGE_MS = 2 * 60 * 1000;
const LEVEL_BAR_COUNT = 15;
const NO_DEVICE_VALUE = "__default__";
const LEVEL_BAR_HEIGHTS = ["h-2", "h-3", "h-3.5", "h-4", "h-5"] as const;
const COMPACT_BAR_HEIGHTS = ["h-1.5", "h-2", "h-2.5", "h-3"] as const;

interface PrejoinHandoff {
  savedAt: number;
  settings: MeetingPrejoinSettings;
  slug: string;
}

function readHandoff(): PrejoinHandoff | null {
  try {
    const raw = window.sessionStorage.getItem(MEETING_PREJOIN_HANDOFF_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed
      || typeof parsed !== "object"
      || !("slug" in parsed)
      || !("savedAt" in parsed)
      || !("settings" in parsed)
      || typeof parsed.slug !== "string"
      || typeof parsed.savedAt !== "number"
      || !parsed.settings
      || typeof parsed.settings !== "object"
    ) {
      return null;
    }

    return parsed as PrejoinHandoff;
  } catch {
    return null;
  }
}

/**
 * Restart the handoff's clock. The waiting room calls this on admission: a
 * guest can wait longer than HANDOFF_MAX_AGE_MS and must not then be shown the
 * pre-join a second time.
 */
export function refreshPrejoinHandoff(slug: string) {
  const handoff = readHandoff();
  if (!handoff || handoff.slug !== slug) {
    return;
  }
  try {
    window.sessionStorage.setItem(
      MEETING_PREJOIN_HANDOFF_KEY,
      JSON.stringify({ ...handoff, savedAt: Date.now() } satisfies PrejoinHandoff),
    );
  } catch {
    // Storage is optional for the pre-join handoff.
  }
}

function clearHandoff() {
  try {
    window.sessionStorage.removeItem(MEETING_PREJOIN_HANDOFF_KEY);
  } catch {
    // Storage is optional for the pre-join handoff.
  }
}

function currentRoomSlug() {
  const match = window.location.pathname.match(/^\/m\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return initials || "?";
}

function toDeviceOptions(devices: MediaDeviceInfo[], kind: MediaDeviceKind) {
  return devices
    .filter((device) => device.kind === kind)
    .map((device, index) => ({
      deviceId: device.deviceId,
      label:
        device.label ||
        `${kind === "audioinput" ? "Microphone" : kind === "videoinput" ? "Camera" : "Speaker"} ${index + 1}`,
    }));
}

function selectedLabel(options: DeviceOption[], deviceId: string) {
  return options.find((option) => option.deviceId === deviceId)?.label;
}

function subscribeToNothing() {
  return () => undefined;
}

/**
 * The start time in the viewer's own zone and locale ("9:00 PM"). The server
 * knows neither, so it renders nothing and the time appears after hydration;
 * formatting it on the server produced a different string (zone and locale)
 * and a hydration mismatch on every scheduled meeting.
 */
function useLocalStartTime(scheduledAt: string | null | undefined) {
  return useSyncExternalStore(
    subscribeToNothing,
    () => {
      if (!scheduledAt) return null;
      const date = new Date(scheduledAt);
      return Number.isFinite(date.getTime())
        ? new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { hour: "numeric", minute: "2-digit" }).format(date)
        : null;
    },
    () => null,
  );
}

function getMeetingMeta({
  durationMinutes,
  organizerName,
  startTime,
}: Pick<MeetingPrejoinProps, "durationMinutes" | "organizerName"> & { startTime: string | null }) {
  const parts: string[] = [];

  if (startTime) {
    parts.push(startTime);
  }

  if (durationMinutes && durationMinutes > 0) {
    parts.push(`${durationMinutes} ${durationMinutes === 1 ? "minute" : "minutes"}`);
  }

  if (organizerName.trim()) {
    parts.push(`Hosted by ${organizerName.trim()}`);
  }

  return parts.join(" · ");
}

function LevelBars({ level, compact = false }: { level: number; compact?: boolean }) {
  const count = compact ? 4 : LEVEL_BAR_COUNT;
  const heights = compact ? COMPACT_BAR_HEIGHTS : LEVEL_BAR_HEIGHTS;

  return (
    <span
      aria-label="Microphone level"
      className={compact ? "flex h-4 items-end gap-0.5" : "flex h-7 items-end gap-1"}
      role="img"
    >
      {Array.from({ length: count }, (_, index) => {
        const threshold = (index + 1) / count;
        const active = level >= threshold * 0.76;

        return (
          <span
            aria-hidden="true"
            className={`rounded-full transition-colors ${compact ? "w-[3px]" : "w-[5px]"} ${
              heights[index % heights.length]
            } ${active ? "bg-green-300" : "bg-green-200/30"}`}
            key={index}
          />
        );
      })}
    </span>
  );
}

function DeviceSelect({
  ariaLabel,
  emptyLabel,
  icon,
  onValueChange,
  options,
  value,
}: {
  ariaLabel: string;
  emptyLabel: string;
  icon: React.ReactNode;
  onValueChange: (value: string) => void;
  options: DeviceOption[];
  value: string;
}) {
  const hasOptions = options.length > 0;

  return (
    <Select
      aria-label={ariaLabel}
      disabled={!hasOptions}
      onValueChange={(next) => {
        if (next !== NO_DEVICE_VALUE) {
          onValueChange(next);
        }
      }}
      placeholder={emptyLabel}
      size="md"
      value={hasOptions ? value || options[0]!.deviceId : NO_DEVICE_VALUE}
    >
      {hasOptions ? (
        options.map((device) => (
          <SelectItem key={device.deviceId} value={device.deviceId}>
            {icon}
            {device.label}
          </SelectItem>
        ))
      ) : (
        <SelectItem value={NO_DEVICE_VALUE}>
          {icon}
          {emptyLabel}
        </SelectItem>
      )}
    </Select>
  );
}

function PreviewControl({
  active,
  destructive,
  label,
  onClick,
  pressed,
  children,
}: {
  active?: boolean;
  children: React.ReactNode;
  destructive?: boolean;
  label: string;
  onClick: () => void;
  pressed?: boolean;
}) {
  return (
    <Tooltip
      content={label}
      position="top"
      trigger={
        <Button
          appearance="outline"
          aria-label={label}
          aria-pressed={pressed}
          className={destructive ? "text-warning" : active ? "text-primary" : undefined}
          iconOnly
          onClick={onClick}
          shape="round"
          size="icon-lg"
          type="button"
          variant="secondary"
        >
          {children}
        </Button>
      }
    />
  );
}

export function MeetingPrejoin({
  displayName,
  durationMinutes,
  handoffSlug = null,
  initialAudioMuted,
  initialVideoMuted,
  isGuest = false,
  joinLabel = "Join now",
  meetingTitle,
  onCancel,
  onJoin,
  organizerName,
  preferredLanguage = "en",
  scheduledAt,
}: MeetingPrejoinProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const handoffCheckedRef = useRef(false);
  const [audioInputs, setAudioInputs] = useState<DeviceOption[]>([]);
  const [videoInputs, setVideoInputs] = useState<DeviceOption[]>([]);
  const [audioOutputs, setAudioOutputs] = useState<DeviceOption[]>([]);
  const [selectedAudioInput, setSelectedAudioInput] = useState("");
  const [selectedVideoInput, setSelectedVideoInput] = useState("");
  const [selectedAudioOutput, setSelectedAudioOutput] = useState("");
  const [isAudioMuted, setIsAudioMuted] = useState(initialAudioMuted);
  const [isVideoMuted, setIsVideoMuted] = useState(initialVideoMuted);
  const [noiseSuppression, setNoiseSuppression] = useState(true);
  const [permissionHint, setPermissionHint] = useState("");
  const [permissionState, setPermissionState] = useState<
    "denied" | "granted" | "prompt" | "unknown"
  >("unknown");
  const [permissionPromptDismissed, setPermissionPromptDismissed] = useState(false);
  const [speakerStatus, setSpeakerStatus] = useState("Test speaker");
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [level, setLevel] = useState(0);
  const [hasCameraPreview, setHasCameraPreview] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isSkippingForHandoff, setIsSkippingForHandoff] = useState(false);
  // Browser-only capability: false during server render and hydration, so
  // both render the same markup, then the real value after hydration.
  const supportsSpeakerTest = useSyncExternalStore(
    subscribeToNothing,
    () => typeof AudioContext !== "undefined" && "setSinkId" in AudioContext.prototype,
    () => false,
  );
  const startTime = useLocalStartTime(scheduledAt);
  const meta = useMemo(
    () => getMeetingMeta({ durationMinutes, organizerName, startTime }),
    [durationMinutes, organizerName, startTime],
  );
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  const stopPreview = useCallback(() => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    sourceRef.current?.disconnect();
    sourceRef.current = null;
    analyserRef.current?.disconnect();
    analyserRef.current = null;

    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== "closed") {
      void context.close().catch(() => undefined);
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setLevel(0);
    setHasCameraPreview(false);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const nextAudioInputs = toDeviceOptions(devices, "audioinput");
      const nextVideoInputs = toDeviceOptions(devices, "videoinput");
      const nextAudioOutputs = toDeviceOptions(devices, "audiooutput");
      setAudioInputs(nextAudioInputs);
      setVideoInputs(nextVideoInputs);
      setAudioOutputs(nextAudioOutputs);
      // Precedence: a choice already made in this prejoin wins, then the
      // device saved in Settings > Audio & Video, then the first device.
      // Without the middle step the Settings choice silently never applies.
      setSelectedAudioInput((current) =>
        nextAudioInputs.some((device) => device.deviceId === current)
          ? current
          : resolveDeviceSelection(
              nextAudioInputs,
              readStoredPreference(MEDIA_PREFERENCE_KEYS.audioInput),
            ),
      );
      setSelectedVideoInput((current) =>
        nextVideoInputs.some((device) => device.deviceId === current)
          ? current
          : resolveDeviceSelection(
              nextVideoInputs,
              readStoredPreference(MEDIA_PREFERENCE_KEYS.videoInput),
            ),
      );
      setSelectedAudioOutput((current) =>
        nextAudioOutputs.some((device) => device.deviceId === current)
          ? current
          : resolveDeviceSelection(
              nextAudioOutputs,
              readStoredPreference(MEDIA_PREFERENCE_KEYS.audioOutput),
            ),
      );
    } catch {
      // An unavailable device list should not stop a participant from joining.
    }
  }, []);

  // A join completed on /join carries the participant's answers into the room so
  // the room shell's pre-join does not repeat them. Runs before the preview so a
  // skipped pre-join never opens the camera twice.
  useEffect(() => {
    if (handoffCheckedRef.current) {
      return;
    }
    handoffCheckedRef.current = true;

    if (handoffSlug) {
      return;
    }

    const slug = currentRoomSlug();
    if (!slug) {
      return;
    }

    const handoff = readHandoff();
    if (!handoff || handoff.slug !== slug) {
      return;
    }

    clearHandoff();
    if (Date.now() - handoff.savedAt > HANDOFF_MAX_AGE_MS) {
      return;
    }

    const { settings } = handoff;
    void Promise.resolve()
      .then(() => {
        setIsSkippingForHandoff(true);
        return onJoin(settings);
      })
      .catch(() => {
        setIsSkippingForHandoff(false);
      });
  }, [handoffSlug, onJoin]);

  useEffect(() => {
    // Device enumeration is an external system read; the state it produces
    // exists only to render the device lists.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshDevices();
    navigator.mediaDevices?.addEventListener?.("devicechange", refreshDevices);

    return () => {
      navigator.mediaDevices?.removeEventListener?.("devicechange", refreshDevices);
    };
  }, [refreshDevices]);

  // Real permission state drives the banner: the browser prompt is the only
  // thing that can actually grant access, so the banner explains it rather than
  // imitating it.
  useEffect(() => {
    let cancelled = false;

    async function readPermissions() {
      const permissions = navigator.permissions;
      if (!permissions?.query) {
        return;
      }

      try {
        const results = await Promise.all([
          permissions.query({ name: "camera" as PermissionName }),
          permissions.query({ name: "microphone" as PermissionName }),
        ]);

        if (cancelled) {
          return;
        }

        const states = results.map((result) => result.state);
        setPermissionState(
          states.includes("denied")
            ? "denied"
            : states.every((state) => state === "granted")
              ? "granted"
              : "prompt",
        );
      } catch {
        // Some browsers do not expose camera/microphone permission descriptors.
      }
    }

    void readPermissions();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (isSkippingForHandoff) {
      return () => undefined;
    }

    let cancelled = false;
    const shouldRequestAudio = !isAudioMuted;
    const shouldRequestVideo = !isVideoMuted;

    // Tearing the previous capture graph down is the external-system cleanup
    // this effect exists for; the state reset is part of that teardown.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    stopPreview();
    if (!shouldRequestAudio && !shouldRequestVideo) {
      setPermissionHint("");
      return () => undefined;
    }

    async function startPreview() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: shouldRequestAudio
            ? selectedAudioInput
              ? { deviceId: { exact: selectedAudioInput } }
              : true
            : false,
          video: shouldRequestVideo
            ? selectedVideoInput
              ? { deviceId: { exact: selectedVideoInput } }
              : true
            : false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        setPermissionHint("");
        setPermissionState("granted");
        const hasVideoTrack = stream.getVideoTracks().length > 0;
        setHasCameraPreview(hasVideoTrack);
        if (videoRef.current && hasVideoTrack) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }

        const audioTrack = stream.getAudioTracks()[0];
        if (audioTrack && typeof AudioContext !== "undefined") {
          const context = new AudioContext();
          const analyser = context.createAnalyser();
          analyser.fftSize = 256;
          const source = context.createMediaStreamSource(new MediaStream([audioTrack]));
          source.connect(analyser);
          audioContextRef.current = context;
          analyserRef.current = analyser;
          sourceRef.current = source;
          const samples = new Uint8Array(analyser.fftSize);

          const sampleLevel = () => {
            if (cancelled || analyserRef.current !== analyser) {
              return;
            }

            analyser.getByteTimeDomainData(samples);
            let sum = 0;
            for (const value of samples) {
              const normalized = (value - 128) / 128;
              sum += normalized * normalized;
            }
            setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4.5));
            animationFrameRef.current = window.requestAnimationFrame(sampleLevel);
          };

          animationFrameRef.current = window.requestAnimationFrame(sampleLevel);
        }

        void refreshDevices();
      } catch (error) {
        if (cancelled) {
          return;
        }

        const name = error instanceof DOMException ? error.name : "";
        const blocked = name === "NotAllowedError" || name === "SecurityError";
        if (blocked) {
          setPermissionState("denied");
        }
        setPermissionHint(
          blocked
            ? "Camera or microphone access is off. You can still join using your initials."
            : "Your selected media device is unavailable. You can still join without it.",
        );
      }
    }

    void startPreview();
    return () => {
      cancelled = true;
      stopPreview();
    };
  }, [
    isAudioMuted,
    isSkippingForHandoff,
    isVideoMuted,
    refreshDevices,
    selectedAudioInput,
    selectedVideoInput,
    stopPreview,
  ]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NOISE_SUPPRESSION_STORAGE_KEY);
      if (saved === "false") {
        // Hydrating a browser-only preference cannot happen during render.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setNoiseSuppression(false);
      }
    } catch {
      // Storage can be blocked without affecting the pre-join form.
    }
  }, []);

  useEffect(() => stopPreview, [stopPreview]);

  function currentSettings(): MeetingPrejoinSettings {
    return {
      devices: {
        audioInput: selectedLabel(audioInputs, selectedAudioInput),
        audioOutput: selectedLabel(audioOutputs, selectedAudioOutput),
        videoInput: selectedLabel(videoInputs, selectedVideoInput),
      },
      noiseSuppression,
      startWithAudioMuted: isAudioMuted,
      startWithVideoMuted: isVideoMuted,
    };
  }

  async function handleJoin() {
    if (isJoining) {
      return;
    }

    setIsJoining(true);
    const settings = currentSettings();
    stopPreview();

    if (handoffSlug) {
      try {
        window.sessionStorage.setItem(
          MEETING_PREJOIN_HANDOFF_KEY,
          JSON.stringify({
            savedAt: Date.now(),
            settings,
            slug: handoffSlug,
          } satisfies PrejoinHandoff),
        );
      } catch {
        // Without storage the room simply asks again — never block the join.
      }
    }

    try {
      await onJoin(settings);
    } catch {
      setIsJoining(false);
      if (handoffSlug) {
        clearHandoff();
      }
      setPermissionHint("Could not start the meeting. Please try again.");
    }
  }

  async function requestPermissions() {
    setPermissionPromptDismissed(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      stream.getTracks().forEach((track) => track.stop());
      setPermissionState("granted");
      setIsAudioMuted(initialAudioMuted);
      setIsVideoMuted(initialVideoMuted);
      void refreshDevices();
    } catch {
      setPermissionState("denied");
      setPermissionHint(
        "Camera or microphone access is off. You can still join using your initials.",
      );
    }
  }

  function continueWithoutDevices() {
    setPermissionPromptDismissed(true);
    setIsAudioMuted(true);
    setIsVideoMuted(true);
  }

  async function testSpeaker() {
    if (!supportsSpeakerTest) {
      return;
    }

    type SinkAudioContext = AudioContext & {
      setSinkId?: (sinkId: string) => Promise<void>;
    };
    const context = new AudioContext() as SinkAudioContext;

    try {
      if (selectedAudioOutput && context.setSinkId) {
        await context.setSinkId(selectedAudioOutput);
      }
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.3);
      setSpeakerStatus("Test sound played");
      window.setTimeout(() => void context.close().catch(() => undefined), 360);
    } catch {
      void context.close().catch(() => undefined);
      setSpeakerStatus("Test speaker");
      setPermissionHint("The selected speaker could not play a test sound.");
    }
  }

  function toggleNoiseSuppression(next: boolean) {
    setNoiseSuppression(next);
    try {
      window.localStorage.setItem(NOISE_SUPPRESSION_STORAGE_KEY, String(next));
    } catch {
      // Storage is optional for this preference.
    }
  }

  const cameraIsLive = !isVideoMuted && hasCameraPreview;
  const showPermissionPrompt =
    !permissionPromptDismissed &&
    !isSkippingForHandoff &&
    (permissionState === "prompt" || permissionState === "denied") &&
    (!isAudioMuted || !isVideoMuted);

  if (isSkippingForHandoff) {
    return (
      <main className="grid min-h-dvh place-items-center bg-background px-4 py-6">
        <p className="text-sm text-secondary-foreground" role="status">
          Joining {meetingTitle}…
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-background px-4 py-6 sm:px-6 lg:grid lg:place-items-center lg:p-10">
      {showPermissionPrompt ? (
        <div
          aria-label="Camera and microphone permission"
          // Phones: in the page flow above the card, so it never covers the
          // preview. Wider screens: floats at the top as before.
          className="mb-3 flex justify-center sm:fixed sm:inset-x-0 sm:top-0 sm:z-50 sm:mb-0 sm:px-4 sm:pt-3"
          role="alertdialog"
        >
          <div className="flex w-full max-w-md items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-xl">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              <Video aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                {permissionState === "denied"
                  ? "Camera and microphone access is blocked"
                  : "OpenMeet needs your microphone and camera"}
              </p>
              <p className="mt-0.5 text-xs text-secondary-foreground">
                {permissionState === "denied"
                  ? "Re-enable access in your browser's site settings, or join with audio and video off."
                  : "Allow access so the people in this meeting can see and hear you."}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {permissionState === "denied" ? null : (
                  <Button
                    appearance="solid"
                    onClick={() => void requestPermissions()}
                    size="sm"
                    type="button"
                    variant="primary"
                  >
                    Allow
                  </Button>
                )}
                <Button
                  appearance="ghost"
                  onClick={continueWithoutDevices}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  Continue without
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <section
        aria-label="Join meeting"
        className="mx-auto grid w-full max-w-6xl overflow-clip rounded-3xl border border-border bg-card shadow-2xl lg:grid-cols-[minmax(0,1.07fr)_minmax(360px,0.93fr)]"
      >
        <div className="border-b border-border p-4 sm:p-6 lg:border-b-0 lg:border-r lg:p-8">
          <div className="relative isolate aspect-video overflow-hidden rounded-2xl bg-neutral-900 sm:min-h-[270px] shadow-inner">
            <video
              aria-label="Camera preview"
              autoPlay
              className={`absolute inset-0 h-full w-full scale-x-[-1] object-cover transition-opacity ${cameraIsLive ? "opacity-100" : "opacity-0"}`}
              muted
              playsInline
              ref={videoRef}
            />
            {!cameraIsLive ? (
              <div className="absolute inset-0 grid place-items-center">
                <span className="grid size-24 place-items-center rounded-3xl border border-white/25 bg-white/15 text-3xl font-semibold tracking-wide text-white shadow-lg backdrop-blur-sm">
                  {initials}
                </span>
              </div>
            ) : null}
            <div className="absolute bottom-3 left-3 flex min-h-11 max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 text-sm font-medium text-white shadow-lg backdrop-blur-md">
              <span className="truncate">{displayName}</span>
              {isAudioMuted ? (
                <MicOff aria-label="Microphone muted" className="size-4 shrink-0" />
              ) : (
                <LevelBars compact level={level} />
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <PreviewControl
              destructive={isAudioMuted}
              label={isAudioMuted ? "Turn microphone on" : "Turn microphone off"}
              onClick={() => setIsAudioMuted((muted) => !muted)}
              pressed={isAudioMuted}
            >
              {isAudioMuted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </PreviewControl>
            <PreviewControl
              destructive={isVideoMuted}
              label={isVideoMuted ? "Turn camera on" : "Turn camera off"}
              onClick={() => setIsVideoMuted((muted) => !muted)}
              pressed={isVideoMuted}
            >
              {isVideoMuted ? <VideoOff className="size-5" /> : <Video className="size-5" />}
            </PreviewControl>
          </div>
          {permissionHint ? (
            <p
              className="mx-auto mt-4 max-w-md text-center text-sm leading-5 text-secondary-foreground"
              role="status"
            >
              {permissionHint}
            </p>
          ) : null}
        </div>

        <div
          className="flex min-w-0 flex-col p-5 sm:p-7 lg:p-8"
          id="prejoin-device-settings"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              OpenMeet
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {meetingTitle}
              </h1>
              {isGuest ? (
                <Badge color="secondary" size="sm" variant="soft">
                  Joining as guest
                </Badge>
              ) : null}
            </div>
            {meta ? <p className="mt-2 text-sm text-secondary-foreground">{meta}</p> : null}
          </div>

          <Separator className="my-6" />

          <div className="grid gap-5">
            <div className="grid gap-2">
              <span className="text-sm font-semibold text-foreground">Microphone</span>
              <DeviceSelect
                ariaLabel="Microphone"
                emptyLabel="Default microphone"
                icon={<Mic className="size-4" />}
                onValueChange={(value) => {
                  setSelectedAudioInput(value);
                  writeStoredPreference(MEDIA_PREFERENCE_KEYS.audioInput, value);
                }}
                options={audioInputs}
                value={selectedAudioInput}
              />
              <span aria-hidden="true" className="flex h-7 items-end">
                <LevelBars level={isAudioMuted ? 0 : level} />
              </span>
            </div>

            <div className="grid gap-2">
              <span className="flex items-center justify-between gap-3 text-sm font-semibold text-foreground">
                Camera
                <span className={isVideoMuted ? "text-warning" : "text-success"}>
                  {isVideoMuted ? "Off" : "On"}
                </span>
              </span>
              <DeviceSelect
                ariaLabel="Camera"
                emptyLabel="Default camera"
                icon={<Video className="size-4" />}
                onValueChange={(value) => {
                  setSelectedVideoInput(value);
                  writeStoredPreference(MEDIA_PREFERENCE_KEYS.videoInput, value);
                }}
                options={videoInputs}
                value={selectedVideoInput}
              />
            </div>

            <div className="grid gap-2">
              <span className="flex items-center justify-between gap-3 text-sm font-semibold text-foreground">
                Speaker
                {supportsSpeakerTest ? (
                  <Button
                    appearance="link"
                    onClick={() => void testSpeaker()}
                    size="sm"
                    startIcon={<Volume2 className="size-3.5" />}
                    type="button"
                    variant="primary"
                  >
                    {speakerStatus}
                  </Button>
                ) : null}
              </span>
              <DeviceSelect
                ariaLabel="Speaker"
                emptyLabel="Default speaker"
                icon={<Volume2 className="size-4" />}
                onValueChange={(value) => {
                  setSelectedAudioOutput(value);
                  writeStoredPreference(MEDIA_PREFERENCE_KEYS.audioOutput, value);
                }}
                options={audioOutputs}
                value={selectedAudioOutput}
              />
              <span aria-live="polite" className="sr-only">
                {speakerStatus}
              </span>
            </div>

            <div className="flex min-h-11 items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-foreground">Noise suppression</p>
                <p className="mt-0.5 text-xs text-secondary-foreground">
                  Reduce steady background noise
                </p>
              </div>
              <Switch
                aria-label="Noise suppression"
                checked={noiseSuppression}
                onCheckedChange={toggleNoiseSuppression}
              />
            </div>

            <Button
              appearance="outline"
              className="justify-center"
              onClick={() => setEffectsOpen(true)}
              size="md"
              startIcon={<Sparkles className="size-4" />}
              type="button"
              variant="secondary"
            >
              Background &amp; effects
            </Button>
          </div>

          {/* On phones the device settings push Join below the fold; keep the
              actions pinned to the bottom of the screen instead. */}
          <div className="mt-7 grid gap-2 max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:-mx-5 max-sm:-mb-5 max-sm:border-t max-sm:border-border max-sm:px-5 max-sm:pt-3 max-sm:pb-[max(12px,env(safe-area-inset-bottom))] max-sm:[background:linear-gradient(var(--card),var(--card)),var(--background)]">
            <Button
              appearance="solid"
              className="w-full"
              disabled={isJoining}
              loading={isJoining}
              onClick={() => void handleJoin()}
              size="lg"
              startIcon={isJoining ? undefined : <Video className="size-4" />}
              type="button"
              variant="primary"
            >
              {isJoining ? "Joining…" : joinLabel}
            </Button>
            <Button
              appearance="ghost"
              className="w-full"
              onClick={onCancel}
              size="md"
              type="button"
              variant="secondary"
            >
              Cancel
            </Button>
          </div>
        </div>
      </section>

      <Dialog onOpenChange={setEffectsOpen} open={effectsOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Popup size="md">
            <Dialog.Header>
              <Dialog.Title>Background &amp; effects</Dialog.Title>
              <Dialog.Description>
                Create and manage your personal backgrounds.
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Body>
              <MeetingBackgroundPicker preferredLanguage={preferredLanguage} />
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close
                render={
                  <Button appearance="solid" size="md" type="button" variant="primary">
                    Done
                  </Button>
                }
              />
            </Dialog.Footer>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog>
    </main>
  );
}
