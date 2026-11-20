"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Maximize2,
  PhoneOff,
} from "lucide-react";
import { BrandSymbol } from "@/components/brand-logo";
import {
  useLiveCaptions,
  type LiveCaptionsController,
} from "@/components/live-captions-card";
import {
  getMeetingHeartbeatDelay,
  MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS,
} from "@/lib/meeting-heartbeat.mjs";
import {
  rememberMeetingConnectionQuality,
  type MeetingConnectionQuality,
} from "@/lib/meeting-feedback";

interface JitsiExternalApiOptions {
  configOverwrite?: Record<string, unknown>;
  devices?: {
    audioInput?: string;
    audioOutput?: string;
    videoInput?: string;
  };
  height: string;
  interfaceConfigOverwrite?: Record<string, unknown>;
  jwt: string;
  parentNode: HTMLElement;
  roomName: string;
  userInfo: {
    displayName: string;
    email: string;
  };
  width: string;
}

type JitsiExternalApiConstructor = new (
  domain: string,
  options: JitsiExternalApiOptions,
) => JitsiApiInstance;

declare global {
  interface OpenMeetJitsiApi {
    addListener?: (eventName: string, listener: (...args: unknown[]) => void) => void;
  dispose?: () => void;
  executeCommand?: (command: string, ...args: unknown[]) => void;
  getConnectionStats?: () => Promise<JitsiConnectionStats | null | undefined>;
  getNumberOfParticipants?: () => number | Promise<number>;
  getSupportedEvents?: () => string[];
    removeListener?: (eventName: string, listener: (...args: unknown[]) => void) => void;
  }

  interface Window {
    __openMeetJitsiApi?: OpenMeetJitsiApi;
    __openMeetRecordingStatus?: RecordingStatus;
    JitsiMeetExternalAPI?: JitsiExternalApiConstructor;
  }
}

interface JitsiApiInstance extends OpenMeetJitsiApi {
  dispose: () => void;
}

export interface CallSessionConfig {
  aiNotesDefaultEnabled: boolean;
  canPublishCaptions: boolean;
  canRecord: boolean;
  captionToken: string;
  captionSourceLanguage: "ar" | "en";
  captionTargetLanguage: "ar" | "en";
  captionUiLanguage: "ar" | "en";
  devices: {
    audioInput?: string;
    audioOutput?: string;
    videoInput?: string;
  };
  displayName: string;
  email: string;
  isHost: boolean;
  jitsiBaseUrl: string;
  jwt: string;
  lobbyEnabled: boolean;
  meetingId: string;
  meetingPath: string;
  meetingType: "regular" | "webinar";
  noiseSuppression: boolean;
  organizerName: string;
  recordingDefaultEnabled: boolean;
  roomName: string;
  startWithAudioMuted: boolean;
  startWithVideoMuted: boolean;
  title: string;
  userId: string;
}

type CallStatus = "idle" | "loading" | "ready" | "error";
type CallViewMode = "room" | "minimized";
export type CallConnectionState = "connected" | "reconnecting" | "failed";
export type RecordingStatus = "failed" | "idle" | "recording" | "starting" | "stopping";

interface EndCallOptions {
  navigateHome?: boolean;
  navigateTo?: string;
  normalEndForAll?: boolean;
  sendHangup?: boolean;
}

interface RecordingStatusChangedEvent {
  error?: string;
  mode?: string;
  on?: boolean;
}

interface JitsiConnectionStats {
  connectionQuality?: number;
  iceConnected?: boolean;
}

interface JitsiErrorOccurredEvent {
  code?: unknown;
  details?: unknown;
  isFatal?: boolean;
  message?: string;
  name?: string;
  type?: "CONFIG" | "CONNECTION" | "CONFERENCE" | string;
}

interface JitsiPeerConnectionFailureEvent {
  isP2P?: boolean;
  wasConnected?: boolean;
}

interface JitsiToolbarButtonClickedEvent {
  key?: unknown;
  preventExecution?: unknown;
}

interface JitsiParticipantEvent {
  displayName?: unknown;
  email?: unknown;
  formattedDisplayName?: unknown;
  id?: unknown;
}

interface AckResolverRef {
  current: (() => void) | null;
}

export interface CallConnectionFailure {
  code: string;
  connectionQuality?: MeetingConnectionQuality;
  occurredAt: string;
  phase: "runtime" | "startup" | "termination";
  recordingActive?: boolean;
}

export interface ParticipantPresenceNotice {
  id: number;
  message: string;
}

export interface JitsiLobbyParticipant {
  email: string;
  id: string;
  name: string;
}

interface CallSessionContextValue {
  answerLobbyParticipant: (participantId: string, approved: boolean) => boolean;
  connectionFailure: CallConnectionFailure | null;
  connectionState: CallConnectionState;
  elapsedSeconds: number;
  endCall: (options?: EndCallOptions) => void;
  hasJoined: boolean;
  isCameraOff: boolean;
  isMuted: boolean;
  isPoorConnectionQuality: boolean;
  liveCaptions: LiveCaptionsController;
  lobbyKnockingParticipants: JitsiLobbyParticipant[];
  minimizeCall: () => void;
  participantCount: number;
  participantPresenceNotice: ParticipantPresenceNotice | null;
  registerEndCallCleanup: (cleanup: () => void) => () => void;
  registerStageTarget: (node: HTMLElement | null) => () => void;
  recordingError: string | null;
  recordingStatus: RecordingStatus;
  retrySession: () => boolean;
  returnToCall: () => void;
  session: CallSessionConfig | null;
  setLobbyEnabled: (enabled: boolean) => boolean;
  startRecording: () => void;
  startSession: (config: CallSessionConfig) => void;
  status: CallStatus;
  toggleAudio: () => void;
  toggleParticipantsPane: () => void;
  toggleRaiseHand: () => void;
  toggleScreenShare: () => void;
  toggleVideo: () => void;
  openVirtualBackgroundDialog: () => boolean;
  setVirtualBackground: (backgroundImage: string) => boolean;
  viewMode: CallViewMode;
}

const API_LOAD_TIMEOUT_MS = 8000;
const AUTO_RECORDING_START_DELAY_MS = 1800;
const RECORDING_STOP_ACK_TIMEOUT_MS = 4000;
const HANGUP_READY_TIMEOUT_MS = 1500;
const CONNECTION_STATS_POLL_INTERVAL_MS = 5000;
const END_FOR_ALL_STATUS_TIMEOUT_MS = 1500;
const JITSI_FAILURE_CODE_MAX_LENGTH = 64;
const JITSI_FAILURE_CODE_SOURCE_MAX_LENGTH = 256;
const JITSI_FAILURE_CODE_DISALLOWED_CHARACTERS = /[^A-Z0-9_.-]+/g;
const JITSI_EMBED_START_FAILED = "JITSI_EMBED_START_FAILED";
const JITSI_RUNTIME_FATAL = "JITSI_RUNTIME_FATAL";
const JITSI_CONFERENCE_FAILED = "JITSI_CONFERENCE_FAILED";
const JITSI_UNEXPECTED_TERMINATION = "JITSI_UNEXPECTED_TERMINATION";
const PARTICIPANT_PRESENCE_BURST_MS = 2400;
// Jitsi exposes the score but no official poor/good cutoff. These are OpenMeet product thresholds.
const POOR_CONNECTION_QUALITY_ENTER_THRESHOLD = 50;
const POOR_CONNECTION_QUALITY_CLEAR_THRESHOLD = 65;
const SCREEN_SHARE_DESKTOP_MIN_WIDTH = 641;
const MINI_WIDGET_WIDTH = 360;
const MINI_WIDGET_HEIGHT = 196;
const MINI_WIDGET_MARGIN = 16;
export const RECORDING_AVAILABLE =
  process.env.NEXT_PUBLIC_RECORDING_AVAILABLE === "true";
// The Jitsi whiteboard needs a reachable Excalidraw collab backend (see infra/SETUP.md).
// Without it the button opens onto a dead socket, so it stays off until infra is wired.
export const WHITEBOARD_AVAILABLE =
  process.env.NEXT_PUBLIC_WHITEBOARD_AVAILABLE === "true";

let jitsiApiScriptPromise: Promise<void> | null = null;

const CallSessionContext = createContext<CallSessionContextValue | null>(null);

function loadJitsiApi(scriptUrl: string) {
  if (window.JitsiMeetExternalAPI) {
    return Promise.resolve();
  }

  if (jitsiApiScriptPromise) {
    return jitsiApiScriptPromise;
  }

  jitsiApiScriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${scriptUrl}"]`,
    );

    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = scriptUrl;
    const timeoutId = window.setTimeout(() => {
      script.remove();
      reject(new Error("Meeting iframe API failed to load."));
    }, API_LOAD_TIMEOUT_MS);

    script.addEventListener(
      "load",
      () => {
        window.clearTimeout(timeoutId);
        if (window.JitsiMeetExternalAPI) {
          resolve();
        } else {
          reject(new Error("Meeting iframe API did not initialize."));
        }
      },
      { once: true },
    );

    script.addEventListener(
      "error",
      () => {
        window.clearTimeout(timeoutId);
        script.remove();
        reject(new Error("Meeting iframe API failed to load."));
      },
      { once: true },
    );

    document.head.append(script);
  }).catch((error) => {
    jitsiApiScriptPromise = null;
    throw error;
  });

  return jitsiApiScriptPromise;
}

export function formatElapsedSeconds(value: number) {
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const seconds = value % 60;
  const base = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  return hours > 0 ? `${hours}:${base}` : base;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getInitialMiniPosition() {
  if (typeof window === "undefined") {
    return { x: MINI_WIDGET_MARGIN, y: MINI_WIDGET_MARGIN };
  }

  return {
    x: Math.max(
      MINI_WIDGET_MARGIN,
      window.innerWidth - MINI_WIDGET_WIDTH - MINI_WIDGET_MARGIN,
    ),
    y: Math.max(
      MINI_WIDGET_MARGIN,
      window.innerHeight - MINI_WIDGET_HEIGHT - MINI_WIDGET_MARGIN,
    ),
  };
}

function notesPathForSession(session: Pick<CallSessionConfig, "meetingPath"> | null) {
  return session ? `${session.meetingPath}/notes?feedback=1` : "/";
}

function safelyDisposeJitsiApi(api: OpenMeetJitsiApi | null) {
  try {
    api?.dispose?.();
  } catch {
    // Disposing an old self-hosted Jitsi instance must not block local teardown or retry.
  }
}

function sanitizeJitsiFailureCode(value: unknown, fallback: string) {
  if (typeof value !== "string") {
    return fallback;
  }

  const sanitized = value
    .slice(0, JITSI_FAILURE_CODE_SOURCE_MAX_LENGTH)
    .trim()
    .toUpperCase()
    .replace(JITSI_FAILURE_CODE_DISALLOWED_CHARACTERS, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, JITSI_FAILURE_CODE_MAX_LENGTH);

  return sanitized || fallback;
}

function getJitsiFailureCode(event: unknown, fallback: string) {
  if (!event || typeof event !== "object") {
    return fallback;
  }

  const record = event as Record<string, unknown>;
  for (const candidate of [record.code, record.name]) {
    if (typeof candidate === "string" && candidate.trim()) {
      return sanitizeJitsiFailureCode(candidate, fallback);
    }
  }

  return fallback;
}

function getParticipantPresenceDetails(event: unknown) {
  if (!event || typeof event !== "object") {
    return null;
  }

  const participant = event as JitsiParticipantEvent;
  const id = typeof participant.id === "string" ? participant.id.trim() : "";
  const email =
    typeof participant.email === "string" ? participant.email.trim().toLowerCase() : "";
  const displayName = [participant.displayName, participant.formattedDisplayName].find(
    (value): value is string => typeof value === "string" && Boolean(value.trim()),
  );
  const name = displayName?.trim().slice(0, 120) || email || "A participant";

  return {
    email,
    id,
    key: id ? `id:${id}` : email ? `email:${email}` : `name:${name.toLowerCase()}`,
    name,
  };
}

function getJitsiMutedState(event: unknown) {
  if (typeof event === "boolean") {
    return event;
  }

  if (!event || typeof event !== "object") {
    return null;
  }

  const muted = (event as { muted?: unknown }).muted;
  return typeof muted === "boolean" ? muted : null;
}

function getJitsiKnockingParticipant(event: unknown): JitsiLobbyParticipant | null {
  if (!event || typeof event !== "object") {
    return null;
  }

  const eventValue = event as { participant?: unknown };
  const participant =
    eventValue.participant && typeof eventValue.participant === "object"
      ? (eventValue.participant as JitsiParticipantEvent)
      : (event as JitsiParticipantEvent);
  const id = typeof participant.id === "string" ? participant.id.trim().slice(0, 512) : "";
  const email =
    typeof participant.email === "string"
      ? participant.email.trim().toLowerCase().slice(0, 320)
      : "";
  const displayName = [
    participant.displayName,
    participant.formattedDisplayName,
  ].find((value): value is string => typeof value === "string" && Boolean(value.trim()));
  const name = displayName?.trim().slice(0, 120) || email || "Participant";

  return id ? { email, id, name } : null;
}

function isLocalParticipant(
  participant: ReturnType<typeof getParticipantPresenceDetails>,
  {
    displayName,
    email,
    userId,
  }: Pick<CallSessionConfig, "displayName" | "email" | "userId">,
) {
  if (!participant) {
    return true;
  }

  return (
    participant.id === userId ||
    participant.email === email.trim().toLowerCase() ||
    (!participant.id &&
      !participant.email &&
      participant.name.toLowerCase() === displayName.trim().toLowerCase())
  );
}

function formatParticipantPresenceLine(
  action: "joined" | "left",
  names: string[],
) {
  if (names.length === 0) {
    return null;
  }

  if (names.length === 1) {
    return `${names[0]} ${action}`;
  }

  if (names.length === 2) {
    return `${names[0]} and ${names[1]} ${action}`;
  }

  return `${names[0]} and ${names.length - 1} others ${action}`;
}

function createConnectionFailure(
  phase: CallConnectionFailure["phase"],
  code: string,
  details: Pick<
    CallConnectionFailure,
    "connectionQuality" | "recordingActive"
  > = {},
): CallConnectionFailure {
  return {
    code: sanitizeJitsiFailureCode(
      code,
      phase === "startup" ? JITSI_EMBED_START_FAILED : JITSI_RUNTIME_FATAL,
    ),
    ...details,
    occurredAt: new Date().toISOString(),
    phase,
  };
}

function stopFileRecording(api: OpenMeetJitsiApi | null) {
  if (!RECORDING_AVAILABLE) {
    return;
  }

  api?.executeCommand?.("stopRecording", "file");
}

function waitForBoundedAck(
  ackResolverRef: AckResolverRef,
  timeoutMs: number,
  issueCommand: () => void,
) {
  ackResolverRef.current?.();

  return new Promise<void>((resolve) => {
    let timeoutId: number | null = null;
    const settle = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }

      if (ackResolverRef.current === settle) {
        ackResolverRef.current = null;
      }

      resolve();
    };

    ackResolverRef.current = settle;
    timeoutId = window.setTimeout(settle, timeoutMs);

    try {
      issueCommand();
    } catch {
      settle();
    }
  });
}

function stopFileRecordingAndWaitForAck(
  api: OpenMeetJitsiApi | null,
  ackResolverRef: AckResolverRef,
) {
  if (!RECORDING_AVAILABLE || !api?.addListener || !api.executeCommand) {
    try {
      stopFileRecording(api);
    } catch {
      // A missing event API cannot provide an acknowledgement; teardown continues.
    }

    return Promise.resolve();
  }

  return waitForBoundedAck(
    ackResolverRef,
    RECORDING_STOP_ACK_TIMEOUT_MS,
    () => stopFileRecording(api),
  );
}

function hangupAndWaitForReadyToClose(
  api: OpenMeetJitsiApi | null,
  ackResolverRef: AckResolverRef,
) {
  if (!api?.addListener || !api.executeCommand) {
    try {
      api?.executeCommand?.("hangup");
    } catch {
      // A late command failure must not prevent local teardown.
    }

    return Promise.resolve();
  }

  return waitForBoundedAck(
    ackResolverRef,
    HANGUP_READY_TIMEOUT_MS,
    () => api.executeCommand?.("hangup"),
  );
}

function hideFrameHost(host: HTMLElement) {
  host.setAttribute("aria-hidden", "true");
  host.style.height = "0px";
  host.style.opacity = "0";
  host.style.pointerEvents = "none";
  host.style.transform = "translate3d(-100vw, -100vh, 0)";
  host.style.width = "0px";
}

function getFrameHostClipElement(target: HTMLElement) {
  return target.closest<HTMLElement>(
    ".portal-mini-call-preview, .portal-call-stage-shell",
  );
}

/**
 * ROOM LAYERING CONTRACT — the single documented stacking scheme for the live
 * room. The persistent Jitsi iframe host is a fixed-position sibling of the room
 * markup, and an iframe cannot be occluded by anything stacked below it, so
 * every piece of chrome that may overlap the stage MUST sit above the host.
 *
 *   60  persistent iframe host, docked over the room stage
 *   69  persistent iframe host, floating inside the minimized call widget
 *   70  minimized call widget frame; live-room header bar
 *   80  in-call chrome that overlaps the stage: the overflow menu and the
 *       End-for-all confirm dialog live here
 *   95  pointer-events-none stage overlay layer (reactions, captions,
 *       whiteboard fallback), which is a DOM child of the stage section
 *  250  Foundation's portalled overlays — dropdowns, selects, popovers,
 *       tooltips, context menus, dialogs, drawers, sheets
 *
 * Nothing may raise the host past 69. Focus mode used to push it to 81, which
 * put it over the 80 overflow menu — that mode is gone and the host now has a
 * single docked value.
 *
 * The 250 row is NOT Foundation's own value. @openmeet/ui tops out at
 * z-index 50 for everything it portals to the document, which is below this
 * host, so its dropdowns and tooltips used to paint under the video. For the
 * anchored popups the stacking context sits on the Base UI positioner rather
 * than on the popup, so raising the popup alone is not enough. app/globals.css
 * ("Foundation portalled overlay layer") lifts the positioners, the portal
 * nodes' direct children, and the dialog-family popups/backdrops to 250; that
 * also clears the 110 notification center, the 120 mobile nav backdrop, and
 * the 200 sidebar status menu, and stays under the 1000 skip link. Sonner is
 * already at 999999999 and is left alone. Raising the host past 250 would put
 * the video back over every Foundation menu.
 */
const FRAME_HOST_Z_INDEX_DOCKED = "60";
const FRAME_HOST_Z_INDEX_FLOATING = "69";

function syncFrameHostToTarget(
  host: HTMLElement,
  target: HTMLElement | null,
  {
    isFloating,
    visible,
  }: {
    isFloating: boolean;
    visible: boolean;
  },
) {
  if (!visible || !target?.isConnected) {
    hideFrameHost(host);
    return;
  }

  const rect = target.getBoundingClientRect();

  if (rect.width <= 0 || rect.height <= 0) {
    hideFrameHost(host);
    return;
  }

  const clipElement = getFrameHostClipElement(target);
  const clipStyle = clipElement ? window.getComputedStyle(clipElement) : null;

  host.removeAttribute("aria-hidden");
  host.style.borderBottomLeftRadius = clipStyle?.borderBottomLeftRadius ?? "0px";
  host.style.borderBottomRightRadius = clipStyle?.borderBottomRightRadius ?? "0px";
  host.style.borderTopLeftRadius = clipStyle?.borderTopLeftRadius ?? "0px";
  host.style.borderTopRightRadius = clipStyle?.borderTopRightRadius ?? "0px";
  host.style.height = `${rect.height}px`;
  host.style.opacity = "1";
  host.style.pointerEvents = isFloating ? "none" : "auto";
  host.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
  host.style.width = `${rect.width}px`;
  // See ROOM LAYERING CONTRACT above: one docked value, one floating value.
  host.style.zIndex = isFloating
    ? FRAME_HOST_Z_INDEX_FLOATING
    : FRAME_HOST_Z_INDEX_DOCKED;
}

function MinimizedCallWidget({
  captionsActive,
  connectionFailure,
  elapsedSeconds,
  endCall,
  hasJoined,
  onTargetMoved,
  registerFloatingTarget,
  returnToCall,
  session,
  status,
}: {
  captionsActive: boolean;
  connectionFailure: CallConnectionFailure | null;
  elapsedSeconds: number;
  endCall: (options?: EndCallOptions) => void;
  hasJoined: boolean;
  onTargetMoved: () => void;
  registerFloatingTarget: (node: HTMLElement | null) => void;
  returnToCall: () => void;
  session: CallSessionConfig;
  status: CallStatus;
}) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [position, setPosition] = useState(getInitialMiniPosition);

  useEffect(() => {
    function handleResize() {
      setPosition((current) => ({
        x: clamp(
          current.x,
          MINI_WIDGET_MARGIN,
          Math.max(MINI_WIDGET_MARGIN, window.innerWidth - MINI_WIDGET_WIDTH - MINI_WIDGET_MARGIN),
        ),
        y: clamp(
          current.y,
          MINI_WIDGET_MARGIN,
          Math.max(MINI_WIDGET_MARGIN, window.innerHeight - MINI_WIDGET_HEIGHT - MINI_WIDGET_MARGIN),
        ),
      }));
      onTargetMoved();
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [onTargetMoved]);

  useEffect(() => {
    onTargetMoved();
  }, [onTargetMoved, position.x, position.y]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const rect = widgetRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    dragRef.current = {
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      pointerId: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const dragState = dragRef.current;
    const rect = widgetRef.current?.getBoundingClientRect();

    if (!dragState || !rect) {
      return;
    }

    setPosition({
      x: clamp(
        event.clientX - dragState.offsetX,
        MINI_WIDGET_MARGIN,
        Math.max(MINI_WIDGET_MARGIN, window.innerWidth - rect.width - MINI_WIDGET_MARGIN),
      ),
      y: clamp(
        event.clientY - dragState.offsetY,
        MINI_WIDGET_MARGIN,
        Math.max(MINI_WIDGET_MARGIN, window.innerHeight - rect.height - MINI_WIDGET_MARGIN),
      ),
    });
    onTargetMoved();
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  return (
    <section
      aria-label="Minimized active meeting"
      className="portal-mini-call-widget"
      data-testid="minimized-call-widget"
      ref={widgetRef}
      style={{ left: position.x, top: position.y }}
    >
      <div
        className="portal-mini-call-preview"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        ref={registerFloatingTarget}
      >
        <div className="portal-mini-call-stage" />
        <div className="portal-mini-call-grip" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="portal-mini-call-brand" aria-hidden="true">
          <BrandSymbol className="size-8" />
        </div>
        <span className="portal-mini-call-live">
          {hasJoined
            ? "Live"
            : connectionFailure?.phase === "runtime"
              ? "Connection lost"
              : status === "error"
                ? "Needs access"
                : "Connecting"}{" "}
          · {formatElapsedSeconds(elapsedSeconds)}
        </span>
      </div>
      <div className="portal-mini-call-footer">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {session.title}
          </p>
          <p className="text-xs text-secondary-foreground">
            {connectionFailure?.phase === "runtime" ? (
              "Connection needs attention"
            ) : (
              <>
                Still in call with {session.organizerName}
                {captionsActive ? " · Captions active" : ""}
              </>
            )}
          </p>
        </div>
        <button
          className="portal-mini-call-return"
          onClick={returnToCall}
          type="button"
        >
          <Maximize2 className="size-4" />
          Return
        </button>
        <button
          aria-label="Leave call"
          className="portal-mini-call-hangup"
          onClick={() => endCall({ navigateTo: notesPathForSession(session) })}
          title="Leave call"
          type="button"
        >
          <PhoneOff className="size-4" />
        </button>
      </div>
    </section>
  );
}

export function CallSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const apiRef = useRef<JitsiApiInstance | null>(null);
  const frameHostRef = useRef<HTMLDivElement | null>(null);
  const stageTargetRef = useRef<HTMLElement | null>(null);
  const floatingTargetRef = useRef<HTMLElement | null>(null);
  const endCallRef = useRef<(options?: EndCallOptions) => void>(() => undefined);
  const endCallCleanupRef = useRef(new Set<() => void>());
  const captionAutoStartRoomRef = useRef<string | null>(null);
  const captionConnectionKeyRef = useRef<string | null>(null);
  const captionFinalizeRef = useRef<() => void>(() => undefined);
  const hangupReadyAckRef = useRef<(() => void) | null>(null);
  const isEndingCallRef = useRef(false);
  const jitsiGenerationRef = useRef(0);
  const localHangupRequestedRef = useRef(false);
  const normalEndForAllRef = useRef(false);
  const retryInFlightRef = useRef(false);
  const lastAutoRecordRoomRef = useRef<string | null>(null);
  const participantPresenceNoticeIdRef = useRef(0);
  const recordingActiveRef = useRef(false);
  const recordingAutoStartRequestedRef = useRef(false);
  const recordingAutoStartTimerRef = useRef<number | null>(null);
  const recordingStopAckRef = useRef<(() => void) | null>(null);
  const recentConnectionQualityRef = useRef<MeetingConnectionQuality>("unknown");
  const [connectionFailure, setConnectionFailure] =
    useState<CallConnectionFailure | null>(null);
  const [connectionState, setConnectionState] =
    useState<CallConnectionState>("connected");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [frameHost, setFrameHost] = useState<HTMLDivElement | null>(null);
  const [hasStageTarget, setHasStageTarget] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPoorConnectionQuality, setIsPoorConnectionQuality] = useState(false);
  const [lobbyKnockingParticipants, setLobbyKnockingParticipants] = useState<
    JitsiLobbyParticipant[]
  >([]);
  const [participantCount, setParticipantCount] = useState(1);
  const [participantPresenceNotice, setParticipantPresenceNotice] =
    useState<ParticipantPresenceNotice | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>("idle");
  const [session, setSession] = useState<CallSessionConfig | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [retryGeneration, setRetryGeneration] = useState(0);
  const [targetVersion, setTargetVersion] = useState(0);
  const [viewMode, setViewMode] = useState<CallViewMode>("room");
  const captionMeetingId = session?.meetingId;
  const captionRoomName = session?.roomName;
  const refreshLiveCaptionToken = useCallback(async () => {
    if (!captionMeetingId || !captionRoomName) {
      return null;
    }

    const response = await fetch(
      `/api/meetings/${captionMeetingId}/status?slug=${
        encodeURIComponent(captionRoomName)
      }&captionToken=1`,
      {
        cache: "no-store",
        headers: { Accept: "application/json" },
      },
    );

    if (!response.ok) {
      throw new Error(`Caption token refresh failed with ${response.status}`);
    }

    const payload: unknown = await response.json();
    const captionToken =
      payload && typeof payload === "object"
        ? (payload as { captionToken?: unknown }).captionToken
        : null;
    return typeof captionToken === "string" && captionToken
      ? captionToken
      : null;
  }, [captionMeetingId, captionRoomName]);
  const liveCaptions = useLiveCaptions({
    canPublishAudio: session?.canPublishCaptions ?? false,
    enabled: Boolean(session),
    reconnectEnabled: hasJoined,
    refreshToken: refreshLiveCaptionToken,
    room: session?.roomName ?? "",
    speaker: session?.displayName ?? "Participant",
    speakerId: session?.userId ?? "",
    token: session?.captionToken,
    translationSourceLanguage: session?.captionSourceLanguage,
    translationTargetLanguage: session?.captionTargetLanguage,
    translationUiLanguage: session?.captionUiLanguage,
  });
  const liveCaptionsActive = liveCaptions.active;
  const liveCaptionsAvailable = liveCaptions.available;
  const startLiveCaptions = liveCaptions.start;
  const liveCaptionsStatus = liveCaptions.status;

  useEffect(() => {
    captionFinalizeRef.current = liveCaptions.finalize;
  }, [liveCaptions.finalize]);

  const registerFrameHost = useCallback((node: HTMLDivElement | null) => {
    frameHostRef.current = node;

    if (node) {
      hideFrameHost(node);
    }

    setFrameHost(node);
  }, []);

  useEffect(() => {
    if (!frameHost) {
      return;
    }

    return () => {
      const api = apiRef.current;
      safelyDisposeJitsiApi(api);
      frameHost.replaceChildren();
      if (window.__openMeetJitsiApi === api) {
        delete window.__openMeetJitsiApi;
      }
      apiRef.current = null;
      frameHostRef.current = null;
    };
  }, [frameHost]);

  const endCall = useCallback(
    (options: EndCallOptions = {}) => {
      if (isEndingCallRef.current) {
        return;
      }

      isEndingCallRef.current = true;
      void (async () => {
        try {
          const {
            navigateHome = false,
            navigateTo,
            normalEndForAll = false,
            sendHangup = true,
          } = options;
          const api = apiRef.current;

          if (normalEndForAll) {
            normalEndForAllRef.current = true;
          }

          if (sendHangup) {
            localHangupRequestedRef.current = true;
          }

          if (session?.meetingId) {
            rememberMeetingConnectionQuality(
              session.meetingId,
              recentConnectionQualityRef.current,
            );
          }

          captionFinalizeRef.current();

          if (recordingAutoStartTimerRef.current !== null) {
            window.clearTimeout(recordingAutoStartTimerRef.current);
            recordingAutoStartTimerRef.current = null;
            recordingAutoStartRequestedRef.current = false;
          }

          endCallCleanupRef.current.forEach((cleanup) => {
            try {
              cleanup();
            } catch {
              // Keep teardown moving if an optional side-channel cleanup fails.
            }
          });

          if (
            RECORDING_AVAILABLE &&
            (recordingActiveRef.current || recordingAutoStartRequestedRef.current)
          ) {
            setRecordingStatus("stopping");
            await stopFileRecordingAndWaitForAck(api, recordingStopAckRef);
          }

          if (sendHangup) {
            await hangupAndWaitForReadyToClose(api, hangupReadyAckRef);
          }

          if (window.__openMeetJitsiApi === api) {
            delete window.__openMeetJitsiApi;
          }

          safelyDisposeJitsiApi(api);
          frameHostRef.current?.replaceChildren();
          apiRef.current = null;
          retryInFlightRef.current = false;
          setConnectionFailure(null);
          setConnectionState("connected");
          setElapsedSeconds(0);
          setHasJoined(false);
          setIsCameraOff(false);
          setIsMuted(false);
          setParticipantCount(1);
          setIsPoorConnectionQuality(false);
          setParticipantPresenceNotice(null);
          recordingActiveRef.current = false;
          recordingAutoStartRequestedRef.current = false;
          if (recordingAutoStartTimerRef.current !== null) {
            window.clearTimeout(recordingAutoStartTimerRef.current);
            recordingAutoStartTimerRef.current = null;
          }
          setRecordingError(null);
          setRecordingStatus("idle");
          captionAutoStartRoomRef.current = null;
          localHangupRequestedRef.current = false;
          normalEndForAllRef.current = false;
          setSession(null);
          setStartedAt(null);
          setStatus("idle");
          setViewMode("room");

          if (navigateTo && pathname !== navigateTo) {
            router.push(navigateTo);
            return;
          }

          if (navigateHome && pathname !== "/") {
            router.push("/");
          }
        } finally {
          isEndingCallRef.current = false;
        }
      })();
    },
    [pathname, router, session],
  );

  const registerEndCallCleanup = useCallback((cleanup: () => void) => {
    endCallCleanupRef.current.add(cleanup);

    return () => {
      endCallCleanupRef.current.delete(cleanup);
    };
  }, []);

  useEffect(() => {
    endCallRef.current = endCall;
  }, [endCall]);

  const startSession = useCallback((config: CallSessionConfig) => {
    const recordingDefaultEnabled =
      RECORDING_AVAILABLE && config.canRecord && config.recordingDefaultEnabled;
    setParticipantPresenceNotice(null);
    setParticipantCount(1);
    setLobbyKnockingParticipants([]);
    localHangupRequestedRef.current = false;
    normalEndForAllRef.current = false;
    recentConnectionQualityRef.current = "unknown";
    setSession((current) => {
      if (current?.roomName === config.roomName) {
        return {
          ...current,
          aiNotesDefaultEnabled: config.aiNotesDefaultEnabled,
          canPublishCaptions: config.canPublishCaptions,
          canRecord: config.canRecord,
          captionToken: config.captionToken,
          captionSourceLanguage: config.captionSourceLanguage,
          captionTargetLanguage: config.captionTargetLanguage,
          captionUiLanguage: config.captionUiLanguage,
          devices: config.devices,
          displayName: config.displayName,
          email: config.email,
          isHost: config.isHost,
          lobbyEnabled: config.lobbyEnabled,
          meetingId: config.meetingId,
          meetingPath: config.meetingPath,
          meetingType: config.meetingType,
          noiseSuppression: config.noiseSuppression,
          organizerName: config.organizerName,
          recordingDefaultEnabled,
          startWithAudioMuted: config.startWithAudioMuted,
          startWithVideoMuted: config.startWithVideoMuted,
          title: config.title,
          userId: config.userId,
        };
      }

      return {
        ...config,
        recordingDefaultEnabled,
      };
    });
    setStartedAt((current) => current ?? Date.now());
    if (config.startWithAudioMuted) {
      setIsMuted(true);
    }
    if (config.startWithVideoMuted) {
      setIsCameraOff(true);
    }
    setViewMode("room");
  }, []);

  const registerStageTarget = useCallback((node: HTMLElement | null) => {
    stageTargetRef.current = node;
    setHasStageTarget(Boolean(node));
    setTargetVersion((value) => value + 1);

    return () => {
      if (stageTargetRef.current === node) {
        stageTargetRef.current = null;
        setHasStageTarget(false);
        setTargetVersion((value) => value + 1);
      }
    };
  }, []);

  const registerFloatingTarget = useCallback((node: HTMLElement | null) => {
    floatingTargetRef.current = node;
    setTargetVersion((value) => value + 1);
  }, []);

  const refreshFrameTarget = useCallback(() => {
    setTargetVersion((value) => value + 1);
  }, []);

  const minimizeCall = useCallback(() => {
    setViewMode("minimized");
  }, []);

  const returnToCall = useCallback(() => {
    if (!session) {
      return;
    }

    setViewMode("room");
    router.push(session.meetingPath);
  }, [router, session]);

  const retrySession = useCallback(() => {
    if (retryInFlightRef.current) {
      return true;
    }

    const host = frameHostRef.current;
    if (
      !session ||
      !host?.isConnected ||
      isEndingCallRef.current ||
      !session.displayName ||
      !session.email ||
      !session.jitsiBaseUrl ||
      !session.jwt ||
      !session.meetingPath ||
      !session.roomName
    ) {
      return false;
    }

    retryInFlightRef.current = true;
    localHangupRequestedRef.current = false;
    normalEndForAllRef.current = false;
    setConnectionFailure(null);
    setConnectionState("connected");
    setHasJoined(false);
    setParticipantCount(1);
    setIsPoorConnectionQuality(false);
    setParticipantPresenceNotice(null);
    recentConnectionQualityRef.current = "unknown";
    setStatus("loading");
    setRetryGeneration((generation) => generation + 1);
    return true;
  }, [session]);

  const toggleAudio = useCallback(() => {
    apiRef.current?.executeCommand?.("toggleAudio");
    setIsMuted((value) => !value);
  }, []);

  const toggleScreenShare = useCallback(() => {
    apiRef.current?.executeCommand?.("toggleShareScreen");
  }, []);

  const toggleParticipantsPane = useCallback(() => {
    apiRef.current?.executeCommand?.("toggleParticipantsPane");
  }, []);

  const toggleRaiseHand = useCallback(() => {
    apiRef.current?.executeCommand?.("toggleRaiseHand");
  }, []);

  const toggleVideo = useCallback(() => {
    apiRef.current?.executeCommand?.("toggleVideo");
    setIsCameraOff((value) => !value);
  }, []);

  const openVirtualBackgroundDialog = useCallback(() => {
    const executeCommand = apiRef.current?.executeCommand;
    if (!executeCommand) {
      return false;
    }

    try {
      executeCommand("toggleVirtualBackgroundDialog");
      return true;
    } catch {
      return false;
    }
  }, []);

  const setVirtualBackground = useCallback((backgroundImage: string) => {
    const image = backgroundImage.trim();
    const executeCommand = apiRef.current?.executeCommand;
    if (!image || !executeCommand) {
      return false;
    }

    try {
      executeCommand("setVirtualBackground", true, image);
      return true;
    } catch {
      return false;
    }
  }, []);

  const setLobbyEnabled = useCallback(
    (enabled: boolean) => {
      if (!session?.isHost) {
        return false;
      }

      setSession((current) =>
        current && current.isHost ? { ...current, lobbyEnabled: enabled } : current,
      );
      sessionLobbyEnabledRef.current = enabled;

      try {
        apiRef.current?.executeCommand?.("toggleLobby", enabled);
      } catch {
        // The persisted setting is retried once the host joins the conference.
      }

      return true;
    },
    [session?.isHost],
  );

  const answerLobbyParticipant = useCallback(
    (participantId: string, approved: boolean) => {
      const normalizedParticipantId = participantId.trim().slice(0, 512);
      if (!session?.isHost || !normalizedParticipantId) {
        return false;
      }

      try {
        const executeCommand = apiRef.current?.executeCommand;
        if (!executeCommand) {
          return false;
        }

        executeCommand(
          "answerKnockingParticipant",
          normalizedParticipantId,
          approved,
        );
        setLobbyKnockingParticipants((current) =>
          current.filter((participant) => participant.id !== normalizedParticipantId),
        );
        return true;
      } catch {
        return false;
      }
    },
    [session?.isHost],
  );

  const startRecording = useCallback(() => {
    const api = apiRef.current;
    const currentSession = session;

    if (
      !RECORDING_AVAILABLE ||
      !api ||
      !currentSession ||
      !currentSession.canRecord ||
      isEndingCallRef.current ||
      recordingActiveRef.current
    ) {
      return;
    }

    recordingActiveRef.current = true;
    recordingAutoStartRequestedRef.current = true;
    setRecordingError(null);
    setRecordingStatus("starting");

    try {
      api.executeCommand?.("startRecording", {
        extraMetadata: {
          meetingSlug: currentSession.roomName,
          roomName: currentSession.roomName,
          source: "openmeet",
        },
        mode: "file",
        shouldShare: true,
      });
    } catch (error) {
      recordingActiveRef.current = false;
      recordingAutoStartRequestedRef.current = false;
      setRecordingStatus("failed");
      setRecordingError(
        error instanceof Error ? error.message : "Recording could not be started.",
      );
    }
  }, [session]);

  const sessionDisplayName = session?.displayName;
  const sessionDevices = session?.devices;
  const sessionCanRecord = session?.canRecord;
  const sessionEmail = session?.email;
  const sessionIsHost = session?.isHost ?? false;
  const sessionJitsiBaseUrl = session?.jitsiBaseUrl;
  const sessionJwt = session?.jwt;
  const sessionLobbyEnabled = session?.lobbyEnabled ?? false;
  const sessionLobbyEnabledRef = useRef(sessionLobbyEnabled);
  const sessionMeetingId = session?.meetingId;
  const sessionMeetingPath = session?.meetingPath;
  const sessionMeetingType = session?.meetingType ?? "regular";
  const sessionNoiseSuppression = session?.noiseSuppression ?? true;
  const sessionRecordingDefaultEnabled = session?.recordingDefaultEnabled;
  const sessionRoomName = session?.roomName;
  const sessionStartWithAudioMuted = session?.startWithAudioMuted ?? false;
  const sessionStartWithVideoMuted = session?.startWithVideoMuted ?? false;
  const sessionUserId = session?.userId ?? "";
  const isWebinarAttendee = sessionMeetingType === "webinar" && !sessionIsHost;
  const sessionCaptionConnectionKey = session
    ? `${session.roomName}\u0000${session.canPublishCaptions ? "publisher" : "subscriber"}\u0000${session.captionToken}`
    : null;

  useEffect(() => {
    sessionLobbyEnabledRef.current = sessionLobbyEnabled;
  }, [sessionLobbyEnabled]);

  useEffect(() => {
    if (!hasJoined || !sessionMeetingId || !sessionRoomName) {
      return;
    }

    let activeController: AbortController | null = null;
    let cancelled = false;
    let consecutiveFailures = 0;
    let timer: number | null = null;
    const meetingId = sessionMeetingId;
    const roomName = sessionRoomName;

    async function heartbeatMeeting() {
      const controller = new AbortController();
      const requestTimeout = window.setTimeout(
        () => controller.abort(),
        MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS,
      );
      activeController = controller;
      let delivered = false;

      try {
        const response = await fetch(
          `/api/meetings/${meetingId}/status?slug=${encodeURIComponent(roomName)}`,
          {
            cache: "no-store",
            headers: { Accept: "application/json" },
            method: "POST",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Meeting heartbeat failed with ${response.status}`);
        }

        consecutiveFailures = 0;
        delivered = true;
      } catch {
        consecutiveFailures += 1;
        // A transient heartbeat failure should not interrupt the active call.
      } finally {
        window.clearTimeout(requestTimeout);

        if (activeController === controller) {
          activeController = null;
        }

        if (!cancelled) {
          timer = window.setTimeout(
            () => void heartbeatMeeting(),
            getMeetingHeartbeatDelay(delivered ? 0 : consecutiveFailures),
          );
        }
      }
    }

    void heartbeatMeeting();

    return () => {
      cancelled = true;
      activeController?.abort();

      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
  }, [hasJoined, sessionMeetingId, sessionRoomName]);

  useEffect(() => {
    if (captionConnectionKeyRef.current === sessionCaptionConnectionKey) {
      return;
    }

    captionConnectionKeyRef.current = sessionCaptionConnectionKey;
    captionAutoStartRoomRef.current = null;
  }, [sessionCaptionConnectionKey]);

  useEffect(() => {
    if (!sessionRoomName) {
      captionAutoStartRoomRef.current = null;
      return;
    }

    if (
      !hasJoined ||
      captionAutoStartRoomRef.current === sessionRoomName ||
      !liveCaptionsAvailable ||
      liveCaptionsActive ||
      liveCaptionsStatus !== "idle"
    ) {
      return;
    }

    captionAutoStartRoomRef.current = sessionRoomName;
    startLiveCaptions();
  }, [
    hasJoined,
    liveCaptionsActive,
    liveCaptionsAvailable,
    liveCaptionsStatus,
    sessionRoomName,
    startLiveCaptions,
  ]);

  useEffect(() => {
    if (
      !sessionDisplayName ||
      !sessionEmail ||
      !sessionJitsiBaseUrl ||
      !sessionJwt ||
      !sessionMeetingId ||
      !sessionMeetingPath ||
      !sessionRoomName ||
      !frameHost
    ) {
      return;
    }

    let disposed = false;
    let api: JitsiApiInstance | null = null;
    let connectionMonitoringStopped = false;
    let connectionStatsLoopStarted = false;
    let connectionStatsTimerId: number | null = null;
    let joinedCurrentApi = false;
    let participantPresenceTimerId: number | null = null;
    let terminalFailureRecorded = false;
    let terminationCheckInFlight = false;
    let supportedEvents: Set<string> | null = null;
    const connectionListeners: Array<{
      eventName: string;
      listener: (...args: unknown[]) => void;
    }> = [];
    const lifecycleListeners: Array<{
      eventName: string;
      listener: (...args: unknown[]) => void;
    }> = [];
    const participantPresence = {
      joined: new Map<string, string>(),
      left: new Map<string, string>(),
    };
    const generation = ++jitsiGenerationRef.current;
    const displayName = sessionDisplayName;
    const email = sessionEmail;
    const host = frameHost;
    const jwt = sessionJwt;
    const meetingPath = sessionMeetingPath;
    const meetingId = sessionMeetingId;
    const roomName = sessionRoomName;
    const shouldAutoRecord =
      RECORDING_AVAILABLE &&
      Boolean(sessionCanRecord && sessionRecordingDefaultEnabled);
    const jitsiUrl = sessionJitsiBaseUrl.replace(/\/+$/, "");
    const scriptUrl = `${jitsiUrl}/external_api.js`;
    const domain = new URL(jitsiUrl).host;

    const isCurrentApi = () =>
      !disposed &&
      jitsiGenerationRef.current === generation &&
      api !== null &&
      apiRef.current === api;

    const removeListeners = (
      listeners: Array<{
        eventName: string;
        listener: (...args: unknown[]) => void;
      }>,
    ) => {
      const currentApi = api;

      if (!currentApi?.removeListener) {
        listeners.length = 0;
        return;
      }

      listeners.splice(0).forEach(({ eventName, listener }) => {
        try {
          currentApi.removeListener?.(eventName, listener);
        } catch {
          // Listener removal is best-effort across self-hosted Jitsi versions.
        }
      });
    };

    const stopConnectionStatsSampling = () => {
      connectionStatsLoopStarted = false;
      joinedCurrentApi = false;

      if (connectionStatsTimerId !== null) {
        window.clearTimeout(connectionStatsTimerId);
        connectionStatsTimerId = null;
      }
    };

    const cleanupConnectionMonitoring = () => {
      if (connectionMonitoringStopped) {
        return;
      }

      connectionMonitoringStopped = true;
      stopConnectionStatsSampling();
      removeListeners(connectionListeners);
    };

    const flushParticipantPresenceNotice = () => {
      participantPresenceTimerId = null;

      const lines = (["joined", "left"] as const)
        .map((action) =>
          formatParticipantPresenceLine(
            action,
            Array.from(participantPresence[action].values()),
          ),
        )
        .filter((line): line is string => Boolean(line));

      participantPresence.joined.clear();
      participantPresence.left.clear();

      if (!isCurrentApi() || lines.length === 0) {
        return;
      }

      setParticipantPresenceNotice({
        id: ++participantPresenceNoticeIdRef.current,
        message: lines.join(" · "),
      });
    };

    const addSupportedListener = (
      eventName: string,
      listener: (...args: unknown[]) => void,
      listeners: Array<{
        eventName: string;
        listener: (...args: unknown[]) => void;
      }>,
    ) => {
      const currentApi = api;

      if (
        !currentApi?.addListener ||
        (supportedEvents !== null && !supportedEvents.has(eventName))
      ) {
        return;
      }

      try {
        currentApi.addListener(eventName, listener);
        listeners.push({ eventName, listener });
      } catch {
        // Unsupported listeners must never prevent the embedded call from mounting.
      }
    };

    const markReconnecting = () => {
      if (!isCurrentApi()) {
        return;
      }

      setConnectionState((current) =>
        current === "failed" ? current : "reconnecting",
      );
    };

    const sampleConnectionStats = async () => {
      const currentApi = api;

      if (
        connectionMonitoringStopped ||
        !joinedCurrentApi ||
        !isCurrentApi() ||
        !currentApi?.getConnectionStats
      ) {
        return;
      }

      try {
        const stats = await currentApi.getConnectionStats();

        if (
          connectionMonitoringStopped ||
          !joinedCurrentApi ||
          !isCurrentApi() ||
          !stats
        ) {
          return;
        }

        if (stats.iceConnected === false) {
          markReconnecting();
        } else if (stats.iceConnected === true) {
          setConnectionState((current) =>
            current === "reconnecting" ? "connected" : current,
          );
        }

        const quality = stats.connectionQuality;
        if (typeof quality === "number" && Number.isFinite(quality)) {
          const isPoor =
            recentConnectionQualityRef.current === "poor"
              ? quality < POOR_CONNECTION_QUALITY_CLEAR_THRESHOLD
              : quality < POOR_CONNECTION_QUALITY_ENTER_THRESHOLD;
          recentConnectionQualityRef.current = isPoor ? "poor" : "good";
          setIsPoorConnectionQuality(
            isPoor,
          );
        }
      } catch {
        // Missing or temporarily unavailable stats are a no-op.
      } finally {
        if (
          !connectionMonitoringStopped &&
          joinedCurrentApi &&
          isCurrentApi()
        ) {
          connectionStatsTimerId = window.setTimeout(
            () => void sampleConnectionStats(),
            CONNECTION_STATS_POLL_INTERVAL_MS,
          );
        }
      }
    };

    const startConnectionStatsSampling = () => {
      if (
        connectionStatsLoopStarted ||
        connectionMonitoringStopped ||
        !api?.getConnectionStats
      ) {
        return;
      }

      connectionStatsLoopStarted = true;
      void sampleConnectionStats();
    };

    const markRuntimeFailure = (event: unknown, fallbackCode: string) => {
      if (!isCurrentApi() || terminalFailureRecorded) {
        return;
      }

      terminalFailureRecorded = true;
      retryInFlightRef.current = false;
      stopConnectionStatsSampling();
      setConnectionFailure(
        createConnectionFailure(
          "runtime",
          getJitsiFailureCode(event, fallbackCode),
        ),
      );
      setConnectionState("failed");
      setHasJoined(false);
      setIsPoorConnectionQuality(false);
      setStatus("error");
    };

    const markUnexpectedTermination = () => {
      if (
        !isCurrentApi() ||
        !joinedCurrentApi ||
        terminalFailureRecorded ||
        isEndingCallRef.current ||
        localHangupRequestedRef.current ||
        normalEndForAllRef.current
      ) {
        return;
      }

      terminalFailureRecorded = true;
      retryInFlightRef.current = false;
      stopConnectionStatsSampling();
      setConnectionFailure(
        createConnectionFailure("termination", JITSI_UNEXPECTED_TERMINATION, {
          connectionQuality: recentConnectionQualityRef.current,
          recordingActive: recordingActiveRef.current,
        }),
      );
      setConnectionState("failed");
      setHasJoined(false);
      setIsPoorConnectionQuality(false);
      setStatus("error");
    };

    const queueParticipantPresenceNotice = (
      action: "joined" | "left",
      event: unknown,
    ) => {
      if (!joinedCurrentApi || !isCurrentApi()) {
        return;
      }

      const participant = getParticipantPresenceDetails(event);
      if (
        !participant ||
        isLocalParticipant(participant, {
          displayName,
          email,
          userId: sessionUserId,
        })
      ) {
        return;
      }

      participantPresence[action].set(participant.key, participant.name);

      if (participantPresenceTimerId === null) {
        participantPresenceTimerId = window.setTimeout(
          flushParticipantPresenceNotice,
          PARTICIPANT_PRESENCE_BURST_MS,
        );
      }
    };

    const handleErrorOccurred = (event: unknown) => {
      if (!isCurrentApi()) {
        return;
      }

      const errorEvent = event as JitsiErrorOccurredEvent;
      if (
        errorEvent.type !== "CONNECTION" &&
        errorEvent.type !== "CONFERENCE"
      ) {
        return;
      }

      if (errorEvent.isFatal === true) {
        markRuntimeFailure(errorEvent, JITSI_RUNTIME_FATAL);
        return;
      }

      markReconnecting();
    };

    const handlePeerConnectionFailure = (event: unknown) => {
      if (!isCurrentApi()) {
        return;
      }

      const failureEvent = event as JitsiPeerConnectionFailureEvent;
      if (
        typeof failureEvent.isP2P !== "boolean" ||
        typeof failureEvent.wasConnected !== "boolean"
      ) {
        // Older deployments can omit metadata; the documented event still signals failure.
      }

      markReconnecting();
    };

    const handleConferenceFailed = (event: unknown) => {
      if (!isCurrentApi()) {
        return;
      }

      markRuntimeFailure(event, JITSI_CONFERENCE_FAILED);
    };

    const handleToolbarButtonClicked = (event: unknown) => {
      const toolbarEvent = event as JitsiToolbarButtonClickedEvent;

      if (
        toolbarEvent.key === "hangup" &&
        toolbarEvent.preventExecution !== true
      ) {
        localHangupRequestedRef.current = true;
      }
    };

    const handleVideoConferenceLeft = () => {
      if (
        !isCurrentApi() ||
        !joinedCurrentApi ||
        terminalFailureRecorded ||
        terminationCheckInFlight ||
        isEndingCallRef.current ||
        localHangupRequestedRef.current ||
        normalEndForAllRef.current
      ) {
        return;
      }

      terminationCheckInFlight = true;
      void (async () => {
        let endedForAll = false;
        const controller = new AbortController();
        const timeoutId = window.setTimeout(
          () => controller.abort(),
          END_FOR_ALL_STATUS_TIMEOUT_MS,
        );

        try {
          const response = await fetch(
            `/api/meetings/${meetingId}/status?slug=${encodeURIComponent(roomName)}`,
            {
              cache: "no-store",
              headers: { Accept: "application/json" },
              signal: controller.signal,
            },
          );
          const payload: unknown = response.ok ? await response.json() : null;
          endedForAll = Boolean(
            payload &&
              typeof payload === "object" &&
              typeof (payload as { endedAt?: unknown }).endedAt === "string",
          );
        } catch {
          // A status check must not delay recovery when the call and network both stop.
        } finally {
          window.clearTimeout(timeoutId);
          terminationCheckInFlight = false;
        }

        if (!isCurrentApi()) {
          return;
        }

        if (endedForAll) {
          endCallRef.current({
            navigateTo: `${meetingPath}/notes?feedback=1`,
            normalEndForAll: true,
          });
          return;
        }

        markUnexpectedTermination();
      })();
    };

    if (lastAutoRecordRoomRef.current !== roomName) {
      lastAutoRecordRoomRef.current = roomName;
      recordingAutoStartRequestedRef.current = false;
    }

    async function mountJitsi() {
      setConnectionState("connected");
      setIsPoorConnectionQuality(false);
      setStatus("loading");
      setHasJoined(false);
      host.replaceChildren();

      try {
        await loadJitsiApi(scriptUrl);

        if (
          disposed ||
          jitsiGenerationRef.current !== generation ||
          !window.JitsiMeetExternalAPI
        ) {
          return;
        }

        api = new window.JitsiMeetExternalAPI(domain, {
          configOverwrite: {
            buttonsWithNotifyClick: ["hangup"],
            disableInitialGUM: false,
            disableDeepLinking: true,
            hiddenPremeetingButtons: ["invite"],
            noiseSuppression: sessionNoiseSuppression,
            prejoin: {
              enabled: false,
            },
            prejoinConfig: {
              enabled: false,
            },
            prejoinPageEnabled: false,
            remoteVideoMenu: {
              disableGrantModerator: isWebinarAttendee,
              disableKick: isWebinarAttendee,
              disablePrivateChat: true,
              disabled: isWebinarAttendee,
            },
            startWithAudioMuted: sessionStartWithAudioMuted,
            startWithVideoMuted: sessionStartWithVideoMuted,
            // OpenMeet owns the call controls. Keep Jitsi's stage and tiles,
            // but suppress its toolbar so the persistent iframe has one control surface.
            toolbarButtons: [],
            whiteboard: {
              enabled: WHITEBOARD_AVAILABLE && !isWebinarAttendee,
            },
          },
          devices: sessionDevices,
          height: "100%",
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            TOOLBAR_BUTTONS: [],
          },
          jwt,
          parentNode: host,
          roomName,
          userInfo: {
            displayName,
            email,
          },
          width: "100%",
        });
        apiRef.current = api;
        window.__openMeetJitsiApi = api;

        try {
          const discoveredEvents = api.getSupportedEvents?.();
          supportedEvents = Array.isArray(discoveredEvents)
            ? new Set(discoveredEvents)
            : null;
        } catch {
          supportedEvents = null;
        }

        const handleReadyToClose = () => {
          if (!isCurrentApi()) {
            return;
          }

          hangupReadyAckRef.current?.();
          if (
            localHangupRequestedRef.current ||
            normalEndForAllRef.current ||
            !joinedCurrentApi
          ) {
            endCallRef.current({
              navigateTo: `${meetingPath}/notes?feedback=1`,
              sendHangup: false,
            });
          }
        };
        addSupportedListener(
          "readyToClose",
          handleReadyToClose,
          lifecycleListeners,
        );
        addSupportedListener(
          "errorOccurred",
          handleErrorOccurred,
          connectionListeners,
        );
        addSupportedListener(
          "peerConnectionFailure",
          handlePeerConnectionFailure,
          connectionListeners,
        );
        addSupportedListener(
          "conferenceFailed",
          handleConferenceFailed,
          connectionListeners,
        );
        addSupportedListener(
          "toolbarButtonClicked",
          handleToolbarButtonClicked,
          lifecycleListeners,
        );
        addSupportedListener(
          "videoConferenceLeft",
          handleVideoConferenceLeft,
          lifecycleListeners,
        );
        endCallCleanupRef.current.add(cleanupConnectionMonitoring);

        if (RECORDING_AVAILABLE) {
          const handleRecordingStatusChanged = (event: unknown) => {
            if (!isCurrentApi()) {
              return;
            }

            const statusEvent = event as RecordingStatusChangedEvent;

            if (statusEvent.mode && statusEvent.mode !== "file") {
              return;
            }

            if (statusEvent.error) {
              recordingStopAckRef.current?.();
              recordingActiveRef.current = false;
              recordingAutoStartRequestedRef.current = false;
              setRecordingError(statusEvent.error);
              setRecordingStatus("failed");
              return;
            }

            recordingActiveRef.current = Boolean(statusEvent.on);
            if (statusEvent.on === false) {
              recordingStopAckRef.current?.();
              recordingAutoStartRequestedRef.current = false;
            }
            setRecordingError(null);
            setRecordingStatus(statusEvent.on ? "recording" : "idle");
          };
          addSupportedListener(
            "recordingStatusChanged",
            handleRecordingStatusChanged,
            lifecycleListeners,
          );
        }

        const syncParticipantCount = () => {
          const getNumberOfParticipants = api?.getNumberOfParticipants;
          if (!getNumberOfParticipants) {
            return false;
          }

          try {
            void Promise.resolve(getNumberOfParticipants.call(api)).then((count) => {
              if (
                !isCurrentApi() ||
                typeof count !== "number" ||
                !Number.isFinite(count)
              ) {
                return;
              }

              setParticipantCount(Math.max(1, Math.floor(count)));
            });
            return true;
          } catch {
            return false;
          }
        };

        addSupportedListener(
          "audioMuteStatusChanged",
          (event) => {
            if (!isCurrentApi()) {
              return;
            }

            const muted = getJitsiMutedState(event);
            if (muted !== null) {
              setIsMuted(muted);
            }
          },
          lifecycleListeners,
        );
        addSupportedListener(
          "videoMuteStatusChanged",
          (event) => {
            if (!isCurrentApi()) {
              return;
            }

            const muted = getJitsiMutedState(event);
            if (muted !== null) {
              setIsCameraOff(muted);
            }
          },
          lifecycleListeners,
        );

        const handleVideoConferenceJoined = () => {
          if (!isCurrentApi()) {
            return;
          }

          setParticipantCount(1);
          syncParticipantCount();

          joinedCurrentApi = true;
          terminalFailureRecorded = false;
          retryInFlightRef.current = false;
          setConnectionFailure(null);
          setConnectionState("connected");
          setIsPoorConnectionQuality(false);
          setHasJoined(true);
          setStatus("ready");
          startConnectionStatsSampling();
          window.dispatchEvent(
            new CustomEvent("openmeet:jitsi-video-conference-joined", {
              detail: { roomName },
            }),
          );

          if (sessionIsHost) {
            try {
              api?.executeCommand?.("toggleLobby", sessionLobbyEnabledRef.current);
            } catch {
              // The web Security control remains available for a failed live sync.
            }
          }

          if (
            shouldAutoRecord &&
            !isEndingCallRef.current &&
            !recordingAutoStartRequestedRef.current
          ) {
            recordingAutoStartRequestedRef.current = true;
            if (recordingAutoStartTimerRef.current !== null) {
              window.clearTimeout(recordingAutoStartTimerRef.current);
            }

            recordingAutoStartTimerRef.current = window.setTimeout(() => {
              recordingAutoStartTimerRef.current = null;
              if (
                disposed ||
                apiRef.current !== api ||
                isEndingCallRef.current ||
                recordingActiveRef.current
              ) {
                if (!recordingActiveRef.current) {
                  recordingAutoStartRequestedRef.current = false;
                }
                return;
              }

              recordingActiveRef.current = true;
              setRecordingError(null);
              setRecordingStatus("starting");

              try {
                api?.executeCommand?.("startRecording", {
                  extraMetadata: {
                    meetingSlug: roomName,
                    roomName,
                    source: "openmeet",
                  },
                  mode: "file",
                  shouldShare: true,
                });
              } catch (error) {
                recordingActiveRef.current = false;
                recordingAutoStartRequestedRef.current = false;
                setRecordingStatus("failed");
                setRecordingError(
                  error instanceof Error
                    ? error.message
                    : "Recording could not be started.",
                );
              }
            }, AUTO_RECORDING_START_DELAY_MS);
          }
        };
        addSupportedListener(
          "videoConferenceJoined",
          handleVideoConferenceJoined,
          lifecycleListeners,
        );
        if (sessionIsHost) {
          addSupportedListener(
            "knockingParticipant",
            (event) => {
              if (!isCurrentApi()) {
                return;
              }

              const participant = getJitsiKnockingParticipant(event);
              if (!participant) {
                return;
              }

              setLobbyKnockingParticipants((current) => {
                const withoutDuplicate = current.filter(
                  (candidate) => candidate.id !== participant.id,
                );
                return [...withoutDuplicate, participant];
              });
            },
            lifecycleListeners,
          );
        }
        addSupportedListener(
          "participantJoined",
          (event) => {
            queueParticipantPresenceNotice("joined", event);
            if (!syncParticipantCount()) {
              setParticipantCount((count) => count + 1);
            }
          },
          lifecycleListeners,
        );
        addSupportedListener(
          "participantLeft",
          (event) => {
            queueParticipantPresenceNotice("left", event);
            if (!syncParticipantCount()) {
              setParticipantCount((count) => Math.max(1, count - 1));
            }
          },
          lifecycleListeners,
        );
        setStatus("ready");
      } catch {
        if (
          !disposed &&
          jitsiGenerationRef.current === generation
        ) {
          retryInFlightRef.current = false;
          safelyDisposeJitsiApi(api);
          if (window.__openMeetJitsiApi === api) {
            delete window.__openMeetJitsiApi;
          }
          if (apiRef.current === api) {
            apiRef.current = null;
          }
          host.replaceChildren();
          setConnectionFailure(
            createConnectionFailure("startup", JITSI_EMBED_START_FAILED),
          );
          setConnectionState("failed");
          setHasJoined(false);
          setIsPoorConnectionQuality(false);
          setStatus("error");
        }
      }
    }

    void mountJitsi();

    return () => {
      disposed = true;
      cleanupConnectionMonitoring();
      endCallCleanupRef.current.delete(cleanupConnectionMonitoring);
      removeListeners(lifecycleListeners);
      if (participantPresenceTimerId !== null) {
        window.clearTimeout(participantPresenceTimerId);
      }
      if (recordingAutoStartTimerRef.current !== null) {
        window.clearTimeout(recordingAutoStartTimerRef.current);
        recordingAutoStartTimerRef.current = null;
        recordingAutoStartRequestedRef.current = false;
      }
      if (window.__openMeetJitsiApi === api) {
        delete window.__openMeetJitsiApi;
      }
      safelyDisposeJitsiApi(api);
      host.replaceChildren();
      if (apiRef.current === api) {
        apiRef.current = null;
      }
    };
  }, [
    frameHost,
    retryGeneration,
    sessionCanRecord,
    sessionDevices,
    sessionDisplayName,
    sessionEmail,
    sessionIsHost,
    sessionJitsiBaseUrl,
    sessionJwt,
    sessionMeetingId,
    sessionMeetingPath,
    sessionMeetingType,
    sessionNoiseSuppression,
    sessionRecordingDefaultEnabled,
    sessionRoomName,
    sessionStartWithAudioMuted,
    sessionStartWithVideoMuted,
    sessionUserId,
  ]);

  const shouldFloat =
    Boolean(session) &&
    (viewMode === "minimized" ||
      pathname !== session?.meetingPath ||
      (!hasStageTarget && !connectionFailure));

  useLayoutEffect(() => {
    if (!frameHost) {
      return;
    }

    const target = shouldFloat
      ? floatingTargetRef.current
      : stageTargetRef.current;

    let animationFrameId: number | null = null;
    let lastPlacementKey = "";
    const visible = Boolean(session && status === "ready" && target);
    const updatePlacement = () => {
      animationFrameId = null;
      const rect = target?.isConnected ? target.getBoundingClientRect() : null;
      const placementKey = rect
        ? `${rect.left}:${rect.top}:${rect.width}:${rect.height}:${shouldFloat}:${visible}`
        : `missing:${shouldFloat}:${visible}`;

      if (placementKey !== lastPlacementKey) {
        lastPlacementKey = placementKey;
        syncFrameHostToTarget(frameHost, target, {
          isFloating: shouldFloat,
          visible,
        });
      }

      if (visible && target?.isConnected) {
        animationFrameId = window.requestAnimationFrame(updatePlacement);
      }
    };
    const schedulePlacementUpdate = () => {
      if (animationFrameId !== null) {
        return;
      }

      animationFrameId = window.requestAnimationFrame(updatePlacement);
    };

    updatePlacement();

    const observedElements = new Set<HTMLElement>();
    let resizeObserver: ResizeObserver | null = null;

    if (target && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(schedulePlacementUpdate);
      observedElements.add(target);
      const clipElement = getFrameHostClipElement(target);

      if (clipElement) {
        observedElements.add(clipElement);
      }

      observedElements.forEach((element) => resizeObserver?.observe(element));
    }

    window.addEventListener("resize", schedulePlacementUpdate);
    window.addEventListener("scroll", schedulePlacementUpdate, true);

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }

      resizeObserver?.disconnect();
      window.removeEventListener("resize", schedulePlacementUpdate);
      window.removeEventListener("scroll", schedulePlacementUpdate, true);
    };
  }, [
    frameHost,
    pathname,
    session,
    status,
    shouldFloat,
    targetVersion,
    viewMode,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!RECORDING_AVAILABLE) {
      delete window.__openMeetRecordingStatus;
      return;
    }

    window.__openMeetRecordingStatus = recordingStatus;
    window.dispatchEvent(
      new CustomEvent("openmeet:recording-status-changed", {
        detail: { status: recordingStatus },
      }),
    );
  }, [recordingStatus]);

  useEffect(() => {
    if (!session || !startedAt) {
      return;
    }

    const updateElapsed = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    };
    updateElapsed();
    const intervalId = window.setInterval(updateElapsed, 1000);

    return () => window.clearInterval(intervalId);
  }, [session, startedAt]);

  const value = useMemo<CallSessionContextValue>(
    () => ({
      answerLobbyParticipant,
      connectionFailure,
      connectionState,
      elapsedSeconds,
      endCall,
      hasJoined,
      isCameraOff,
      isMuted,
      isPoorConnectionQuality,
      liveCaptions,
      lobbyKnockingParticipants,
      minimizeCall,
      participantCount,
      participantPresenceNotice,
      registerEndCallCleanup,
      registerStageTarget,
      recordingError,
      recordingStatus,
      retrySession,
      returnToCall,
      session,
      setLobbyEnabled,
      startRecording,
      startSession,
      status,
      toggleAudio,
      toggleParticipantsPane,
      toggleRaiseHand,
      toggleScreenShare,
      toggleVideo,
      openVirtualBackgroundDialog,
      setVirtualBackground,
      viewMode,
    }),
    [
      answerLobbyParticipant,
      connectionFailure,
      connectionState,
      elapsedSeconds,
      endCall,
      hasJoined,
      isCameraOff,
      isMuted,
      isPoorConnectionQuality,
      liveCaptions,
      lobbyKnockingParticipants,
      minimizeCall,
      participantCount,
      participantPresenceNotice,
      registerEndCallCleanup,
      recordingError,
      recordingStatus,
      registerStageTarget,
      retrySession,
      returnToCall,
      session,
      setLobbyEnabled,
      startRecording,
      startSession,
      status,
      toggleAudio,
      toggleParticipantsPane,
      toggleRaiseHand,
      toggleScreenShare,
      toggleVideo,
      openVirtualBackgroundDialog,
      setVirtualBackground,
      viewMode,
    ],
  );

  return (
    <CallSessionContext.Provider value={value}>
      {children}
      {session && shouldFloat ? (
        <MinimizedCallWidget
          captionsActive={liveCaptions.active}
          connectionFailure={connectionFailure}
          elapsedSeconds={elapsedSeconds}
          endCall={endCall}
          hasJoined={hasJoined}
          onTargetMoved={refreshFrameTarget}
          registerFloatingTarget={registerFloatingTarget}
          returnToCall={returnToCall}
          session={session}
          status={status}
        />
      ) : null}
      <div className="portal-jitsi-frame-layer">
        <div
          className="portal-jitsi-frame-host"
          data-testid="persistent-jitsi-frame-host"
          ref={registerFrameHost}
        />
      </div>
    </CallSessionContext.Provider>
  );
}

export function useCallSession() {
  const context = useContext(CallSessionContext);

  if (!context) {
    throw new Error("useCallSession must be used inside CallSessionProvider.");
  }

  return context;
}
