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
import { RoomAudioRenderer, RoomContext } from "@livekit/components-react";
import {
  type AudioCaptureOptions,
  ConnectionQuality,
  DisconnectReason,
  type LocalParticipant,
  type Participant,
  type RemoteParticipant,
  Room,
  RoomEvent,
  ScreenSharePresets,
  type VideoCaptureOptions,
  VideoPresets,
} from "livekit-client";
import { Avatar, cn, toast } from "@openmeet/ui";
import {
  Maximize2,
  PhoneOff,
} from "lucide-react";
import { useCompactDock } from "@/components/meeting/meeting-dock";
import {
  useLiveCaptions,
  type LiveCaptionsController,
} from "@/components/live-captions-card";
import {
  forgetHostedHands,
  reapplyHostedHand,
  applyHandState,
  broadcastMeetingMessage,
  isAgentParticipant,
  HAND_RAISED_ATTRIBUTE,
  OPENMEET_CONTROL_TOPIC,
  parseMeetingMessage,
  setActiveMeetingRoom,
  setMeetingHandRaised,
  useActiveMeetingRoom,
} from "@/components/meeting/livekit-room";
import { MeetingStage, type MeetingStageLayout } from "@/components/meeting/meeting-stage";
import {
  MiniCallAvatars,
  MiniCallControls,
  MiniCallViewMenu,
  type MiniCallView,
  miniCallViewStorageKey,
  readMiniCallView,
} from "@/components/meeting/mini-call";
import { useMediaWatchdog } from "@/components/meeting/use-media-watchdog";
import { useMeetingRecording } from "@/components/meeting/use-meeting-recording";
import {
  getMeetingHeartbeatDelay,
  MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS,
} from "@/lib/meeting-heartbeat.mjs";
import {
  rememberMeetingConnectionQuality,
  type MeetingConnectionQuality,
} from "@/lib/meeting-feedback";

/** Device choices from the pre-join screen, by label (ids differ per origin/session). */
export interface MeetingDeviceLabels {
  audioInput?: string;
  audioOutput?: string;
  videoInput?: string;
}

export interface CallSessionConfig {
  /**
   * Where leaving or an end-for-all sends this person. Defaults to the notes
   * with the feedback prompt; people who cannot open the notes (link joiners,
   * guests) go back to the room page instead of a 404 or the guest page.
   */
  afterCallPath?: string;
  aiNotesDefaultEnabled: boolean;
  canPublishCaptions: boolean;
  canRecord: boolean;
  captionSourceLanguage: "ar" | "en";
  captionTargetLanguage: "ar" | "en";
  captionUiLanguage: "ar" | "en";
  devices: MeetingDeviceLabels;
  displayName: string;
  email: string;
  isHost: boolean;
  lobbyEnabled: boolean;
  meetingId: string;
  meetingPath: string;
  meetingType: "regular" | "webinar";
  noiseSuppression: boolean;
  organizerName: string;
  recordingDefaultEnabled: boolean;
  /** The meeting slug. The LiveKit room name is derived from it on the server. */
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

interface CallSessionContextValue {
  /** True while a waiting-room participant has no admission yet. */
  awaitingAdmission: boolean;
  connectionFailure: CallConnectionFailure | null;
  connectionState: CallConnectionState;
  elapsedSeconds: number;
  endCall: (options?: EndCallOptions) => void;
  hasJoined: boolean;
  isCameraOff: boolean;
  isHandRaised: boolean;
  isMuted: boolean;
  isPoorConnectionQuality: boolean;
  /**
   * The call backend allows server room administration (host mute/remove,
   * raise hand). False on a hosted LiveKit reached through a token endpoint.
   */
  roomAdminAvailable: boolean;
  /** Hosted LiveKit only: HUMAIN voice agent state, null when not offered. */
  voiceAgent: { enabled: boolean } | null;
  /** Host: add or remove the HUMAIN voice agent (moves the call to a fresh room). */
  setVoiceAgentEnabled: (enabled: boolean) => Promise<boolean>;
  isScreenSharing: boolean;
  layout: MeetingStageLayout;
  liveCaptions: LiveCaptionsController;
  minimizeCall: () => void;
  /** How the minimized call shows: Speaker, Gallery or Collapse (remembered per person). */
  miniView: MiniCallView;
  setMiniView: (view: MiniCallView) => void;
  /** A page that docks the minimized call (the Space's left panel) instead of the floating card. */
  setCallDocked: (docked: boolean) => void;
  /** Where the docked call's video goes (null in Collapse view). */
  registerCallDock: (node: HTMLElement | null) => void;
  participantCount: number;
  participantPresenceNotice: ParticipantPresenceNotice | null;
  registerEndCallCleanup: (cleanup: () => void) => () => void;
  registerStageTarget: (node: HTMLElement | null) => () => void;
  /** This user may start and stop recording here (a host, and the deployment records). */
  recordingAvailable: boolean;
  recordingError: string | null;
  /** "browser": the host's tab records (hosted LiveKit); "egress": the LiveKit server does. */
  recordingMode: "browser" | "egress" | "off";
  /** When the live recording started (epoch ms), for everyone in the call. */
  recordingStartedAt: number | null;
  recordingStatus: RecordingStatus;
  retrySession: () => boolean;
  returnToCall: () => void;
  session: CallSessionConfig | null;
  setLayout: (layout: MeetingStageLayout) => void;
  setLobbyEnabled: (enabled: boolean) => boolean;
  startRecording: () => void;
  stopRecording: () => void;
  startSession: (config: CallSessionConfig) => void;
  status: CallStatus;
  toggleAudio: () => void;
  toggleRaiseHand: () => void;
  toggleScreenShare: (options?: { frameRate?: number }) => void;
  toggleVideo: () => void;
  viewMode: CallViewMode;
}

const RECONNECT_ADMISSION_POLL_MS = 4000;
const END_FOR_ALL_STATUS_TIMEOUT_MS = 1500;
const FAILURE_CODE_MAX_LENGTH = 64;
const FAILURE_CODE_SOURCE_MAX_LENGTH = 256;
const FAILURE_CODE_DISALLOWED_CHARACTERS = /[^A-Z0-9_.-]+/g;
const CALL_CONNECT_FAILED = "LIVEKIT_CONNECT_FAILED";
const CALL_TOKEN_FAILED = "LIVEKIT_TOKEN_FAILED";
const CALL_RUNTIME_FATAL = "LIVEKIT_RUNTIME_FATAL";
const CALL_UNEXPECTED_TERMINATION = "LIVEKIT_UNEXPECTED_TERMINATION";
const PARTICIPANT_PRESENCE_BURST_MS = 2400;
const MINI_WIDGET_WIDTH = 360;
const MINI_WIDGET_HEIGHT = 196;
const MINI_WIDGET_MARGIN = 16;
/**
 * Recording is decided per deployment and per user at run time
 * (`useMeetingRecording`, `GET /api/meetings/[id]/recording`): LiveKit Egress
 * on our own LiveKit server, the host's browser on a hosted LiveKit. Read
 * `recordingAvailable` from the call session; there is no build-time flag.
 */
/**
 * The shared whiteboard moves to Excalidraw. Until then the whiteboard entry is
 * disabled with a "coming soon" hint.
 */
export const WHITEBOARD_AVAILABLE = false;

const CallSessionContext = createContext<CallSessionContextValue | null>(null);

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

function notesPathForSession(
  session: Pick<CallSessionConfig, "afterCallPath" | "meetingPath"> | null,
) {
  if (!session) return "/";
  return session.afterCallPath ?? `${session.meetingPath}/notes?feedback=1`;
}

function sanitizeFailureCode(value: unknown, fallback: string) {
  if (typeof value !== "string") {
    return fallback;
  }

  const sanitized = value
    .slice(0, FAILURE_CODE_SOURCE_MAX_LENGTH)
    .trim()
    .toUpperCase()
    .replace(FAILURE_CODE_DISALLOWED_CHARACTERS, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, FAILURE_CODE_MAX_LENGTH);

  return sanitized || fallback;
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
    code: sanitizeFailureCode(
      code,
      phase === "startup" ? CALL_CONNECT_FAILED : CALL_RUNTIME_FATAL,
    ),
    ...details,
    occurredAt: new Date().toISOString(),
    phase,
  };
}

function participantDisplayName(participant: Participant) {
  return (participant.name || participant.identity || "A participant").trim().slice(0, 120);
}

async function resolveDeviceIdByLabel(
  kind: MediaDeviceKind,
  label: string | undefined,
) {
  if (!label) {
    return undefined;
  }

  try {
    const devices = await Room.getLocalDevices(kind, false);
    return devices.find((device) => device.label === label)?.deviceId;
  } catch {
    return undefined;
  }
}

class CallTokenError extends Error {
  constructor(readonly code: string, readonly status: number) {
    super(code);
    this.name = "CallTokenError";
  }
}

interface CallGrant {
  /** The meeting's call generation (personal rooms bump it per session). */
  generation: number;
  /** False on a hosted LiveKit: no server room admin (moderation, hand attribute). */
  roomAdmin: boolean;
  /** Who may publish media: webinar attendees may not, even where the token allows it. */
  role: string | null;
  /** Hosted LiveKit: HUMAIN voice agent test participant, null elsewhere. */
  voiceAgent: { enabled: boolean } | null;
  token: string;
  url: string;
}

async function fetchCallGrant(meetingId: string, slug: string, signal: AbortSignal) {
  const response = await fetch(
    `/api/meetings/${encodeURIComponent(meetingId)}/livekit/token`,
    {
      body: JSON.stringify({ slug }),
      cache: "no-store",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      method: "POST",
      signal,
    },
  );
  const payload = (await response.json().catch(() => null)) as
    | {
        capabilities?: { roomAdmin?: unknown; voiceAgent?: { enabled?: unknown } | null };
        error?: unknown;
        generation?: unknown;
        role?: unknown;
        token?: unknown;
        url?: unknown;
      }
    | null;

  if (!response.ok) {
    throw new CallTokenError(
      typeof payload?.error === "string" ? payload.error : CALL_TOKEN_FAILED,
      response.status,
    );
  }

  if (typeof payload?.token !== "string" || typeof payload.url !== "string") {
    throw new CallTokenError(CALL_TOKEN_FAILED, response.status);
  }

  return {
    generation: typeof payload.generation === "number" ? payload.generation : 0,
    role: typeof payload.role === "string" ? payload.role : null,
    roomAdmin: payload.capabilities?.roomAdmin !== false,
    token: payload.token,
    url: payload.url,
    voiceAgent: payload.capabilities?.voiceAgent
      ? { enabled: payload.capabilities.voiceAgent.enabled === true }
      : null,
  } satisfies CallGrant;
}

/**
 * True when the meeting status says this call is over for everyone: the
 * meeting ended, or (personal rooms) its call generation moved past the one
 * this connection joined.
 */
function sessionEndedFor(status: unknown, joinedGeneration: number) {
  if (!status || typeof status !== "object") return false;
  const record = status as { callGeneration?: unknown; endedAt?: unknown };
  return (
    typeof record.endedAt === "string" ||
    (typeof record.callGeneration === "number" && record.callGeneration > joinedGeneration)
  );
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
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
    ".portal-mini-call-preview, .portal-call-stage-shell, .portal-call-dock-stage",
  );
}

/**
 * ROOM LAYERING CONTRACT — the single documented stacking scheme for the live
 * room. The persistent call host (the LiveKit stage) is a fixed-position
 * sibling of the room markup, so every piece of chrome that may overlap the
 * stage MUST sit above the host.
 *
 *   60  persistent call host, docked over the room stage
 *   69  persistent call host, floating inside the minimized call widget
 *   70  minimized call widget frame; live-room header bar
 *   80  in-call chrome that overlaps the stage: the overflow menu and the
 *       End-for-all confirm dialog live here
 *   95  pointer-events-none stage overlay layer (reactions, captions,
 *       whiteboard fallback), which is a DOM child of the stage section
 *   96  the room side panel below md, where it overlays the stage (it would
 *       otherwise sit under the agent chip and captions)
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

function describeMiniCallStatus(
  connectionFailure: CallConnectionFailure | null,
  status: CallStatus,
  hasJoined: boolean,
) {
  const failed = connectionFailure !== null || status === "error";
  const label = connectionFailure?.phase === "runtime"
    ? "Connection lost"
    : failed
      ? "Not connected"
      : hasJoined
        ? "Live"
        : "Connecting";
  return { failed, label };
}

function MiniCallSurface({ phone, ...props }: { phone: boolean } & Parameters<typeof MinimizedCallWidget>[0]) {
  return phone ? <PhoneCallBar {...props} /> : <MinimizedCallWidget {...props} />;
}

function MinimizedCallWidget({
  connectionFailure,
  elapsedSeconds,
  endCall,
  hasJoined,
  onTargetMoved,
  participantCount,
  registerFloatingTarget,
  returnToCall,
  session,
  status,
}: {
  connectionFailure: CallConnectionFailure | null;
  elapsedSeconds: number;
  endCall: (options?: EndCallOptions) => void;
  hasJoined: boolean;
  onTargetMoved: () => void;
  participantCount: number;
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
  const { miniView } = useCallSession();
  const { failed, label: statusLabel } = describeMiniCallStatus(connectionFailure, status, hasJoined);
  const statusTone = failed ? "danger" : "default";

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

  // A taller view (Gallery) must not push the card off the bottom of the window.
  useLayoutEffect(() => {
    const rect = widgetRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition((current) => {
      const maxY = Math.max(MINI_WIDGET_MARGIN, window.innerHeight - rect.height - MINI_WIDGET_MARGIN);
      return current.y > maxY ? { ...current, y: maxY } : current;
    });
    onTargetMoved();
  }, [miniView, onTargetMoved]);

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
      {miniView === "collapse" ? (
        <div
          className="flex cursor-grab touch-none items-center gap-2 px-3 py-2.5 active:cursor-grabbing"
          data-testid="mini-call-collapsed"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{ background: "var(--dialog)" }}
        >
          <div className="min-w-0 flex-1 overflow-hidden">
            <MiniCallAvatars max={6} size="sm" />
          </div>
          <div onPointerDown={(event) => event.stopPropagation()}>
            <MiniCallViewMenu />
          </div>
        </div>
      ) : (
      <div
        className="portal-mini-call-preview"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        ref={registerFloatingTarget}
        style={miniView === "gallery" ? { height: 220 } : undefined}
      >
        <div className="absolute end-2 top-2 z-[3] rounded-lg bg-black/45" onPointerDown={(event) => event.stopPropagation()}>
          <MiniCallViewMenu dark />
        </div>
        {/* Once media is live the stage (active speaker, or their initials
            when the camera is off) shows through. Before that the widget
            shows your own initials, never the product logo. */}
        {hasJoined ? null : (
          <div
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center bg-[#16191d]"
          >
            <Avatar
              alt={session.displayName}
              fallback={session.displayName}
              shape="circle"
              size="lg"
              softColor="slate"
            />
          </div>
        )}
        {/* Drag handle: one bar, so it never reads as a "more" menu. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-2 z-[2] h-1 w-8 -translate-x-1/2 rounded-full bg-white/60 shadow-sm"
        />
      </div>
      )}
      <div className="flex justify-center border-t border-[var(--line)] px-3 py-2" style={{ background: "var(--dialog)" }}>
        <MiniCallControls showLeave={false} showReturn={false} size="sm" />
      </div>
      {/* --card is translucent in dark mode; the widget floats over pages. */}
      <div className="portal-mini-call-footer" style={{ background: "var(--dialog)" }}>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {session.title}
          </p>
          <p
            className={cn(
              "truncate text-xs tabular-nums",
              statusTone === "danger" ? "text-destructive" : "text-secondary-foreground",
            )}
          >
            {statusLabel} · {formatElapsedSeconds(elapsedSeconds)}
            {hasJoined
              ? ` · ${participantCount === 1 ? "1 person" : `${participantCount} people`}`
              : ""}
          </p>
        </div>
        <button
          className="portal-mini-call-return"
          onClick={returnToCall}
          style={{ background: "var(--dialog)" }}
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


type PhoneCallBarDock = "bottom" | "top";
const PHONE_CALL_BAR_DOCK_KEY = "openmeet.call.phone-bar-dock";
const PHONE_CALL_BAR_GAP_PX = 8;
const PHONE_CALL_BAR_DRAG_SLOP_PX = 6;

function readPhoneCallBarDock(): PhoneCallBarDock {
  try {
    return window.sessionStorage.getItem(PHONE_CALL_BAR_DOCK_KEY) === "top" ? "top" : "bottom";
  } catch {
    return "bottom";
  }
}

/**
 * The minimized call on phones: a slim bar docked to the bottom (or, after a
 * drag, the top) edge. The app shell gives up that strip of the screen
 * (`--mini-call-bar-space`), so the bar never covers a composer, tab or
 * button underneath. Return and Leave are 44px targets.
 */
function PhoneCallBar({
  connectionFailure,
  elapsedSeconds,
  endCall,
  hasJoined,
  onTargetMoved,
  participantCount,
  registerFloatingTarget,
  returnToCall,
  session,
  status,
}: {
  connectionFailure: CallConnectionFailure | null;
  elapsedSeconds: number;
  endCall: (options?: EndCallOptions) => void;
  hasJoined: boolean;
  onTargetMoved: () => void;
  participantCount: number;
  registerFloatingTarget: (node: HTMLElement | null) => void;
  returnToCall: () => void;
  session: CallSessionConfig;
  status: CallStatus;
}) {
  const barRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ moved: boolean; pointerId: number; startY: number } | null>(null);
  const [dock, setDock] = useState<PhoneCallBarDock>(readPhoneCallBarDock);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const { failed, label: statusLabel } = describeMiniCallStatus(connectionFailure, status, hasJoined);

  // Reserve the bar's strip of the screen so page content ends above (or
  // starts below) it instead of sliding underneath.
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const root = document.documentElement;
    const reserve = () => {
      // offsetTop ignores the drag transform, so this is the docked place.
      const space =
        dock === "bottom"
          ? window.innerHeight - bar.offsetTop + PHONE_CALL_BAR_GAP_PX
          : bar.offsetTop + bar.offsetHeight + PHONE_CALL_BAR_GAP_PX;
      root.style.setProperty("--mini-call-bar-space", `${Math.max(0, Math.round(space))}px`);
      onTargetMoved();
    };
    reserve();
    root.dataset.miniCallDock = dock;
    const observer = new ResizeObserver(reserve);
    observer.observe(bar);
    window.addEventListener("resize", reserve);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", reserve);
      root.style.removeProperty("--mini-call-bar-space");
      delete root.dataset.miniCallDock;
    };
  }, [dock, onTargetMoved]);

  useEffect(() => {
    onTargetMoved();
  }, [dragOffset, onTargetMoved]);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    dragRef.current = { moved: false, pointerId: event.pointerId, startY: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const offset = event.clientY - drag.startY;
    if (!drag.moved && Math.abs(offset) < PHONE_CALL_BAR_DRAG_SLOP_PX) return;
    drag.moved = true;
    setDragOffset(offset);
  }

  function finishDrag(event: PointerEvent<HTMLElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const bar = barRef.current;
    if (drag.moved && !cancelled && bar) {
      const rect = bar.getBoundingClientRect();
      // Snap to whichever edge the bar's centre is closer to.
      const next: PhoneCallBarDock =
        rect.top + rect.height / 2 < window.innerHeight / 2 ? "top" : "bottom";
      setDock(next);
      try {
        window.sessionStorage.setItem(PHONE_CALL_BAR_DOCK_KEY, next);
      } catch {
        // Storage can be unavailable; the bar still docks for this page.
      }
    }
    setDragOffset(null);
  }

  return (
    <section
      aria-label="Minimized active meeting"
      className="portal-phone-call-bar"
      data-dock={dock}
      data-dragging={dragOffset !== null ? "true" : undefined}
      data-testid="minimized-call-widget"
      onPointerCancel={(event) => finishDrag(event, true)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishDrag(event, false)}
      ref={barRef}
      style={dragOffset !== null ? { transform: `translate3d(0, ${dragOffset}px, 0)` } : undefined}
    >
      <div className="portal-mini-call-preview portal-phone-call-bar-preview" ref={registerFloatingTarget}>
        {hasJoined ? null : (
          <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-[#16191d]">
            <Avatar
              alt={session.displayName}
              fallback={session.displayName}
              shape="circle"
              size="sm"
              softColor="slate"
            />
          </div>
        )}
      </div>
      {/* Opaque only to the right of the thumbnail: the call video is a layer
          below this bar and shows through the transparent preview. */}
      <div className="portal-phone-call-bar-body">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{session.title}</p>
        <p
          className={cn(
            "flex min-w-0 items-center gap-1.5 truncate text-xs tabular-nums",
            failed ? "text-destructive" : "text-secondary-foreground",
          )}
        >
          {!failed && hasJoined ? (
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-success" />
          ) : null}
          <span className="truncate">
            {statusLabel} · {formatElapsedSeconds(elapsedSeconds)}
            {hasJoined
              ? ` · ${participantCount === 1 ? "1 person" : `${participantCount} people`}`
              : ""}
          </span>
        </p>
      </div>
      <button
        aria-label="Return to call"
        className="portal-phone-call-bar-button portal-phone-call-bar-return"
        onClick={returnToCall}
        title="Return to call"
        type="button"
      >
        <Maximize2 aria-hidden="true" className="size-5" />
      </button>
      <button
        aria-label="Leave call"
        className="portal-phone-call-bar-button portal-phone-call-bar-leave"
        onClick={() => endCall({ navigateTo: notesPathForSession(session) })}
        title="Leave call"
        type="button"
      >
        <PhoneOff aria-hidden="true" className="size-5" />
      </button>
      </div>
    </section>
  );
}

export function CallSessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const roomRef = useRef<Room | null>(null);
  const frameHostRef = useRef<HTMLDivElement | null>(null);
  const stageTargetRef = useRef<HTMLElement | null>(null);
  const floatingTargetRef = useRef<HTMLElement | null>(null);
  const dockTargetRef = useRef<HTMLElement | null>(null);
  const [callDocked, setCallDockedState] = useState(false);
  const [miniView, setMiniViewState] = useState<MiniCallView>("speaker");
  const endCallRef = useRef<(options?: EndCallOptions) => void>(() => undefined);
  const endCallCleanupRef = useRef(new Set<() => void>());
  const isEndingCallRef = useRef(false);
  const connectGenerationRef = useRef(0);
  const localHangupRequestedRef = useRef(false);
  const normalEndForAllRef = useRef(false);
  const retryInFlightRef = useRef(false);
  const participantPresenceNoticeIdRef = useRef(0);
  const recentConnectionQualityRef = useRef<MeetingConnectionQuality>("unknown");
  const [awaitingAdmission, setAwaitingAdmission] = useState(false);
  const [connectionFailure, setConnectionFailure] =
    useState<CallConnectionFailure | null>(null);
  const [connectionState, setConnectionState] =
    useState<CallConnectionState>("connected");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [frameHost, setFrameHost] = useState<HTMLDivElement | null>(null);
  const [hasStageTarget, setHasStageTarget] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [roomAdminAvailable, setRoomAdminAvailable] = useState(true);
  const [voiceAgent, setVoiceAgent] = useState<{ enabled: boolean } | null>(null);
  const retrySessionRef = useRef<() => boolean>(() => false);
  // Webinar attendees never publish, even where the token would allow it
  // (a hosted LiveKit token endpoint always grants publish).
  const canPublishRef = useRef(true);
  // Capture options chosen at join (pre-join device, audio processing). A
  // track that starts muted is created later by a toggle, which otherwise
  // opened the browser's default device instead of the one picked.
  const audioCaptureRef = useRef<AudioCaptureOptions>({});
  const videoCaptureRef = useRef<VideoCaptureOptions>({});
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPoorConnectionQuality, setIsPoorConnectionQuality] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [layout, setLayout] = useState<MeetingStageLayout>("grid");
  const [participantCount, setParticipantCount] = useState(1);
  const [participantPresenceNotice, setParticipantPresenceNotice] =
    useState<ParticipantPresenceNotice | null>(null);
  const [session, setSession] = useState<CallSessionConfig | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [retryGeneration, setRetryGeneration] = useState(0);
  const [targetVersion, setTargetVersion] = useState(0);
  const [viewMode, setViewMode] = useState<CallViewMode>("room");
  const activeRoom = useActiveMeetingRoom();
  const phoneLayout = useCompactDock();
  // Live captions come from the meeting agent; see components/live-captions-card.tsx.
  const liveCaptions = useLiveCaptions({
    enabled: hasJoined,
    isHost: session?.isHost ?? false,
    meetingId: session?.meetingId ?? "",
    slug: session?.roomName ?? "",
    userId: session?.userId ?? "",
  });

  const registerFrameHost = useCallback((node: HTMLDivElement | null) => {
    frameHostRef.current = node;

    if (node) {
      hideFrameHost(node);
    }

    setFrameHost(node);
  }, []);

  const resetCallState = useCallback(() => {
    retryInFlightRef.current = false;
    setAwaitingAdmission(false);
    setConnectionFailure(null);
    setConnectionState("connected");
    setElapsedSeconds(0);
    setHasJoined(false);
    setIsCameraOff(false);
    setIsHandRaised(false);
    setIsMuted(false);
    setIsScreenSharing(false);
    setParticipantCount(1);
    setIsPoorConnectionQuality(false);
    setParticipantPresenceNotice(null);
    localHangupRequestedRef.current = false;
    normalEndForAllRef.current = false;
  }, []);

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
          const room = roomRef.current;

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

          endCallCleanupRef.current.forEach((cleanup) => {
            try {
              cleanup();
            } catch {
              // Keep teardown moving if an optional side-channel cleanup fails.
            }
          });

          // Invalidate the connect loop first so its Disconnected handler and
          // any in-flight token poll treat this as a deliberate leave.
          connectGenerationRef.current += 1;
          roomRef.current = null;
          setActiveMeetingRoom(null);

          try {
            await room?.disconnect(true);
          } catch {
            // A failed disconnect still releases the local tracks below.
          }

          resetCallState();
          setSession(null);
          setStartedAt(null);
          setStatus("idle");
          setViewMode("room");

          if (navigateTo && pathname !== navigateTo) {
            router.push(navigateTo);
            return;
          }

          if (navigateTo) {
            // Back on the room page itself: reload its server state so an
            // ended meeting shows as ended.
            router.refresh();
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
    [pathname, resetCallState, router, session],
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
    setSession((current) => {
      if (current?.roomName === config.roomName) {
        // Already in this call (for example returning from Minimize): refresh
        // the descriptive fields, but never reconnect.
        return {
          ...current,
          aiNotesDefaultEnabled: config.aiNotesDefaultEnabled,
          canPublishCaptions: config.canPublishCaptions,
          canRecord: config.canRecord,
          captionSourceLanguage: config.captionSourceLanguage,
          captionTargetLanguage: config.captionTargetLanguage,
          captionUiLanguage: config.captionUiLanguage,
          afterCallPath: config.afterCallPath,
          isHost: config.isHost,
          lobbyEnabled: config.lobbyEnabled,
          meetingPath: config.meetingPath,
          organizerName: config.organizerName,
          title: config.title,
        };
      }

      setParticipantPresenceNotice(null);
      setParticipantCount(1);
      localHangupRequestedRef.current = false;
      normalEndForAllRef.current = false;
      recentConnectionQualityRef.current = "unknown";
      setIsMuted(config.startWithAudioMuted);
      setIsCameraOff(config.startWithVideoMuted);
      return { ...config, recordingDefaultEnabled: false };
    });
    setStartedAt((current) => current ?? Date.now());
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

  const registerCallDock = useCallback((node: HTMLElement | null) => {
    dockTargetRef.current = node;
    setTargetVersion((value) => value + 1);
  }, []);

  const setCallDocked = useCallback((docked: boolean) => {
    setCallDockedState(docked);
    setTargetVersion((value) => value + 1);
  }, []);

  const miniViewUserId = session?.userId;
  useEffect(() => {
    setMiniViewState(readMiniCallView(miniViewUserId));
  }, [miniViewUserId]);
  const setMiniView = useCallback(
    (view: MiniCallView) => {
      setMiniViewState(view);
      setTargetVersion((value) => value + 1);
      if (!miniViewUserId) return;
      try {
        window.localStorage.setItem(miniCallViewStorageKey(miniViewUserId), view);
      } catch {
        // Not remembered in private mode.
      }
    },
    [miniViewUserId],
  );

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

    if (
      !session ||
      !frameHostRef.current?.isConnected ||
      isEndingCallRef.current ||
      !session.meetingId ||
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

  useEffect(() => {
    retrySessionRef.current = retrySession;
  }, [retrySession]);

  const setVoiceAgentEnabled = useCallback(
    async (enabled: boolean) => {
      if (!session?.meetingId || !session.roomName) return false;
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(session.meetingId)}/livekit/voice-agent`,
        {
          body: JSON.stringify({ enabled, slug: session.roomName }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      ).catch(() => null);
      if (!response?.ok) return false;
      // The agent is dispatched only into a new room: everyone moves there.
      broadcastMeetingMessage({ kind: "call-moved" });
      await new Promise((resolve) => window.setTimeout(resolve, 300));
      return retrySession();
    },
    [retrySession, session],
  );

  const toggleAudio = useCallback(() => {
    const participant = roomRef.current?.localParticipant;

    if (!participant || roomRef.current?.state !== "connected") {
      // Before the call connects this edits the start-muted choice.
      setIsMuted((value) => !value);
      return;
    }

    const next = !participant.isMicrophoneEnabled;
    if (next && !canPublishRef.current) {
      toast.info("Attendees listen in this webinar; the hosts speak.");
      return;
    }
    void participant.setMicrophoneEnabled(next, audioCaptureRef.current).catch(() => {
      toast.error("Your microphone could not be turned on. Check the browser permission.");
    });
  }, []);

  const toggleVideo = useCallback(() => {
    const participant = roomRef.current?.localParticipant;

    if (!participant || roomRef.current?.state !== "connected") {
      setIsCameraOff((value) => !value);
      return;
    }

    const next = !participant.isCameraEnabled;
    if (next && !canPublishRef.current) {
      toast.info("Attendees listen in this webinar; the hosts speak.");
      return;
    }
    void participant.setCameraEnabled(next, videoCaptureRef.current).catch(() => {
      toast.error("Your camera could not be turned on. Check the browser permission.");
    });
  }, []);

  const toggleScreenShare = useCallback((options: { frameRate?: number } = {}) => {
    const participant = roomRef.current?.localParticipant;

    if (!participant || roomRef.current?.state !== "connected") {
      return;
    }

    const next = !participant.isScreenShareEnabled;
    if (next && !canPublishRef.current) {
      toast.info("Attendees cannot share their screen in this webinar.");
      return;
    }
    const frameRate = options.frameRate ?? 15;
    // Text and slides stay sharp at 15 fps ("detail"); a 30 fps tab share is
    // video, so it favours smooth motion.
    const motion = frameRate >= 30;
    void participant
      .setScreenShareEnabled(
        next,
        {
          // Tab/system audio is offered by the browser where supported.
          audio: true,
          contentHint: motion ? "motion" : "detail",
          resolution: { ...ScreenSharePresets.h1080fps15.resolution, frameRate },
          selfBrowserSurface: "exclude",
          surfaceSwitching: "include",
          systemAudio: "include",
        },
        {
          screenShareEncoding: {
            ...(motion ? ScreenSharePresets.h1080fps30 : ScreenSharePresets.h1080fps15).encoding,
            maxFramerate: frameRate,
          },
        },
      )
      .catch((error: unknown) => {
        // Cancelling the browser picker is not an error worth a toast.
        if (error instanceof Error && error.name === "NotAllowedError") {
          return;
        }

        toast.error("Screen sharing could not start.");
      });
  }, []);

  const handMeetingId = session?.meetingId;
  const handRoomName = session?.roomName;
  const toggleRaiseHand = useCallback(() => {
    const participant = roomRef.current?.localParticipant;

    if (!participant || roomRef.current?.state !== "connected") {
      return;
    }

    if (!handMeetingId || !handRoomName) {
      return;
    }

    const raised = Boolean(Number(participant.attributes[HAND_RAISED_ATTRIBUTE] ?? 0));
    // Participants cannot write their own attributes; the portal sets it.
    void setMeetingHandRaised(handMeetingId, {
      raised: !raised,
      slug: handRoomName,
    }).then((error) => {
      if (error) {
        toast.error(error);
      }
    });
  }, [handMeetingId, handRoomName]);

  const setLobbyEnabled = useCallback(
    (enabled: boolean) => {
      if (!session?.isHost) {
        return false;
      }

      // The waiting room is enforced by the token route (admission ledger),
      // so the persisted setting is already live; this only mirrors it.
      setSession((current) =>
        current && current.isHost ? { ...current, lobbyEnabled: enabled } : current,
      );
      return true;
    },
    [session?.isHost],
  );

  const recording = useMeetingRecording({
    enabled: hasJoined,
    meetingId: session?.meetingId ?? "",
    registerEndCallCleanup,
    room: activeRoom ?? null,
    slug: session?.roomName ?? "",
    userId: session?.userId ?? "",
  });
  const startRecording = recording.start;
  const stopRecording = recording.stop;
  const recordingError = recording.error;

  const sessionMeetingId = session?.meetingId;
  const sessionRoomName = session?.roomName;
  const sessionHasDisplayName = Boolean(session?.displayName);
  const sessionUserId = session?.userId ?? "";
  // Connect-time preferences are read through a ref: changing them after the
  // call started (for example on return from Minimize) must never reconnect.
  const sessionRef = useRef(session);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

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

  // The LiveKit connection. One Room per (meeting, retry); its lifecycle
  // events drive join state, presence, reconnect UI, and termination.
  useEffect(() => {
    if (!sessionMeetingId || !sessionRoomName || !sessionHasDisplayName) {
      return;
    }

    const generation = ++connectGenerationRef.current;
    const abort = new AbortController();
    const meetingId = sessionMeetingId;
    const roomName = sessionRoomName;
    const config = sessionRef.current;
    const noiseSuppression = config?.noiseSuppression ?? true;
    let joined = false;
    // The call generation this connection joined; a newer one in the meeting
    // status means a personal room's session was ended for everyone.
    let joinedGeneration = 0;
    let terminalFailureRecorded = false;
    let terminationCheckInFlight = false;
    let participantPresenceTimerId: number | null = null;
    const participantPresence = {
      joined: new Map<string, string>(),
      left: new Map<string, string>(),
    };
    forgetHostedHands();
    const room = new Room({
      adaptiveStream: true,
      audioCaptureDefaults: {
        autoGainControl: true,
        echoCancellation: true,
        noiseSuppression,
      },
      disconnectOnPageLeave: true,
      dynacast: true,
      publishDefaults: {
        // ~40 kbps Opus for speech (LiveKit's speech preset is 24 kbps);
        // DTX and RED as LiveKit recommends for voice.
        audioPreset: { maxBitrate: 40_000 },
        dtx: true,
        red: true,
        screenShareEncoding: ScreenSharePresets.h1080fps15.encoding,
        simulcast: true,
        videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
      },
      videoCaptureDefaults: {
        resolution: VideoPresets.h720.resolution,
      },
    });
    roomRef.current = room;

    const isCurrent = () =>
      !abort.signal.aborted &&
      connectGenerationRef.current === generation &&
      roomRef.current === room;

    const syncLocalState = () => {
      if (!isCurrent()) {
        return;
      }

      const local: LocalParticipant = room.localParticipant;
      setIsMuted(!local.isMicrophoneEnabled);
      setIsCameraOff(!local.isCameraEnabled);
      setIsScreenSharing(local.isScreenShareEnabled);
      setIsHandRaised(Boolean(Number(local.attributes[HAND_RAISED_ATTRIBUTE] ?? 0)));
    };

    const syncParticipantCount = () => {
      if (isCurrent()) {
        // The meeting agent ("OpenMeet AI") is not a person in the call.
        let humans = 1;
        room.remoteParticipants.forEach((participant) => {
          if (!isAgentParticipant(participant)) humans += 1;
        });
        setParticipantCount(humans);
      }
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

      if (!isCurrent() || lines.length === 0) {
        return;
      }

      setParticipantPresenceNotice({
        id: ++participantPresenceNoticeIdRef.current,
        message: lines.join(" · "),
      });
    };

    const queueParticipantPresenceNotice = (
      action: "joined" | "left",
      participant: RemoteParticipant,
    ) => {
      if (!joined || !isCurrent() || participant.identity === sessionUserId) {
        return;
      }

      participantPresence[action].set(participant.identity, participantDisplayName(participant));

      if (participantPresenceTimerId === null) {
        participantPresenceTimerId = window.setTimeout(
          flushParticipantPresenceNotice,
          PARTICIPANT_PRESENCE_BURST_MS,
        );
      }
    };

    const markFailure = (
      phase: CallConnectionFailure["phase"],
      code: string,
    ) => {
      if (!isCurrent() || terminalFailureRecorded) {
        return;
      }

      terminalFailureRecorded = true;
      retryInFlightRef.current = false;
      setConnectionFailure(
        createConnectionFailure(
          phase,
          code,
          phase === "termination"
            ? {
                connectionQuality: recentConnectionQualityRef.current,
                recordingActive: false,
              }
            : {},
        ),
      );
      setConnectionState("failed");
      setHasJoined(false);
      setIsPoorConnectionQuality(false);
      setStatus("error");
    };

    const handleUnexpectedDisconnect = () => {
      if (
        !isCurrent() ||
        !joined ||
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
          endedForAll = sessionEndedFor(payload, joinedGeneration);
        } catch {
          // A status check must not delay recovery when the call and network both stop.
        } finally {
          window.clearTimeout(timeoutId);
          terminationCheckInFlight = false;
        }

        if (!isCurrent()) {
          return;
        }

        if (endedForAll) {
          endCallRef.current({
            navigateTo: notesPathForSession(sessionRef.current),
            normalEndForAll: true,
            sendHangup: false,
          });
          return;
        }

        markFailure("termination", CALL_UNEXPECTED_TERMINATION);
      })();
    };

    room
      .on(RoomEvent.Reconnecting, () => {
        if (isCurrent()) {
          setConnectionState((current) => (current === "failed" ? current : "reconnecting"));
        }
      })
      .on(RoomEvent.SignalReconnecting, () => {
        if (isCurrent()) {
          setConnectionState((current) => (current === "failed" ? current : "reconnecting"));
        }
      })
      .on(RoomEvent.Reconnected, () => {
        if (isCurrent()) {
          setConnectionState("connected");
        }
      })
      .on(RoomEvent.Disconnected, (reason?: DisconnectReason) => {
        if (!isCurrent()) {
          return;
        }

        const afterCallPath = notesPathForSession(sessionRef.current);

        if (reason === DisconnectReason.CLIENT_INITIATED) {
          return;
        }

        if (reason === DisconnectReason.ROOM_DELETED) {
          // The organizer ended the meeting for everyone.
          endCallRef.current({
            navigateTo: afterCallPath,
            normalEndForAll: true,
            sendHangup: false,
          });
          return;
        }

        if (reason === DisconnectReason.PARTICIPANT_REMOVED) {
          toast.info("The host removed you from the meeting.");
          endCallRef.current({ navigateHome: true, sendHangup: false });
          return;
        }

        if (reason === DisconnectReason.DUPLICATE_IDENTITY) {
          // Startup-style failure: its own copy and no Rejoin, so two tabs
          // do not keep knocking each other out.
          markFailure("startup", "JOINED_FROM_ANOTHER_TAB");
          return;
        }

        if (!joined) {
          markFailure("startup", CALL_CONNECT_FAILED);
          return;
        }

        handleUnexpectedDisconnect();
      })
      .on(RoomEvent.ParticipantConnected, (participant) => {
        if (!isAgentParticipant(participant)) queueParticipantPresenceNotice("joined", participant);
        syncParticipantCount();
      })
      .on(RoomEvent.ParticipantDisconnected, (participant) => {
        forgetHostedHands(participant.identity);
        if (!isAgentParticipant(participant)) queueParticipantPresenceNotice("left", participant);
        syncParticipantCount();
      })
      .on(RoomEvent.LocalTrackPublished, syncLocalState)
      .on(RoomEvent.LocalTrackUnpublished, syncLocalState)
      .on(RoomEvent.TrackMuted, (_publication, participant) => {
        if (participant.isLocal) {
          syncLocalState();
        }
      })
      .on(RoomEvent.TrackUnmuted, (_publication, participant) => {
        if (participant.isLocal) {
          syncLocalState();
        }
      })
      .on(RoomEvent.ParticipantAttributesChanged, (_changed, participant) => {
        reapplyHostedHand(participant);
        if (participant.isLocal) {
          syncLocalState();
        }
      })
      .on(RoomEvent.ConnectionQualityChanged, (quality, participant) => {
        if (!isCurrent() || !participant.isLocal || quality === ConnectionQuality.Unknown) {
          return;
        }

        const isPoor =
          quality === ConnectionQuality.Poor || quality === ConnectionQuality.Lost;
        recentConnectionQualityRef.current = isPoor ? "poor" : "good";
        setIsPoorConnectionQuality(isPoor);
      })
      .on(RoomEvent.MediaDevicesError, () => {
        if (isCurrent()) {
          toast.error("A camera or microphone could not be used. Check your devices and browser permissions.");
        }
      })
      .on(RoomEvent.DataReceived, (payload, _participant, _kind, topic) => {
        if (topic !== OPENMEET_CONTROL_TOPIC || !isCurrent()) {
          return;
        }

        const message = parseMeetingMessage(payload);
        const local = room.localParticipant;

        if (message?.kind === "hand") {
          // Hosted LiveKit hand raise: your own hand, or a host lowering one.
          const sender = _participant;
          if (
            sender &&
            (sender.identity === message.identity ||
              (message.raisedAt === null && sender.attributes["openmeet.role"] === "host"))
          ) {
            applyHandState(message.identity, message.raisedAt);
          }
          return;
        }

        if (message?.kind === "call-moved" && _participant?.attributes["openmeet.role"] === "host") {
          toast.info("The host restarted the call. Reconnecting…");
          retrySessionRef.current();
          return;
        }

        // A hosted LiveKit room cannot be deleted from the server, so "End
        // meeting for all" also arrives as a host message. The meeting status
        // decides, so a spoofed message cannot end anyone's call.
        if (
          message?.kind === "meeting-ended" &&
          _participant?.attributes["openmeet.role"] === "host"
        ) {
          void (async () => {
            const response = await fetch(
              `/api/meetings/${meetingId}/status?slug=${encodeURIComponent(roomName)}`,
              { cache: "no-store", headers: { Accept: "application/json" } },
            ).catch(() => null);
            const status: unknown = await response?.json().catch(() => null);
            if (isCurrent() && sessionEndedFor(status, joinedGeneration)) {
              endCallRef.current({
                navigateTo: notesPathForSession(sessionRef.current),
                normalEndForAll: true,
                sendHangup: false,
              });
            }
          })();
          return;
        }

        if (!message || !("identity" in message) || message.identity !== local.identity) {
          return;
        }

        // Only a host's request is honoured. `openmeet.role` is trustworthy
        // because tokens do not grant canUpdateOwnMetadata.
        const sender = _participant;
        if (!sender || sender.attributes["openmeet.role"] !== "host") {
          return;
        }

        if (message.kind === "lower-hand") {
          // The host already lowered it through the portal; this is the notice.
          toast.info("The host lowered your hand.");
          return;
        }

        if (message.kind === "ask-unmute" && !local.isMicrophoneEnabled) {
          toast.info("The host is asking you to unmute.", {
            action: {
              label: "Unmute",
              onClick: () => {
                if (canPublishRef.current) {
                  void local.setMicrophoneEnabled(true, audioCaptureRef.current).catch(() => undefined);
                }
              },
            },
            duration: 10_000,
          });
        }
      });

    async function connect() {
      setConnectionState("connected");
      setIsPoorConnectionQuality(false);
      setStatus("loading");
      setHasJoined(false);

      let grant: CallGrant | null = null;

      try {
        while (!abort.signal.aborted) {
          try {
            grant = await fetchCallGrant(meetingId, roomName, abort.signal);
            break;
          } catch (error) {
            if (error instanceof CallTokenError && error.code === "admission_required") {
              if (isCurrent()) {
                setAwaitingAdmission(true);
              }

              await sleep(RECONNECT_ADMISSION_POLL_MS, abort.signal);
              continue;
            }

            throw error;
          }
        }

        if (!grant || !isCurrent()) {
          return;
        }

        setAwaitingAdmission(false);

        const devices = config?.devices ?? {};
        const [audioInput, videoInput, audioOutput] = await Promise.all([
          resolveDeviceIdByLabel("audioinput", devices.audioInput),
          resolveDeviceIdByLabel("videoinput", devices.videoInput),
          resolveDeviceIdByLabel("audiooutput", devices.audioOutput),
        ]);

        await room.connect(grant.url, grant.token, { autoSubscribe: true });

        if (!isCurrent()) {
          await room.disconnect(true).catch(() => undefined);
          return;
        }

        joined = true;
        retryInFlightRef.current = false;
        setActiveMeetingRoom(room);
        setConnectionFailure(null);
        setConnectionState("connected");
        joinedGeneration = grant.generation;
        setRoomAdminAvailable(grant.roomAdmin);
        if (!grant.roomAdmin) {
          // Hosted LiveKit: hands already up live in the portal, not in attributes.
          void fetch(
            `/api/meetings/${encodeURIComponent(meetingId)}/livekit/presence?slug=${encodeURIComponent(roomName)}`,
            { cache: "no-store" },
          )
            .then((response) => (response.ok ? response.json() : null))
            .then((payload: { hands?: Record<string, number> } | null) => {
              if (!isCurrent()) return;
              for (const [identity, raisedAt] of Object.entries(payload?.hands ?? {})) {
                applyHandState(identity, raisedAt);
              }
            })
            .catch(() => undefined);
        }
        setVoiceAgent(grant.voiceAgent);
        setHasJoined(true);
        setStatus("ready");
        syncParticipantCount();
        window.dispatchEvent(
          new CustomEvent("openmeet:call-joined", { detail: { roomName } }),
        );

        if (audioOutput) {
          void room.switchActiveDevice("audiooutput", audioOutput).catch(() => undefined);
        }

        const canPublish =
          room.localParticipant.permissions?.canPublish !== false && grant.role !== "attendee";
        canPublishRef.current = canPublish;
        const startAudioMuted = sessionRef.current?.startWithAudioMuted ?? false;
        const startVideoMuted = sessionRef.current?.startWithVideoMuted ?? false;

        audioCaptureRef.current = {
          autoGainControl: true,
          deviceId: audioInput,
          echoCancellation: true,
          noiseSuppression,
        };
        videoCaptureRef.current = {
          deviceId: videoInput,
          resolution: VideoPresets.h720.resolution,
        };

        if (canPublish) {
          await Promise.allSettled([
            room.localParticipant.setMicrophoneEnabled(
              !startAudioMuted,
              audioCaptureRef.current,
            ),
            room.localParticipant.setCameraEnabled(
              !startVideoMuted,
              videoCaptureRef.current,
            ),
          ]);
        }

        syncLocalState();
      } catch (error) {
        if (!isCurrent()) {
          return;
        }

        if (error instanceof CallTokenError) {
          if (error.code === "ended") {
            endCallRef.current({
              navigateTo: notesPathForSession(sessionRef.current),
              normalEndForAll: true,
              sendHangup: false,
            });
            return;
          }

          markFailure("startup", error.code);
          return;
        }

        markFailure("startup", CALL_CONNECT_FAILED);
      }
    }

    void connect();

    return () => {
      abort.abort();

      if (participantPresenceTimerId !== null) {
        window.clearTimeout(participantPresenceTimerId);
      }

      if (roomRef.current === room) {
        roomRef.current = null;
      }

      room.removeAllListeners();
      setActiveMeetingRoom(null);
      void room.disconnect(true).catch(() => undefined);
    };
  }, [
    retryGeneration,
    sessionHasDisplayName,
    sessionMeetingId,
    sessionRoomName,
    sessionUserId,
  ]);

  const shouldFloat =
    Boolean(session) &&
    (viewMode === "minimized" ||
      // usePathname() has no query string; a webinar's meetingPath does
      // (/webinar/live?slug=…), so comparing them whole always floated the
      // call and left the webinar stage empty.
      pathname !== session?.meetingPath.split("?")[0] ||
      (!hasStageTarget && !connectionFailure));

  // Pages read this to leave room below their content for the floating call.
  useEffect(() => {
    if (!shouldFloat) return;
    document.documentElement.dataset.miniCall = "";
    return () => {
      delete document.documentElement.dataset.miniCall;
    };
  }, [shouldFloat]);

  useLayoutEffect(() => {
    if (!frameHost) {
      return;
    }

    const target = shouldFloat
      ? callDocked
        ? dockTargetRef.current
        : floatingTargetRef.current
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
    callDocked,
    frameHost,
    pathname,
    session,
    status,
    shouldFloat,
    targetVersion,
    viewMode,
  ]);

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

  // Hosted LiveKit has no server API to list who is in the call, so say so
  // ourselves: every 20 s while connected, and a goodbye on leave.
  useEffect(() => {
    if (!hasJoined || roomAdminAvailable || !sessionMeetingId || !sessionRoomName) return;
    const url = `/api/meetings/${encodeURIComponent(sessionMeetingId)}/livekit/presence`;
    const send = (present: boolean) => {
      const body = JSON.stringify({ present, slug: sessionRoomName });
      if (!present && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(url, body);
        return;
      }
      void fetch(url, {
        body,
        headers: { "Content-Type": "application/json" },
        keepalive: !present,
        method: "POST",
      }).catch(() => undefined);
    };
    send(true);
    const interval = window.setInterval(() => send(true), 20_000);
    const onPageHide = () => send(false);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pagehide", onPageHide);
      send(false);
    };
  }, [hasJoined, roomAdminAvailable, sessionMeetingId, sessionRoomName]);

  const recordingStatus: RecordingStatus = recording.status;
  const recordingAvailable = recording.canRecord && Boolean(session?.isHost);
  const recordingMode = recording.mode;
  const recordingStartedAt = recording.startedAt;
  const watchdog = useMediaWatchdog(activeRoom ?? null, hasJoined);
  // A media-only outage never changes the LiveKit connection state, so the
  // watchdog's stall shows as reconnecting and a starved downlink as poor.
  const effectiveConnectionState: CallConnectionState =
    connectionState === "connected" && watchdog.mediaStalled ? "reconnecting" : connectionState;
  const effectivePoorQuality = isPoorConnectionQuality || watchdog.videoLimited;

  const value = useMemo<CallSessionContextValue>(
    () => ({
      awaitingAdmission,
      connectionFailure,
      connectionState: effectiveConnectionState,
      elapsedSeconds,
      endCall,
      hasJoined,
      isCameraOff,
      isHandRaised,
      isMuted,
      isPoorConnectionQuality: effectivePoorQuality,
      isScreenSharing,
      roomAdminAvailable,
      setVoiceAgentEnabled,
      voiceAgent,
      layout,
      liveCaptions,
      minimizeCall,
      miniView,
      participantCount,
      registerCallDock,
      setCallDocked,
      setMiniView,
      participantPresenceNotice,
      registerEndCallCleanup,
      registerStageTarget,
      recordingAvailable,
      recordingError,
      recordingMode,
      recordingStartedAt,
      recordingStatus,
      retrySession,
      returnToCall,
      session,
      setLayout,
      setLobbyEnabled,
      startRecording,
      stopRecording,
      startSession,
      status,
      toggleAudio,
      toggleRaiseHand,
      toggleScreenShare,
      toggleVideo,
      viewMode,
    }),
    [
      awaitingAdmission,
      connectionFailure,
      effectiveConnectionState,
      elapsedSeconds,
      endCall,
      hasJoined,
      isCameraOff,
      isHandRaised,
      isMuted,
      effectivePoorQuality,
      isScreenSharing,
      roomAdminAvailable,
      setVoiceAgentEnabled,
      voiceAgent,
      layout,
      liveCaptions,
      minimizeCall,
      miniView,
      participantCount,
      registerCallDock,
      setCallDocked,
      setMiniView,
      participantPresenceNotice,
      registerEndCallCleanup,
      recordingAvailable,
      recordingError,
      recordingMode,
      recordingStartedAt,
      recordingStatus,
      registerStageTarget,
      retrySession,
      returnToCall,
      session,
      setLobbyEnabled,
      startRecording,
      stopRecording,
      startSession,
      status,
      toggleAudio,
      toggleRaiseHand,
      toggleScreenShare,
      toggleVideo,
      viewMode,
    ],
  );

  return (
    <CallSessionContext.Provider value={value}>
      {children}
      {session && shouldFloat && !callDocked ? (
        <MiniCallSurface
          phone={phoneLayout}
          connectionFailure={connectionFailure}
          elapsedSeconds={elapsedSeconds}
          endCall={endCall}
          hasJoined={hasJoined}
          onTargetMoved={refreshFrameTarget}
          participantCount={participantCount}
          registerFloatingTarget={registerFloatingTarget}
          returnToCall={returnToCall}
          session={session}
          status={status}
        />
      ) : null}
      <div className="portal-call-frame-layer">
        <div
          className="portal-call-frame-host"
          data-testid="persistent-call-frame-host"
          ref={registerFrameHost}
        >
          {/* The stage lives inside the persistent host and is never
              remounted by navigation; only the host moves. */}
          {activeRoom ? (
            <RoomContext.Provider value={activeRoom}>
              <MeetingStage
                compactGrid={shouldFloat && miniView === "gallery"}
                soloSpeaker={shouldFloat && miniView === "speaker"}
                layout={shouldFloat ? (miniView === "gallery" ? "grid" : "speaker") : layout}
                mediaStalled={watchdog.mediaStalled}
                stalledIdentities={watchdog.stalledIdentities}
              />
              <RoomAudioRenderer />
            </RoomContext.Provider>
          ) : null}
          {/* Consent: everyone sees that the call is being recorded, in the
              room and in the minimized call. */}
          {activeRoom && recordingStatus === "recording" ? (
            <div
              aria-label="This meeting is being recorded"
              className="pointer-events-none absolute start-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold tracking-wide text-white"
              data-testid="call-recording-chip"
              role="status"
            >
              <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-destructive" />
              REC
            </div>
          ) : null}
        </div>
      </div>
    </CallSessionContext.Provider>
  );
}

/**
 * Returns a function that brings back the call for this meeting when you are
 * already in it, or null. Pages use it to offer "Return to call" instead of
 * "Join". Safe outside the provider.
 */
export function useReturnToCall(meetingId: string): (() => void) | null {
  const call = useActiveCall();
  return call && call.meetingId === meetingId ? call.returnToCall : null;
}

/** The call you are in right now, if any. Safe outside the provider. */
export function useActiveCall(): {
  meetingId: string;
  meetingPath: string;
  returnToCall: () => void;
} | null {
  const context = useContext(CallSessionContext);
  if (!context?.session || context.status === "idle") return null;
  return {
    meetingId: context.session.meetingId,
    meetingPath: context.session.meetingPath,
    returnToCall: context.returnToCall,
  };
}

export function useCallSession() {
  const context = useContext(CallSessionContext);

  if (!context) {
    throw new Error("useCallSession must be used inside CallSessionProvider.");
  }

  return context;
}
