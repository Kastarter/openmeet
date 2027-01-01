"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { WorkspaceFormFields } from "@/components/connect/team-session";
import {
  Component,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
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
  Dialog,
  DropdownMenu,
  EmptyState,
  Input,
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
  Link as LinkIcon,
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
import { RecentChatsCard } from "@/components/connect/home/recent-chats-card";
import { UpcomingMeetingsCard } from "@/components/connect/home/upcoming-meetings-card";
import { UpNextMeetingCard } from "@/components/connect/home/up-next-meeting-card";
import { PageChrome } from "@/components/connect/app-layout";
import { HomeActionFeed } from "@/components/home-action-feed";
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
  getServerAnchoredNow,
  splitMeetingLifecycleGroups,
} from "@/lib/meeting-lifecycle.mjs";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import type { HomeActionFeedCard } from "@/lib/home-action-feed";
import type {
  MeetingSummary,
  ScheduledMeetingConfirmation,
} from "@/lib/meeting-summaries";
import { useConfirmDialog } from "@/components/confirm-dialog";

interface DashboardShellProps {
  actionFeed: HomeActionFeedCard[];
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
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
}: {
  className?: string;
  pending: boolean;
}) {
  return (
    <Button
      className={cn("rounded-xl", className)}
      disabled={pending}
      loading={pending}
      type="submit"
    >
      {pending ? "Scheduling" : "Schedule meeting"}
    </Button>
  );
}

/** Cancel with the in-app confirm (it used window.confirm before a form submit). */
function CancelMeetingControl({ meetingId, title }: { meetingId: string; title: string }) {
  const [confirmAction, confirmDialog] = useConfirmDialog();
  const [pending, startCancel] = useTransition();

  return (
    <>
      <Button
        appearance="ghost"
        aria-label={`Cancel ${title}`}
        loading={pending}
        onClick={async () => {
          const confirmed = await confirmAction({
            cancelLabel: "Keep meeting",
            confirmLabel: "Cancel meeting",
            description: "Existing recordings, transcripts, and notes will be retained.",
            destructive: true,
            title: `Cancel “${title}”?`,
          });
          if (!confirmed) return;
          startCancel(async () => {
            try {
              await cancelMeetingAction(meetingId);
            } catch {
              toast.error("Meeting could not be canceled. Please try again.");
            }
          });
        }}
        size="sm"
        startIcon={<Trash2 className="size-4" />}
        type="button"
        variant="destructive"
      >
        {pending ? "Canceling" : "Cancel"}
      </Button>
      {confirmDialog}
    </>
  );
}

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

/**
 * Remembers the element that had focus when a dialog opened, so focus can go
 * back to it on close. The dialogs open from plain buttons and menus outside
 * Dialog.Trigger, so Base UI has no trigger to return to.
 */
function useReturnFocus(open: boolean) {
  const ref = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !active.closest("[data-slot=dialog-popup]")) {
      ref.current = active;
    }
  }, [open]);
  return ref;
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
  const returnFocusRef = useReturnFocus(open);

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
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Popup
          finalFocus={() =>
            returnFocusRef.current?.isConnected ? returnFocusRef.current : true
          }
          layout="sectioned"
          size="md"
        >
          <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={handleSubmit}>
            <Dialog.Header>
              <Dialog.HeaderContent>
                <Dialog.Title>Join with a link</Dialog.Title>
                <Dialog.Description>
                  Paste an OpenMeet link or enter the room code.
                </Dialog.Description>
              </Dialog.HeaderContent>
            </Dialog.Header>
            <Dialog.Body>
              <div className="flex flex-col gap-1.5" data-invalid={error ? "" : undefined}>
                <Input
                  aria-describedby={error ? "join-meeting-error" : undefined}
                  aria-invalid={error ? true : undefined}
                  aria-label="Meeting link or code"
                  autoComplete="off"
                  autoFocus
                  className="h-11 font-mono text-sm sm:h-10"
                  name="meetingLink"
                  onChange={(event) => {
                    setValue(event.currentTarget.value);
                    setError(null);
                  }}
                  placeholder="https://meet.openmeet.local/m/focused-sync-1234"
                  required
                  spellCheck={false}
                  startIcon={<LinkIcon className="size-4" />}
                  state={error ? "destructive" : "default"}
                  type="text"
                  value={value}
                />
                {error ? (
                  <p
                    className="text-sm leading-5 text-destructive"
                    id="join-meeting-error"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
              </div>
            </Dialog.Body>
            <Dialog.Footer layout="horizontal">
              <Dialog.Cancel appearance="ghost">Cancel</Dialog.Cancel>
              <Dialog.Action type="submit">
                Join meeting
              </Dialog.Action>
            </Dialog.Footer>
          </form>
        </Dialog.Popup>
      </Dialog>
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
  const [submitting, setSubmitting] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const returnFocusRef = useReturnFocus(open);

  function setOpen(next: boolean) {
    if (controlledOpen === undefined) {
      setInternalOpen(next);
    }

    onOpenChange?.(next);
  }

  function closeDialog() {
    if (!submitting) setOpen(false);
  }

  function openDialog() {
    setOpen(true);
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
      <Dialog
        disablePointerDismissal
        onOpenChange={(next) => {
          if (!next) {
            closeDialog();
          }
        }}
        open={open}
      >
        <Dialog.Popup
          finalFocus={() =>
            returnFocusRef.current?.isConnected ? returnFocusRef.current : true
          }
          layout="sectioned"
          size="form"
        >
          {open ? (
            <ScheduleMeetingForm
              currentUserId={currentUserId}
              directory={directory}
              generatedAt={generatedAt}
              onClose={() => setOpen(false)}
              scheduleError={scheduleError}
              setSubmitting={setSubmitting}
              source={source}
              submitting={submitting}
            />
          ) : null}
        </Dialog.Popup>
      </Dialog>
    </>
  );
}

// Each opening owns a fresh draft. The popup mounts in the browser, where
// the viewer's time zone and the current clock are available.
function ScheduleMeetingForm({
  currentUserId,
  directory,
  generatedAt,
  onClose,
  scheduleError,
  setSubmitting,
  source,
  submitting,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  onClose: () => void;
  scheduleError?: string | null;
  setSubmitting: (busy: boolean) => void;
  source: LauncherSource;
  submitting: boolean;
}) {
  const browserTimeZone = useBrowserTimeZone();
  const formId = useId();
  const router = useRouter();
  const [draft, setDraft] = useState<MeetingFormDraft>(() => {
    const generated = Date.parse(generatedAt);
    const now = Number.isFinite(generated) ? Math.max(Date.now(), generated) : Date.now();
    return createMeetingFormDraft(browserTimeZone, new Date(now + 30 * 60_000));
  });
  const [formErrors, setFormErrors] = useState<MeetingFormErrors>(
    scheduleError ? { form: scheduleError } : {},
  );

  async function scheduleMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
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

      onClose();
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
    <form
      className="flex min-h-0 flex-1 flex-col"
      data-launcher-source={source}
      onSubmit={(event) => void scheduleMeeting(event)}
    >
      <Dialog.Header>
        <Dialog.HeaderContent>
          <Dialog.Title>Schedule a meeting</Dialog.Title>
          <Dialog.Description id="schedule-meeting-description">
            Create a future room and send invitations.
          </Dialog.Description>
        </Dialog.HeaderContent>
      </Dialog.Header>
      <Dialog.Body>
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
      </Dialog.Body>
      <Dialog.Footer layout="horizontal">
        <Dialog.SubmitHint>Invitations go out when you schedule.</Dialog.SubmitHint>
        <Button
          appearance="ghost"
          className="rounded-xl text-muted-foreground hover:text-foreground"
          disabled={submitting}
          onClick={onClose}
          type="button"
          variant="secondary"
        >
          Cancel
        </Button>
        <ScheduleMeetingSubmitButton pending={submitting} />
      </Dialog.Footer>
    </form>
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
          <WorkspaceFormFields />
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
          <WorkspaceFormFields />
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
        <WorkspaceFormFields />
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
      const response = await workspaceFetch(`/api/meetings/${meeting.id}/process`, {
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
            <CancelMeetingControl meetingId={meeting.id} title={meeting.title} />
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
  const nextMeeting =
    currentLiveMeetings[0] ?? currentUpcomingMeetings[0] ?? null;
  const timeZone = useBrowserTimeZone();
  const greeting = `${getGreeting(nowIso, timeZone)}, ${getFirstName(user.name)}`;

  // A meeting that just went live can still be in the upcoming list; list it once.
  const todayMeetings = [...currentLiveMeetings, ...currentUpcomingMeetings].filter(
    (meeting, index, all) => all.findIndex((other) => other.id === meeting.id) === index,
  );
  const briefMeeting = nextMeeting;
  // The Up next card already shows the first meeting with its own Join, so the
  // list starts after it instead of repeating it (unless it is the only one).
  const listedMeetings =
    briefMeeting && todayMeetings.length > 1
      ? todayMeetings.filter((meeting) => meeting.id !== briefMeeting.id)
      : todayMeetings;
  return (
    <>
      <PageChrome
        bodyClassName="min-w-0 overflow-x-hidden"
        bodyPadding="none"
        header={<p className="shrink-0 text-base font-semibold text-foreground sm:text-lg">{greeting}</p>}
        headerActions={
          <div className="flex min-w-0 items-center justify-end gap-2">
            <form action={startMeetingNowAction} hidden ref={startNowFormRef}>
              <WorkspaceFormFields />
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
        <section
          aria-label="Ask OpenMeet AI"
          className="home-responsive-container mx-auto flex w-full max-w-[1240px] flex-col items-center px-4 pb-6 pt-14 text-center sm:px-5 sm:pt-20 lg:px-6 xl:px-8"
        >
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-[32px]">
            What can I help you with?
          </h1>
          <p className="mt-2 max-w-xl text-sm text-secondary-foreground">
            Prepare for a meeting, catch up on conversations, or draft a follow-up.
          </p>
          <div className="mt-6 flex w-full justify-center">
            <AiPromptBar />
          </div>
        </section>

        <div>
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
                  <h2 id="meetings-today-heading" className="text-[26px] font-semibold tracking-tight text-foreground">
                    {listedMeetings.slice(0, 4).every((meeting) => formatShortMeetingDate(getMeetingTime(meeting), nowIso, timeZone) === "Today")
                      ? "Your meetings today"
                      : "Your upcoming meetings"}
                  </h2>
                  <p className="mt-1.5 text-sm text-secondary-foreground">Everything you need to join prepared and keep work moving.</p>
                </div>

                <div className="home-meetings-grid mt-6 items-stretch gap-5">
                  <UpcomingMeetingsCard
                    meetings={listedMeetings.slice(0, 4).map((meeting, index) => ({
                      action: currentLiveMeetings.some((liveMeeting) => liveMeeting.id === meeting.id)
                        ? "Join"
                        : meeting.agenda
                          ? "Prepare"
                          : "Add agenda",
                      // Rows past today say which day instead of the length, so
                      // "Upcoming" never reads as today; live rows say so.
                      duration: currentLiveMeetings.some((liveMeeting) => liveMeeting.id === meeting.id)
                        ? "Live"
                        : formatShortMeetingDate(getMeetingTime(meeting), nowIso, timeZone) === "Today"
                          ? `${meeting.durationMinutes}m`
                          : formatShortMeetingDate(getMeetingTime(meeting), nowIso, timeZone),
                      href: currentLiveMeetings.some((liveMeeting) => liveMeeting.id === meeting.id)
                        ? `/m/${meeting.slug}`
                        : meeting.agenda
                          ? `/m/${meeting.slug}/notes`
                          : "/meetings",
                      host: meeting.invites[0]?.name || meeting.invites[0]?.email || "OpenMeet",
                      id: meeting.id,
                      status: meeting.agenda ? "Agenda ready" : "Agenda missing",
                      // Fixed locale and the shared time zone, so server and browser render the same text.
                      time: new Intl.DateTimeFormat("en", { hour: "numeric", hour12: true, minute: "2-digit", timeZone }).format(new Date(getMeetingTime(meeting))),
                      title: meeting.title,
                      tone: meeting.agenda ? "primary" : "warning",
                      upNext: index === 0 && listedMeetings === todayMeetings,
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
                  <h2 id="continue-heading" className="text-lg font-normal text-foreground">Continue where you left off</h2>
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
                            meeting.aiActionItemCount > 0
                              ? { done: true, label: `${meeting.aiActionItemCount} action item${meeting.aiActionItemCount === 1 ? "" : "s"}` }
                              : { done: false, label: "No action items" },
                            meeting.recordingCount > 0
                              ? { done: true, label: `${meeting.recordingCount} recording${meeting.recordingCount === 1 ? "" : "s"}` }
                              : { done: false, label: "No recording" },
                          ],
                          summaryReady: Boolean(meeting.aiSummaryMd),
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

          </div>
        </div>
        </>
        )}
        </HomeContentBoundary>
      </main>
    </>
  );
}
