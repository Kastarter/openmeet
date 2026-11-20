"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, DropdownMenu, Tooltip, cn, toast } from "@openmeet/ui";
import {
  Captions,
  Check,
  ChevronDown,
  Copy,
  Hand,
  LayoutGrid,
  LoaderCircle,
  Maximize2,
  MessageCircle,
  Mic,
  MicOff,
  Minimize2,
  MonitorUp,
  MoreHorizontal,
  Network,
  PhoneOff,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  VideoOff,
  WifiOff,
  X,
} from "lucide-react";
import type { AiNotesPayload } from "@/components/ai-notes-section";
import {
  formatElapsedSeconds,
  RECORDING_AVAILABLE,
  type CallConnectionState,
  type RecordingStatus,
  useCallSession,
} from "@/components/call-session-provider";
import { BrandSymbol } from "@/components/brand-logo";
import {
  MeetingPrejoin,
  type MeetingPrejoinSettings,
} from "@/components/connect/meeting-prejoin";
import { JitsiMeetingEmbed } from "@/components/jitsi-meeting-embed";
import { MeetingAdmissionPanel } from "@/components/meeting-admission-panel";
import { MeetingAttachmentsPanel } from "@/components/meeting-attachments-panel";
import { MeetingBrainAdvisor } from "@/components/meeting-brain-advisor";
import { MeetingChatPanel } from "@/components/meeting-chat-panel";
import { InMeetingInvitePicker } from "@/components/in-meeting-invite-picker";
import {
  LiveCaptionsCard,
  getLiveCaptionsStatusLabel,
  type LiveCaptionsController,
} from "@/components/live-captions-card";
import {
  MeetingControlDialogs,
  MeetingDockMoreMenu,
  MeetingDockReactions,
  MeetingStageLayer,
} from "@/components/meeting/meeting-control-extras";
import {
  MeetingDockBar,
  MeetingDockButton,
  MeetingDockDivider,
} from "@/components/meeting/meeting-dock";
import { runJitsiCommand, useJitsiEvent } from "@/components/meeting/jitsi-api";
import { MeetingParticipantsPanel } from "@/components/meeting/participants-panel";
import { RaisedHandsPanel } from "@/components/meeting/raised-hands-panel";
import { StageCaptionsBar } from "@/components/meeting/stage-captions-bar";
import {
  MEETING_PANEL_TITLES,
  MEETING_SECONDARY_PANELS,
  isMeetingSecondaryPanel,
  useMeetingControlSurface,
  type MeetingControlSurface,
  type MeetingPanelView,
} from "@/components/meeting/use-meeting-control-surface";
import { MeetingNotesPanel } from "@/components/meeting-notes-panel";
import { MeetingParticipantChatPanel } from "@/components/meeting-participant-chat-panel";
import type { CurrentUser } from "@/lib/auth";
import type { StructuredNotesTemplate } from "@/lib/ai/templates";
import {
  isMeetingRsvpStatus,
  MEETING_RSVP_STATUSES,
  type MeetingRsvpStatus,
} from "@/lib/meeting-rsvp";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

interface MeetingRoomShellProps {
  aiNotes: AiNotesPayload;
  attachments: Array<{
    canDelete: boolean;
    contentType: string;
    createdAt: string;
    filename: string;
    id: string;
    sizeBytes: string;
    uploadedByName: string;
  }>;
  canManageAiNotes: boolean;
  canPublishCaptions: boolean;
  isHost: boolean;
  isOrganizer: boolean;
  jitsiBaseUrl: string;
  jwt: string;
  meeting: {
    agenda: string | null;
    admissionStatus: "waiting" | "admitted" | "denied" | null;
    durationMinutes: number | null;
    id: string;
    lobbyEnabled: boolean;
    meetingType: "regular" | "webinar";
    organizerName: string;
    scheduledAt: string | null;
    slug: string;
    title: string;
  };
  note: {
    contentMd: string;
    updatedAt: string | null;
  };
  recordingStatus: {
    ingestingCount: number;
    totalCount: number;
    uploadedCount: number;
  };
  recordings: Array<{
    createdAt: string;
    durationSeconds: number | null;
    id: string;
    playbackUrl: string;
    sizeBytes: string;
    status: string;
  }>;
  rsvp: {
    respondedAt: string | null;
    status: MeetingRsvpStatus | null;
  } | null;
  startWithAudioMuted: boolean;
  startWithVideoMuted: boolean;
  templateOptions: StructuredNotesTemplate[];
  user: CurrentUser;
}

const SCREEN_SHARE_DESKTOP_MIN_WIDTH = 641;
const MEETING_STATUS_POLL_INTERVAL_MS = 10_000;
const PARTICIPANT_PRESENCE_TOAST_ID = "meeting-participant-presence";

/**
 * `MeetingChatPanel` only makes an `[S<n>]` citation clickable when `n` is in
 * this list. The room has no transcript reader to scroll, so the list stays
 * empty and citations stay inert text — see the mount site for why.
 */
const NO_EVIDENCE_TARGETS: number[] = [];

function noopEvidenceSelect() {
  // No transcript reader in the room; the notes page owns evidence navigation.
}

/**
 * The two layouts Jitsi's iframe API can actually switch between.
 *
 * external_api.js exposes `toggleTileView` plus the `tileViewChanged` event —
 * both long-standing in the build this deployment serves. There is no
 * "set layout to X" command, so the switcher dispatches a toggle only when the
 * requested view differs from the last state Jitsi REPORTED, and the label is
 * driven by that reported state rather than by local optimism. If the call is
 * not mounted the command returns false and the control says so instead of
 * lying about the layout.
 */
const MEETING_VIEW_OPTIONS: Array<{ label: string; tileView: boolean }> = [
  { label: "Gallery", tileView: true },
  { label: "Speaker", tileView: false },
];

function formatBytes(value: string) {
  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "size pending";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) {
    return null;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function formatRecordingDate(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone,
    timeStyle: "short",
  }).format(new Date(value));
}

function toShareUrl(path: string) {
  if (typeof window === "undefined") {
    return path;
  }

  return new URL(path, window.location.origin).toString();
}

function canUseScreenShare() {
  if (typeof navigator === "undefined") {
    return true;
  }

  const hasDesktopViewport =
    typeof window === "undefined" ||
    window.matchMedia(`(min-width: ${SCREEN_SHARE_DESKTOP_MIN_WIDTH}px)`).matches;

  return hasDesktopViewport && Boolean(navigator.mediaDevices?.getDisplayMedia);
}

function subscribeToScreenShareSupport(callback: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const mediaQuery = window.matchMedia(`(min-width: ${SCREEN_SHARE_DESKTOP_MIN_WIDTH}px)`);
  mediaQuery.addEventListener("change", callback);

  return () => mediaQuery.removeEventListener("change", callback);
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = value;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.append(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }
}

function roomActionStyle(
  variant: "danger" | "primary" | "secondary" = "secondary",
): CSSProperties {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";

  return {
    alignItems: "center",
    background: isPrimary
      ? "var(--teal)"
      : isDanger
        ? "var(--danger-soft)"
        : "var(--card)",
    border: isPrimary ? "none" : "1px solid var(--line2)",
    borderRadius: "999px",
    color: isPrimary ? "#fff" : isDanger ? "var(--danger)" : "var(--fg)",
    cursor: "pointer",
    display: "inline-flex",
    fontSize: "13px",
    fontWeight: 600,
    gap: "7px",
    minHeight: "44px",
    justifyContent: "center",
    padding: "0 15px",
    whiteSpace: "nowrap",
  };
}

function darkActionStyle(
  variant: "danger" | "primary" | "secondary" = "secondary",
): CSSProperties {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";

  return {
    alignItems: "center",
    background: isPrimary
      ? "var(--teal)"
      : isDanger
        ? "rgba(220,38,38,.18)"
        : "rgba(255,255,255,.08)",
    border: isPrimary ? "none" : "1px solid rgba(255,255,255,.16)",
    borderRadius: "999px",
    color: isDanger ? "#fecaca" : "#f8fafc",
    cursor: "pointer",
    display: "inline-flex",
    fontSize: "13px",
    fontWeight: 600,
    gap: "7px",
    height: "44px",
    justifyContent: "center",
    padding: "0 15px",
    whiteSpace: "nowrap",
  };
}

function recordingStatusLabel(status: RecordingStatus) {
  switch (status) {
    case "failed":
      return "Recording failed";
    case "recording":
      return "Recording";
    case "starting":
      return "Recording starting";
    case "stopping":
      return "Saving recording";
    case "idle":
    default:
      return "Record";
  }
}

/**
 * The header recording pill now carries everything the removed
 * `LiveStatusStrip` recording card showed: live capture state AND the
 * uploading / uploaded / failed artifact detail. Returns `null` when recording
 * is unavailable or there is nothing to report.
 */
function getHeaderRecordingPresentation(
  liveStatus: RecordingStatus,
  artifacts: MeetingRoomShellProps["recordingStatus"],
): { color: "destructive" | "success" | "warning"; detail: string; label: string } | null {
  if (!RECORDING_AVAILABLE) {
    return null;
  }

  const artifactDetail =
    artifacts.totalCount > 0
      ? `${artifacts.uploadedCount}/${artifacts.totalCount} recording files ready.`
      : "Capture begins when recording starts.";

  if (liveStatus === "failed") {
    return {
      color: "destructive",
      detail: "The recorder stopped unexpectedly. Start it again to keep capturing.",
      label: recordingStatusLabel(liveStatus),
    };
  }

  if (
    liveStatus === "recording"
    || liveStatus === "starting"
    || liveStatus === "stopping"
  ) {
    return {
      color: liveStatus === "recording" ? "destructive" : "warning",
      detail: artifactDetail,
      label: recordingStatusLabel(liveStatus),
    };
  }

  if (artifacts.ingestingCount > 0) {
    return {
      color: "warning",
      detail: artifactDetail,
      label:
        artifacts.ingestingCount === 1
          ? "Uploading recording"
          : `Uploading ${artifacts.ingestingCount} recordings`,
    };
  }

  if (artifacts.uploadedCount > 0) {
    return {
      color: "success",
      detail: artifactDetail,
      label:
        artifacts.uploadedCount === 1
          ? "Recording uploaded"
          : `${artifacts.uploadedCount} recordings uploaded`,
    };
  }

  return null;
}

function RecordingSessionControl({
  canStart,
  dark = false,
  error,
  onStart,
  status,
}: {
  canStart: boolean;
  dark?: boolean;
  error: string | null;
  onStart: () => void;
  status: RecordingStatus;
}) {
  const active = status === "recording" || status === "starting";
  const busy = status === "starting" || status === "stopping";
  const label = recordingStatusLabel(status);
  const style = dark
    ? darkActionStyle(active ? "primary" : status === "failed" ? "danger" : "secondary")
    : roomActionStyle(active ? "primary" : status === "failed" ? "danger" : "secondary");

  if (status === "idle" || status === "failed") {
    if (!canStart) {
      return null;
    }

    return (
      <button
        data-testid="recording-indicator"
        onClick={onStart}
        style={style}
        title={error ?? "Start recording and prepare AI notes"}
        type="button"
      >
        <Radio size={14} />
        {status === "failed" ? "Retry record" : "Record"}
      </button>
    );
  }

  return (
    <span
      aria-live="polite"
      data-testid="recording-indicator"
      style={{
        ...style,
        cursor: "default",
        opacity: busy ? 0.88 : 1,
      }}
      title={error ?? label}
    >
      <span className={active ? "portal-pulse-dot" : undefined} aria-hidden="true" />
      <Radio size={14} />
      {label}
    </span>
  );
}

function MobileScreenShareNotice({ dark = false }: { dark?: boolean }) {
  return (
    <div
      data-testid="mobile-screen-share-notice"
      style={{
        background: dark ? "rgba(255,255,255,.08)" : "var(--warning-soft)",
        border: dark ? "1px solid rgba(255,255,255,.16)" : "1px solid transparent",
        borderRadius: "var(--r-md)",
        color: dark ? "#fde68a" : "var(--warning)",
    fontSize: "11.5px",
        fontWeight: 600,
        lineHeight: 1.45,
        padding: "9px 11px",
      }}
    >
      Screen sharing is not supported on mobile browsers. Use a laptop to share.
    </div>
  );
}

function CopyMeetingLinkButton({
  dark = false,
  label = "Copy link",
  path,
}: {
  dark?: boolean;
  label?: string;
  path: string;
}) {
  return (
    <button
      onClick={async () => {
        await copyText(toShareUrl(path));
        toast.success("Meeting link copied", { duration: 1600 });
      }}
      style={dark ? darkActionStyle("secondary") : roomActionStyle("secondary")}
      type="button"
    >
      <Copy size={14} />
      {label}
    </button>
  );
}

function RecordingSection({
  className,
  recordings,
}: {
  className?: string;
  recordings: MeetingRoomShellProps["recordings"];
}) {
  const timeZone = useBrowserTimeZone();

  if (recordings.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recordings-heading"
      className={cn("portal-room-detail-card", className)}
      id="recordings"
    >
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div>
          <h2
            id="recordings-heading"
            style={{ fontSize: "15px", fontWeight: 700 }}
          >
            Recording
          </h2>
          <p style={{ color: "var(--fg2)", fontSize: "12.5px", marginTop: "4px" }}>
            {recordings.length} uploaded {recordings.length === 1 ? "file" : "files"}
          </p>
        </div>
        <StatusBadge tone="success">Uploaded</StatusBadge>
      </div>

      <div style={{ display: "grid", gap: "12px", marginTop: "14px" }}>
        {recordings.map((recording, index) => {
          const duration = formatDuration(recording.durationSeconds);

          return (
            <article
              key={recording.id}
              style={{
                background: "var(--s1)",
                border: "1px solid var(--line2)",
                borderRadius: "var(--r-md)",
                display: "grid",
                gap: "12px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  alignItems: "center",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "13px", fontWeight: 700 }}>
                    Recording {index + 1}
                  </h3>
                  <p style={{ color: "var(--fg2)", fontSize: "12px", marginTop: "4px" }}>
                    {formatRecordingDate(recording.createdAt, timeZone)} -{" "}
                    {formatBytes(recording.sizeBytes)}
                    {duration ? ` - ${duration}` : ""}
                  </p>
                </div>
                <StatusBadge tone="neutral">MP4</StatusBadge>
              </div>
              <video
                aria-label={`Playback for recording ${index + 1}`}
                controls
                preload="metadata"
                src={recording.playbackUrl}
                style={{
                  aspectRatio: "16 / 9",
                  background: "#000",
                  borderRadius: "var(--r-md)",
                  width: "100%",
                }}
              >
                Your browser does not support the video element.
              </video>
            </article>
          );
        })}
      </div>
    </section>
  );
}

type StatusTone = "danger" | "neutral" | "oasis" | "success" | "warning";
type ConnectionIcon = "lost" | "network" | "retry";

interface ConnectionStatusPresentation {
  detail: string;
  icon: ConnectionIcon;
  label: string;
  tone: Extract<StatusTone, "danger" | "success" | "warning">;
}

function getConnectionStatusPresentation(
  connectionState: CallConnectionState,
  isPoorConnectionQuality: boolean,
): ConnectionStatusPresentation {
  if (connectionState === "failed") {
    return {
      detail: "Meeting audio and video are disconnected.",
      icon: "lost",
      label: "Connection lost",
      tone: "danger",
    };
  }

  if (connectionState === "reconnecting") {
    return {
      detail: "Restoring the meeting connection for audio and video.",
      icon: "retry",
      label: "Reconnecting",
      tone: "warning",
    };
  }

  if (isPoorConnectionQuality) {
    return {
      detail: "Audio or video quality may be reduced while the network is unstable.",
      icon: "network",
      label: "Poor connection",
      tone: "warning",
    };
  }

  return {
    detail: "Meeting audio and video are connected.",
    icon: "network",
    label: "Connected",
    tone: "success",
  };
}

function ConnectionStatusIcon({
  icon,
  size,
}: {
  icon: ConnectionIcon;
  size: number;
}) {
  if (icon === "lost") {
    return <WifiOff aria-hidden="true" size={size} />;
  }

  if (icon === "retry") {
    return <RefreshCw aria-hidden="true" size={size} />;
  }

  return <Network aria-hidden="true" size={size} />;
}

function StatusBadge({
  children,
  className,
  tone,
}: {
  children: ReactNode;
  className?: string;
  tone: StatusTone;
}) {
  const palette = {
    danger: ["var(--danger-soft)", "var(--danger)", "transparent"],
    neutral: ["var(--s2)", "var(--fg2)", "transparent"],
    oasis: ["#f2f9dc", "#5f860f", "#d0f94a"],
    success: ["var(--success-soft)", "var(--success)", "transparent"],
    warning: ["var(--warning-soft)", "var(--warning)", "transparent"],
  } as const;
  const [background, color, borderColor] = palette[tone];

  return (
    <span
      className={className}
      style={{
        alignItems: "center",
        background,
        border: borderColor === "transparent" ? "none" : `1px solid ${borderColor}`,
        borderRadius: "var(--r-pill)",
        color,
        display: "inline-flex",
        fontSize: "11px",
        fontWeight: 700,
        gap: "5px",
        padding: "2px 8px",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function EndMeetingConfirmDialog({
  error,
  isEnding,
  onCancel,
  onConfirm,
}: {
  error: string | null;
  isEnding: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [confirmHovered, setConfirmHovered] = useState(false);
  const confirmFilled = confirmHovered && !isEnding;

  return (
    <div
      role="presentation"
      style={{
        background: "rgba(20,20,20,.42)",
        display: "grid",
        inset: 0,
        padding: "20px",
        placeItems: "center",
        position: "fixed",
        zIndex: 80,
      }}
    >
      <section
        aria-describedby="end-meeting-description"
        aria-labelledby="end-meeting-title"
        aria-modal="true"
        data-testid="end-meeting-confirm"
        role="dialog"
        style={{
          background: "var(--card)",
          borderRadius: "var(--r-lg)",
          boxShadow: "0 20px 60px rgba(0,0,0,.28)",
          maxWidth: "420px",
          overflow: "hidden",
          width: "100%",
        }}
      >
        <div style={{ padding: "22px 24px 0" }}>
          <span
            style={{
              background: "var(--danger-soft)",
              borderRadius: "var(--r-md)",
              color: "var(--danger)",
              display: "grid",
              height: "40px",
              marginBottom: "14px",
              placeItems: "center",
              width: "40px",
            }}
          >
            <PhoneOff size={20} />
          </span>
          <h2 id="end-meeting-title" style={{ fontSize: "17px", fontWeight: 700 }}>
            End meeting for everyone?
          </h2>
          <p
            id="end-meeting-description"
            style={{
              color: "var(--fg2)",
              fontSize: "13.5px",
              lineHeight: 1.55,
              marginTop: "8px",
            }}
          >
            Everyone in this room will be disconnected and sent to the meeting
            notes. This cannot be undone.
          </p>
          {error ? (
            <p
              role="alert"
              style={{
                color: "var(--danger)",
                fontSize: "12.5px",
                lineHeight: 1.5,
                marginTop: "10px",
              }}
            >
              {error}
            </p>
          ) : null}
        </div>
        <div
          style={{
            alignItems: "center",
            display: "flex",
            gap: "9px",
            justifyContent: "flex-end",
            padding: "20px 24px",
          }}
        >
          <button
            autoFocus
            disabled={isEnding}
            onClick={onCancel}
            style={{
              background: "transparent",
              border: "none",
              borderRadius: "var(--r-md)",
              color: "var(--fg2)",
              cursor: isEnding ? "not-allowed" : "pointer",
              fontSize: "13px",
              fontWeight: 600,
              height: "38px",
              opacity: isEnding ? 0.6 : 1,
              padding: "0 15px",
            }}
            type="button"
          >
            Cancel
          </button>
          <button
            data-testid="end-meeting-confirm-button"
            disabled={isEnding}
            onBlur={() => setConfirmHovered(false)}
            onClick={onConfirm}
            onFocus={() => setConfirmHovered(true)}
            onMouseEnter={() => setConfirmHovered(true)}
            onMouseLeave={() => setConfirmHovered(false)}
            style={{
              alignItems: "center",
              background: confirmFilled ? "var(--danger)" : "var(--danger-soft)",
              border: "1px solid var(--danger)",
              borderRadius: "var(--r-md)",
              color: confirmFilled ? "var(--danger-on)" : "var(--danger)",
              cursor: isEnding ? "not-allowed" : "pointer",
              display: "inline-flex",
              fontSize: "13px",
              fontWeight: 700,
              gap: "7px",
              height: "38px",
              justifyContent: "center",
              opacity: isEnding ? 0.7 : 1,
              padding: "0 17px",
            }}
            type="button"
          >
            <PhoneOff size={14} />
            {isEnding ? "Ending" : "End meeting"}
          </button>
        </div>
      </section>
    </div>
  );
}

/**
 * Connect's collaboration aside: it only exists while a panel is active, it is
 * closable, and it is a self-stretching rounded card that clips its own scroll.
 *
 * Connect's four primary panels (Participants, Chat, AI, Hands) are reached from
 * the dock. meet's extra views (Transcript, Brain, Files, Notes, Recordings)
 * have no Connect equivalent, so they stay reachable through the dock's More
 * menu and, once one of them is open, through the secondary tab strip below.
 */
function MeetingRoomSidePanel({
  activeView,
  aiNotes,
  attachments,
  captions,
  className,
  controlSurface,
  hostAdmissionPanel,
  isHost,
  jwt,
  meeting,
  note,
  onActiveViewChange,
  onClose,
  recordings,
  user,
}: {
  activeView: MeetingPanelView;
  aiNotes: AiNotesPayload;
  attachments: MeetingRoomShellProps["attachments"];
  captions: LiveCaptionsController;
  className?: string;
  controlSurface: MeetingControlSurface;
  hostAdmissionPanel: ReactNode;
  isHost: boolean;
  jwt: string;
  meeting: MeetingRoomShellProps["meeting"];
  note: MeetingRoomShellProps["note"];
  onActiveViewChange: (view: MeetingPanelView) => void;
  onClose: () => void;
  recordings: MeetingRoomShellProps["recordings"];
  user: CurrentUser;
}) {
  const title = MEETING_PANEL_TITLES[activeView];
  const showSecondaryTabs = isMeetingSecondaryPanel(activeView);
  const hasTranscript = Boolean(aiNotes.transcriptCreatedAt || aiNotes.transcriptText);
  // The AI panel is only the grounded Ask-AI chat (the Bedrock thread with
  // [S<n>] evidence citations and durable history). The AI-notes pipeline was
  // removed from this panel; the meeting notes page owns reading them.
  const hasMeetingRecord = Boolean(
    hasTranscript
    || aiNotes.contentMd.trim()
    || aiNotes.summaryMd.trim()
    || note.contentMd.trim(),
  );

  return (
    <aside
      aria-label="Meeting collaboration panel"
      className={cn(
        // Connect: m-3 w-[min(25rem,34vw)] min-w-80 shrink-0 self-stretch
        // overflow-hidden rounded-2xl border border-border-subtle bg-card
        // shadow-lg.
        "flex !min-h-0 !max-h-none min-w-80 shrink-0 flex-col self-stretch overflow-hidden rounded-2xl",
        "border border-border-subtle bg-card shadow-lg",
        "portal-room-side-panel",
        "portal-connect-room-side-panel",
        className,
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">{title}</h2>
          {activeView === "participants" ? (
            <p className="text-xs text-muted-foreground">
              {controlSurface.roster.length === 1
                ? "1 person in this meeting"
                : `${controlSurface.roster.length} people in this meeting`}
            </p>
          ) : null}
          {/* No AI-notes status line here any more. It described the notes
              pipeline, which has moved to the notes page; leaving it stacked a
              second header above the chat's own and read as clutter. */}
        </div>
        <Button
          appearance="ghost"
          aria-label={`Close ${title}`}
          className="shrink-0"
          data-testid="room-panel-close"
          onClick={onClose}
          shape="round"
          size="icon-sm"
          variant="secondary"
        >
          <X className="size-4" />
        </Button>
      </div>

      {showSecondaryTabs ? (
        <div
          aria-label="Meeting record views"
          className="portal-room-side-tabs flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-card/90 px-3 py-2 backdrop-blur-xl"
          onKeyDown={(event) => {
            const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
            if (!keys.includes(event.key)) {
              return;
            }
            event.preventDefault();
            const index = MEETING_SECONDARY_PANELS.findIndex(
              (tab) => tab.view === activeView,
            );
            const last = MEETING_SECONDARY_PANELS.length - 1;
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? last
                  : event.key === "ArrowRight"
                    ? (index + 1) % MEETING_SECONDARY_PANELS.length
                    : (index - 1 + MEETING_SECONDARY_PANELS.length)
                      % MEETING_SECONDARY_PANELS.length;
            onActiveViewChange(MEETING_SECONDARY_PANELS[next].view);
            event.currentTarget
              .querySelectorAll<HTMLButtonElement>('[role="tab"]')
              [next]?.focus();
          }}
          role="tablist"
        >
          {MEETING_SECONDARY_PANELS.map((tab) => (
            <button
              aria-controls="portal-room-side-content"
              aria-selected={activeView === tab.view}
              className="min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors"
              data-active={activeView === tab.view ? "true" : "false"}
              id={`portal-room-side-tab-${tab.view}`}
              key={tab.view}
              onClick={() => onActiveViewChange(tab.view)}
              role="tab"
              tabIndex={activeView === tab.view ? 0 : -1}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}

      <div
        aria-labelledby={
          showSecondaryTabs ? `portal-room-side-tab-${activeView}` : undefined
        }
        className="portal-room-side-content min-h-0 flex-1"
        id="portal-room-side-content"
        role={showSecondaryTabs ? "tabpanel" : undefined}
        tabIndex={0}
      >
        {activeView === "participants" ? (
          <MeetingParticipantsPanel
            isHost={isHost}
            onRefresh={controlSurface.refreshRoster}
            roster={controlSurface.roster}
            waitingSlot={hostAdmissionPanel}
          />
        ) : null}

        {activeView === "hands" ? (
          <RaisedHandsPanel
            isHost={isHost}
            onLowerHand={controlSurface.lowerHand}
            raisedHands={controlSurface.raisedHands}
          />
        ) : null}

        {activeView === "transcript" ? (
          <LiveCaptionsCard
            captions={captions}
            room={meeting.slug}
            speaker={user.name}
            speakerId={user.id}
            token={jwt}
            variant="room"
          />
        ) : null}

        {activeView === "advisor" ? (
          <MeetingBrainAdvisor
            captions={captions}
            language={user.preferredLanguage === "ar" ? "ar" : "en"}
            meetingId={meeting.id}
          />
        ) : null}

        {activeView === "attachments" ? (
          <MeetingAttachmentsPanel
            attachments={attachments}
            meetingId={meeting.id}
          />
        ) : null}

        {activeView === "recordings" ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {recordings.length === 0 ? (
              <p className="px-1 py-8 text-center text-sm text-secondary-foreground">
                Recordings appear here once processing finishes.
              </p>
            ) : (
              <RecordingSection recordings={recordings} />
            )}
          </div>
        ) : null}

        {activeView === "notes" ? (
          <MeetingNotesPanel
            canCollapse={false}
            initialContentMd={note.contentMd}
            initialUpdatedAt={note.updatedAt}
            isCollapsed={false}
            key={`${meeting.id}:side-notes`}
            meetingId={meeting.id}
            onCollapsedChange={() => undefined}
            userId={user.id}
          />
        ) : null}

        {activeView === "ai" ? (
          /* Ask AI only. The AI-notes pipeline used to sit behind a second tab
             here, which stacked two headers in a narrow panel and read as
             clutter. Notes still live on the meeting notes page, which is the
             surface built for reading them. */
          <div className="min-h-0 flex-1 overflow-y-auto">
            <MeetingChatPanel
              // The room has no transcript viewer to scroll to, so no segment
              // index is jumpable here: citations render as plain [S<n>] text
              // instead of pretending to be clickable. The notes page keeps the
              // interactive version.
              evidenceSegmentIndexes={NO_EVIDENCE_TARGETS}
              hasMeetingRecord={hasMeetingRecord}
              hasTranscript={hasTranscript}
              key={`${meeting.id}:side-ask-ai`}
              meetingId={meeting.id}
              onEvidenceSelect={noopEvidenceSelect}
            />
          </div>
        ) : null}

        {activeView === "chat" ? (
          <MeetingParticipantChatPanel meetingId={meeting.id} />
        ) : null}
      </div>
    </aside>
  );
}

interface MeetingRsvpCopy {
  awaiting: string;
  closed: string;
  failed: string;
  forbidden: string;
  groupLabel: string;
  invalid: string;
  options: Record<MeetingRsvpStatus, string>;
  saved: (label: string) => string;
  saving: string;
  signIn: string;
  statuses: Record<MeetingRsvpStatus, string>;
  title: string;
  unavailable: string;
}

const MEETING_RSVP_COPY: Record<"ar" | "en", MeetingRsvpCopy> = {
  ar: {
    awaiting: "بانتظار الرد",
    closed: "أُغلق الرد على دعوة هذا الاجتماع.",
    failed: "تعذر حفظ ردك. حاول مرة أخرى.",
    forbidden: "هذا الحساب غير مخوّل للرد على الدعوة.",
    groupLabel: "الرد على دعوة الاجتماع",
    invalid: "اختر رداً صالحاً.",
    options: {
      accepted: "قبول",
      declined: "رفض",
      tentative: "مبدئي",
    },
    saved: (label) => `تم حفظ الرد: ${label}.`,
    saving: "جارٍ حفظ الرد…",
    signIn: "سجّل الدخول مرة أخرى لحفظ ردك.",
    statuses: {
      accepted: "مقبول",
      declined: "مرفوض",
      tentative: "مبدئي",
    },
    title: "ردك",
    unavailable: "تعذر العثور على دعوة هذا الاجتماع.",
  },
  en: {
    awaiting: "Awaiting response",
    closed: "RSVP is closed for this meeting.",
    failed: "Your response could not be saved. Try again.",
    forbidden: "This account cannot respond to the invitation.",
    groupLabel: "Meeting invitation response",
    invalid: "Choose a valid response.",
    options: {
      accepted: "Accept",
      declined: "Decline",
      tentative: "Tentative",
    },
    saved: (label) => `Response saved: ${label}.`,
    saving: "Saving your response…",
    signIn: "Sign in again to save your response.",
    statuses: {
      accepted: "Accepted",
      declined: "Declined",
      tentative: "Tentative",
    },
    title: "Your response",
    unavailable: "This meeting invitation could not be found.",
  },
};

function meetingRsvpError(copy: MeetingRsvpCopy, status: number) {
  switch (status) {
    case 400:
      return copy.invalid;
    case 401:
      return copy.signIn;
    case 403:
      return copy.forbidden;
    case 404:
      return copy.unavailable;
    case 409:
      return copy.closed;
    default:
      return copy.failed;
  }
}

function MeetingRsvpControls({
  copy,
  currentStatus,
  dark = false,
  feedback,
  onChange,
  savingStatus,
}: {
  copy: MeetingRsvpCopy;
  currentStatus: MeetingRsvpStatus | null;
  dark?: boolean;
  feedback: string;
  onChange: (status: MeetingRsvpStatus) => void;
  savingStatus: MeetingRsvpStatus | null;
}) {
  return (
    <section
      className="portal-meeting-rsvp"
      data-dark={dark ? "true" : "false"}
      dir={copy === MEETING_RSVP_COPY.ar ? "rtl" : "ltr"}
    >
      <div className="portal-meeting-rsvp-heading">
        <h2>{copy.title}</h2>
        <span>
          {currentStatus ? copy.statuses[currentStatus] : copy.awaiting}
        </span>
      </div>
      <div
        aria-label={copy.groupLabel}
        className="portal-meeting-rsvp-actions"
        role="group"
      >
        {MEETING_RSVP_STATUSES.map((status) => (
          <button
            aria-pressed={currentStatus === status}
            className={currentStatus === status ? "is-selected" : ""}
            disabled={savingStatus !== null}
            key={status}
            onClick={() => onChange(status)}
            type="button"
          >
            {savingStatus === status ? (
              <LoaderCircle
                aria-hidden="true"
                className="portal-calendar-spin"
                size={14}
              />
            ) : null}
            {copy.options[status]}
          </button>
        ))}
      </div>
      <span
        aria-atomic="true"
        aria-live="polite"
        className="portal-meeting-rsvp-feedback"
        dir="auto"
        role="status"
      >
        {savingStatus ? copy.saving : feedback}
      </span>
    </section>
  );
}

export function MeetingRoomShell({
  aiNotes,
  attachments,
  canManageAiNotes,
  canPublishCaptions,
  isHost,
  isOrganizer,
  jitsiBaseUrl,
  jwt,
  meeting,
  note,
  recordingStatus,
  recordings,
  rsvp,
  startWithAudioMuted,
  startWithVideoMuted,
  user,
}: MeetingRoomShellProps) {
  const meetingPath = `/m/${meeting.slug}`;
  const router = useRouter();
  const {
    connectionState,
    elapsedSeconds,
    endCall,
    hasJoined,
    isCameraOff,
    isMuted,
    isPoorConnectionQuality,
    liveCaptions,
    minimizeCall,
    participantCount,
    participantPresenceNotice,
    recordingError,
    recordingStatus: callRecordingStatus,
    setLobbyEnabled,
    startRecording,
    session,
    toggleAudio,
    toggleRaiseHand,
    toggleScreenShare,
    toggleVideo,
  } = useCallSession();
  // One control surface for the room dock: reaction, roster, and dialog state
  // all live here so every control reads the same source.
  const controlSurface = useMeetingControlSurface({
    enabled: hasJoined,
    isHost,
    selfEmail: user.email,
    selfName: user.name,
  });
  const [prejoinSettings, setPrejoinSettings] =
    useState<MeetingPrejoinSettings | null>(null);
  // Minimize keeps the call alive in `CallSessionProvider` while the user
  // navigates away. Coming back remounts this shell, so `prejoinSettings` is
  // null again — asking someone to re-join a call they never left. The provider
  // is the source of truth for "am I already in THIS meeting", so derive it
  // during render (no effect, no setState) and skip straight into the room.
  const hasLiveSessionForThisMeeting = session?.meetingId === meeting.id;
  const [isEndMeetingConfirmOpen, setIsEndMeetingConfirmOpen] = useState(false);
  const [isEndingMeeting, setIsEndingMeeting] = useState(false);
  const [endMeetingError, setEndMeetingError] = useState<string | null>(null);
  // Connect's aside only exists while a panel is active, so `null` is the
  // default and Escape returns to it.
  const [activePanel, setActivePanel] = useState<MeetingPanelView | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isTogglingLobby, setIsTogglingLobby] = useState(false);
  const [meetingLobbyEnabled, setMeetingLobbyEnabled] = useState(meeting.lobbyEnabled);
  const [waitingCount, setWaitingCount] = useState(0);
  // Layout state is REPORTED by Jitsi, never assumed: `tileViewChanged` is the
  // only truth about which layout the conference is actually in.
  const [isTileView, setIsTileView] = useState(false);
  useJitsiEvent(
    "tileViewChanged",
    (event) => {
      const enabled = (event as { enabled?: unknown } | undefined)?.enabled;

      if (typeof enabled === "boolean") {
        setIsTileView(enabled);
      }
    },
    hasJoined,
  );
  const rsvpCopy =
    user.preferredLanguage === "ar"
      ? MEETING_RSVP_COPY.ar
      : MEETING_RSVP_COPY.en;
  const [currentRsvpStatus, setCurrentRsvpStatus] =
    useState<MeetingRsvpStatus | null>(rsvp?.status ?? null);
  const [rsvpSaving, setRsvpSaving] = useState<MeetingRsvpStatus | null>(null);
  const [rsvpFeedback, setRsvpFeedback] = useState("");
  const [canEnterWaitingLobby, setCanEnterWaitingLobby] = useState(
    isHost || !meeting.lobbyEnabled || meeting.admissionStatus !== null,
  );
  const screenShareSupported = useSyncExternalStore(
    subscribeToScreenShareSupport,
    canUseScreenShare,
    () => true,
  );
  useEffect(() => {
    if (!participantPresenceNotice) {
      toast.dismiss(PARTICIPANT_PRESENCE_TOAST_ID);
      return;
    }

    toast.info(participantPresenceNotice.message, {
      duration: 3800,
      id: PARTICIPANT_PRESENCE_TOAST_ID,
    });
  }, [participantPresenceNotice]);

  useEffect(() => {
    return () => {
      toast.dismiss(PARTICIPANT_PRESENCE_TOAST_ID);
    };
  }, []);

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", syncFullscreenState);
    syncFullscreenState();

    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreenState);
    };
  }, []);

  // Connect closes the collaboration aside on Escape. Dialogs own Escape while
  // they are open, so the panel only reacts once nothing is layered above it.
  const hasLayeredDialog =
    controlSurface.activeDialog !== null || isEndMeetingConfirmOpen;

  useEffect(() => {
    if (activePanel === null || hasLayeredDialog) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePanel(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePanel, hasLayeredDialog]);

  useEffect(() => {
    let activeController: AbortController | null = null;
    let cancelled = false;
    let meetingEnded = false;
    let timer: number | null = null;

    async function pollMeetingStatus() {
      activeController = new AbortController();

      try {
        const response = await fetch(
          `/api/meetings/${meeting.id}/status?slug=${encodeURIComponent(meeting.slug)}`,
          {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: activeController.signal,
          },
        );

        if (response.ok) {
          const payload = (await response.json()) as { endedAt?: unknown };

          if (typeof payload.endedAt === "string" && payload.endedAt) {
            meetingEnded = true;
            endCall({
              navigateTo: `${meetingPath}/notes?feedback=1`,
              normalEndForAll: true,
            });
          }
        }
      } catch {
        // A transient status failure should not interrupt the active call.
      } finally {
        activeController = null;

        if (!cancelled && !meetingEnded) {
          timer = window.setTimeout(
            () => void pollMeetingStatus(),
            MEETING_STATUS_POLL_INTERVAL_MS,
          );
        }
      }
    }

    void pollMeetingStatus();

    return () => {
      cancelled = true;
      activeController?.abort();

      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
  }, [endCall, meeting.id, meeting.slug, meetingPath]);

  function handleMinimize() {
    minimizeCall();
    router.push("/");
  }

  // Jitsi exposes no "set layout" command, only `toggleTileView`, so ask for a
  // toggle exactly when the requested view differs from the reported one. The
  // label never moves on its own — `tileViewChanged` moves it.
  function handleSelectView(tileView: boolean) {
    if (tileView === isTileView) {
      return;
    }

    if (!runJitsiCommand("toggleTileView")) {
      toast.error("The call is not ready yet. Try again in a moment.");
    }
  }

  function handleFullscreenToggle() {
    if (isFullscreen) {
      void document.exitFullscreen?.().catch(() => {
        toast.error("Fullscreen could not be closed.");
      });
      return;
    }

    // Must be the document element, NOT #meeting-content. The persistent Jitsi
    // iframe host is position:fixed and lives at the CallSessionProvider root,
    // outside this page's subtree — fullscreening the room container excluded
    // the host from the rendered tree and the video vanished.
    const fullscreenTarget = document.documentElement;
    if (!fullscreenTarget?.requestFullscreen) {
      toast.info("Fullscreen is not available in this browser.");
      return;
    }

    void fullscreenTarget.requestFullscreen().catch(() => {
      toast.error("Fullscreen could not be opened.");
    });
  }

  // Connect's `togglePanel`: clicking the active panel's button closes the aside.
  function togglePanel(view: MeetingPanelView) {
    setActivePanel((current) => (current === view ? null : view));
  }

  function openPanel(view: MeetingPanelView) {
    setActivePanel(view);
  }

  function closePanel() {
    setActivePanel(null);
  }

  function handleToggleScreenShare() {
    if (!screenShareSupported) {
      return;
    }

    toggleScreenShare();
    setIsScreenSharing((sharing) => !sharing);
  }

  // Sharing opens the source picker first; stopping stays a single click.
  function handleScreenShareRequest() {
    if (!screenShareSupported) {
      return;
    }

    if (isScreenSharing) {
      handleToggleScreenShare();
      return;
    }

    controlSurface.openDialog("screen-share");
  }

  function handleToggleRaiseHand() {
    toggleRaiseHand();
    setIsHandRaised((raised) => !raised);
  }

  async function handleToggleLobby() {
    if (!isHost || isTogglingLobby) {
      return;
    }

    const nextLobbyEnabled = !meetingLobbyEnabled;
    setIsTogglingLobby(true);

    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meeting.id)}/admission`,
        {
          body: JSON.stringify({ lobbyEnabled: nextLobbyEnabled }),
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          method: "PATCH",
        },
      );
      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown; lobbyEnabled?: unknown }
        | null;

      if (!response.ok || typeof payload?.lobbyEnabled !== "boolean") {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "The waiting room could not be updated.",
        );
      }

      setMeetingLobbyEnabled(payload.lobbyEnabled);
      const didSyncLobby = setLobbyEnabled(payload.lobbyEnabled);
      toast.success(
        payload.lobbyEnabled ? "Waiting room enabled" : "Waiting room disabled",
      );
      if (!didSyncLobby) {
        toast.info("The waiting room will sync when the call is ready.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The waiting room could not be updated.",
      );
    } finally {
      setIsTogglingLobby(false);
    }
  }

  function handleLeave() {
    endCall({ navigateTo: `${meetingPath}/notes?feedback=1` });
  }

  async function handleRsvpChange(status: MeetingRsvpStatus) {
    if (!rsvp || rsvpSaving) {
      return;
    }

    setRsvpFeedback("");
    setRsvpSaving(status);

    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meeting.id)}/rsvp`,
        {
          body: JSON.stringify({ rsvpStatus: status }),
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          method: "PATCH",
        },
      );

      if (!response.ok) {
        if (response.status === 409) {
          router.refresh();
        }

        throw new Error(meetingRsvpError(rsvpCopy, response.status));
      }

      const payload = (await response.json().catch(() => null)) as
        | { respondedAt?: unknown; rsvpStatus?: unknown }
        | null;

      if (
        !isMeetingRsvpStatus(payload?.rsvpStatus)
        || typeof payload?.respondedAt !== "string"
        || !Number.isFinite(new Date(payload.respondedAt).getTime())
      ) {
        throw new Error(rsvpCopy.failed);
      }

      setCurrentRsvpStatus(payload.rsvpStatus);
      const message = rsvpCopy.saved(rsvpCopy.statuses[payload.rsvpStatus]);
      setRsvpFeedback(message);
      toast.success(message);
    } catch (error) {
      const message = error instanceof Error ? error.message : rsvpCopy.failed;
      setRsvpFeedback(message);
      toast.error(message);
    } finally {
      setRsvpSaving(null);
    }
  }

  function openEndMeetingConfirm() {
    setEndMeetingError(null);
    setIsEndMeetingConfirmOpen(true);
  }

  function closeEndMeetingConfirm() {
    if (!isEndingMeeting) {
      setIsEndMeetingConfirmOpen(false);
      setEndMeetingError(null);
    }
  }

  async function handleEndMeeting() {
    if (!isOrganizer || isEndingMeeting) {
      return;
    }

    setEndMeetingError(null);
    setIsEndingMeeting(true);

    try {
      const response = await fetch(`/api/meetings/${meeting.id}/end`, {
        headers: { Accept: "application/json" },
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as
        | { endedAt?: unknown; error?: unknown }
        | null;

      if (!response.ok || typeof payload?.endedAt !== "string") {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "The meeting could not be ended. Try again.",
        );
      }

      setIsEndMeetingConfirmOpen(false);
      endCall({
        navigateTo: `${meetingPath}/notes?feedback=1`,
        normalEndForAll: true,
      });
    } catch (error) {
      setEndMeetingError(
        error instanceof Error
          ? error.message
          : "The meeting could not be ended. Try again.",
      );
    } finally {
      setIsEndingMeeting(false);
    }
  }

  const endMeetingConfirmDialog =
    isOrganizer && isEndMeetingConfirmOpen ? (
      <EndMeetingConfirmDialog
        error={endMeetingError}
        isEnding={isEndingMeeting}
        onCancel={closeEndMeetingConfirm}
        onConfirm={() => void handleEndMeeting()}
      />
    ) : null;

  // Both signals the removed status strip owned now live in the header chrome.
  const connectionPresentation = getConnectionStatusPresentation(
    connectionState,
    isPoorConnectionQuality,
  );
  const headerRecording = getHeaderRecordingPresentation(
    callRecordingStatus,
    recordingStatus,
  );

  function renderRsvpControls(dark = false) {
    return rsvp ? (
      <MeetingRsvpControls
        copy={rsvpCopy}
        currentStatus={currentRsvpStatus}
        dark={dark}
        feedback={rsvpFeedback}
        onChange={(status) => void handleRsvpChange(status)}
        savingStatus={rsvpSaving}
      />
    ) : null;
  }

  if (!prejoinSettings && !hasLiveSessionForThisMeeting) {
    return (
      <MeetingPrejoin
        displayName={user.name}
        durationMinutes={meeting.durationMinutes}
        initialAudioMuted={startWithAudioMuted}
        initialVideoMuted={startWithVideoMuted}
        meetingTitle={meeting.title}
        onCancel={() => router.push("/meetings")}
        onJoin={setPrejoinSettings}
        organizerName={meeting.organizerName}
        scheduledAt={meeting.scheduledAt}
      />
    );
  }

  const jitsiEmbed = (
    <JitsiMeetingEmbed
      aiNotesDefaultEnabled={canManageAiNotes && user.aiNotesDefaultEnabled}
      // The embed defaults to an inline `clamp(420px, 100dvh - 220px, 720px)`
      // floor, which was sized for the old scrolling room. In Connect's row
      // layout the stage row already owns the leftover height, so that floor
      // only pushed the video under the caption row. `!` beats the inline style.
      className="!min-h-0"
      canPublishCaptions={canPublishCaptions}
      canRecord={isHost}
      captionUiLanguage={user.preferredLanguage === "ar" ? "ar" : "en"}
      devices={prejoinSettings?.devices ?? session?.devices ?? {}}
      displayName={user.name}
      email={user.email}
      isHost={isHost}
      jitsiBaseUrl={jitsiBaseUrl}
      jwt={jwt}
      lobbyEnabled={meeting.lobbyEnabled}
      meetingId={meeting.id}
      meetingPath={meetingPath}
      meetingType={meeting.meetingType}
      noiseSuppression={
        prejoinSettings?.noiseSuppression ?? session?.noiseSuppression ?? true
      }
      organizerName={meeting.organizerName}
      recordingDefaultEnabled={
        RECORDING_AVAILABLE && isHost && user.recordingDefaultEnabled
      }
      roomName={meeting.slug}
      // Returning from Minimize has no pre-join answers, so fall back to the
      // LIVE call state instead of the server defaults — otherwise resuming an
      // unmuted call would re-flag it muted.
      startWithAudioMuted={
        prejoinSettings?.startWithAudioMuted
        ?? (hasLiveSessionForThisMeeting ? isMuted : startWithAudioMuted)
      }
      startWithVideoMuted={
        prejoinSettings?.startWithVideoMuted
        ?? (hasLiveSessionForThisMeeting ? isCameraOff : startWithVideoMuted)
      }
      title={meeting.title}
      userId={user.id}
    />
  );

  // Connect puts the waiting list at the top of ParticipantsPanel, so the host
  // admission queue now renders there. The panel is unmounted while the aside is
  // closed, which would also drop the toolbar/header "waiting" badge, so a
  // second permanently mounted, display-none instance keeps polling purely to
  // own `waitingCount` and the lobby-enabled mirror.
  const hostAdmissionPanel = isHost ? (
    <MeetingAdmissionPanel
      initialAdmissionStatus={null}
      initialLobbyEnabled={meeting.lobbyEnabled}
      isHost
      lobbyEnabled={meetingLobbyEnabled}
      meetingId={meeting.id}
      onLobbyEnabledChange={setMeetingLobbyEnabled}
      preferredLanguage={user.preferredLanguage}
    />
  ) : null;
  const hostAdmissionWaitingCounter = isHost ? (
    <div aria-hidden="true" className="hidden" data-testid="meeting-waiting-counter">
      <MeetingAdmissionPanel
        initialAdmissionStatus={null}
        initialLobbyEnabled={meeting.lobbyEnabled}
        isHost
        lobbyEnabled={meetingLobbyEnabled}
        meetingId={meeting.id}
        onWaitingCountChange={setWaitingCount}
        preferredLanguage={user.preferredLanguage}
      />
    </div>
  ) : null;
  const participantAdmissionPanel =
    !isHost && meeting.lobbyEnabled ? (
      <MeetingAdmissionPanel
        initialAdmissionStatus={meeting.admissionStatus}
        initialLobbyEnabled={meeting.lobbyEnabled}
        isHost={false}
        meetingId={meeting.id}
        onRequestCreated={() => setCanEnterWaitingLobby(true)}
        preferredLanguage={user.preferredLanguage}
      />
    ) : null;
  const roomStage = (
    <>
      {participantAdmissionPanel}
      {canEnterWaitingLobby ? (
        jitsiEmbed
      ) : (
        <div
          aria-live="polite"
          className="portal-call-stage-shell flex min-h-[clamp(360px,calc(100dvh-280px),620px)] items-center justify-center rounded-lg border border-border-subtle bg-card p-6"
          data-testid="meeting-admission-stage"
          role="status"
        >
          <div className="grid max-w-sm justify-items-center gap-3 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary shadow-sm">
              <ShieldCheck className="size-5" />
            </span>
            <div className="grid gap-1.5">
              <h2 className="text-lg font-semibold text-foreground">Secure waiting room</h2>
              <p className="text-sm leading-6 text-secondary-foreground">
                Request entry above to enter this meeting&apos;s secure waiting room.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );

  // One dock body, rendered by BOTH the focus-mode dock and the normal dock so
  // the two can never drift. Order is Connect's MeetingToolbar exactly:
  // mic, camera | screen share, participants, chat | hand, reactions, captions,
  // AI, more | leave.
  const controlDockContent = (
    <>
      <MeetingDockButton
        active={isMuted}
        label={isMuted ? "Unmute microphone" : "Mute microphone"}
        onClick={toggleAudio}
      >
        {isMuted ? (
          <MicOff className="size-5 text-destructive" />
        ) : (
          <Mic className="size-5" />
        )}
      </MeetingDockButton>
      <MeetingDockButton
        active={isCameraOff}
        label={isCameraOff ? "Turn camera on" : "Turn camera off"}
        onClick={toggleVideo}
      >
        {isCameraOff ? (
          <VideoOff className="size-5 text-destructive" />
        ) : (
          <Video className="size-5" />
        )}
      </MeetingDockButton>
      <MeetingDockDivider />
      <MeetingDockButton
        active={isScreenSharing}
        disabled={!screenShareSupported}
        label={
          screenShareSupported
            ? isScreenSharing
              ? "Stop sharing screen"
              : "Share screen"
            : "Screen sharing is not supported on this device"
        }
        onClick={handleScreenShareRequest}
      >
        <MonitorUp className="size-5" />
      </MeetingDockButton>
      <MeetingDockButton
        active={activePanel === "participants"}
        badge={waitingCount}
        label={`Participants (${participantCount})`}
        onClick={() => {
          controlSurface.refreshRoster();
          togglePanel("participants");
        }}
      >
        <Users className="size-5" />
      </MeetingDockButton>
      <MeetingDockButton
        active={activePanel === "chat"}
        label="Meeting chat"
        onClick={() => togglePanel("chat")}
      >
        <MessageCircle className="size-5" />
      </MeetingDockButton>
      <MeetingDockDivider />
      <MeetingDockButton
        active={isHandRaised}
        label={isHandRaised ? "Lower hand" : "Raise hand"}
        onClick={handleToggleRaiseHand}
      >
        <Hand className="size-5" />
      </MeetingDockButton>
      <MeetingDockReactions controlSurface={controlSurface} />
      <MeetingDockButton
        active={liveCaptions.active}
        disabled={!liveCaptions.available && !liveCaptions.active}
        label={
          liveCaptions.active
            ? "Turn captions off"
            : getLiveCaptionsStatusLabel(liveCaptions.status)
        }
        onClick={liveCaptions.toggle}
      >
        <Captions className="size-5" />
      </MeetingDockButton>
      <MeetingDockButton
        active={activePanel === "ai"}
        label="Meeting AI"
        onClick={() => togglePanel("ai")}
      >
        <Sparkles className="size-5" />
      </MeetingDockButton>
      <MeetingDockMoreMenu
        controlSurface={controlSurface}
        isHost={isHost}
        onOpenMeetingActions={() => setIsOverflowOpen(true)}
        onOpenPanel={openPanel}
        recordingStatus={callRecordingStatus}
      />
      <MeetingDockDivider />
      <MeetingDockButton
        destructive
        label="Leave meeting"
        onClick={handleLeave}
        testId="room-leave-button"
      >
        <PhoneOff className="size-5" />
      </MeetingDockButton>
    </>
  );

  // z-80 per the ROOM LAYERING CONTRACT in `call-session-provider.tsx`: room
  // chrome that overlaps the stage must clear the persistent iframe host (60
  // docked / 69 floating), which nothing may now raise above 69.
  const inCallOverflowMenu = isOverflowOpen ? (
    <div
      aria-label="More meeting options"
      className="fixed bottom-24 left-1/2 z-[80] grid w-[min(360px,calc(100vw-2rem))] -translate-x-1/2 gap-3 rounded-2xl border border-border-subtle bg-card p-3 shadow-xl"
      role="dialog"
    >
      <div className="flex flex-wrap gap-2">
        <CopyMeetingLinkButton path={meetingPath} />
        <InMeetingInvitePicker
          isOrganizer={isOrganizer}
          meetingId={meeting.id}
          preferredLanguage={user.preferredLanguage}
        />
        {RECORDING_AVAILABLE ? (
          <RecordingSessionControl
            canStart={isHost}
            error={recordingError}
            onStart={() => controlSurface.openDialog("recording-start")}
            status={callRecordingStatus}
          />
        ) : null}
        <button
          onClick={() => {
            setIsOverflowOpen(false);
            handleMinimize();
          }}
          style={roomActionStyle("secondary")}
          type="button"
        >
          <Minimize2 size={14} />
          Minimize
        </button>
        {isHost ? (
          <button
            aria-pressed={meetingLobbyEnabled}
            disabled={isTogglingLobby}
            onClick={() => void handleToggleLobby()}
            style={{
              ...roomActionStyle(meetingLobbyEnabled ? "primary" : "secondary"),
              cursor: isTogglingLobby ? "wait" : "pointer",
              opacity: isTogglingLobby ? 0.72 : 1,
            }}
            type="button"
          >
            <ShieldCheck size={14} />
            {meetingLobbyEnabled ? "Waiting room on" : "Enable waiting room"}
          </button>
        ) : null}
        {isOrganizer ? (
          <button
            data-testid="room-end-for-all-button"
            onClick={() => {
              setIsOverflowOpen(false);
              openEndMeetingConfirm();
            }}
            style={roomActionStyle("danger")}
            type="button"
          >
            <PhoneOff size={14} />
            End for all
          </button>
        ) : null}
      </div>
      {meeting.agenda || rsvp ? (
        <div className="grid gap-2 border-t border-border-subtle pt-3">
          {meeting.agenda ? (
            <p
              className="max-h-28 overflow-y-auto whitespace-pre-wrap text-sm leading-6 text-secondary-foreground"
              dir="auto"
            >
              {meeting.agenda}
            </p>
          ) : null}
          {renderRsvpControls()}
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      <div className="flex h-dvh w-full flex-col overflow-hidden bg-background portal-connect-live-room">
        <header className="relative z-[70] flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-card/90 px-3 backdrop-blur-xl sm:px-4">
          <div className="flex min-w-0 items-center gap-3">
            <BrandSymbol className="size-7 shrink-0" />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold sm:text-base">{meeting.title}</h1>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 text-success" />
                Secure meeting
              </span>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium md:flex">
            <time className="tabular-nums">{formatElapsedSeconds(elapsedSeconds)}</time>
            <span className="text-muted-foreground" aria-hidden="true">
              ·
            </span>
            <Users aria-hidden="true" className="size-3.5" />
            <span>{participantCount} participants</span>
            {waitingCount > 0 ? (
              <Button
                appearance="ghost"
                aria-label={`${waitingCount} participants are waiting to be admitted.`}
                className="h-auto rounded-full p-0"
                onClick={() => {
                  controlSurface.refreshRoster();
                  openPanel("participants");
                }}
                size="xs"
                variant="secondary"
              >
                <Badge color="warning" size="sm">
                  {waitingCount} waiting
                </Badge>
              </Button>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {headerRecording ? (
              <Tooltip
                content={headerRecording.detail}
                position="bottom"
                trigger={
                  <Badge
                    aria-label={`${headerRecording.label}. ${headerRecording.detail}`}
                    aria-live="polite"
                    className="hidden lg:inline-flex"
                    color={headerRecording.color}
                    data-testid="header-recording-indicator"
                    leadingIcon={<Radio className="size-3.5" />}
                    size="sm"
                  >
                    {headerRecording.label}
                  </Badge>
                }
              />
            ) : null}
            {hasJoined ? (
              <Tooltip
                content={connectionPresentation.detail}
                position="bottom"
                trigger={
                  <Button
                    appearance="ghost"
                    aria-label={connectionPresentation.label}
                    className={cn(
                      "gap-1.5",
                      connectionPresentation.tone === "danger"
                        ? "text-destructive"
                        : connectionPresentation.tone === "warning"
                          ? "text-warning"
                          : "text-success",
                    )}
                    data-testid="header-connection-indicator"
                    shape="round"
                    size="sm"
                    variant="secondary"
                  >
                    <ConnectionStatusIcon icon={connectionPresentation.icon} size={17} />
                    <span className="hidden text-xs font-semibold lg:inline">
                      {connectionPresentation.label}
                    </span>
                  </Button>
                }
              />
            ) : null}
            {/* Connect's Gallery/Speaker switcher. It drives Jitsi's real tile
                view through the external API and reflects the layout Jitsi
                reports back; before the conference is joined there is nothing
                to switch, so it renders disabled with honest copy. */}
            <DropdownMenu.Simple
              trigger={
                <Button
                  appearance="ghost"
                  aria-label={
                    hasJoined
                      ? `Layout: ${isTileView ? "Gallery" : "Speaker"}`
                      : "Layout switching is available once you are connected"
                  }
                  className="hidden sm:inline-flex"
                  data-testid="header-view-switcher"
                  disabled={!hasJoined}
                  endIcon={<ChevronDown className="size-4" />}
                  size="sm"
                  startIcon={<LayoutGrid className="size-4" />}
                  variant="secondary"
                >
                  {isTileView ? "Gallery" : "Speaker"}
                </Button>
              }
            >
              <DropdownMenu.Popup align="end" width="sm">
                <DropdownMenu.Items>
                  {MEETING_VIEW_OPTIONS.map((option) => (
                    <DropdownMenu.Item
                      icon={
                        option.tileView === isTileView ? (
                          <Check className="size-4" />
                        ) : (
                          <LayoutGrid className="size-4" />
                        )
                      }
                      key={option.label}
                      onClick={() => handleSelectView(option.tileView)}
                    >
                      {option.label}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Items>
              </DropdownMenu.Popup>
            </DropdownMenu.Simple>
            <Tooltip
              content={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              position="bottom"
              trigger={
                <Button
                  appearance="ghost"
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  onClick={handleFullscreenToggle}
                  shape="round"
                  size="icon-sm"
                  variant="secondary"
                >
                  {isFullscreen ? (
                    <Minimize2 className="size-4" />
                  ) : (
                    <Maximize2 className="size-4" />
                  )}
                </Button>
              }
            />
            <Tooltip
              content="More meeting options"
              position="bottom"
              trigger={
                <Button
                  appearance="ghost"
                  aria-expanded={isOverflowOpen}
                  aria-haspopup="dialog"
                  aria-label="More meeting options"
                  onClick={() => setIsOverflowOpen((open) => !open)}
                  shape="round"
                  size="icon-sm"
                  variant="secondary"
                >
                  <MoreHorizontal className="size-4" />
                </Button>
              }
            />
          </div>
        </header>

        {inCallOverflowMenu}

        {/* Connect's room body: a row of [stage column | collaboration aside].
            The stage column is Connect's grid-rows-[minmax(0,1fr)_4.5rem_5rem] —
            the stage fills the remaining height, the caption bar owns its own
            row between stage and dock, and the dock owns the last row so it can
            never sit on top of the video. */}
        <div className="relative flex min-h-0 flex-1 bg-background">
          <main
            aria-label="OpenMeet room"
            className="relative grid min-w-0 flex-1 grid-rows-[minmax(0,1fr)_auto_auto] overflow-hidden"
            data-screen-label="Meeting room"
            id="meeting-content"
          >
            <section
              aria-label="Live call"
              className="portal-room-stage-shell relative m-3 flex !min-h-0 flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-sm sm:mx-4"
            >
              <div className="relative flex min-h-0 flex-1 flex-col">
                {roomStage}
              </div>
              <MeetingStageLayer
                captions={liveCaptions}
                controlSurface={controlSurface}
                showCaptions={false}
              />
            </section>

            <div className="flex min-h-0 flex-col items-center justify-center gap-2 px-3 sm:px-4">
              <StageCaptionsBar captions={liveCaptions} variant="row" />
              {!screenShareSupported ? <MobileScreenShareNotice /> : null}
            </div>

            <div className="flex shrink-0 justify-center px-3 pb-4 pt-2">
              <MeetingDockBar>{controlDockContent}</MeetingDockBar>
            </div>
          </main>

          {activePanel ? (
            <MeetingRoomSidePanel
              activeView={activePanel}
              aiNotes={aiNotes}
              attachments={attachments}
              captions={liveCaptions}
              // Connect's aside is `m-3 w-[min(25rem,34vw)] min-w-80`. Below
              // `md` there is no room for a 20rem column beside the stage, so
              // the same card overlays the stage and clears the dock row.
              className="portal-room-notes absolute inset-x-2 bottom-24 top-2 z-40 md:static md:inset-auto md:m-3 md:ms-0 md:w-[min(25rem,34vw)]"
              controlSurface={controlSurface}
              hostAdmissionPanel={hostAdmissionPanel}
              isHost={isHost}
              jwt={jwt}
              meeting={meeting}
              note={note}
              onActiveViewChange={setActivePanel}
              onClose={closePanel}
              recordings={recordings}
              user={user}
            />
          ) : null}
        </div>
      </div>
      {hostAdmissionWaitingCounter}
      <MeetingControlDialogs
        controlSurface={controlSurface}
        elapsedSeconds={elapsedSeconds}
        hasJoined={hasJoined}
        isHost={isHost}
        onStartRecording={startRecording}
        onToggleScreenShare={handleToggleScreenShare}
      />
      {endMeetingConfirmDialog}
    </>
  );
}
