"use client";

import {
  Component,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  DropdownMenu,
  EmptyState,
  Skeleton,
  Tabs,
  cn,
  toast,
} from "@openmeet/ui";
import {
  CalendarClock,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock3,
  FileText,
  ListChecks,
  RefreshCw,
  RotateCw,
  Sparkles,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import {
  cancelMeetingAction,
  startMeetingNowAction,
} from "@/app/(portal)/meetings/actions";
import { CopyLinkButton } from "@/components/copy-link-button";
import { AiPromptBar } from "@/components/connect/home/ai-prompt-bar";
import { ContinueMeetingCard } from "@/components/connect/home/continue-meeting-card";
import { DailyBriefHero } from "@/components/connect/home/daily-brief-hero";
import { RecentChatsCard } from "@/components/connect/home/recent-chats-card";
import { UpcomingMeetingsCard } from "@/components/connect/home/upcoming-meetings-card";
import { UpNextMeetingCard } from "@/components/connect/home/up-next-meeting-card";
import { PageChrome } from "@/components/connect/app-layout";
import { HomeActionFeed } from "@/components/home-action-feed";
import { EditMeetingDialog } from "@/components/meeting-form/edit-meeting-dialog";
import {
  buildMeetingCreateRequest,
  createMeetingFormDraft,
  MeetingForm,
  MeetingFormValidationError,
  postMeetingCreateRequest,
  uploadMeetingAttachments,
  type MeetingFormDraft,
  type MeetingFormErrors,
} from "@/components/meeting-form/meeting-form";
import type { CurrentUser } from "@/lib/auth";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";
import { canCancelMeeting } from "@/lib/meeting-cancellation";
import {
  getMeetingLifecycleStatus,
  getServerAnchoredNow,
  splitMeetingLifecycleGroups,
} from "@/lib/meeting-lifecycle.mjs";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import type { HomeActionFeedCard } from "@/lib/home-action-feed";
import type {
  LatestReadyNotesSummary,
  MeetingSummary,
  NotesMeetingSummary,
  ScheduledMeetingConfirmation,
} from "@/lib/meeting-summaries";

interface DashboardShellProps {
  actionFeed: HomeActionFeedCard[];
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  latestNotes: NotesMeetingSummary | null;
  latestReadyNotes: LatestReadyNotesSummary | null;
  liveMeetings: MeetingSummary[];
  pastMeetings: MeetingSummary[];
  rateLimitMessage?: string | null;
  scheduleError?: string | null;
  upcomingMeetings: MeetingSummary[];
  user: CurrentUser;
}

type MeetingTab = "upcoming" | "past";
type LauncherSource = "dashboard" | "meetings";
type NotesLifecycleState =
  | "failed"
  | "generating"
  | "none"
  | "ready"
  | "transcribing";
function getMeetingTime(meeting: MeetingSummary) {
  return meeting.scheduledAt ?? meeting.createdAt;
}

function formatAbsoluteDate(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    timeZone,
    timeZoneName: "short",
    year: "numeric",
  }).format(new Date(value));
}

function confirmMeetingCancellation(
  event: FormEvent<HTMLFormElement>,
  title: string,
) {
  const confirmed = window.confirm(
    `Cancel "${title}"? Existing recordings, transcripts, and notes will be retained.`,
  );

  if (!confirmed) {
    event.preventDefault();
  }
}

function formatRelativeDate(value: string, generatedAt: string) {
  const target = new Date(value).getTime();
  const now = new Date(generatedAt).getTime();
  const diffMs = target - now;

  if (!Number.isFinite(diffMs)) {
    return "time pending";
  }

  const absMs = Math.abs(diffMs);
  const divisions: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 365 * 24 * 60 * 60 * 1000],
    ["month", 30 * 24 * 60 * 60 * 1000],
    ["week", 7 * 24 * 60 * 60 * 1000],
    ["day", 24 * 60 * 60 * 1000],
    ["hour", 60 * 60 * 1000],
    ["minute", 60 * 1000],
  ];

  if (absMs < 45 * 1000) {
    return "now";
  }

  const [unit, ms] =
    divisions.find(([, unitMs]) => absMs >= unitMs) ?? divisions.at(-1)!;

  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    Math.round(diffMs / ms),
    unit,
  );
}

function formatStatus(status: string) {
  return status
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
}

function plainTextFromMarkdown(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*_~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bulletLinesFromMarkdown(value: string) {
  return value
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*[-*]\s+/, "")
        .replace(/^#+\s+/, "")
        .trim(),
    )
    .filter(Boolean)
    .slice(0, 3);
}

function formatMeetingCountdown(meeting: MeetingSummary, nowIso: string) {
  const timeValue = getMeetingTime(meeting);
  const startsAt = new Date(timeValue).getTime();
  const now = new Date(nowIso).getTime();
  const relative = formatRelativeDate(timeValue, nowIso);

  if (!Number.isFinite(startsAt) || !Number.isFinite(now)) {
    return "Time pending";
  }

  if (startsAt <= now) {
    return relative === "now" ? "Starting now" : `Started ${relative}`;
  }

  return relative;
}

function parseMeetingSlug(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  let candidate = trimmed;

  try {
    const url = new URL(trimmed, window.location.origin);
    const parts = url.pathname.split("/").filter(Boolean);
    const meetingIndex = parts.indexOf("m");
    candidate =
      meetingIndex >= 0 ? parts[meetingIndex + 1] ?? "" : parts.at(-1) ?? "";
  } catch {
    candidate = trimmed;
  }

  const normalized = candidate
    .replace(/^\/+/, "")
    .replace(/^m\//i, "")
    .split(/[?#]/)[0]
    ?.trim()
    .toLowerCase();

  return /^[a-z0-9-]+$/.test(normalized) ? normalized : "";
}

function useServerAnchoredNow(initialIso: string) {
  const [now, setNow] = useState(() => new Date(initialIso));

  useEffect(() => {
    const initialMonotonicMs = performance.now();
    let interval: number | null = null;

    const updateNow = () => {
      setNow(
        getServerAnchoredNow(
          initialIso,
          initialMonotonicMs,
          performance.now(),
        ),
      );
    };
    const stop = () => {
      if (interval !== null) {
        window.clearInterval(interval);
        interval = null;
      }
    };
    const start = () => {
      if (interval !== null || document.visibilityState !== "visible") {
        return;
      }

      updateNow();
      interval = window.setInterval(updateNow, 1000);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        start();
      } else {
        stop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [initialIso]);

  return now;
}

function statusColor(status: string) {
  if (["accepted", "joined"].includes(status.toLowerCase())) {
    return "success" as const;
  }

  if (["declined", "canceled", "cancelled"].includes(status.toLowerCase())) {
    return "destructive" as const;
  }

  return "info" as const;
}

function getNotesLifecycle(meeting: MeetingSummary): NotesLifecycleState {
  switch (meeting.aiNotesStatus) {
    case "done":
      return "ready";
    case "failed":
      return "failed";
    case "pending":
    case "running":
      return meeting.transcriptCreatedAt ? "generating" : "transcribing";
    default:
      return "none";
  }
}

function isNotesProcessing(state: NotesLifecycleState) {
  return state === "generating" || state === "transcribing";
}

function getFirstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function getGreeting(value: string, timeZone: string) {
  const hourPart = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hourCycle: "h23",
    timeZone,
  })
    .formatToParts(new Date(value))
    .find((part) => part.type === "hour")?.value;
  const hour = Number(hourPart);

  if (Number.isFinite(hour) && hour < 12) {
    return "Good morning";
  }

  if (Number.isFinite(hour) && hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function inviteDisplayName(invite: MeetingSummary["invites"][number]) {
  return invite.name || invite.email.split("@")[0] || invite.email;
}

function calendarDayNumber(value: string | Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "numeric",
    timeZone,
    year: "numeric",
  }).formatToParts(new Date(value));
  const day = Number(parts.find((part) => part.type === "day")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const year = Number(parts.find((part) => part.type === "year")?.value);

  return Number.isFinite(day) && Number.isFinite(month) && Number.isFinite(year)
    ? Math.floor(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000))
    : Number.NaN;
}

function formatShortMeetingDate(value: string, nowIso: string, timeZone: string) {
  const target = new Date(value);
  const now = new Date(nowIso);
  const dayDifference =
    calendarDayNumber(target, timeZone) - calendarDayNumber(now, timeZone);

  if (dayDifference === 0) {
    return "Today";
  }

  if (dayDifference === 1) {
    return "Tomorrow";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    timeZone,
  }).format(target);
}

function formatTimeParts(value: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hour12: true,
    minute: "2-digit",
    timeZone,
  }).formatToParts(new Date(value));
  const hour = parts
    .filter((part) => part.type === "hour" || part.type === "minute")
    .map((part) => part.value)
    .join(":");
  const period = parts.find((part) => part.type === "dayPeriod")?.value ?? "";

  return {
    hour,
    period,
  };
}

function formatMeetingMeta(
  value: string,
  durationMinutes: number,
  nowIso: string,
  timeZone: string,
) {
  const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hour12: true,
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(value));

  return `${formatShortMeetingDate(value, nowIso, timeZone)} · ${time} · ${durationMinutes} min`;
}

function summarizeInviteNames(invites: MeetingSummary["invites"]) {
  if (invites.length === 0) {
    return "No invitees yet";
  }

  const names = invites.map(inviteDisplayName);
  const visible = names.slice(0, 3).join(", ");
  const remaining = names.length - 3;

  return remaining > 0 ? `${visible} and ${remaining} more invited` : `${visible} invited`;
}

export function StartMeetingButton({
  className,
  label = "Start now",
  size = "sm",
  style,
}: {
  className?: string;
  label?: string;
  size?: "sm" | "md";
  style?: CSSProperties;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      className={className}
      disabled={pending}
      style={
        style ?? {
          alignItems: "center",
          background: "var(--teal)",
          border: "none",
          borderRadius: "var(--r-md)",
          color: "var(--teal-on)",
          cursor: "pointer",
          display: "inline-flex",
          fontSize: size === "md" ? "13.5px" : "13px",
          fontWeight: 600,
          gap: "8px",
          height: size === "md" ? "40px" : "36px",
          padding: "0 18px",
        }
      }
      type="submit"
    >
      <VideoSvg size={size === "md" ? 16 : 14} />
      {pending ? "Starting" : label}
    </button>
  );
}

function ScheduleMeetingSubmitButton({
  className,
  pending,
  style,
}: {
  className?: string;
  pending: boolean;
  style?: CSSProperties;
}) {
  return (
    <button
      className={className}
      disabled={pending}
      style={style ?? modalPrimaryStyle}
      type="submit"
    >
      <CalendarSvg />
      {pending ? "Scheduling" : "Schedule meeting"}
    </button>
  );
}

function CancelMeetingButton({ title }: { title: string }) {
  const { pending } = useFormStatus();

  return (
    <Button
      appearance="ghost"
      aria-label={`Cancel ${title}`}
      loading={pending}
      size="sm"
      startIcon={<Trash2 className="size-4" />}
      type="submit"
      variant="destructive"
    >
      {pending ? "Canceling" : "Cancel"}
    </Button>
  );
}

const modalOverlayStyle: CSSProperties = {
  background: "rgba(20,20,20,.42)",
  display: "grid",
  inset: 0,
  padding: "20px",
  placeItems: "center",
  position: "fixed",
  zIndex: 60,
};

const modalFooterStyle: CSSProperties = {
  alignItems: "center",
  display: "flex",
  gap: "9px",
  justifyContent: "flex-end",
  padding: "20px 24px",
};

const modalCancelStyle: CSSProperties = {
  background: "transparent",
  border: "none",
  borderRadius: "var(--r-md)",
  color: "var(--fg2)",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 600,
  height: "40px",
  padding: "0 15px",
};

const modalPrimaryStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--teal)",
  border: "none",
  borderRadius: "var(--r-md)",
  color: "var(--teal-on)",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "13px",
  fontWeight: 600,
  gap: "7px",
  height: "40px",
  padding: "0 18px",
};

const modalInputStyle: CSSProperties = {
  background: "var(--s1)",
  border: "1px solid var(--line2)",
  borderRadius: "var(--r-md)",
  color: "var(--fg)",
  fontSize: "13.5px",
  fontWeight: 500,
  height: "42px",
  marginTop: "6px",
  outline: "none",
  padding: "0 12px",
  width: "100%",
};

const launcherPrimaryStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--teal)",
  border: "none",
  borderRadius: "var(--r-md)",
  boxShadow: "0 1px 2px rgba(0,0,0,.1)",
  color: "var(--teal-on)",
  cursor: "pointer",
  display: "flex",
  fontSize: "14px",
  fontWeight: 600,
  gap: "11px",
  padding: "13px 14px",
  textAlign: "left",
  width: "100%",
};

const launcherSecondaryStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--card)",
  border: "1px solid var(--line2)",
  borderRadius: "var(--r-md)",
  color: "var(--fg)",
  cursor: "pointer",
  display: "flex",
  fontSize: "14px",
  fontWeight: 600,
  gap: "11px",
  marginTop: "9px",
  padding: "13px 14px",
  textAlign: "left",
  width: "100%",
};

function PrototypeIcon({
  children,
  height = 18,
  stroke = "currentColor",
  width = 18,
}: {
  children: ReactNode;
  height?: number;
  stroke?: string;
  width?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

function VideoSvg({ size = 18 }: { size?: number }) {
  return (
    <PrototypeIcon width={size} height={size}>
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" />
    </PrototypeIcon>
  );
}

function LinkSvg({
  size = 18,
  stroke = "var(--teal)",
}: {
  size?: number;
  stroke?: string;
}) {
  return (
    <PrototypeIcon width={size} height={size} stroke={stroke}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </PrototypeIcon>
  );
}

function CalendarPlusSvg({
  size = 18,
  stroke = "var(--teal)",
}: {
  size?: number;
  stroke?: string;
}) {
  return (
    <PrototypeIcon width={size} height={size} stroke={stroke}>
      <path d="M8 2v4M16 2v4M3 10h18" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M12 14v4M10 16h4" />
    </PrototypeIcon>
  );
}

function CalendarSvg({
  size = 16,
  stroke = "currentColor",
}: {
  size?: number;
  stroke?: string;
}) {
  return (
    <PrototypeIcon width={size} height={size} stroke={stroke}>
      <path d="M8 2v4M16 2v4M3 10h18" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
    </PrototypeIcon>
  );
}

function CopySvg({ size = 16 }: { size?: number }) {
  return (
    <PrototypeIcon width={size} height={size}>
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </PrototypeIcon>
  );
}

function ClockSvg() {
  return (
    <PrototypeIcon width={16} height={16}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </PrototypeIcon>
  );
}

function UsersSvg() {
  return (
    <PrototypeIcon width={16} height={16}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </PrototypeIcon>
  );
}

function SparklesSvg({
  size = 15,
  stroke = "#5f860f",
}: {
  size?: number;
  stroke?: string;
}) {
  return (
    <PrototypeIcon width={size} height={size} stroke={stroke}>
      <path d="M9.94 14.34 12 20l2.06-5.66L20 12l-5.94-2.34L12 4l-2.06 5.66L4 12z" />
    </PrototypeIcon>
  );
}

function ListChecksSvg() {
  return (
    <PrototypeIcon width={15} height={15} stroke="var(--warning)">
      <path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8" />
    </PrototypeIcon>
  );
}

function ShieldSvg({
  size = 13,
  stroke = "currentColor",
}: {
  size?: number;
  stroke?: string;
}) {
  return (
    <PrototypeIcon width={size} height={size} stroke={stroke}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1Z" />
    </PrototypeIcon>
  );
}

function toShareUrl(path: string) {
  if (typeof window === "undefined") {
    return path;
  }

  return new URL(path, window.location.origin).toString();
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

function RawCopyLinkButton({
  children = "Copy link",
  path,
  style,
}: {
  children?: ReactNode;
  path: string;
  style: CSSProperties;
}) {
  return (
    <button
      onClick={async () => {
        await copyText(toShareUrl(path));
        toast.success("Meeting link copied", { duration: 1600 });
      }}
      style={style}
      type="button"
    >
      {children}
    </button>
  );
}

export function JoinMeetingDialog({
  className,
  hideTrigger = false,
  onOpenChange,
  open: controlledOpen,
  trigger,
  triggerStyle,
}: {
  className?: string;
  hideTrigger?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  trigger?: ReactNode;
  triggerStyle?: CSSProperties;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(false);
  const [value, setValue] = useState("");
  const open = controlledOpen ?? internalOpen;

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }

    onOpenChange?.(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const slug = parseMeetingSlug(value);

    if (!slug) {
      setError("Enter a meeting link or code.");
      return;
    }

    setError(null);
    setOpen(false);
    router.push(`/m/${slug}`);
  }

  return (
    <>
      {hideTrigger ? null : trigger ? (
        <span className="contents" onClick={() => setOpen(true)}>
          {trigger}
        </span>
      ) : <button
        className={className}
        onClick={() => setOpen(true)}
        style={
          triggerStyle ?? {
            alignItems: "center",
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-md)",
            color: "var(--fg)",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "13.5px",
            fontWeight: 600,
            gap: "8px",
            height: "40px",
            padding: "0 18px",
          }
        }
        type="button"
      >
        <LinkSvg size={18} />
        Join with a link
      </button>}
      {open ? (
        <div style={modalOverlayStyle}>
          <div
            aria-describedby="join-meeting-description"
            aria-modal="true"
            role="dialog"
            style={{
              background: "var(--card)",
              borderRadius: "var(--r-lg)",
              boxShadow: "0 20px 60px rgba(0,0,0,.28)",
              maxWidth: "460px",
              overflow: "hidden",
              width: "100%",
            }}
          >
            <form onSubmit={handleSubmit}>
              <div style={{ padding: "22px 24px 4px" }}>
                <div
                  style={{
                    background: "var(--teal-soft)",
                    borderRadius: "var(--r-md)",
                    display: "grid",
                    height: "40px",
                    marginBottom: "14px",
                    placeItems: "center",
                    width: "40px",
                  }}
                >
                  <LinkSvg size={20} />
                </div>
                <h3 style={{ fontSize: "17px", fontWeight: 700 }}>
                  Join with a link
                </h3>
                <p
                  id="join-meeting-description"
                  style={{
                    color: "var(--fg2)",
                    fontSize: "13.5px",
                    lineHeight: 1.55,
                    marginTop: "8px",
                  }}
                >
                  Paste an OpenMeet link or enter the room code.
                </p>
                <input
                  aria-label="Meeting link or code"
                  autoComplete="off"
                  name="meetingLink"
                  onChange={(event) => {
                    setValue(event.currentTarget.value);
                    setError(null);
                  }}
                  placeholder="https://meet.openmeet.local/m/focused-sync-1234"
                  required
                  style={{
                    ...modalInputStyle,
                    fontFamily: "'IBM Plex Mono',monospace",
                    fontWeight: undefined,
                    height: "44px",
                    marginTop: "14px",
                    padding: "0 14px",
                  }}
                  type="text"
                  value={value}
                />
                {error ? (
                  <p
                    role="alert"
                    style={{
                      color: "var(--danger)",
                      fontSize: "12px",
                      marginTop: "8px",
                    }}
                  >
                    {error}
                  </p>
                ) : null}
              </div>
              <div style={modalFooterStyle}>
                <button
                  onClick={() => setOpen(false)}
                  style={modalCancelStyle}
                  type="button"
                >
                  Cancel
                </button>
                <button style={modalPrimaryStyle} type="submit">
                  <VideoSvg size={16} />
                  Join meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ScheduleMeetingDialog({
  className,
  currentUserId,
  directory,
  generatedAt,
  hideTrigger = false,
  initialOpen = false,
  onOpenChange,
  open: controlledOpen,
  scheduleError,
  source,
  trigger,
  triggerStyle,
  triggerLabel = "Schedule for later",
}: {
  className?: string;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  hideTrigger?: boolean;
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  scheduleError?: string | null;
  source: LauncherSource;
  trigger?: ReactNode;
  triggerStyle?: CSSProperties;
  triggerLabel?: string;
}) {
  const [internalOpen, setInternalOpen] = useState(initialOpen);
  const [draft, setDraft] = useState<MeetingFormDraft | null>(null);
  const [formErrors, setFormErrors] = useState<MeetingFormErrors>(
    scheduleError ? { form: scheduleError } : {},
  );
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const browserTimeZone = useBrowserTimeZone();
  const formId = useId();
  const router = useRouter();

  const open = controlledOpen ?? internalOpen;

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }

    onOpenChange?.(next);
  }

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (open && mounted && !draft) {
      const generatedDate = new Date(generatedAt);
      const defaultStart = Number.isFinite(generatedDate.getTime())
        ? new Date(Math.max(Date.now(), generatedDate.getTime()) + 30 * 60_000)
        : new Date(Date.now() + 30 * 60_000);
      setDraft(createMeetingFormDraft(browserTimeZone, defaultStart));
    }
  }, [browserTimeZone, draft, generatedAt, mounted, open]);

  function closeDialog() {
    if (submitting) {
      return;
    }

    setDraft(null);
    setFormErrors({});
    setOpen(false);
  }

  function openDialog() {
    setDraft(
      createMeetingFormDraft(
        browserTimeZone,
        new Date(Date.now() + 30 * 60_000),
      ),
    );
    setFormErrors(scheduleError ? { form: scheduleError } : {});
    setOpen(true);
  }

  async function scheduleMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || submitting) {
      return;
    }

    let request;
    try {
      request = buildMeetingCreateRequest(draft);
    } catch (error) {
      if (error instanceof MeetingFormValidationError) {
        setFormErrors({ [error.field]: error.message });
        return;
      }
      setFormErrors({ form: "Review the meeting details and try again." });
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    try {
      const result = await postMeetingCreateRequest(request);
      if (!result.meetingSlug) {
        throw new Error("Calendar response did not include the scheduled meeting.");
      }

      if (draft.attachmentFiles.length > 0) {
        if (!result.meetingId) {
          throw new Error("Calendar response did not include the scheduled meeting.");
        }

        try {
          const uploadedCount = await uploadMeetingAttachments(
            result.meetingId,
            draft.attachmentFiles,
          );
          toast.success(
            `${uploadedCount} attachment${uploadedCount === 1 ? "" : "s"} added to the meeting.`,
          );
        } catch (error) {
          toast.error(
            error instanceof Error
              ? `Meeting scheduled, but attachments could not be uploaded: ${error.message}`
              : "Meeting scheduled, but attachments could not be uploaded. Edit the meeting to retry.",
          );
        }
      }

      setDraft(null);
      setOpen(false);
      router.push(`/meetings?scheduled=${encodeURIComponent(result.meetingSlug)}`);
      router.refresh();
    } catch (error) {
      setFormErrors({
        form: error instanceof Error ? error.message : "Meeting could not be scheduled.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {hideTrigger ? null : trigger ? (
        <span className="contents" onClick={openDialog}>
          {trigger}
        </span>
      ) : <button
        className={className}
        onClick={openDialog}
        style={
          triggerStyle ?? {
            alignItems: "center",
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-md)",
            color: "var(--fg)",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "13.5px",
            fontWeight: 600,
            gap: "8px",
            height: "40px",
            padding: "0 18px",
          }
        }
        type="button"
      >
        <CalendarPlusSvg size={18} />
        {triggerLabel}
      </button>}
      {open ? (
        <div style={modalOverlayStyle}>
          <form
            aria-describedby="schedule-meeting-description"
            aria-modal="true"
            data-launcher-source={source}
            onSubmit={(event) => void scheduleMeeting(event)}
            role="dialog"
            style={{
              background: "var(--card)",
              borderRadius: "var(--r-lg)",
              boxShadow: "0 20px 60px rgba(0,0,0,.28)",
              maxHeight: "calc(100dvh - 40px)",
              maxWidth: "720px",
              overflowY: "auto",
              width: "100%",
            }}
          >
            <div style={{ padding: "22px 24px 4px" }}>
              <div
                style={{
                  background: "var(--teal-soft)",
                  borderRadius: "var(--r-md)",
                  display: "grid",
                  height: "40px",
                  marginBottom: "14px",
                  placeItems: "center",
                  width: "40px",
                }}
              >
                <CalendarSvg size={20} stroke="var(--teal)" />
              </div>
              <h3 style={{ fontSize: "17px", fontWeight: 700 }}>
                Schedule a meeting
              </h3>
              <p
                id="schedule-meeting-description"
                style={{
                  color: "var(--fg2)",
                  fontSize: "13.5px",
                  lineHeight: 1.55,
                  marginTop: "8px",
                }}
              >
                Create a future room and send invitations.
              </p>
              {draft ? (
                <div style={{ marginTop: "16px" }}>
                  <MeetingForm
                    currentUserId={currentUserId}
                    directory={directory}
                    disabled={submitting}
                    draft={draft}
                    errors={formErrors}
                    idPrefix={`schedule-${source}-${formId}`}
                    onChange={(nextDraft) => {
                      setDraft(nextDraft);
                      setFormErrors({});
                    }}
                  />
                </div>
              ) : null}
            </div>
            <div style={modalFooterStyle}>
              <button
                disabled={submitting}
                onClick={closeDialog}
                style={modalCancelStyle}
                type="button"
              >
                Cancel
              </button>
              <ScheduleMeetingSubmitButton
                pending={submitting}
                style={modalPrimaryStyle}
              />
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}

export function LauncherActions({
  className,
  compact = false,
  currentUserId,
  directory,
  generatedAt,
  presentation = "default",
  scheduleError,
  source,
}: {
  className?: string;
  compact?: boolean;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  presentation?: "connect" | "default";
  scheduleError?: string | null;
  source: LauncherSource;
}) {
  if (presentation === "connect") {
    const primaryStyle: CSSProperties = {
      alignItems: "center",
      background: "var(--card)",
      border: "1px solid rgba(255,255,255,.25)",
      borderRadius: "var(--r-md)",
      color: "var(--teal-hover)",
      cursor: "pointer",
      display: "flex",
      fontSize: "14px",
      fontWeight: 700,
      gap: "9px",
      justifyContent: "center",
      minHeight: "44px",
      padding: "0 14px",
      width: "100%",
    };
    const secondaryStyle: CSSProperties = {
      ...primaryStyle,
      background: "rgba(255,255,255,.1)",
      border: "1px solid rgba(255,255,255,.34)",
      color: "#fff",
    };

    return (
      <div className={cn("grid gap-2", className)}>
        <p className="text-xs font-bold tracking-[0.08em] text-white/75">
          LAUNCH A MEETING
        </p>
        <form action={startMeetingNowAction}>
          <input name="source" type="hidden" value={source} />
          <StartMeetingButton className="w-full" size="md" style={primaryStyle} />
        </form>
        <JoinMeetingDialog
          className="w-full"
          triggerStyle={secondaryStyle}
        />
        <ScheduleMeetingDialog
          className="w-full"
          currentUserId={currentUserId}
          directory={directory}
          generatedAt={generatedAt}
          initialOpen={Boolean(scheduleError)}
          scheduleError={scheduleError}
          source={source}
          triggerStyle={secondaryStyle}
        />
      </div>
    );
  }

  if (compact) {
    return (
      <div className={cn("flex flex-wrap justify-center gap-2", className)}>
        <form action={startMeetingNowAction}>
          <input name="source" type="hidden" value={source} />
          <StartMeetingButton className="min-h-11" size="md" />
        </form>
        <JoinMeetingDialog className="min-h-11" />
        <ScheduleMeetingDialog
          className="min-h-11"
          currentUserId={currentUserId}
          directory={directory}
          generatedAt={generatedAt}
          initialOpen={Boolean(scheduleError)}
          scheduleError={scheduleError}
          source={source}
        />
      </div>
    );
  }

  return (
    <div
      className={className}
      data-testid="dashboard-launcher-rail"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        boxShadow: "var(--sh)",
        display: "flex",
        flexDirection: "column",
        padding: "20px",
      }}
    >
      <div
        style={{
          color: "var(--fg3)",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: ".06em",
          marginBottom: "14px",
          textTransform: "uppercase",
        }}
      >
        Launch a meeting
      </div>
      <form action={startMeetingNowAction}>
        <input name="source" type="hidden" value={source} />
        <StartMeetingButton
          className="w-full"
          size="md"
          style={launcherPrimaryStyle}
        />
      </form>
      <JoinMeetingDialog triggerStyle={launcherSecondaryStyle} />
      <ScheduleMeetingDialog
        currentUserId={currentUserId}
        directory={directory}
        generatedAt={generatedAt}
        initialOpen={Boolean(scheduleError)}
        scheduleError={scheduleError}
        source={source}
        triggerStyle={launcherSecondaryStyle}
      />
    </div>
  );
}

function StatusPill({
  id,
  label,
  value,
}: {
  id: string;
  label: string;
  value: number;
}) {
  return (
    <div
      data-testid={`kpi-${id}`}
      data-value={value}
      style={{
        alignItems: "baseline",
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-md)",
        boxShadow: "var(--sh)",
        display: "flex",
        gap: "7px",
        padding: "9px 14px",
      }}
    >
      <span style={{ fontSize: "19px", fontWeight: 700 }}>
        {value.toLocaleString("en")}
      </span>
      <span style={{ color: "var(--fg3)", fontSize: "12px" }}>{label}</span>
    </div>
  );
}

function ShareableMeetingLink({ path }: { path: string }) {
  const url =
    typeof window === "undefined"
      ? path
      : new URL(path, window.location.origin).toString();

  return (
    <code
      className="break-all rounded-md bg-muted px-2 py-1 text-sm text-foreground"
      suppressHydrationWarning
    >
      {url}
    </code>
  );
}

function ParticipantAvatarStack({
  invites,
}: {
  invites: MeetingSummary["invites"];
}) {
  const visibleInvites = invites.slice(0, 3);
  const remaining = invites.length - visibleInvites.length;
  const avatarColors = ["#D92D33", "#7fae14", "#0284c7"];

  if (invites.length === 0) {
    return null;
  }

  return (
    <div style={{ alignItems: "center", display: "flex", gap: "14px", marginTop: "14px" }}>
      <div style={{ display: "flex" }}>
        {visibleInvites.map((invite, index) => {
          const name = inviteDisplayName(invite);

          return (
            <div
              key={invite.id}
              style={{
                background: avatarColors[index % avatarColors.length],
                border: "2px solid var(--card)",
                borderRadius: "50%",
                color: "#fff",
                display: "grid",
                fontSize: "11px",
                fontWeight: 700,
                height: "30px",
                marginLeft: index === 0 ? undefined : "-9px",
                placeItems: "center",
                width: "30px",
              }}
            >
              {initials(name) || "OM"}
            </div>
          );
        })}
        {remaining > 0 ? (
          <div
            style={{
              background: "var(--s2)",
              border: "2px solid var(--card)",
              borderRadius: "50%",
              color: "var(--fg2)",
              display: "grid",
              fontSize: "11px",
              fontWeight: 700,
              height: "30px",
              marginLeft: "-9px",
              placeItems: "center",
              width: "30px",
            }}
          >
            +{remaining}
          </div>
        ) : null}
      </div>
      <span style={{ color: "var(--fg3)", fontSize: "12.5px" }}>
        {summarizeInviteNames(invites)}
      </span>
    </div>
  );
}

function ActionOwnerMeta({
  due,
  owner,
}: {
  due?: string;
  owner?: string;
}) {
  const ownerLabel = owner || "Unassigned";

  return (
    <div style={{ alignItems: "center", display: "flex", gap: "6px", marginTop: "6px" }}>
      <span
        style={{
          background: "#7fae14",
          borderRadius: "50%",
          color: "#fff",
          display: "grid",
          fontSize: "9px",
          fontWeight: 700,
          height: "18px",
          placeItems: "center",
          width: "18px",
        }}
      >
        {initials(ownerLabel) || "OM"}
      </span>
      <span style={{ color: "var(--fg3)", fontSize: "11px", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {[ownerLabel, due ? `due ${due}` : null].filter(Boolean).join(" · ")}
      </span>
    </div>
  );
}

function NextMeetingHero({
  currentUserId,
  directory,
  meeting,
  now,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  meeting: MeetingSummary | null;
  now: Date;
}) {
  const timeZone = useBrowserTimeZone();
  const nowIso = now.toISOString();

  if (!meeting) {
    return (
      <div
        data-testid="dashboard-empty-hero"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-lg)",
          boxShadow: "var(--sh)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          minHeight: "220px",
          padding: "34px 28px",
        }}
      >
        <div
          style={{
            background: "var(--teal-soft)",
            borderRadius: "var(--r-md)",
            display: "grid",
            height: "46px",
            marginBottom: "16px",
            placeItems: "center",
            width: "46px",
          }}
        >
          <VideoSvg size={22} />
        </div>
        <h2 style={{ fontSize: "21px", fontWeight: 700, letterSpacing: "-.01em" }}>
          Ready for your next meeting
        </h2>
        <p
          style={{
            color: "var(--fg2)",
            fontSize: "13.5px",
            lineHeight: 1.5,
            marginTop: "6px",
            maxWidth: "440px",
          }}
        >
          No meetings scheduled yet. Start an instant room for a quick call, or
          schedule one and we&apos;ll send calendar invites to everyone.
        </p>
      </div>
    );
  }

  const lifecycleStatus = getMeetingLifecycleStatus(meeting, now);
  const timeValue = getMeetingTime(meeting);
  const startsAt = new Date(timeValue).getTime();
  const active =
    lifecycleStatus === "live"
    && Number.isFinite(startsAt)
    && startsAt <= now.getTime();
  const countdown = formatMeetingCountdown(meeting, nowIso);
  const canEdit =
    meeting.canManageMeeting
    && !meeting.cancelledAt
    && Boolean(
      meeting.scheduledAt
      && new Date(meeting.scheduledAt).getTime() > now.getTime(),
    );

  return (
    <div
      data-testid="dashboard-next-up"
      style={{
        background: "var(--card)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        boxShadow: "var(--sh-lift)",
        overflow: "hidden",
        padding: "26px 28px",
        position: "relative",
      }}
    >
      <div style={{ background: "var(--teal)", inset: "0 auto 0 0", position: "absolute", width: "4px" }} />
      <div style={{ alignItems: "center", display: "flex", gap: "9px", marginBottom: "16px" }}>
        <span
          style={{
            alignItems: "center",
            background: active ? "var(--success-soft)" : "var(--teal-soft)",
            borderRadius: "var(--r-pill)",
            color: active ? "var(--success)" : "var(--teal)",
            display: "inline-flex",
            fontSize: "12px",
            fontWeight: 700,
            gap: "6px",
            padding: "4px 11px",
          }}
        >
          <span style={{ height: "8px", position: "relative", width: "8px" }}>
            <span
              style={{
                animation: "pulse 1.6s ease-in-out infinite",
                background: active ? "var(--success)" : "var(--teal)",
                borderRadius: "50%",
                inset: 0,
                position: "absolute",
              }}
            />
          </span>
          {active ? "Live now" : "Next up"}
        </span>
        <span style={{ color: "var(--fg3)", fontSize: "12px", fontWeight: 600 }}>
          {countdown}
        </span>
      </div>
      <h2
        style={{
          fontSize: "26px",
          fontWeight: 700,
          letterSpacing: "-.02em",
          lineHeight: 1.15,
        }}
      >
        {meeting.title}
      </h2>
      <div
        style={{
          alignItems: "center",
          color: "var(--fg2)",
          display: "flex",
          flexWrap: "wrap",
          fontSize: "13.5px",
          gap: "20px",
          marginTop: "12px",
        }}
      >
        <span style={{ alignItems: "center", display: "inline-flex", gap: "7px" }}>
          <ClockSvg />
          {formatMeetingMeta(timeValue, meeting.durationMinutes, nowIso, timeZone)}
        </span>
        <span style={{ alignItems: "center", display: "inline-flex", gap: "7px" }}>
          <UsersSvg />
          {meeting.invites.length}{" "}
          {meeting.invites.length === 1 ? "participant" : "participants"}
        </span>
      </div>
      <ParticipantAvatarStack invites={meeting.invites} />
      <div style={{ alignItems: "center", display: "flex", gap: "10px", marginTop: "22px" }}>
        <Link
          href={`/m/${meeting.slug}`}
          style={{
            alignItems: "center",
            background: "var(--teal)",
            border: "none",
            borderRadius: "var(--r-md)",
            boxShadow: "0 1px 2px rgba(0,0,0,.1)",
            color: "var(--teal-on)",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "14px",
            fontWeight: 600,
            gap: "8px",
            height: "44px",
            padding: "0 22px",
          }}
        >
          <VideoSvg size={18} />
          Join meeting
        </Link>
        <RawCopyLinkButton
          path={`/m/${meeting.slug}`}
          style={{
            alignItems: "center",
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-md)",
            color: "var(--fg)",
            cursor: "pointer",
            display: "inline-flex",
            fontSize: "14px",
            fontWeight: 600,
            gap: "8px",
            height: "44px",
            padding: "0 16px",
          }}
        >
          <CopySvg size={16} />
          Copy link
        </RawCopyLinkButton>
        {canEdit ? (
          <EditMeetingDialog
            currentUserId={currentUserId}
            directory={directory}
            meeting={meeting}
            triggerStyle={{
              alignItems: "center",
              background: "var(--card)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-md)",
              color: "var(--fg)",
              cursor: "pointer",
              display: "inline-flex",
              fontSize: "14px",
              fontWeight: 600,
              gap: "8px",
              height: "44px",
              padding: "0 16px",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

export function ScheduleConfirmationCard({
  meeting,
}: {
  meeting: ScheduledMeetingConfirmation;
}) {
  const inviteCount = meeting.invites.length;
  const timeZone = useBrowserTimeZone();

  return (
    <Card
      className="overflow-hidden border-border-subtle bg-card shadow-sm"
      data-testid="schedule-confirmation"
      padding="none"
    >
      <Card.Content className="grid gap-5 p-5 sm:p-6" padding="none">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Badge color="success" size="sm" variant="soft">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="size-3" />
              Scheduled
            </span>
          </Badge>
          <Badge color="primary" size="sm" variant="soft">
            Invitations queued
          </Badge>
        </div>
        <div className="grid gap-2">
          <h2 className="text-xl font-semibold tracking-normal text-foreground">
            {meeting.title}
          </h2>
          <p className="text-sm leading-6 text-secondary-foreground">
            {formatAbsoluteDate(meeting.scheduledAt, timeZone)}
          </p>
        </div>
        {meeting.agenda ? (
          <section
            aria-label="Meeting agenda"
            className="grid gap-1 rounded-lg border border-border-subtle bg-surface-1 p-4"
          >
            <p className="text-sm font-semibold text-foreground">Agenda</p>
            <p
              className="text-sm leading-6 text-secondary-foreground"
              dir="auto"
              style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}
            >
              {meeting.agenda}
            </p>
          </section>
        ) : null}
        <div className="portal-detail-share-row">
          <div className="grid gap-2">
            <p className="text-sm font-medium text-secondary-foreground">
              Shareable link
            </p>
            <ShareableMeetingLink path={`/m/${meeting.slug}`} />
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyLinkButton path={`/m/${meeting.slug}`} size="md" />
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}`} />}
              size="md"
              startIcon={<Video className="size-4" />}
              variant="secondary"
            >
              Open meeting room
            </Button>
          </div>
        </div>
        <section aria-label="Invite delivery status" className="grid gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-secondary-foreground">
              Invitees
            </p>
            <Badge color="secondary" size="sm" variant="soft">
              {inviteCount}
            </Badge>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {meeting.invites.map((invite) => (
              <li
                className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-1 px-3 py-2"
                key={invite.id}
              >
                <span className="min-w-0 truncate text-sm font-medium text-foreground">
                  {invite.name || invite.email}
                </span>
                <Badge color="success" size="sm" variant="soft">
                  Invitation queued
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </Card.Content>
    </Card>
  );
}

function MeetingDetail({ meeting }: { meeting: MeetingSummary }) {
  return (
    <div className="border-t border-border-subtle bg-surface-1 px-4 py-4 md:px-5">
      <div className="portal-meeting-detail-grid">
        {meeting.agenda ? (
          <section
            aria-label={`${meeting.title} agenda`}
            className="grid min-w-0 gap-1 rounded-lg border border-border-subtle bg-card p-4"
            style={{ gridColumn: "1 / -1" }}
          >
            <h3 className="text-sm font-semibold text-foreground">Agenda</h3>
            <p
              className="text-sm leading-6 text-secondary-foreground"
              dir="auto"
              style={{ overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}
            >
              {meeting.agenda}
            </p>
          </section>
        ) : null}
        <section className="min-w-0" aria-label={`${meeting.title} participants`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">Participants</h3>
            <Badge color="secondary" size="sm" variant="soft">
              {meeting.invites.length}
            </Badge>
          </div>

          {meeting.invites.length > 0 ? (
            <ul className="grid gap-2">
              {meeting.invites.map((invite) => (
                <li
                  className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-card px-3 py-2"
                  key={invite.id}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {invite.name || invite.email}
                    </p>
                    {invite.name ? (
                      <p className="truncate text-sm text-secondary-foreground">
                        {invite.email}
                      </p>
                    ) : null}
                  </div>
                  <Badge
                    color={statusColor(invite.status)}
                    size="sm"
                    variant="soft"
                  >
                    {formatStatus(invite.status)}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-dashed border-border-subtle bg-card px-3 py-4">
              <EmptyState
                description={
                  meeting.canManageMeeting
                    ? "Use Edit to invite participants to this meeting."
                    : "No participants have been invited."
                }
                headingLevel={3}
                icon={<Users className="size-5" />}
                media="featured-icon"
                pattern="none"
                size="sm"
                title="No participants invited"
              />
            </div>
          )}
        </section>

        {meeting.cancelledAt ? (
          <div className="grid content-start gap-2 rounded-lg border border-border-subtle bg-card p-4">
            <p className="text-sm font-semibold text-foreground">Meeting canceled</p>
            <p className="text-sm text-secondary-foreground">
              Recordings, transcripts, and notes remain available to participants.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function PostCallLifecycleBadges({ meeting }: { meeting: MeetingSummary }) {
  const lifecycle = getNotesLifecycle(meeting);

  return (
    <>
      {meeting.cancelledAt ? (
        <Badge color="destructive" size="sm" variant="soft">
          Canceled
        </Badge>
      ) : null}
      {meeting.recordingCount > 0 ? (
        <Badge color="success" size="sm" variant="soft">
          Recording
        </Badge>
      ) : null}
      {lifecycle === "ready" ? (
        <Badge
          className="portal-badge-oasis"
          color="secondary"
          size="sm"
          variant="soft"
        >
          <span className="inline-flex items-center gap-1">
            <Sparkles className="size-3" />
            AI notes ready
          </span>
        </Badge>
      ) : null}
      {lifecycle === "transcribing" ? (
        <Badge color="warning" size="sm" variant="soft">
          <span className="inline-flex items-center gap-1.5">
            <span className="portal-pulse-dot" aria-hidden="true" />
            Transcribing
          </span>
        </Badge>
      ) : null}
      {lifecycle === "generating" ? (
        <Badge color="warning" size="sm" variant="dot">
          Generating
        </Badge>
      ) : null}
      {lifecycle === "failed" ? (
        <Badge color="destructive" size="sm" variant="soft">
          AI notes failed
        </Badge>
      ) : null}
      {meeting.aiActionItemCount > 0 ? (
        <Badge color="warning" size="sm" variant="soft">
          <span className="inline-flex items-center gap-1">
            <ListChecks className="size-3" />
            {meeting.aiActionItemCount} actions
          </span>
        </Badge>
      ) : null}
    </>
  );
}

function RetryAiNotesButton({
  label,
  meeting,
}: {
  label: string;
  meeting: MeetingSummary;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  async function handleRetry() {
    if (!meeting.canManageAiNotes) {
      return;
    }

    setError(null);
    setIsRetrying(true);

    try {
      const response = await fetch(`/api/meetings/${meeting.id}/process`, {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(data?.error ?? `AI notes failed with HTTP ${response.status}`);
      }

      router.refresh();
    } catch (retryError) {
      setError(
        retryError instanceof Error ? retryError.message : "AI notes retry failed",
      );
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <div className="grid gap-1">
      <Button
        appearance="outline"
        disabled={!meeting.canManageAiNotes}
        loading={isRetrying}
        onClick={() => void handleRetry()}
        size="sm"
        startIcon={
          isRetrying ? (
            <RefreshCw className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )
        }
        type="button"
        title={
          meeting.canManageAiNotes
            ? undefined
            : "Only the meeting organizer can manage shared AI notes."
        }
        variant="warning"
      >
        {isRetrying ? "Retrying" : label}
      </Button>
      {error ? (
        <span className="max-w-48 text-xs text-destructive" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

function MeetingRow({
  allowCancel,
  generatedAt,
  isSelected,
  meeting,
  onSelect,
}: {
  allowCancel: boolean;
  generatedAt: string;
  isSelected: boolean;
  meeting: MeetingSummary;
  onSelect: (meetingId: string) => void;
}) {
  const timeZone = useBrowserTimeZone();
  const timeValue = getMeetingTime(meeting);
  const timeParts = formatTimeParts(timeValue, timeZone);
  const shortDate = formatShortMeetingDate(timeValue, generatedAt, timeZone);
  const lifecycle = getNotesLifecycle(meeting);
  const isProcessing = isNotesProcessing(lifecycle);
  const canCancel =
    allowCancel &&
    meeting.canManageMeeting &&
    canCancelMeeting(meeting, generatedAt);

  return (
    <article
      className={cn(
        "overflow-hidden border-b border-border-subtle last:border-b-0",
        isSelected && "bg-surface-1",
      )}
    >
      <div className="portal-schedule-row">
        <button
          aria-expanded={isSelected}
          className={cn(
            "grid min-w-0 gap-3 rounded-lg text-left transition-colors duration-150 ease-smooth hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            allowCancel
              ? "portal-schedule-row-summary portal-schedule-row-summary-cancelable"
              : "portal-schedule-row-summary",
          )}
          onClick={() => onSelect(meeting.id)}
          type="button"
        >
          {allowCancel ? (
            <>
              <div className="hidden w-14 shrink-0 text-center md:block">
                <div className="text-lg font-bold leading-none text-foreground">
                  {timeParts.hour}
                </div>
                <div className="mt-1 text-xs font-semibold uppercase text-secondary-foreground">
                  {timeParts.period}
                </div>
              </div>
              <span className="hidden h-9 w-px bg-border-subtle md:block" />
            </>
          ) : null}

          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-secondary-foreground">
              {isSelected ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {meeting.title}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge
                  color={allowCancel && shortDate === "Today" ? "primary" : "secondary"}
                  size="sm"
                  variant="soft"
                >
                  {allowCancel ? shortDate : formatRelativeDate(timeValue, generatedAt)}
                </Badge>
                <span className="truncate text-sm text-secondary-foreground">
                  {meeting.durationMinutes} min - {meeting.invites.length}{" "}
                  {meeting.invites.length === 1 ? "participant" : "participants"}
                </span>
                {!allowCancel ? (
                  <PostCallLifecycleBadges meeting={meeting} />
                ) : null}
              </div>
            </div>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {allowCancel ? (
            <Button
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}`} />}
              size="sm"
              startIcon={<Video className="size-4" />}
            >
              Join
            </Button>
          ) : meeting.cancelledAt ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}/notes`} />}
              size="sm"
              startIcon={<FileText className="size-4" />}
              variant="secondary"
            >
              View retained notes
            </Button>
          ) : lifecycle === "ready" ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}/notes`} />}
              size="sm"
              startIcon={<FileText className="size-4" />}
              variant="secondary"
            >
              Open notes
            </Button>
          ) : lifecycle === "failed" ? (
            <RetryAiNotesButton label="Retry AI notes" meeting={meeting} />
          ) : isProcessing ? (
            <Button
              appearance="outline"
              disabled
              size="sm"
              startIcon={<Sparkles className="size-4" />}
              variant="secondary"
            >
              {lifecycle === "transcribing" ? "Transcribing" : "Generating"}
            </Button>
          ) : meeting.recordingCount > 0 ? (
            <RetryAiNotesButton label="Generate notes" meeting={meeting} />
          ) : (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}`} />}
              size="sm"
              startIcon={<Video className="size-4" />}
              variant="secondary"
            >
              Open
            </Button>
          )}
          {!allowCancel && meeting.recordingCount > 0 ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={
                <Link
                  href={
                    meeting.cancelledAt
                      ? `/m/${meeting.slug}/notes#recordings`
                      : `/m/${meeting.slug}#recordings`
                  }
                />
              }
              size="sm"
              startIcon={<Video className="size-4" />}
              variant="secondary"
            >
              Recording
            </Button>
          ) : null}
          {allowCancel ? <CopyLinkButton path={`/m/${meeting.slug}`} /> : null}
          {canCancel ? (
            <form
              action={cancelMeetingAction.bind(null, meeting.id)}
              onSubmit={(event) => confirmMeetingCancellation(event, meeting.title)}
            >
              <CancelMeetingButton title={meeting.title} />
            </form>
          ) : null}
        </div>
      </div>

      {isSelected ? <MeetingDetail meeting={meeting} /> : null}
    </article>
  );
}

function MeetingList({
  allowCancel,
  emptyState,
  generatedAt,
  meetings,
  selectedMeetingId,
  setSelectedMeetingId,
}: {
  allowCancel: boolean;
  emptyState: ReactNode;
  generatedAt: string;
  meetings: MeetingSummary[];
  selectedMeetingId: string | null;
  setSelectedMeetingId: (value: string | null) => void;
}) {
  if (meetings.length === 0) {
    return <div className="px-5 py-12 sm:px-6">{emptyState}</div>;
  }

  return (
    <div className="overflow-hidden rounded-b-lg">
      {meetings.map((meeting) => (
        <MeetingRow
          allowCancel={allowCancel}
          generatedAt={generatedAt}
          isSelected={selectedMeetingId === meeting.id}
          key={meeting.id}
          meeting={meeting}
          onSelect={(meetingId) =>
            setSelectedMeetingId(
              selectedMeetingId === meetingId ? null : meetingId,
            )
          }
        />
      ))}
    </div>
  );
}

export function MeetingScheduleTabs({
  currentUserId,
  defaultTab = "upcoming",
  directory,
  generatedAt,
  launcherSource = "dashboard",
  pastMeetings,
  tabsOrder = "upcoming-first",
  upcomingMeetings,
}: {
  currentUserId: string;
  defaultTab?: MeetingTab;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  launcherSource?: LauncherSource;
  pastMeetings: MeetingSummary[];
  tabsOrder?: "past-first" | "upcoming-first";
  upcomingMeetings: MeetingSummary[];
}) {
  const [activeTab, setActiveTab] = useState<MeetingTab>(defaultTab);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(
    defaultTab === "past"
      ? pastMeetings[0]?.id ?? null
      : upcomingMeetings[0]?.id ?? null,
  );
  const tabs = tabsOrder === "past-first"
    ? (["past", "upcoming"] as const)
    : (["upcoming", "past"] as const);

  return (
    <Tabs
      className="portal-dashboard-card overflow-hidden rounded-lg border border-border-subtle bg-card"
      onValueChange={(value) => {
        setActiveTab(value as MeetingTab);
        setSelectedMeetingId(null);
      }}
      value={activeTab}
    >
      <div className="portal-card-header-inset portal-page-header border-b border-border-subtle bg-card">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-foreground">
            Meeting schedule
          </h2>
          <p className="mt-1 text-sm text-secondary-foreground">
            {upcomingMeetings.length} upcoming, {pastMeetings.length} past
          </p>
        </div>
        <div className="portal-page-header-action portal-schedule-tabs-action min-w-0 max-w-full overflow-x-auto rounded-lg">
          <Tabs.List className="w-max max-w-full" variant="pill">
            {tabs.map((tab) =>
              tab === "upcoming" ? (
                <Tabs.Trigger key={tab} value="upcoming">
                  <span className="inline-flex items-center gap-2">
                    <Clock3 className="size-4" />
                    Upcoming
                    <Badge color="primary" size="sm" variant="soft">
                      {upcomingMeetings.length}
                    </Badge>
                  </span>
                </Tabs.Trigger>
              ) : (
                <Tabs.Trigger key={tab} value="past">
                  <span className="inline-flex items-center gap-2">
                    <CalendarClock className="size-4" />
                    Past
                    <Badge color="secondary" size="sm" variant="soft">
                      {pastMeetings.length}
                    </Badge>
                  </span>
                </Tabs.Trigger>
              ),
            )}
          </Tabs.List>
        </div>
      </div>

      <Tabs.Content value="upcoming">
        <MeetingList
          allowCancel
          emptyState={
            <EmptyState
              actions={
                <LauncherActions
                  compact
                  currentUserId={currentUserId}
                  directory={directory}
                  generatedAt={generatedAt}
                  source={launcherSource}
                />
              }
              description="Start a room now or schedule one for later."
              headingLevel={3}
              icon={<Video className="size-5" />}
              media="featured-icon"
              pattern="none"
              title="No upcoming meetings"
            />
          }
          generatedAt={generatedAt}
          meetings={upcomingMeetings}
          selectedMeetingId={selectedMeetingId}
          setSelectedMeetingId={setSelectedMeetingId}
        />
      </Tabs.Content>

      <Tabs.Content value="past">
        <MeetingList
          allowCancel={false}
          emptyState={
            <EmptyState
              description="Completed scheduled meetings and expired instant rooms will appear here."
              headingLevel={3}
              icon={<CalendarClock className="size-5" />}
              media="featured-icon"
              pattern="none"
              title="No past meetings"
            />
          }
          generatedAt={generatedAt}
          meetings={pastMeetings}
          selectedMeetingId={selectedMeetingId}
          setSelectedMeetingId={setSelectedMeetingId}
        />
      </Tabs.Content>
    </Tabs>
  );
}

function LatestNotesModule({
  generatedAt,
  notes,
}: {
  generatedAt: string;
  notes: LatestReadyNotesSummary | null;
}) {
  if (!notes) {
    return null;
  }

  const summary = plainTextFromMarkdown(notes.summaryMd);
  const keyPoints = bulletLinesFromMarkdown(notes.summaryMd);

  return (
    <section aria-labelledby="latest-notes-heading" style={{ marginTop: "26px" }}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: "9px" }}>
          <h2
            id="latest-notes-heading"
            style={{ fontSize: "15px", fontWeight: 700, letterSpacing: "-.01em" }}
          >
            Latest AI notes
          </h2>
          <span
            style={{
              background: "#f2f9dc",
              border: "1px solid #d0f94a",
              borderRadius: "var(--r-pill)",
              color: "#5f860f",
              fontSize: "11px",
              fontWeight: 700,
              padding: "2px 9px",
            }}
          >
            Ready
          </span>
        </div>
        <Link
          href="/notes"
          style={{
            color: "var(--teal)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          View all notes →
        </Link>
      </div>

      <div
        data-testid="dashboard-latest-notes"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-lg)",
          boxShadow: "var(--sh-lift)",
          overflow: "hidden",
        }}
      >
        <div style={{ background: "linear-gradient(90deg,#7fae14,var(--teal-solid))", height: "3px" }} />
        <div className="portal-latest-notes-grid">
          <div className="portal-latest-notes-summary">
            <div style={{ alignItems: "center", display: "flex", gap: "9px", marginBottom: "4px" }}>
              <span
                style={{
                  background: "#f2f9dc",
                  borderRadius: "var(--r-sm)",
                  display: "grid",
                  height: "26px",
                  placeItems: "center",
                  width: "26px",
                }}
              >
                <SparklesSvg />
              </span>
              <h3 style={{ fontSize: "17px", fontWeight: 700 }}>{notes.title}</h3>
            </div>
            <div
              style={{
                alignItems: "center",
                color: "var(--fg3)",
                display: "flex",
                fontSize: "12px",
                gap: "12px",
                margin: "0 0 14px 35px",
              }}
            >
              <span>Updated {formatRelativeDate(notes.updatedAt, generatedAt)}</span>
              <span>·</span>
              <span>AI notes ready</span>
            </div>
            <p style={{ color: "var(--fg2)", fontSize: "13.5px", lineHeight: 1.6 }}>
              {summary || "AI notes are ready for this meeting."}
            </p>

            {keyPoints.length > 0 ? (
              <>
                <div
                  style={{
                    color: "var(--fg3)",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: ".05em",
                    marginBottom: "9px",
                    marginTop: "18px",
                    textTransform: "uppercase",
                  }}
                >
                  Decisions
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                  {keyPoints.map((point) => (
                    <div
                      key={point}
                      style={{
                        color: "var(--fg)",
                        display: "flex",
                        fontSize: "13px",
                        gap: "9px",
                      }}
                    >
                      <span style={{ color: "var(--success)", flexShrink: 0 }}>✓</span>
                      {point}
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="portal-latest-notes-actions">
            <div
              style={{
                alignItems: "center",
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "13px",
              }}
            >
              <div
                style={{
                  alignItems: "center",
                  display: "flex",
                  fontSize: "13px",
                  fontWeight: 700,
                  gap: "7px",
                }}
              >
                <ListChecksSvg />
                Action items
              </div>
              <span
                style={{
                  background: "var(--warning-soft)",
                  borderRadius: "var(--r-pill)",
                  color: "var(--warning)",
                  fontSize: "11px",
                  fontWeight: 700,
                  padding: "2px 8px",
                }}
              >
                {notes.actionItemCount} open
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {notes.actionItems.length > 0 ? (
                notes.actionItems.map((actionItem) => (
                  <div
                    key={`${actionItem.item}-${actionItem.owner ?? ""}`}
                    style={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      borderRadius: "var(--r-sm)",
                      padding: "10px 11px",
                    }}
                  >
                    <div style={{ fontSize: "12.5px", fontWeight: 500, lineHeight: 1.4 }}>
                      {actionItem.item}
                    </div>
                    <ActionOwnerMeta
                      due={actionItem.due}
                      owner={actionItem.owner}
                    />
                  </div>
                ))
              ) : (
                <div
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-sm)",
                    color: "var(--fg3)",
                    fontSize: "12.5px",
                    padding: "10px 11px",
                  }}
                >
                  No open action items were extracted.
                </div>
              )}
            </div>
            <Link
              href={`/m/${notes.slug}/notes`}
              style={{
                background: "var(--card)",
                border: "1px solid var(--line2)",
                borderRadius: "var(--r-sm)",
                color: "var(--fg)",
                cursor: "pointer",
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                marginTop: "13px",
                padding: "10px",
                textAlign: "center",
                width: "100%",
              }}
            >
              Open full notes
            </Link>
          </div>
        </div>
        <div
          style={{
            alignItems: "center",
            background: "var(--s1)",
            borderTop: "1px solid var(--line)",
            color: "var(--fg3)",
            display: "flex",
            fontSize: "11.5px",
            gap: "7px",
            padding: "11px 26px",
          }}
        >
          <ShieldSvg />
	          Generated from the meeting transcript · visible only to invited participants
        </div>
      </div>
    </section>
  );
}

function getLatestNotesFallbackStatus(notes: NotesMeetingSummary) {
  if (notes.aiNotesStatus === "failed") {
    return { label: "Failed", text: "AI notes failed. Open the notes page to retry." };
  }

	  if (notes.aiNotesStatus === "pending" || notes.aiNotesStatus === "running") {
	    return notes.transcriptCreatedAt
	      ? { label: "Generating", text: "AI notes are being generated from the transcript." }
	      : { label: "Transcribing", text: "Notes are generating from the meeting audio." };
	  }

  if (notes.recordingCount > 0) {
    return { label: "Generating", text: "The recording is uploaded and ready for notes." };
  }

  return { label: "Rough notes", text: "Rough notes are saved for this meeting." };
}

function LatestNotesFallbackModule({
  generatedAt,
  notes,
}: {
  generatedAt: string;
  notes: NotesMeetingSummary | null;
}) {
  if (!notes || notes.aiNotesStatus === "done") {
    return null;
  }

  const status = getLatestNotesFallbackStatus(notes);
  const updatedAt =
    notes.aiNotesUpdatedAt ?? notes.latestRoughNoteUpdatedAt ?? notes.createdAt;

  return (
    <section aria-labelledby="latest-notes-heading" style={{ marginTop: "26px" }}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", gap: "9px" }}>
          <h2
            id="latest-notes-heading"
            style={{ fontSize: "15px", fontWeight: 700, letterSpacing: "-.01em" }}
          >
            Latest notes
          </h2>
          <span
            style={{
              alignItems: "center",
              background: status.label === "Failed" ? "var(--danger-soft)" : "var(--warning-soft)",
              borderRadius: "var(--r-pill)",
              color: status.label === "Failed" ? "var(--danger)" : "var(--warning)",
              display: "inline-flex",
              fontSize: "11px",
              fontWeight: 700,
              gap: "5px",
              padding: "2px 9px",
            }}
          >
            {status.label !== "Failed" ? (
              <span className="portal-pulse-dot" aria-hidden="true" />
            ) : null}
            {status.label}
          </span>
        </div>
        <Link
          href="/notes"
          style={{
            color: "var(--teal)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          View all notes →
        </Link>
      </div>

      <div
        data-testid="dashboard-latest-notes"
        style={{
          background: "var(--card)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-lg)",
          boxShadow: "var(--sh)",
          padding: "18px 20px",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "10px" }}>
          <span
            style={{
              background: "var(--warning-soft)",
              borderRadius: "var(--r-sm)",
              display: "grid",
              height: "30px",
              placeItems: "center",
              width: "30px",
            }}
          >
            <SparklesSvg stroke="var(--warning)" />
          </span>
          <div style={{ flex: 1, minWidth: "220px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 700 }}>{notes.title}</h3>
            <p style={{ color: "var(--fg3)", fontSize: "12px", marginTop: "3px" }}>
              Updated {formatRelativeDate(updatedAt, generatedAt)}
            </p>
          </div>
          <Link
            href={`/m/${notes.slug}/notes`}
            style={{
              background: "var(--card)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-sm)",
              color: "var(--fg)",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              padding: "9px 14px",
            }}
          >
            View notes
          </Link>
        </div>
        <p style={{ color: "var(--fg2)", fontSize: "13.5px", lineHeight: 1.55, marginTop: "13px" }}>
          {status.text}
        </p>
      </div>
    </section>
  );
}

function dashboardTabStyle(active: boolean): CSSProperties {
  return {
    background: active ? "var(--card)" : "transparent",
    border: "none",
    borderRadius: "var(--r-pill)",
    boxShadow: active ? "var(--sh)" : undefined,
    color: active ? "var(--fg)" : "var(--fg3)",
    cursor: "pointer",
    fontSize: "12.5px",
    fontWeight: 600,
    padding: "4px 13px",
    transition: "background .15s",
  };
}

function dateBadgeStyle(highlight: boolean): CSSProperties {
  return {
    background: highlight ? "var(--teal-soft)" : "var(--s2)",
    borderRadius: "var(--r-pill)",
    color: highlight ? "var(--teal)" : "var(--fg2)",
    fontSize: "11.5px",
    fontWeight: 600,
    padding: "1px 8px",
  };
}

function aiReadyBadgeStyle(): CSSProperties {
  return {
    background: "#f2f9dc",
    border: "1px solid #d0f94a",
    borderRadius: "var(--r-pill)",
    color: "#5f860f",
    fontSize: "11px",
    fontWeight: 600,
    padding: "1px 8px",
  };
}

function DashboardUpcomingRow({
  currentUserId,
  directory,
  generatedAt,
  isLast,
  isPrimary,
  meeting,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  isLast: boolean;
  isPrimary: boolean;
  meeting: MeetingSummary;
}) {
  const timeZone = useBrowserTimeZone();
  const timeValue = getMeetingTime(meeting);
  const timeParts = formatTimeParts(timeValue, timeZone);
  const shortDate = formatShortMeetingDate(timeValue, generatedAt, timeZone);
  const canEdit =
    meeting.canManageMeeting
    && !meeting.cancelledAt
    && Boolean(
      meeting.scheduledAt
      && new Date(meeting.scheduledAt).getTime() > new Date(generatedAt).getTime(),
    );

  return (
    <div
      className="portal-dashboard-schedule-row"
      style={{
        alignItems: "center",
        borderBottom: isLast ? undefined : "1px solid var(--line)",
        display: "flex",
        gap: "16px",
        padding: "15px 20px",
      }}
    >
      {/* minWidth, not a fixed width: "10:00" at 18px/700 overflows 44px. */}
      <div style={{ flexShrink: 0, minWidth: "44px", textAlign: "center" }}>
        <div style={{ fontSize: "18px", fontWeight: 700, lineHeight: 1 }}>
          {timeParts.hour}
        </div>
        <div
          style={{
            color: "var(--fg3)",
            fontSize: "10px",
            marginTop: "2px",
            textTransform: "uppercase",
          }}
        >
          {timeParts.period}
        </div>
      </div>
      <div style={{ background: "var(--line)", flexShrink: 0, height: "34px", width: "1px" }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "14px", fontWeight: 600 }}>{meeting.title}</div>
        <div style={{ alignItems: "center", display: "flex", gap: "8px", marginTop: "4px" }}>
          <span style={dateBadgeStyle(shortDate === "Today")}>{shortDate}</span>
          <span style={{ color: "var(--fg3)", fontSize: "12px" }}>
            {meeting.durationMinutes} min · {meeting.invites.length}{" "}
            {meeting.invites.length === 1 ? "participant" : "participants"}
          </span>
        </div>
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: "8px" }}>
        {isPrimary ? (
          <Link
            href={`/m/${meeting.slug}`}
            style={{
              alignItems: "center",
              background: "var(--teal)",
              border: "none",
              borderRadius: "var(--r-sm)",
              color: "var(--teal-on)",
              cursor: "pointer",
              display: "inline-flex",
              fontSize: "13px",
              fontWeight: 600,
              gap: "6px",
              minHeight: "40px",
              padding: "0 15px",
            }}
          >
            Join
          </Link>
        ) : (
          <RawCopyLinkButton
            path={`/m/${meeting.slug}`}
            style={{
              alignItems: "center",
              background: "var(--card)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-sm)",
              color: "var(--fg)",
              cursor: "pointer",
              display: "inline-flex",
              fontSize: "13px",
              fontWeight: 600,
              gap: "6px",
              minHeight: "40px",
              padding: "0 15px",
            }}
          />
        )}
        {canEdit ? (
          <EditMeetingDialog
            currentUserId={currentUserId}
            directory={directory}
            meeting={meeting}
            triggerStyle={{
              alignItems: "center",
              background: "var(--card)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-sm)",
              color: "var(--fg)",
              cursor: "pointer",
              display: "inline-flex",
              fontSize: "13px",
              fontWeight: 600,
              gap: "6px",
              minHeight: "40px",
              padding: "0 13px",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

function DashboardPastBadges({ meeting }: { meeting: MeetingSummary }) {
  const lifecycle = getNotesLifecycle(meeting);

  return (
    <>
      {meeting.recordingCount > 0 ? (
        <span
          style={{
            background: "var(--success-soft)",
            borderRadius: "var(--r-pill)",
            color: "var(--success)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "1px 8px",
          }}
        >
          Recording
        </span>
      ) : null}
      {lifecycle === "ready" ? (
        <span style={aiReadyBadgeStyle()}>AI notes ready</span>
      ) : null}
      {lifecycle === "transcribing" ? (
        <span
          style={{
            background: "var(--warning-soft)",
            borderRadius: "var(--r-pill)",
            color: "var(--warning)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "1px 8px",
          }}
        >
          Transcribing
        </span>
      ) : null}
      {lifecycle === "generating" ? (
        <span
          style={{
            background: "var(--warning-soft)",
            borderRadius: "var(--r-pill)",
            color: "var(--warning)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "1px 8px",
          }}
        >
          Generating
        </span>
      ) : null}
      {lifecycle === "failed" ? (
        <span
          style={{
            background: "var(--danger-soft)",
            borderRadius: "var(--r-pill)",
            color: "var(--danger)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "1px 8px",
          }}
        >
          AI notes failed
        </span>
      ) : null}
      {meeting.aiActionItemCount > 0 ? (
        <span
          style={{
            background: "var(--warning-soft)",
            borderRadius: "var(--r-pill)",
            color: "var(--warning)",
            fontSize: "11px",
            fontWeight: 600,
            padding: "1px 8px",
          }}
        >
          {meeting.aiActionItemCount} actions
        </span>
      ) : null}
    </>
  );
}

function DashboardPastRow({
  generatedAt,
  isLast,
  meeting,
}: {
  generatedAt: string;
  isLast: boolean;
  meeting: MeetingSummary;
}) {
  const timeZone = useBrowserTimeZone();
  const lifecycle = getNotesLifecycle(meeting);
  const timeValue = getMeetingTime(meeting);
  const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hour12: true,
    minute: "2-digit",
    timeZone,
  }).format(new Date(timeValue));

  return (
    <div
      className="portal-dashboard-schedule-row"
      style={{
        alignItems: "center",
        borderBottom: isLast ? undefined : "1px solid var(--line)",
        display: "flex",
        gap: "16px",
        padding: "15px 20px",
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: "14px", fontWeight: 600 }}>{meeting.title}</div>
        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginTop: "4px",
          }}
        >
          <span style={{ color: "var(--fg3)", fontSize: "12px" }}>
            {formatShortMeetingDate(timeValue, generatedAt, timeZone)} · {time} ·{" "}
            {meeting.durationMinutes} min
          </span>
          <DashboardPastBadges meeting={meeting} />
        </div>
      </div>
      {lifecycle === "ready" ? (
        <Link
          href={`/m/${meeting.slug}/notes`}
          style={{
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-sm)",
            color: "var(--fg)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 600,
            minHeight: "40px",
            padding: "9px 15px 0",
          }}
        >
          Open notes
        </Link>
      ) : (
        <Link
          href={`/m/${meeting.slug}`}
          style={{
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-sm)",
            color: "var(--fg)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 600,
            minHeight: "40px",
            padding: "9px 15px 0",
          }}
        >
          Open
        </Link>
      )}
    </div>
  );
}

function DashboardScheduleEmpty({
  currentUserId,
  directory,
  generatedAt,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
}) {
  return (
    <div
      style={{
        background: "var(--card)",
        border: "1px dashed var(--line2)",
        borderRadius: "var(--r-lg)",
        padding: "44px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          background: "var(--s2)",
          borderRadius: "var(--r-md)",
          display: "grid",
          height: "44px",
          margin: "0 auto 14px",
          placeItems: "center",
          width: "44px",
        }}
      >
        <CalendarSvg size={22} stroke="var(--fg3)" />
      </div>
      <div style={{ fontSize: "15px", fontWeight: 600 }}>No upcoming meetings</div>
      <p style={{ color: "var(--fg3)", fontSize: "13px", marginTop: "5px" }}>
        Start a room now or schedule one for later.
      </p>
      <div style={{ display: "flex", gap: "9px", justifyContent: "center", marginTop: "16px" }}>
        <form action={startMeetingNowAction}>
          <input name="source" type="hidden" value="dashboard" />
          <StartMeetingButton
            size="md"
            style={{
              background: "var(--teal)",
              border: "none",
              borderRadius: "var(--r-sm)",
              color: "var(--teal-on)",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: 600,
              height: "38px",
              padding: "0 16px",
            }}
          />
        </form>
        <ScheduleMeetingDialog
          currentUserId={currentUserId}
          directory={directory}
          generatedAt={generatedAt}
          source="dashboard"
          triggerLabel="Schedule"
          triggerStyle={{
            background: "var(--card)",
            border: "1px solid var(--line2)",
            borderRadius: "var(--r-sm)",
            color: "var(--fg)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 600,
            height: "38px",
            padding: "0 16px",
          }}
        />
      </div>
    </div>
  );
}

function DashboardScheduleSection({
  currentUserId,
  directory,
  generatedAt,
  pastMeetings,
  upcomingMeetings,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  pastMeetings: MeetingSummary[];
  upcomingMeetings: MeetingSummary[];
}) {
  const [activeTab, setActiveTab] = useState<MeetingTab>("upcoming");

  return (
    <Tabs
      onValueChange={(value) => setActiveTab(value as MeetingTab)}
      value={activeTab}
    >
    <section style={{ marginTop: "26px" }}>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <h2 style={{ fontSize: "15px", fontWeight: 700, letterSpacing: "-.01em" }}>
          Meeting schedule
        </h2>
        <Tabs.List
          aria-label="Meeting schedule"
          style={{
            background: "var(--s2)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-pill)",
            display: "flex",
            gap: "2px",
            padding: "3px",
          }}
        >
          <Tabs.Trigger
            style={dashboardTabStyle(activeTab === "upcoming")}
            value="upcoming"
          >
            Upcoming
          </Tabs.Trigger>
          <Tabs.Trigger
            style={dashboardTabStyle(activeTab === "past")}
            value="past"
          >
            Past
          </Tabs.Trigger>
        </Tabs.List>
      </div>

      <Tabs.Content value="upcoming">
      {upcomingMeetings.length > 0 ? (
        <div
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            boxShadow: "var(--sh)",
            overflow: "hidden",
          }}
        >
          {upcomingMeetings.map((meeting, index) => (
            <DashboardUpcomingRow
              currentUserId={currentUserId}
              directory={directory}
              generatedAt={generatedAt}
              isLast={index === upcomingMeetings.length - 1}
              isPrimary={index === 0}
              key={meeting.id}
              meeting={meeting}
            />
          ))}
        </div>
      ) : (
        <DashboardScheduleEmpty
          currentUserId={currentUserId}
          directory={directory}
          generatedAt={generatedAt}
        />
      )}
      </Tabs.Content>
      <Tabs.Content value="past">
      {pastMeetings.length > 0 ? (
        <div
          style={{
            background: "var(--card)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            boxShadow: "var(--sh)",
            overflow: "hidden",
          }}
        >
          {pastMeetings.map((meeting, index) => (
            <DashboardPastRow
              generatedAt={generatedAt}
              isLast={index === pastMeetings.length - 1}
              key={meeting.id}
              meeting={meeting}
            />
          ))}
        </div>
      ) : (
        <DashboardScheduleEmpty
          currentUserId={currentUserId}
          directory={directory}
          generatedAt={generatedAt}
        />
      )}
      </Tabs.Content>
    </section>
    </Tabs>
  );
}

export function RateLimitNotice({ message }: { message: string }) {
  return (
    <div
      aria-live="polite"
      className="portal-rate-limit-notice"
      role="status"
      style={{
        background: "var(--s2)",
        border: "1px solid var(--line2)",
        borderLeft: "3px solid var(--teal)",
        borderRadius: "var(--r-md)",
        color: "var(--fg2)",
        fontSize: "13px",
        lineHeight: 1.5,
        marginBottom: "18px",
        padding: "10px 12px",
      }}
    >
      {message}
    </div>
  );
}

function HomeLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading your dashboard"
      className="home-responsive-container mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-5 lg:px-6 xl:px-8 xl:pb-10"
      role="status"
    >
      <div className="mx-auto max-w-2xl">
        <Skeleton className="mx-auto h-7 w-64" />
        <Skeleton className="mx-auto mt-2 h-4 w-80" />
      </div>
      <div className="home-meetings-grid mt-6 items-stretch gap-5">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
      <div className="mt-9">
        <Skeleton className="h-5 w-56" />
        <div className="home-continue-grid mt-4 gap-5">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

interface HomeContentBoundaryProps {
  children: ReactNode;
  onRetry: () => void;
  resetKey: string;
}

interface HomeContentBoundaryState {
  hasError: boolean;
  resetKey: string;
}

/**
 * Home renders real server data, so the failure this guards is a genuine render
 * error in one of the home cards (malformed instant, missing relation). Try
 * again clears the boundary and refetches the server component instead of
 * leaving the user on a blank shell.
 */
class HomeContentBoundary extends Component<
  HomeContentBoundaryProps,
  HomeContentBoundaryState
> {
  constructor(props: HomeContentBoundaryProps) {
    super(props);
    this.state = { hasError: false, resetKey: props.resetKey };
  }

  static getDerivedStateFromError(): Partial<HomeContentBoundaryState> {
    return { hasError: true };
  }

  static getDerivedStateFromProps(
    props: HomeContentBoundaryProps,
    state: HomeContentBoundaryState,
  ): Partial<HomeContentBoundaryState> | null {
    if (props.resetKey !== state.resetKey) {
      return { hasError: false, resetKey: props.resetKey };
    }

    return null;
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="home-responsive-container mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-5 lg:px-6 xl:px-8">
        <EmptyState
          description="Something went wrong loading your meetings and updates. Check your connection and try again."
          illustrationVariant="box"
          media="illustration"
          primaryAction={{
            label: "Try again",
            onClick: () => {
              this.setState({ hasError: false });
              this.props.onRetry();
            },
            startIcon: <RotateCw className="size-4" />,
          }}
          title="We couldn't load your dashboard"
        />
      </div>
    );
  }
}

export function DashboardShell({
  actionFeed,
  currentUserId,
  directory,
  generatedAt,
  latestNotes,
  latestReadyNotes,
  liveMeetings,
  pastMeetings,
  rateLimitMessage,
  scheduleError,
  upcomingMeetings,
  user,
}: DashboardShellProps) {
  const router = useRouter();
  const startNowFormRef = useRef<HTMLFormElement | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(Boolean(scheduleError));
  const [reloading, startReload] = useTransition();
  const retryLoad = useCallback(() => {
    startReload(() => {
      router.refresh();
    });
  }, [router]);
  const sourceMeetings = useMemo(
    () =>
      Array.from(
        new Map(
          [...liveMeetings, ...upcomingMeetings, ...pastMeetings].map(
            (meeting) => [meeting.id, meeting],
          ),
        ).values(),
      ),
    [liveMeetings, pastMeetings, upcomingMeetings],
  );
  const now = useServerAnchoredNow(generatedAt);
  const nowIso = now.toISOString();
  const {
    liveMeetings: currentLiveMeetings,
    pastMeetings: currentPastMeetings,
    upcomingMeetings: currentUpcomingMeetings,
  } = useMemo(
    () => splitMeetingLifecycleGroups(sourceMeetings, now),
    [now, sourceMeetings],
  );
  const meetings = useMemo(
    () => [
      ...currentLiveMeetings.filter((meeting) => meeting.scheduledAt === null),
      ...currentUpcomingMeetings,
      ...currentPastMeetings,
    ],
    [currentLiveMeetings, currentPastMeetings, currentUpcomingMeetings],
  );
  const participantCount = meetings.reduce(
    (total, meeting) => total + meeting.invites.length,
    0,
  );
  const nextMeeting =
    currentLiveMeetings[0] ?? currentUpcomingMeetings[0] ?? null;
  const timeZone = useBrowserTimeZone();
  const greeting = `${getGreeting(nowIso, timeZone)}, ${getFirstName(user.name)}`;

  const todayMeetings = [
    ...currentLiveMeetings,
    ...currentUpcomingMeetings,
  ];
  const briefMeeting = nextMeeting;
  const briefInsights = [
    briefMeeting
      ? `${briefMeeting.title} ${currentLiveMeetings.some((meeting) => meeting.id === briefMeeting.id) ? "is live now" : `starts ${formatRelativeDate(getMeetingTime(briefMeeting), nowIso)}`}`
      : "No meetings are scheduled yet today",
    latestReadyNotes
      ? `${latestReadyNotes.title} has an AI summary ready to review`
      : "Your latest meeting notes will appear here when they are ready",
    participantCount > 0
      ? `${participantCount} participant${participantCount === 1 ? " is" : "s are"} included across your meetings`
      : "Invite participants when you schedule your next conversation",
  ];
  const briefSummary = {
    actions: latestReadyNotes
      ? `${latestReadyNotes.actionItemCount} action${latestReadyNotes.actionItemCount === 1 ? "" : "s"} captured`
      : "No actions waiting",
    decisions: latestReadyNotes
      ? "Latest summary ready"
      : "No summary updates yet",
    headline: latestReadyNotes ? "Summary updated" : "Workspace ready",
    transcript: latestNotes?.transcriptCreatedAt
      ? "Live transcript ready"
      : latestReadyNotes
        ? "AI summary ready"
        : "Notes will appear here",
  };

  return (
    <>
      <PageChrome
        bodyClassName="min-w-0 overflow-x-hidden"
        bodyPadding="none"
        header={<p className="shrink-0 text-base font-semibold text-foreground sm:text-lg">{greeting}</p>}
        headerActions={
          <div className="flex min-w-0 items-center justify-end gap-2">
            <form action={startMeetingNowAction} hidden ref={startNowFormRef}>
              <input name="source" type="hidden" value="dashboard" />
            </form>
            <DropdownMenu.Simple
              trigger={
                <Button endIcon={<ChevronDown className="size-4" />} size="sm">
                  New meeting
                </Button>
              }
            >
              <DropdownMenu.Popup align="end" width="sm">
                <DropdownMenu.Items>
                  <DropdownMenu.Item
                    onClick={() => startNowFormRef.current?.requestSubmit()}
                  >
                    Start meeting
                  </DropdownMenu.Item>
                  <DropdownMenu.Item onClick={() => setJoinOpen(true)}>
                    Join
                  </DropdownMenu.Item>
                  <DropdownMenu.Item onClick={() => setScheduleOpen(true)}>
                    Schedule
                  </DropdownMenu.Item>
                </DropdownMenu.Items>
              </DropdownMenu.Popup>
            </DropdownMenu.Simple>
            <JoinMeetingDialog hideTrigger onOpenChange={setJoinOpen} open={joinOpen} />
            <ScheduleMeetingDialog
              currentUserId={currentUserId}
              directory={directory}
              generatedAt={generatedAt}
              hideTrigger
              onOpenChange={setScheduleOpen}
              open={scheduleOpen}
              scheduleError={scheduleError}
              source="dashboard"
            />
          </div>
        }
        pageTitle="Home"
      />

      <main className="min-w-0" aria-label="Today’s meeting workspace">
        {rateLimitMessage ? (
          <div className="home-responsive-container mx-auto w-full max-w-[1240px] px-4 pt-4 sm:px-5 lg:px-6 xl:px-8">
            <RateLimitNotice message={rateLimitMessage} />
          </div>
        ) : null}

        <HomeContentBoundary onRetry={retryLoad} resetKey={generatedAt}>
        {reloading ? <HomeLoadingSkeleton /> : (
        <>
        <DailyBriefHero
          actions={
            <>
              <form action={startMeetingNowAction}>
                <input name="source" type="hidden" value="dashboard" />
                <Button size="md" startIcon={<Sparkles className="size-4" />} type="submit">Start now</Button>
              </form>
              <JoinMeetingDialog
                trigger={
                  <Button size="md" appearance="solid" variant="secondary">
                    Join with a link
                  </Button>
                }
              />
              <ScheduleMeetingDialog
                currentUserId={currentUserId}
                directory={directory}
                generatedAt={generatedAt}
                scheduleError={scheduleError}
                source="dashboard"
                trigger={
                  <Button size="md" className="text-white hover:bg-white/10" appearance="ghost" variant="secondary">
                    Schedule
                  </Button>
                }
              />
            </>
          }
          insights={briefInsights}
          summary={briefSummary}
        />

        <div className="bg-accent">
          <div className="home-responsive-container mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-5 lg:px-6 xl:px-8 xl:pb-10">
            {todayMeetings.length === 0 ? (
              <EmptyState
                title="No meetings today"
                description="Enjoy the quiet — schedule a meeting whenever you're ready."
                media="illustration"
                illustrationVariant="documents"
                primaryAction={{ label: "Schedule meeting", onClick: () => router.push("/calendar") }}
              />
            ) : (
              <section aria-labelledby="meetings-today-heading">
                <div className="mx-auto max-w-2xl text-center">
                  <h2 id="meetings-today-heading" className="text-[26px] font-semibold tracking-tight text-foreground">Your meetings today</h2>
                  <p className="mt-1.5 text-sm text-secondary-foreground">Everything you need to join prepared and keep work moving.</p>
                </div>

                <div className="home-meetings-grid mt-6 items-stretch gap-5">
                  <UpcomingMeetingsCard
                    meetings={todayMeetings.slice(0, 4).map((meeting, index) => ({
                      action: currentLiveMeetings.some((liveMeeting) => liveMeeting.id === meeting.id)
                        ? "Join"
                        : meeting.agenda
                          ? "Prepare"
                          : "Add agenda",
                      duration: `${meeting.durationMinutes}m`,
                      href: currentLiveMeetings.some((liveMeeting) => liveMeeting.id === meeting.id)
                        ? `/m/${meeting.slug}`
                        : meeting.agenda
                          ? `/m/${meeting.slug}/notes`
                          : "/meetings",
                      host: meeting.invites[0]?.name || meeting.invites[0]?.email || "OpenMeet",
                      id: meeting.id,
                      status: meeting.agenda ? "Agenda ready" : "Agenda missing",
                      time: new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(getMeetingTime(meeting))),
                      title: meeting.title,
                      tone: meeting.agenda ? "primary" : "warning",
                      upNext: index === 0,
                    }))}
                  />
                  {briefMeeting ? (
                    <UpNextMeetingCard meeting={briefMeeting} nowIso={nowIso} />
                  ) : null}
                </div>
              </section>
            )}

            {currentPastMeetings.length > 0 && (
              <section className="mt-9" aria-labelledby="continue-heading">
                <div className="flex items-center justify-between gap-3">
                  <h2 id="continue-heading" className="text-lg font-normal text-foreground">Continue where you left off...</h2>
                  <Link href="/meetings" className="text-sm font-medium text-primary hover:underline">View meetings</Link>
                </div>
                <div className="home-continue-grid mt-4 gap-5">
                  {currentPastMeetings.slice(0, 3).map((meeting) => {
                    const host = meeting.invites[0]?.name || meeting.invites[0]?.email || "OpenMeet";
                    return (
                      <ContinueMeetingCard
                        key={meeting.id}
                        meeting={{
                          action: "Review summary",
                          avatarAlt: host,
                          meta: formatRelativeDate(meeting.endedAt ?? getMeetingTime(meeting), nowIso),
                          points: [
                            meeting.aiActionItemCount > 0 ? `${meeting.aiActionItemCount} actions assigned` : "No actions assigned",
                            meeting.recordingCount > 0 ? `${meeting.recordingCount} recording${meeting.recordingCount === 1 ? "" : "s"} available` : "No recordings attached",
                            meeting.aiSummaryMd ? "AI summary ready" : "Summary is being prepared",
                          ],
                          title: meeting.title,
                        }}
                        onOpen={() => router.push(`/m/${meeting.slug}/notes`)}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            <section className="mt-9 w-full" aria-labelledby="recent-chats-heading">
              <div className="flex items-center justify-between gap-3">
                <h2 id="recent-chats-heading" className="text-lg font-normal text-foreground">Recent chats</h2>
                <Link href="/chat" className="text-sm font-medium text-primary hover:underline">View all</Link>
              </div>
              <div className="mt-4">
                <RecentChatsCard />
              </div>
            </section>

            <HomeActionFeed cards={actionFeed} generatedAt={generatedAt} limit={3} />

            {/* Connect anchors the prompt pill to the bottom of the Home
                scroll area. Ours opens an OpenMeet AI thread rather than the
                planner Connect used, which Meet does not ship. */}
            <div className="sticky bottom-4 z-10 mt-9 flex justify-center">
              <AiPromptBar />
            </div>
          </div>
        </div>
        </>
        )}
        </HomeContentBoundary>
      </main>
    </>
  );
}
