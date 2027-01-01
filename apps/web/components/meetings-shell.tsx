"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { WorkspaceFormFields } from "@/components/connect/team-session";
import {
  useMemo,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Dialog,
  DropdownMenu,
  EmptyState,
  Input,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import {
  CalendarPlus,
  CheckCircle2,
  CircleEllipsis,
  Copy,
  FileText,
  KeyRound,
  Link as LinkIcon,
  Pencil,
  Play,
  Presentation,
  RefreshCw,
  Repeat2,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Video,
} from "lucide-react";
import {
  cancelMeetingAction,
  startMeetingNowAction,
  updatePersonalRoomSettingsAction,
} from "@/app/(portal)/meetings/actions";
import {
  JoinMeetingDialog,
  RateLimitNotice,
  ScheduleMeetingDialog,
  StartMeetingButton,
} from "@/components/dashboard-shell";
import { PageChrome } from "@/components/connect/app-layout";
import { EditMeetingDialog } from "@/components/meeting-form/edit-meeting-dialog";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";
import { canCancelMeeting } from "@/lib/meeting-cancellation";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import type {
  MeetingSummary,
  ScheduledMeetingConfirmation,
} from "@/lib/meeting-summaries";
import { useConfirmDialog } from "@/components/confirm-dialog";

/**
 * Access details are read separately from the meeting summary projection so the
 * details dialog, invitation text, and badges can describe how a room is
 * entered without widening the shared summary DTO.
 */
export interface MeetingAccessDetails {
  isRecurring: boolean;
  passcode: string | null;
  passcodeRequired: boolean;
  waitingRoomEnabled: boolean;
}

export interface PersonalRoomSettings {
  passcode: string | null;
  requirePasscode: boolean;
  waitingRoom: boolean;
}

interface MeetingsShellProps {
  accessDetails: Record<string, MeetingAccessDetails>;
  confirmation?: ScheduledMeetingConfirmation | null;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  pastMeetings: MeetingSummary[];
  personalRoom: PersonalRoomSettings;
  personalRoomSlug: string;
  rateLimitMessage?: string | null;
  scheduleError?: string | null;
  upcomingMeetings: MeetingSummary[];
}

type MeetingTab = "past" | "upcoming";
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

function formatStatus(status: string) {
  return status
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`)
    .join(" ");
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

/**
 * The pasteable invitation an organizer shares outside OpenMeet. The
 * passcode is only included when the meeting actually requires one.
 */
function buildInvitationText(
  meeting: Pick<MeetingSummary, "slug" | "title">,
  access: MeetingAccessDetails | undefined,
  url: string,
) {
  return [
    meeting.title,
    `Meeting ID: ${meeting.slug}`,
    ...(access?.passcode ? [`Passcode: ${access.passcode}`] : []),
    `Join: ${url}`,
  ].join("\n");
}

function buildPersonalRoomInvitation(
  personalRoomSlug: string,
  settings: PersonalRoomSettings,
  url: string,
) {
  return [
    "Personal meeting room",
    `Meeting ID: ${personalRoomSlug}`,
    ...(settings.requirePasscode && settings.passcode
      ? [`Passcode: ${settings.passcode}`]
      : []),
    `Join: ${url}`,
  ].join("\n");
}

function actionButtonStyle(variant: "primary" | "secondary" | "warning"): CSSProperties {
  const isPrimary = variant === "primary";
  const isWarning = variant === "warning";

  return {
    alignItems: "center",
    background: isPrimary
      ? "var(--teal)"
      : isWarning
        ? "var(--warning-soft)"
        : "var(--card)",
    border: isPrimary ? "none" : "1px solid var(--line2)",
    borderRadius: "var(--r-sm)",
    color: isPrimary ? "#fff" : isWarning ? "var(--warning)" : "var(--fg)",
    cursor: "pointer",
    display: "inline-flex",
    fontSize: "13px",
    fontWeight: 600,
    gap: "7px",
    minHeight: "40px",
    padding: "0 15px",
    whiteSpace: "nowrap",
  };
}

function disabledActionStyle(): CSSProperties {
  return {
    ...actionButtonStyle("secondary"),
    color: "var(--fg3)",
    cursor: "not-allowed",
    opacity: 0.78,
  };
}

function badgeStyle(
  tone: "danger" | "oasis" | "success" | "warning",
): CSSProperties {
  if (tone === "oasis") {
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

  const colors = {
    danger: ["var(--danger-soft)", "var(--danger)"],
    success: ["var(--success-soft)", "var(--success)"],
    warning: ["var(--warning-soft)", "var(--warning)"],
  } as const;
  const [background, color] = colors[tone];

  return {
    background,
    borderRadius: "var(--r-pill)",
    color,
    fontSize: "11px",
    fontWeight: 600,
    padding: "1px 8px",
  };
}

function participantLabel(count: number) {
  return `${count} ${count === 1 ? "participant" : "participants"}`;
}

function CopyMeetingLinkButton({
  children = "Copy link",
  path,
  style,
}: {
  children?: ReactNode;
  path: string;
  style?: CSSProperties;
}) {
  return (
    <button
      onClick={async () => {
        await copyText(toShareUrl(path));
        toast.success("Meeting link copied", { duration: 1600 });
      }}
      style={style ?? actionButtonStyle("secondary")}
      type="button"
    >
      <Copy size={14} />
      {children}
    </button>
  );
}

function RetryAiNotesButton({
  label,
  menuItem = false,
  meeting,
}: {
  label: string;
  menuItem?: boolean;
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
      const message = retryError instanceof Error ? retryError.message : "AI notes retry failed";
      setError(message);
      if (menuItem) {
        toast.error(message);
      }
    } finally {
      setIsRetrying(false);
    }
  }

  const icon = isRetrying ? (
    <RefreshCw className="animate-spin" size={14} />
  ) : (
    <Sparkles size={14} />
  );
  const labelText = isRetrying ? "Retrying" : label;

  if (menuItem) {
    return (
      <DropdownMenu.Item
        disabled={isRetrying || !meeting.canManageAiNotes}
        icon={icon}
        onClick={() => void handleRetry()}
        title={
          meeting.canManageAiNotes
            ? undefined
            : "Only the meeting organizer can manage shared AI notes."
        }
      >
        {labelText}
      </DropdownMenu.Item>
    );
  }

  return (
    <span style={{ display: "inline-grid", gap: "4px" }}>
      <button
        disabled={isRetrying || !meeting.canManageAiNotes}
        onClick={() => void handleRetry()}
        style={
          meeting.canManageAiNotes
            ? actionButtonStyle("warning")
            : disabledActionStyle()
        }
        title={
          meeting.canManageAiNotes
            ? undefined
            : "Only the meeting organizer can manage shared AI notes."
        }
        type="button"
      >
        {icon}
        {labelText}
      </button>
      {error ? (
        <span
          role="alert"
          style={{ color: "var(--danger)", fontSize: "11px", maxWidth: "220px" }}
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}

function MeetingLifecycleBadges({ meeting }: { meeting: MeetingSummary }) {
  const lifecycle = getNotesLifecycle(meeting);

  return (
    <>
      {lifecycle === "ready" ? (
        <Badge color="success" size="sm" variant="soft">AI notes ready</Badge>
      ) : null}
      {meeting.aiActionItemCount > 0 ? (
        <Badge color="warning" size="sm" variant="soft">
          {meeting.aiActionItemCount} actions
        </Badge>
      ) : null}
      {lifecycle === "transcribing" ? (
        <Badge color="warning" size="sm" variant="soft">
          <span className="portal-pulse-dot" aria-hidden="true" />
          Transcribing
        </Badge>
      ) : null}
      {lifecycle === "generating" ? (
        <Badge color="warning" size="sm" variant="soft">Generating</Badge>
      ) : null}
      {lifecycle === "failed" ? (
        <Badge color="destructive" size="sm" variant="soft">Failed</Badge>
      ) : null}
    </>
  );
}

function inviteRsvpBadge(status: MeetingSummary["invites"][number]["rsvpStatus"]) {
  switch (status) {
    case "accepted":
      return { color: "success" as const, label: "Accepted" };
    case "tentative":
      return { color: "warning" as const, label: "Tentative" };
    case "declined":
      return { color: "destructive" as const, label: "Declined" };
    default:
      return { color: "secondary" as const, label: "Awaiting response" };
  }
}

function participantInitials(invite: MeetingSummary["invites"][number]) {
  return invite.name?.trim() || invite.email;
}

function ParticipantList({ meeting }: { meeting: MeetingSummary }) {
  if (meeting.invites.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-3 py-3 text-sm text-secondary-foreground">
        No participants invited yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      {(["required", "optional"] as const).map((optionality) => {
        const invites = meeting.invites.filter(
          (invite) => invite.optionality === optionality,
        );

        if (invites.length === 0) {
          return null;
        }

        return (
          <section key={optionality}>
            <h4 className="mb-2 text-xs font-semibold tracking-wide text-secondary-foreground">
              {optionality === "required"
                ? "REQUIRED ATTENDEES"
                : "OPTIONAL ATTENDEES"}
            </h4>
            <ul className="grid gap-2">
              {invites.map((invite) => {
                const rsvp = inviteRsvpBadge(invite.rsvpStatus);

                return (
                  <li
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                    key={invite.id}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar fallback={participantInitials(invite)} size="xs" />
                      <span className="min-w-0">
                        <span
                          className="block truncate text-sm font-medium"
                          dir={invite.name ? "auto" : "ltr"}
                        >
                          {invite.name || invite.email}
                        </span>
                        {invite.name ? (
                          <span
                            className="block truncate text-xs text-secondary-foreground"
                            dir="ltr"
                          >
                            {invite.email}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="ms-auto flex flex-wrap justify-end gap-1.5">
                      <Badge color="secondary" size="sm" variant="soft">
                        {formatStatus(invite.status)}
                      </Badge>
                      {meeting.canManageMeeting && meeting.directRsvpEnabled ? (
                        <Badge
                          aria-label={`RSVP: ${rsvp.label}`}
                          color={rsvp.color}
                          size="sm"
                          title={`RSVP: ${rsvp.label}`}
                          variant="soft"
                        >
                          {rsvp.label}
                        </Badge>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function DetailRow({ label, children }: { children: ReactNode; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-secondary-foreground">{label}</span>
      <span className="text-end font-medium">{children}</span>
    </div>
  );
}

/**
 * Details for one meeting: who is invited (with RSVP state), how the room is
 * entered, and the agenda. Replaces the previous inline row expansion so the
 * same content is reachable from a focused dialog.
 */
function MeetingDetailsDialog({
  access,
  activeTab,
  meeting,
  onOpenChange,
  open,
}: {
  access?: MeetingAccessDetails;
  activeTab: MeetingTab;
  meeting: MeetingSummary;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const timeZone = useBrowserTimeZone();
  const isUpcoming = activeTab === "upcoming";
  const meetingPath = `/m/${meeting.slug}`;
  const visibleParticipants = meeting.invites.slice(0, 5);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup size="md">
        <Dialog.Header>
          <Dialog.Title>{meeting.title}</Dialog.Title>
          <Dialog.Description>
            {formatAbsoluteDate(getMeetingTime(meeting), timeZone)} &middot;{" "}
            {meeting.durationMinutes} min &middot;{" "}
            {participantLabel(meeting.invites.length)}
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <div className="grid gap-4">
            {meeting.invites.length > 0 ? (
              <AvatarGroup
                aria-label={participantLabel(meeting.invites.length)}
                max={5}
                size="sm"
              >
                {visibleParticipants.map((invite) => (
                  <Avatar
                    alt={participantInitials(invite)}
                    fallback={participantInitials(invite)}
                    key={invite.id}
                  />
                ))}
              </AvatarGroup>
            ) : null}

            <Separator />

            <div className="grid gap-2 text-sm">
              <DetailRow label="Meeting ID">
                <span dir="ltr">{meeting.slug}</span>
              </DetailRow>
              <DetailRow label="Passcode">
                {access?.passcode ? (
                  <span dir="ltr">{access.passcode}</span>
                ) : (
                  <Badge color="secondary" size="sm" variant="soft">
                    Not required
                  </Badge>
                )}
              </DetailRow>
              <DetailRow label="Waiting room">
                <Badge
                  color={access?.waitingRoomEnabled ? "success" : "secondary"}
                  size="sm"
                  variant="soft"
                >
                  {access?.waitingRoomEnabled ? "Enabled" : "Off"}
                </Badge>
              </DetailRow>
            </div>

            {meeting.agenda ? (
              <section aria-label={`${meeting.title} agenda`}>
                <h4 className="mb-1.5 text-xs font-semibold tracking-wide text-secondary-foreground">
                  AGENDA
                </h4>
                <p
                  className="whitespace-pre-wrap break-words text-sm text-secondary-foreground"
                  dir="auto"
                >
                  {meeting.agenda}
                </p>
              </section>
            ) : null}

            <section aria-label={`${meeting.title} participants`}>
              <h4 className="mb-2 text-xs font-semibold tracking-wide text-secondary-foreground">
                PARTICIPANTS
              </h4>
              <ParticipantList meeting={meeting} />
            </section>

            {meeting.cancelledAt ? (
              <p className="rounded-lg border border-border px-3 py-2 text-sm text-secondary-foreground">
                This meeting was canceled. Recordings, transcripts, and notes
                remain available to participants.
              </p>
            ) : null}

            <Button
              appearance="outline"
              onClick={() => {
                void copyText(
                  buildInvitationText(meeting, access, toShareUrl(meetingPath)),
                ).then(() => {
                  toast.success("Invitation copied to clipboard", { duration: 1600 });
                });
              }}
              size="sm"
              startIcon={<LinkIcon className="size-4" />}
              variant="secondary"
            >
              Copy invitation
            </Button>
          </div>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
            Close
          </Dialog.Cancel>
          {isUpcoming && !meeting.cancelledAt ? (
            <Button
              appearance="solid"
              nativeButton={false}
              onClick={() => onOpenChange(false)}
              render={<Link href={meetingPath} />}
              shape="rounded"
              size="md"
              startIcon={<Video className="size-4" />}
              variant="primary"
            >
              Join meeting
            </Button>
          ) : (
            <Button
              appearance="solid"
              nativeButton={false}
              onClick={() => onOpenChange(false)}
              render={<Link href={`${meetingPath}/notes`} />}
              shape="rounded"
              size="md"
              startIcon={<FileText className="size-4" />}
              variant="primary"
            >
              Open notes
            </Button>
          )}
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

function MeetingNotesMenuItem({ meeting }: { meeting: MeetingSummary }) {
  const lifecycle = getNotesLifecycle(meeting);

  if (meeting.cancelledAt) {
    return (
      <DropdownMenu.Item
        icon={<FileText className="size-4" />}
        render={<Link href={`/m/${meeting.slug}/notes`} />}
      >
        View retained notes
      </DropdownMenu.Item>
    );
  }

  if (lifecycle === "ready") {
    return (
      <DropdownMenu.Item
        icon={<FileText className="size-4" />}
        render={<Link href={`/m/${meeting.slug}/notes`} />}
      >
        Open notes
      </DropdownMenu.Item>
    );
  }

  if (lifecycle === "failed") {
    return <RetryAiNotesButton label="Retry AI notes" meeting={meeting} menuItem />;
  }

  if (lifecycle === "transcribing" || lifecycle === "generating") {
    return (
      <DropdownMenu.Item disabled icon={<Sparkles className="size-4" />}>
        {lifecycle === "transcribing" ? "Transcribing" : "Generating notes"}
      </DropdownMenu.Item>
    );
  }

  if (meeting.recordingCount > 0) {
    return <RetryAiNotesButton label="Generate notes" meeting={meeting} menuItem />;
  }

  return (
    <DropdownMenu.Item
      icon={<Video className="size-4" />}
      render={<Link href={`/m/${meeting.slug}`} />}
    >
      Open meeting
    </DropdownMenu.Item>
  );
}

// The confirm dialog lives in MeetingMoreActions: this item unmounts when the menu closes.
function CancelMeetingMenuItem({ onSelect }: { onSelect: () => void }) {
  return (
    <DropdownMenu.Item
      destructive
      icon={<Trash2 className="size-4" />}
      onClick={onSelect}
    >
      Cancel meeting
    </DropdownMenu.Item>
  );
}

function MeetingMoreActions({
  access,
  activeTab,
  canCancel,
  currentUserId,
  directory,
  meeting,
}: {
  access?: MeetingAccessDetails;
  activeTab: MeetingTab;
  canCancel: boolean;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  meeting: MeetingSummary;
}) {
  const isUpcoming = activeTab === "upcoming";
  const canEdit = isUpcoming && meeting.canManageMeeting && Boolean(meeting.scheduledAt);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmAction, confirmDialog] = useConfirmDialog();

  async function handleCancel() {
    if (
      !(await confirmAction({
        cancelLabel: "Keep meeting",
        confirmLabel: "Cancel meeting",
        description: "Existing recordings, transcripts, and notes will be retained.",
        destructive: true,
        title: `Cancel “${meeting.title}”?`,
      }))
    ) {
      return;
    }

    try {
      await cancelMeetingAction(meeting.id);
    } catch {
      toast.error("Meeting could not be canceled. Please try again.");
    }
  }

  return (
    <>
      <DropdownMenu.Simple
        trigger={
          <Button
            appearance="ghost"
            aria-label={`More options for ${meeting.title}`}
            size="icon-sm"
            variant="secondary"
          >
            <CircleEllipsis className="size-5" aria-hidden="true" />
          </Button>
        }
      >
        <DropdownMenu.Popup align="end" width="sm">
          <DropdownMenu.Items>
            <DropdownMenu.Item
              icon={<Copy className="size-4" />}
              onClick={() => {
                void copyText(toShareUrl(`/m/${meeting.slug}`)).then(() => {
                  toast.success("Meeting link copied", { duration: 1600 });
                });
              }}
            >
              Copy link
            </DropdownMenu.Item>
            <DropdownMenu.Item
              icon={<LinkIcon className="size-4" />}
              onClick={() => {
                void copyText(
                  buildInvitationText(
                    meeting,
                    access,
                    toShareUrl(`/m/${meeting.slug}`),
                  ),
                ).then(() => {
                  toast.success("Invitation copied to clipboard", { duration: 1600 });
                });
              }}
            >
              Copy invitation
            </DropdownMenu.Item>
            {canEdit ? (
              <DropdownMenu.Item
                icon={<Pencil className="size-4" />}
                onClick={() => setEditOpen(true)}
              >
                Edit meeting
              </DropdownMenu.Item>
            ) : null}
            {!isUpcoming ? <MeetingNotesMenuItem meeting={meeting} /> : null}
            {!isUpcoming && meeting.recordingCount > 0 ? (
              <DropdownMenu.Item
                icon={<Video className="size-4" />}
                render={<Link href={`/m/${meeting.slug}/notes#recordings`} />}
              >
                Open recording
              </DropdownMenu.Item>
            ) : null}
            {isUpcoming && canCancel ? <DropdownMenu.Separator /> : null}
            {isUpcoming && canCancel ? (
              <CancelMeetingMenuItem onSelect={() => void handleCancel()} />
            ) : null}
          </DropdownMenu.Items>
        </DropdownMenu.Popup>
      </DropdownMenu.Simple>
      {confirmDialog}
      {canEdit ? (
        <EditMeetingDialog
          accessDetails={{
            passcode: access?.passcode ?? null,
            passcodeRequired: access?.passcodeRequired ?? false,
          }}
          currentUserId={currentUserId}
          directory={directory}
          meeting={meeting}
          onOpenChange={setEditOpen}
          open={editOpen}
        />
      ) : null}
    </>
  );
}

function MeetingRow({
  access,
  activeTab,
  currentUserId,
  directory,
  generatedAt,
  isLast,
  meeting,
}: {
  access?: MeetingAccessDetails;
  activeTab: MeetingTab;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  isLast: boolean;
  meeting: MeetingSummary;
}) {
  const timeZone = useBrowserTimeZone();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const isUpcoming = activeTab === "upcoming";
  const canCancel =
    meeting.canManageMeeting && canCancelMeeting(meeting, generatedAt);
  const timeValue = getMeetingTime(meeting);
  const shortDate = formatShortMeetingDate(timeValue, generatedAt, timeZone);
  // "Starts soon" means within the hour, not anywhere later today.
  const minutesUntilStart =
    (new Date(timeValue).getTime() - new Date(generatedAt).getTime()) / 60_000;
  const startsSoon = isUpcoming && minutesUntilStart > 0 && minutesUntilStart <= 60;
  const time = new Intl.DateTimeFormat("en", {
    hour: "numeric",
    hour12: true,
    minute: "2-digit",
    timeZone,
  }).format(new Date(timeValue));

  return (
    <div className="portal-connect-meeting-row" dir="auto">
      {!isLast ? <Separator /> : null}
      {/* On phones the actions sit under the details instead of squeezing them. */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
        <div className="min-w-0 flex-1 max-sm:basis-full">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{meeting.title}</p>
            {startsSoon ? (
              <Badge color="primary" size="sm" variant="soft">Starts soon</Badge>
            ) : null}
            {meeting.cancelledAt ? (
              <Badge color="destructive" size="sm" variant="soft">Canceled</Badge>
            ) : null}
            {access?.isRecurring ? (
              <Badge
                color="secondary"
                leadingIcon={<Repeat2 aria-hidden="true" className="size-3" />}
                size="sm"
                variant="soft"
              >
                Recurring
              </Badge>
            ) : null}
            {meeting.meetingType === "webinar" ? (
              <Badge
                color="secondary"
                leadingIcon={<Presentation aria-hidden="true" className="size-3" />}
                size="sm"
                variant="soft"
              >
                Webinar
              </Badge>
            ) : null}
            {access?.passcodeRequired ? (
              <Badge
                color="secondary"
                leadingIcon={<KeyRound aria-hidden="true" className="size-3" />}
                size="sm"
                variant="soft"
              >
                Passcode
              </Badge>
            ) : null}
            {!isUpcoming ? <MeetingLifecycleBadges meeting={meeting} /> : null}
          </div>
          <p className="mt-1 text-sm text-secondary-foreground">
            {shortDate} &middot; {time} &middot; {meeting.durationMinutes} min &middot;{" "}
            {participantLabel(meeting.invites.length)}
          </p>
          {!isUpcoming ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {meeting.recordingCount > 0 ? (
                <Badge color="success" size="sm" variant="soft">Recording ready</Badge>
              ) : (
                <Badge color="secondary" size="sm" variant="soft">Not recorded</Badge>
              )}
              {meeting.transcriptCreatedAt ? (
                <Badge color="primary" size="sm" variant="soft">Transcript</Badge>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {isUpcoming ? (
            <Button
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}`} />}
              size="sm"
              startIcon={<Video className="size-4" />}
            >
              Join
            </Button>
          ) : null}
          {!isUpcoming && meeting.recordingCount > 0 ? (
            <Button
              appearance="soft"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}/notes#recordings`} />}
              size="sm"
              startIcon={<Play className="size-4" />}
              variant="primary"
            >
              Recording
            </Button>
          ) : null}
          {!isUpcoming ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<Link href={`/m/${meeting.slug}/notes`} />}
              size="sm"
              startIcon={<FileText className="size-4" />}
              variant="secondary"
            >
              Summary
            </Button>
          ) : null}
          <Button
            appearance="outline"
            onClick={() => setDetailsOpen(true)}
            size="sm"
            variant="secondary"
          >
            Details
          </Button>
          <MeetingMoreActions
            access={access}
            activeTab={activeTab}
            canCancel={canCancel}
            currentUserId={currentUserId}
            directory={directory}
            meeting={meeting}
          />
        </div>
      </div>
      <MeetingDetailsDialog
        access={access}
        activeTab={activeTab}
        meeting={meeting}
        onOpenChange={setDetailsOpen}
        open={detailsOpen}
      />
    </div>
  );
}

function MeetingsList({
  accessDetails,
  activeTab,
  currentUserId,
  directory,
  generatedAt,
  meetings,
}: {
  accessDetails: Record<string, MeetingAccessDetails>;
  activeTab: MeetingTab;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  generatedAt: string;
  meetings: MeetingSummary[];
}) {
  return (
    <Card className="overflow-hidden" padding="none">
      <Card.Content padding="none">
        {meetings.map((meeting, index) => (
          <MeetingRow
            access={accessDetails[meeting.id]}
            activeTab={activeTab}
            currentUserId={currentUserId}
            directory={directory}
            generatedAt={generatedAt}
            isLast={index === 0}
            key={meeting.id}
            meeting={meeting}
          />
        ))}
      </Card.Content>
    </Card>
  );
}

function ScheduleConfirmationCard({
  meeting,
}: {
  meeting: ScheduledMeetingConfirmation;
}) {
  const path = `/m/${meeting.slug}`;
  const timeZone = useBrowserTimeZone();

  return (
    <div
      style={{
        background: "rgba(20,20,20,.42)",
        display: "grid",
        inset: 0,
        padding: "20px",
        placeItems: "center",
        position: "fixed",
        zIndex: 60,
      }}
    >
      <section
        aria-label="Scheduled meeting confirmation"
        aria-modal="true"
        data-testid="schedule-confirmation"
        role="dialog"
        style={{
          background: "var(--card)",
          borderRadius: "var(--r-lg)",
          boxShadow: "0 20px 60px rgba(0,0,0,.28)",
          display: "flex",
          flexDirection: "column",
          maxHeight: "calc(100dvh - 40px)",
          maxWidth: "480px",
          overflow: "hidden",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "grid",
            gap: "18px",
            minHeight: 0,
            overflowY: "auto",
            padding: "26px 24px 4px",
          }}
        >
          <div
            style={{
              background: "var(--success-soft)",
              borderRadius: "var(--r-md)",
              color: "var(--success)",
              display: "grid",
              height: "42px",
              placeItems: "center",
              width: "42px",
            }}
          >
            <CheckCircle2 size={21} />
          </div>

          <div>
            <h2 style={{ fontSize: "18px", fontWeight: 700 }}>
              {meeting.meetingType === "webinar" ? "Webinar scheduled" : "Meeting scheduled"}
            </h2>
            <p style={{ color: "var(--fg2)", fontSize: "13.5px", lineHeight: 1.55, marginTop: "7px" }}>
              {meeting.invites.length
                ? `Invitations queued for ${meeting.title}.`
                : "Share the meeting link when you’re ready."}
            </p>
          </div>

          <div
            style={{
              background: "var(--s1)",
              border: "1px solid var(--line2)",
              borderRadius: "var(--r-md)",
              display: "grid",
              gap: "12px",
              padding: "14px",
            }}
          >
            <div>
              <h3 style={{ fontSize: "14px", fontWeight: 700 }}>{meeting.title}</h3>
              <p style={{ color: "var(--fg2)", fontSize: "12.5px", marginTop: "5px" }}>
                {formatAbsoluteDate(meeting.scheduledAt, timeZone)} · {meeting.durationMinutes} min ·{" "}
                {meeting.invites.length} {meeting.invites.length === 1 ? "invitee" : "invitees"}
              </p>
            </div>
            {meeting.agenda ? (
              <div
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line2)",
                  borderRadius: "var(--r-sm)",
                  display: "grid",
                  gap: "5px",
                  padding: "10px 12px",
                }}
              >
                <strong style={{ fontSize: "12px" }}>Agenda</strong>
                <p
                  dir="auto"
                  style={{
                    color: "var(--fg2)",
                    fontSize: "12.5px",
                    lineHeight: 1.55,
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {meeting.agenda}
                </p>
              </div>
            ) : null}
            <div
              style={{
                alignItems: "center",
                background: "var(--card)",
                border: "1px solid var(--line2)",
                borderRadius: "var(--r-sm)",
                color: "var(--fg3)",
                display: "flex",
                fontFamily: "'IBM Plex Mono',monospace",
                fontSize: "12px",
                gap: "8px",
                minWidth: 0,
                overflow: "hidden",
                padding: "10px 12px",
              }}
            >
              <LinkIcon size={14} stroke="var(--teal)" />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {path}
              </span>
            </div>
            <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <span
                style={{
                  ...badgeStyle("success"),
                  alignItems: "center",
                  display: "inline-flex",
                  gap: "5px",
                }}
              >
                <CheckCircle2 size={13} />
                Scheduled
              </span>
              {meeting.invites.length > 0 ? (
                <span style={badgeStyle("oasis")}>Invitations queued</span>
              ) : null}
            </div>
          </div>
        </div>

        <div
          style={{
            alignItems: "center",
            display: "flex",
            flexWrap: "wrap",
            flexShrink: 0,
            gap: "9px",
            justifyContent: "flex-end",
            padding: "20px 24px",
          }}
        >
          <CopyMeetingLinkButton path={path} />
          <Link href="/meetings" style={actionButtonStyle("secondary")}>
            Done
          </Link>
          <Link href={path} style={actionButtonStyle("primary")}>
            <Video size={14} />
            Open room
          </Link>
        </div>
      </section>
    </div>
  );
}

/**
 * Personal meeting room settings. Every change persists to the User row through
 * a server action so the next personal room session inherits it; the action
 * returns the stored state so a regenerated passcode renders without a refetch.
 */
function PersonalRoomSettingsDialog({
  onOpenChange,
  open,
  personalRoomSlug,
  settings,
}: {
  onOpenChange: (open: boolean) => void;
  open: boolean;
  personalRoomSlug: string;
  settings: PersonalRoomSettings;
}) {
  const [current, setCurrent] = useState(settings);
  const [pending, startTransition] = useTransition();

  function persist(next: {
    passcode?: string | null;
    regeneratePasscode?: boolean;
    requirePasscode: boolean;
    waitingRoom: boolean;
  }) {
    startTransition(async () => {
      try {
        const saved = await updatePersonalRoomSettingsAction({ ...next, personalRoomSlug });
        setCurrent(saved);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Personal meeting room settings could not be saved.",
        );
      }
    });
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup size="sm">
        <Dialog.Header>
          <Dialog.Title>Personal meeting room settings</Dialog.Title>
          <Dialog.Description>
            Applied every time you start your personal meeting room.
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          <div className="grid gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Waiting room</p>
                <p className="text-sm text-secondary-foreground">
                  Admit participants before they can join.
                </p>
              </div>
              <Switch
                aria-label="Waiting room"
                checked={current.waitingRoom}
                disabled={pending}
                onCheckedChange={(checked: boolean) => {
                  setCurrent((value) => ({ ...value, waitingRoom: checked }));
                  persist({
                    passcode: current.passcode,
                    requirePasscode: current.requirePasscode,
                    waitingRoom: checked,
                  });
                }}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Require a passcode</p>
                <p className="text-sm text-secondary-foreground">
                  Share the passcode along with the meeting ID.
                </p>
              </div>
              <Switch
                aria-label="Require a passcode"
                checked={current.requirePasscode}
                disabled={pending}
                onCheckedChange={(checked: boolean) => {
                  setCurrent((value) => ({ ...value, requirePasscode: checked }));
                  persist({
                    passcode: current.passcode,
                    requirePasscode: checked,
                    waitingRoom: current.waitingRoom,
                  });
                }}
              />
            </div>

            {current.requirePasscode ? (
              <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs text-secondary-foreground">Passcode</p>
                  <p className="font-medium" dir="ltr">
                    {current.passcode ?? "Generating…"}
                  </p>
                </div>
                <Button
                  appearance="ghost"
                  disabled={pending}
                  onClick={() =>
                    persist({
                      regeneratePasscode: true,
                      requirePasscode: true,
                      waitingRoom: current.waitingRoom,
                    })
                  }
                  size="sm"
                  startIcon={<RefreshCw className="size-3.5" />}
                  variant="secondary"
                >
                  Generate new
                </Button>
              </div>
            ) : null}

            <Button
              appearance="outline"
              onClick={() => {
                void copyText(
                  buildPersonalRoomInvitation(
                    personalRoomSlug,
                    current,
                    toShareUrl(`/m/${personalRoomSlug}`),
                  ),
                ).then(() => {
                  toast.success("Personal meeting room invitation copied", {
                    duration: 1600,
                  });
                });
              }}
              size="sm"
              startIcon={<Copy className="size-4" />}
              variant="secondary"
            >
              Copy invitation
            </Button>
          </div>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Action
            appearance="solid"
            onClick={() => onOpenChange(false)}
            shape="rounded"
            size="md"
            variant="primary"
          >
            Done
          </Dialog.Action>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}

export function MeetingsShell({
  accessDetails,
  confirmation,
  currentUserId,
  directory,
  generatedAt,
  pastMeetings,
  personalRoom,
  personalRoomSlug,
  rateLimitMessage,
  scheduleError,
  upcomingMeetings,
}: MeetingsShellProps) {
  const [activeTab, setActiveTab] = useState<MeetingTab>("upcoming");
  const [personalRoomSettingsOpen, setPersonalRoomSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");
  // The schedule dialog owns its own open state behind a trigger, so the empty
  // states reuse that same dialog through a hidden trigger instead of forking
  // a second scheduling surface.
  const scheduleTriggerRef = useRef<HTMLButtonElement | null>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filterMeetings = useMemo(
    () => (meetings: MeetingSummary[]) =>
      meetings.filter((meeting) =>
        !normalizedQuery
        || meeting.title.toLocaleLowerCase().includes(normalizedQuery)
        || meeting.slug.toLocaleLowerCase().includes(normalizedQuery)
        || meeting.invites.some((invite) =>
          `${invite.name ?? ""} ${invite.email}`.toLocaleLowerCase().includes(normalizedQuery),
        ),
      ),
    [normalizedQuery],
  );
  const filteredUpcomingMeetings = filterMeetings(upcomingMeetings);
  const filteredPastMeetings = filterMeetings(pastMeetings);
  const scheduleMeetingAction = {
    label: "Schedule meeting",
    onClick: () => scheduleTriggerRef.current?.click(),
    startIcon: <CalendarPlus className="size-4" />,
  };
  const clearSearchAction = query
    ? { label: "Clear search", onClick: () => setQuery("") }
    : undefined;

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Meetings</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Join, review, and manage your meetings.
            </p>
          </div>
        }
        headerActions={
          <>
            <ScheduleMeetingDialog
              currentUserId={currentUserId}
              directory={directory}
              generatedAt={generatedAt}
              initialOpen={Boolean(scheduleError)}
              scheduleError={scheduleError}
              source="meetings"
              trigger={
                <Button size="sm" startIcon={<CalendarPlus className="size-4" />}>
                  Schedule meeting
                </Button>
              }
            />
            <JoinMeetingDialog
              trigger={
                <Button
                  appearance="outline"
                  size="sm"
                  startIcon={<LinkIcon className="size-4" />}
                  variant="secondary"
                >
                  Join with a link
                </Button>
              }
            />
          </>
        }
        pageTitle="Meetings"
      />

      <ScheduleMeetingDialog
        currentUserId={currentUserId}
        directory={directory}
        generatedAt={generatedAt}
        source="meetings"
        trigger={
          <button
            aria-hidden="true"
            className="sr-only"
            ref={scheduleTriggerRef}
            tabIndex={-1}
            type="button"
          >
            Schedule meeting
          </button>
        }
      />

      <div className="flex min-w-0 flex-col gap-6">
        {rateLimitMessage ? <RateLimitNotice message={rateLimitMessage} /> : null}
        {confirmation ? <ScheduleConfirmationCard meeting={confirmation} /> : null}

        <Card className="bg-primary/[0.04]" padding="md">
          <Card.Content>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Video aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">Personal meeting room</p>
                  <p className="mt-0.5 truncate text-sm text-secondary-foreground" dir="ltr">
                    ID {personalRoomSlug}
                    {personalRoom.requirePasscode && personalRoom.passcode ? (
                      <> &middot; Passcode {personalRoom.passcode}</>
                    ) : null}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <form action={startMeetingNowAction}>
                  <WorkspaceFormFields />
                  <input name="personalRoomSlug" type="hidden" value={personalRoomSlug} />
                  <input name="source" type="hidden" value="meetings" />
                  {/* 44px tall on touch screens (important: the inline style sets 40px). */}
                  <StartMeetingButton
                    className="pointer-coarse:min-h-11!"
                    label="Start"
                    size="sm"
                    style={actionButtonStyle("primary")}
                  />
                </form>
                <Button
                  appearance="outline"
                  onClick={() => {
                    void copyText(
                      buildPersonalRoomInvitation(
                        personalRoomSlug,
                        personalRoom,
                        toShareUrl(`/m/${personalRoomSlug}`),
                      ),
                    ).then(() => {
                      toast.success("Personal meeting room invitation copied", {
                        duration: 1600,
                      });
                    });
                  }}
                  size="sm"
                  startIcon={<LinkIcon className="size-4" />}
                  variant="secondary"
                >
                  Copy invitation
                </Button>
                <Button
                  appearance="ghost"
                  aria-label="Personal meeting room settings"
                  onClick={() => setPersonalRoomSettingsOpen(true)}
                  size="icon-sm"
                  variant="secondary"
                >
                  <Settings2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Card.Content>
        </Card>

        <PersonalRoomSettingsDialog
          onOpenChange={setPersonalRoomSettingsOpen}
          open={personalRoomSettingsOpen}
          personalRoomSlug={personalRoomSlug}
          settings={personalRoom}
        />

        <Tabs
          aria-label="Your meetings"
          onValueChange={(value) => setActiveTab(value as MeetingTab)}
          value={activeTab}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="past">Past</TabsTrigger>
            </TabsList>
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search meetings"
                className="pl-9"
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Search by title, participant, or link"
                value={query}
              />
            </div>
          </div>

          <TabsContent className="mt-4" value="upcoming">
            {filteredUpcomingMeetings.length === 0 ? (
              <EmptyState
                description={query
                  ? "Try a different title, participant, or meeting link."
                  : "Schedule a meeting or join one with a link."}
                illustrationVariant="documents"
                media="illustration"
                primaryAction={scheduleMeetingAction}
                secondaryAction={clearSearchAction}
                title={query ? "No meetings match your search" : "No upcoming meetings"}
              />
            ) : (
              <MeetingsList
                accessDetails={accessDetails}
                activeTab="upcoming"
                currentUserId={currentUserId}
                directory={directory}
                generatedAt={generatedAt}
                meetings={filteredUpcomingMeetings}
              />
            )}
          </TabsContent>

          <TabsContent className="mt-4" value="past">
            {filteredPastMeetings.length === 0 ? (
              <EmptyState
                description="Try a different search, or check back after your next meeting."
                illustrationVariant="box"
                media="illustration"
                primaryAction={scheduleMeetingAction}
                secondaryAction={clearSearchAction}
                title="No past meetings found"
              />
            ) : (
              <MeetingsList
                accessDetails={accessDetails}
                activeTab="past"
                currentUserId={currentUserId}
                directory={directory}
                generatedAt={generatedAt}
                meetings={filteredPastMeetings}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
