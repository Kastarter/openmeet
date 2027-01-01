"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { openAssistantChat } from "@/components/messaging/assistant-chat";
import {
  Button,
  Calendar,
  CalendarActions,
  CalendarContent,
  CalendarHeader,
  CalendarNavigation,
  CalendarSearch,
  CalendarTitle,
  Checkbox,
  DatePickerButton,
  DateTimeRangeField,
  Dialog,
  Disclosure,
  Input,
  PropertyRow,
  SegmentedControl,
  SelectItem,
  SelectPopup,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  TimePicker,
  TimeZonePicker,
  TokenInput,
  type TokenSuggestion,
  cn,
  joinDateTimeLocal,
  scrollToFirstError,
  splitDateTimeLocal,
  toast,
  type CalendarEvent as FoundationCalendarEvent,
  type CalendarViewType,
  type EventColor,
} from "@openmeet/ui";
import {
  AlignLeft,
  Check,
  CircleAlert,
  CircleCheck,
  Clock3,
  ExternalLink,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  MessageSquare,
  RefreshCw,
  Eye,
  Globe,
  Repeat2,
  Share2,
  Sparkles,
  Trash2,
  Type,
  UserRound,
  UsersRound,
  Video,
} from "lucide-react";
import { isValidEmailToken, splitEmailTokens } from "@/lib/invite-ux";
import {
  buildMeetingCreateRequest,
  createMeetingFormDraft,
  MeetingForm,
  MeetingFormValidationError,
  postMeetingCreateRequest,
  resolveWallClockInstant,
  uploadMeetingAttachments,
  type MeetingFormDraft,
  type MeetingFormErrors,
} from "@/components/meeting-form/meeting-form";
import type { CurrentUser } from "@/lib/auth";
import type {
  AttendeeOptionality,
  CalendarAttendeeRsvp,
  CalendarAttendeeStatusSummary,
  CalendarDirectoryUser,
  CalendarFeedEvent,
  CalendarEventPermission,
  CalendarEventRsvpStatus,
  CalendarEventVisibility,
  CalendarMutationScope,
  CalendarRecurrenceFrequency,
  UserFreeBusy,
} from "@/lib/calendar/types";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";
import { displayLocale } from "@/lib/display-locale";
import { useConfirmDialog } from "@/components/confirm-dialog";

/** Foundation's Calendar renders month/week/day; meet keeps its own list view. */
type CalendarDisplayView = CalendarViewType | "list";

const VIEW_OPTIONS: Array<{ label: string; value: CalendarDisplayView }> = [
  { label: "Month", value: "month" },
  { label: "Week", value: "week" },
  { label: "Day", value: "day" },
  { label: "List", value: "list" },
];

const VIEW_ITEMS = Object.fromEntries(
  VIEW_OPTIONS.map((option) => [option.value, option.label]),
);

const AI_PROMPT_CHIPS = [
  "Prepare a brief",
  "Review open actions",
  "Draft talking points",
] as const;

const NO_TEAM_OVERLAY = "none";

interface CalendarWorkspaceProps {
  directory: CalendarDirectoryUser[];
  user: CurrentUser;
}

interface CreateDraft extends MeetingFormDraft {
  makeMeeting: boolean;
}

interface SelectedEvent {
  allDay: boolean;
  attendeeStatusSummary: CalendarAttendeeStatusSummary | null;
  attendees: CalendarAttendeeRsvp[];
  canDelete: boolean;
  canEditSchedule: boolean;
  description: string | null;
  detailsVisibility: "busy" | "full";
  editable: boolean;
  end: Date | null;
  eventId: string;
  id: string;
  isOwner: boolean;
  isRecurring: boolean;
  kind: "calendar" | "legacy-meeting" | "team-busy";
  location: string | null;
  meetingPath: string | null;
  meetingVersion: number | null;
  ownerName: string | null;
  recurrenceInstanceDate: string | null;
  recurrenceRule: string | null;
  seriesEndsAt: string;
  seriesStartsAt: string;
  start: Date | null;
  title: string;
  visibility: string;
  viewerCanRsvp: boolean;
  viewerRsvpStatus: CalendarEventRsvpStatus | null;
}

interface EditDraft {
  allDay: boolean;
  description: string;
  end: string;
  location: string;
  start: string;
  title: string;
}

interface CalendarEventsResponse {
  error?: string;
  events?: CalendarFeedEvent[];
}

interface FreeBusyResponse {
  error?: string;
  users?: UserFreeBusy[];
}

const COPY = {
  addEvent: "Add event",
  attendees: "Attendees",
  allDay: "All day",
  attendeesHint: "Pick a teammate, or type an email and press Enter.",
  busy: "Busy",
  cancel: "Cancel",
  create: "Create event",
  createHeading: "New event",
  createSubtitle: "Add the basics now. You can edit details later.",
  creating: "Creating…",
  delete: "Delete event",
  description: "Description",
  descriptionPlaceholder: "Add a description",
  details: "Event details",
  editShare: "Can edit",
  end: "End",
  eventTitle: "Event title",
  eventTitlePlaceholder: "Event title",
  location: "Location",
  locationPlaceholder: "Add a room or link",
  loadError: "The calendar could not be loaded.",
  makeMeeting: "Add OpenMeet video meeting",
  moreOptions: "More options",
  noTeamOverlay: "No availability overlay",
  owner: "Organizer",
  recurrence: "Repeats",
  retry: "Retry",
  searchEvents: "Search events",
  share: "Explicit sharing",
  shareHint:
    "Colleagues you pick see the details without an invite. Others see a busy block.",
  sharePermission: "Share permission",
  start: "Start",
  teamAvailability: "Team availability",
  timeZone: "Time zone",
  viewShare: "View only",
  visibility: "Visibility",
  visibilityBusy: "Organization: show busy time",
  visibilityDetails: "Organization: show details",
  visibilityPrivate: "Private: owner, attendees, and shares",
  when: "When",
} as const;

type CreateErrorField = "end" | "recurrence" | "start" | null;

const VISIBILITY_SUMMARY: Record<CalendarEventVisibility, string> = {
  org_busy: "Busy to organization",
  org_details: "Details to organization",
  private: "Private",
};

const WEEKDAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
] as const;

/** Shared presentation for the Foundation selects inside the event dialog. */
const FIELD_SELECT_TRIGGER_CLASS = "w-full text-base max-sm:h-11 sm:text-sm";
const FIELD_SELECT_POPUP_CLASS =
  "max-h-72 overflow-y-auto rounded-xl border border-border p-1 shadow-sm";
const FIELD_SELECT_ITEM_CLASS = "rounded-lg text-sm";

const VISIBILITY_OPTIONS: Array<{ label: string; value: CalendarEventVisibility }> = [
  { label: COPY.visibilityPrivate, value: "private" },
  { label: COPY.visibilityBusy, value: "org_busy" },
  { label: COPY.visibilityDetails, value: "org_details" },
];

const SHARE_PERMISSION_OPTIONS: Array<{
  label: string;
  value: CalendarEventPermission;
}> = [
  { label: COPY.viewShare, value: "view" },
  { label: COPY.editShare, value: "edit" },
];

/**
 * Sentinel for "no recurrence": the draft keeps storing "" so the submitted
 * payload is unchanged, but Foundation Select needs a non-empty option value.
 */
const RECURRENCE_FREQ_NONE = "none";

const RECURRENCE_FREQ_OPTIONS: Array<{
  label: string;
  value: CalendarRecurrenceFrequency | typeof RECURRENCE_FREQ_NONE;
}> = [
  { label: "Does not repeat", value: RECURRENCE_FREQ_NONE },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
];

const RECURRENCE_END_OPTIONS: Array<{
  label: string;
  value: "count" | "never" | "until";
}> = [
  { label: "Never", value: "never" },
  { label: "On date", value: "until" },
  { label: "After occurrences", value: "count" },
];

function optionLabel(
  options: ReadonlyArray<{ label: string; value: string }>,
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? "";
}

const RSVP_LABELS: Record<CalendarEventRsvpStatus, string> = {
  accepted: "Accept",
  declined: "Decline",
  tentative: "Tentative",
};

/** The saved response, as a status ("Accepted"), not the button verb ("Accept"). */
const RSVP_STATUS_LABELS: Record<CalendarEventRsvpStatus, string> = {
  accepted: "Accepted",
  declined: "Declined",
  tentative: "Tentative",
};

const LIST_DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  weekday: "long",
});
const LIST_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

function toDateTimeLocal(value: Date) {
  const offset = value.getTimezoneOffset() * 60_000;
  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
}

function startOfDay(value: Date) {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
}

/** Foundation's grid runs Monday-first, matching Connect. */
function startOfWeek(value: Date) {
  const next = startOfDay(value);
  next.setDate(next.getDate() - ((next.getDay() + 6) % 7));
  return next;
}

/**
 * The visible window Foundation renders for a (date, view) pair. Month mirrors
 * `buildCalendarGrid`: the whole month padded out to complete weeks. This is
 * what replaces FullCalendar's `datesSet` as the range-fetch trigger.
 */
function visibleRangeFor(date: Date, view: CalendarViewType) {
  if (view === "day") {
    const start = startOfDay(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { end, start };
  }

  if (view === "week") {
    const start = startOfWeek(date);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { end, start };
  }

  const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
  const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const start = startOfWeek(monthStart);
  const end = startOfWeek(monthEnd);
  end.setDate(end.getDate() + 7);
  return { end, start };
}

function defaultDraft(
  timeZone: string,
  start = new Date(),
  end?: Date,
  allDay = false,
): CreateDraft {
  const roundedStart = new Date(start);

  if (!end) {
    roundedStart.setMinutes(Math.ceil(roundedStart.getMinutes() / 30) * 30, 0, 0);
  }

  const resolvedEnd = end ?? new Date(roundedStart.getTime() + 30 * 60_000);

  return {
    ...createMeetingFormDraft(timeZone, roundedStart, resolvedEnd, allDay),
    makeMeeting: false,
  };
}

async function responseError(response: Response) {
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  return body.error || `Calendar request failed (${response.status}).`;
}

function formatEventDate(
  start: Date | null,
  end: Date | null,
  allDay: boolean,
) {
  if (!start) {
    return "—";
  }

  const locale = displayLocale(false);
  // Same-day events read "Mon, Nov 23 · 1:30 – 2:00 AM", not the date twice.
  if (end && !allDay && start.toDateString() === end.toDateString()) {
    const day = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      weekday: "short",
    }).format(start);
    const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
    return `${day} · ${time.formatRange(start, end)}`;
  }

  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    ...(allDay ? {} : { timeStyle: "short" }),
  });
  const startText = dateFormat.format(start);

  return end ? `${startText} – ${dateFormat.format(end)}` : startText;
}

const RRULE_DAYS: Record<string, string> = {
  FR: "Fri",
  MO: "Mon",
  SA: "Sat",
  SU: "Sun",
  TH: "Thu",
  TU: "Tue",
  WE: "Wed",
};

/** "RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE" -> "Every 2 weeks on Mon, Wed". */
function describeRecurrenceRule(rule: string) {
  const parts = Object.fromEntries(
    rule
      .replace(/^RRULE:/, "")
      .split(";")
      .map((part) => part.split("=") as [string, string]),
  );
  const unit = { DAILY: "day", MONTHLY: "month", WEEKLY: "week", YEARLY: "year" }[
    parts.FREQ as "DAILY" | "MONTHLY" | "WEEKLY" | "YEARLY"
  ];
  if (!unit) return rule;
  const interval = Number(parts.INTERVAL) || 1;
  let text = interval === 1 ? `Every ${unit}` : `Every ${interval} ${unit}s`;
  if (parts.BYDAY) {
    text += ` on ${parts.BYDAY.split(",").map((day: string) => RRULE_DAYS[day] ?? day).join(", ")}`;
  }
  if (parts.UNTIL) {
    const until = new Date(parts.UNTIL);
    if (Number.isFinite(until.getTime())) {
      text += `, until ${new Intl.DateTimeFormat(displayLocale(false), { dateStyle: "medium" }).format(until)}`;
    }
  } else if (parts.COUNT) {
    text += `, ${parts.COUNT} times`;
  }
  return text;
}

function formatTimeRange(start: Date | null, end: Date | null, allDay: boolean) {
  if (!start) {
    return "—";
  }
  if (allDay) {
    return "All day";
  }

  return end
    ? `${LIST_TIME_FORMAT.format(start)} – ${LIST_TIME_FORMAT.format(end)}`
    : LIST_TIME_FORMAT.format(start);
}

/**
 * Redacted events keep Foundation's neutral colour so a private block can never
 * be mistaken for a detailed one; the server already strips their titles.
 */
function eventColorFor(feed: CalendarFeedEvent): EventColor {
  if (feed.extendedProps.kind === "team-busy") {
    return "gray";
  }
  if (feed.extendedProps.detailsVisibility === "busy") {
    return "gray";
  }
  if (feed.extendedProps.meetingPath) {
    return "brand";
  }
  if (feed.extendedProps.kind === "legacy-meeting") {
    return "blue";
  }
  if (feed.extendedProps.isOwner) {
    return "purple";
  }
  return "orange";
}

function toFoundationEvent(feed: CalendarFeedEvent): FoundationCalendarEvent {
  const redacted = feed.extendedProps.detailsVisibility === "busy";

  return {
    allDay: feed.allDay,
    // Details stay off redacted blocks; only the busy window is exposed.
    attendees: redacted
      ? undefined
      : feed.extendedProps.attendees.map((attendee) => ({
          name: attendee.name ?? attendee.email,
          status:
            attendee.rsvpStatus === "accepted"
              ? ("yes" as const)
              : attendee.rsvpStatus === "declined"
                ? ("no" as const)
                : ("awaiting" as const),
        })),
    color: eventColorFor(feed),
    description: redacted ? undefined : (feed.extendedProps.description ?? undefined),
    end: feed.end,
    id: feed.id,
    location: redacted ? undefined : (feed.extendedProps.location ?? undefined),
    start: feed.start,
    title: feed.title,
  };
}

function teamBusyFeedEvent(
  ownerId: string,
  ownerName: string | null,
  index: number,
  block: { allDay: boolean; end: string; start: string },
  busyLabel: string,
): CalendarFeedEvent {
  const id = `team-busy:${ownerId}:${index}:${block.start}`;

  return {
    allDay: block.allDay,
    editable: false,
    end: block.end,
    extendedProps: {
      attendeeStatusSummary: null,
      attendees: [],
      description: null,
      detailsVisibility: "busy",
      eventId: id,
      isOwner: false,
      isRecurring: false,
      kind: "team-busy",
      location: null,
      meetingId: null,
      meetingPath: null,
      meetingVersion: null,
      ownerEmail: null,
      ownerId,
      ownerName,
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInstanceDate: null,
      recurrenceInterval: 1,
      recurrenceRule: null,
      recurrenceUntil: null,
      seriesEndsAt: block.end,
      seriesStartsAt: block.start,
      visibility: "private-busy",
      viewerCanDelete: false,
      viewerCanEdit: false,
      viewerCanEditSchedule: false,
      viewerCanRsvp: false,
      viewerRsvpStatus: null,
    },
    id,
    start: block.start,
    title: `${ownerName ?? COPY.teamAvailability}: ${busyLabel}`,
  };
}

function selectedFromFeed(feed: CalendarFeedEvent): SelectedEvent {
  const props = feed.extendedProps;
  const start = new Date(feed.start);
  const end = new Date(feed.end);

  return {
    allDay: feed.allDay,
    attendeeStatusSummary: props.attendeeStatusSummary ?? null,
    attendees: props.attendees ?? [],
    canDelete: props.viewerCanDelete ?? false,
    canEditSchedule: props.viewerCanEditSchedule ?? false,
    description: props.description ?? null,
    detailsVisibility: props.detailsVisibility ?? "busy",
    editable: props.viewerCanEdit ?? feed.editable ?? false,
    end: Number.isFinite(end.getTime()) ? end : null,
    eventId: props.eventId ?? feed.id,
    id: feed.id,
    isOwner: props.isOwner ?? false,
    isRecurring: props.isRecurring ?? false,
    kind: props.kind ?? "calendar",
    location: props.location ?? null,
    meetingPath: props.meetingPath ?? null,
    meetingVersion: props.meetingVersion ?? null,
    ownerName: props.ownerName ?? null,
    recurrenceInstanceDate: props.recurrenceInstanceDate ?? null,
    recurrenceRule: props.recurrenceRule ?? null,
    seriesEndsAt: props.seriesEndsAt,
    seriesStartsAt: props.seriesStartsAt,
    start: Number.isFinite(start.getTime()) ? start : null,
    title: feed.title,
    visibility: props.visibility ?? "private",
    viewerCanRsvp: props.viewerCanRsvp ?? false,
    viewerRsvpStatus: props.viewerRsvpStatus ?? null,
  };
}

function editableDraft(selected: SelectedEvent): EditDraft | null {
  if (!selected.start || !selected.end) {
    return null;
  }

  return {
    allDay: selected.allDay,
    description: selected.description ?? "",
    end: toDateTimeLocal(selected.end),
    location: selected.location ?? "",
    start: toDateTimeLocal(selected.start),
    title: selected.title,
  };
}

export function CalendarWorkspace({ directory, user }: CalendarWorkspaceProps) {
  const router = useRouter();
  const [confirmAction, confirmDialog] = useConfirmDialog();
  const browserTimeZone = useBrowserTimeZone();
  const [feedEvents, setFeedEvents] = useState<CalendarFeedEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [displayView, setDisplayView] = useState<CalendarDisplayView>("week");
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createErrorField, setCreateErrorField] = useState<CreateErrorField>(null);
  const createFormRef = useRef<HTMLFormElement>(null);
  // Element to focus again when the create dialog closes (it opens from plain buttons and the grid).
  const createReturnFocusRef = useRef<HTMLElement | null>(null);
  const eventTitleRef = useRef<HTMLHeadingElement>(null);
  const [editTimeError, setEditTimeError] = useState<string | null>(null);
  const [meetingFormErrors, setMeetingFormErrors] = useState<MeetingFormErrors>({});
  const [creating, setCreating] = useState(false);
  const [deleteScope, setDeleteScope] = useState<CalendarMutationScope>("occurrence");
  const [deleting, setDeleting] = useState(false);
  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);
  const [editScope, setEditScope] = useState<CalendarMutationScope>("occurrence");
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastLoadedAt, setLastLoadedAt] = useState<Date | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [rsvpSaving, setRsvpSaving] = useState<CalendarEventRsvpStatus | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent | null>(null);
  const [teamUserId, setTeamUserId] = useState(NO_TEAM_OVERLAY);

  const teamMembers = useMemo(
    () => directory.filter((member) => member.id !== user.id),
    [directory, user.id],
  );
  const selectedTeamMember = teamMembers.find((member) => member.id === teamUserId);
  const selectedTeamMemberName = selectedTeamMember?.name ?? null;

  /** "More options" opens on its own while sharing or visibility differ from the defaults. */
  const createOptionsChanged = Boolean(
    createDraft &&
      (createDraft.visibility !== "private" ||
        createDraft.shareUserIds.length > 0 ||
        createDraft.sharePermission !== "view"),
  );
  // Only non-default values: a fresh dialog shows no summary.
  const createOptionsSummary = createDraft
    ? [
        createDraft.visibility === "private" ? null : VISIBILITY_SUMMARY[createDraft.visibility],
        createDraft.shareUserIds.length > 0
          ? `Shared with ${createDraft.shareUserIds.length}`
          : null,
      ]
        .filter(Boolean)
        .join(", ")
    : undefined;

  // Bring the first inline error into view after a failed submit.
  useEffect(() => {
    if (!createError && Object.keys(meetingFormErrors).length === 0) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      scrollToFirstError(createFormRef.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [createError, createErrorField, meetingFormErrors]);

  /** Foundation only knows month/week/day; list borrows the week window. */
  const foundationView: CalendarViewType =
    displayView === "list" ? "week" : displayView;

  const visibleRange = useMemo(
    () => visibleRangeFor(selectedDate, foundationView),
    [foundationView, selectedDate],
  );
  const rangeStartIso = visibleRange.start.toISOString();
  const rangeEndIso = visibleRange.end.toISOString();

  const refetch = useCallback(() => {
    setLoading(true);
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    window.addEventListener("openmeet-calendar-refresh", refetch);
    return () => window.removeEventListener("openmeet-calendar-refresh", refetch);
  }, [refetch]);

  // Range-scoped, abortable loading. Navigating or switching view changes the
  // ISO range strings, which aborts the in-flight request and starts a new one.
  useEffect(() => {
    const controller = new AbortController();

    void (async () => {
      try {
        const params = new URLSearchParams({ end: rangeEndIso, start: rangeStartIso });
        const eventRequest = workspaceFetch(`/api/calendar/events?${params}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        const freeBusyRequest =
          teamUserId && teamUserId !== NO_TEAM_OVERLAY
            ? workspaceFetch(
                `/api/calendar/free-busy?${new URLSearchParams({
                  end: rangeEndIso,
                  start: rangeStartIso,
                  userId: teamUserId,
                })}`,
                {
                  cache: "no-store",
                  headers: { Accept: "application/json" },
                  signal: controller.signal,
                },
              )
            : Promise.resolve(null);
        const [eventResponse, freeBusyResponse] = await Promise.all([
          eventRequest,
          freeBusyRequest,
        ]);

        if (!eventResponse.ok) {
          throw new Error(await responseError(eventResponse));
        }

        if (freeBusyResponse && !freeBusyResponse.ok) {
          throw new Error(await responseError(freeBusyResponse));
        }

        const eventBody = (await eventResponse.json()) as CalendarEventsResponse;
        const freeBusyBody = freeBusyResponse
          ? ((await freeBusyResponse.json()) as FreeBusyResponse)
          : null;
        const teamBusyEvents =
          freeBusyBody?.users?.flatMap((entry) =>
            entry.busy.map((block, index) =>
              teamBusyFeedEvent(
                entry.userId,
                selectedTeamMemberName,
                index,
                block,
                COPY.busy,
              ),
            ),
          ) ?? [];

        // One stable array for the whole surface: Foundation reads a controlled
        // `events` prop, so an async event source can never race a remount.
        setFeedEvents([...(eventBody.events ?? []), ...teamBusyEvents]);
        setFetchError(null);
        setLastLoadedAt(new Date());
        setLoading(false);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const failure = error instanceof Error ? error : new Error(COPY.loadError);
        setFetchError(failure.message);
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [
    rangeEndIso,
    rangeStartIso,
    refreshVersion,
    selectedTeamMemberName,
    teamUserId,
  ]);

  const feedById = useMemo(
    () => new Map(feedEvents.map((feed) => [feed.id, feed])),
    [feedEvents],
  );

  const filteredFeedEvents = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) {
      return feedEvents;
    }

    return feedEvents.filter((feed) => feed.title.toLowerCase().includes(needle));
  }, [feedEvents, searchQuery]);

  const calendarEvents = useMemo(
    () => filteredFeedEvents.map(toFoundationEvent),
    [filteredFeedEvents],
  );

  const listGroups = useMemo(() => {
    if (displayView !== "list") {
      return [];
    }

    const startMs = visibleRange.start.getTime();
    const endMs = visibleRange.end.getTime();
    const groups = new Map<string, { date: Date; events: CalendarFeedEvent[] }>();

    for (const feed of filteredFeedEvents) {
      const start = new Date(feed.start);
      if (
        !Number.isFinite(start.getTime()) ||
        start.getTime() >= endMs ||
        new Date(feed.end).getTime() <= startMs
      ) {
        continue;
      }

      const dayStart = startOfDay(start < visibleRange.start ? visibleRange.start : start);
      const key = dayStart.toISOString();
      const group = groups.get(key);
      if (group) {
        group.events.push(feed);
      } else {
        groups.set(key, { date: dayStart, events: [feed] });
      }
    }

    return Array.from(groups.values())
      .sort((left, right) => left.date.getTime() - right.date.getTime())
      .map((group) => ({
        ...group,
        events: group.events.sort(
          (left, right) => Date.parse(left.start) - Date.parse(right.start),
        ),
      }));
  }, [displayView, filteredFeedEvents, visibleRange.end, visibleRange.start]);

  function clearCreateErrors() {
    setCreateError(null);
    setCreateErrorField(null);
    setMeetingFormErrors({});
  }

  /** Shows a create error inline under the field it belongs to, or in the form banner. */
  function failCreate(message: string, field: CreateErrorField = null) {
    setCreateError(message);
    setCreateErrorField(field);
  }

  function openCreate(info?: { allDay?: boolean; end: Date; start: Date }) {
    const active = document.activeElement;
    createReturnFocusRef.current =
      active instanceof HTMLElement && active !== document.body ? active : null;
    clearCreateErrors();
    setCreateDraft(
      info
        ? defaultDraft(browserTimeZone, info.start, info.end, info.allDay ?? false)
        : defaultDraft(browserTimeZone),
    );
  }

  async function createEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!createDraft || creating) {
      return;
    }

    clearCreateErrors();

    if (createDraft.makeMeeting) {
      let request;
      try {
        request = buildMeetingCreateRequest(createDraft);
      } catch (error) {
        if (error instanceof MeetingFormValidationError) {
          setMeetingFormErrors({ [error.field]: error.message });
        } else {
          setMeetingFormErrors({ form: "Review the meeting details and try again." });
        }
        return;
      }

      setCreating(true);
      try {
        const result = await postMeetingCreateRequest(request);
        if (!result.meetingSlug) {
          throw new Error("Calendar response did not include the scheduled meeting.");
        }

        if (createDraft.attachmentFiles.length > 0) {
          if (!result.meetingId) {
            throw new Error("Calendar response did not include the scheduled meeting.");
          }

          try {
            const uploadedCount = await uploadMeetingAttachments(
              result.meetingId,
              createDraft.attachmentFiles,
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

        setCreateDraft(null);
        refetch();
        toast.success("Event and meeting created; invites are queued.");
      } catch (error) {
        setMeetingFormErrors({
          form: error instanceof Error ? error.message : "Calendar request failed.",
        });
      } finally {
        setCreating(false);
      }
      return;
    }

    let startsAt: string;
    let endsAt: string;
    try {
      startsAt = resolveWallClockInstant(
        createDraft.start,
        createDraft.scheduledTimeZone,
      );
    } catch {
      failCreate(
        "Choose a valid start in this time zone. Times skipped or repeated by daylight saving time are not supported.",
        "start",
      );
      return;
    }
    try {
      endsAt = resolveWallClockInstant(
        createDraft.end,
        createDraft.scheduledTimeZone,
      );
    } catch {
      failCreate(
        "Choose a valid end in this time zone. Times skipped or repeated by daylight saving time are not supported.",
        "end",
      );
      return;
    }

    if (Date.parse(endsAt) <= Date.parse(startsAt)) {
      failCreate("End must be after start.", "end");
      return;
    }

    const recurrenceInterval = Number(createDraft.recurrenceInterval);
    const recurrenceCount = Number(createDraft.recurrenceCount);
    let recurrenceUntil: string | null = null;
    if (createDraft.recurrenceFreq && createDraft.recurrenceEndMode === "until") {
      try {
        recurrenceUntil = resolveWallClockInstant(
          createDraft.recurrenceUntil,
          createDraft.scheduledTimeZone,
        );
      } catch {
        failCreate(
          "Choose a valid recurrence end date in the selected time zone.",
          "recurrence",
        );
        return;
      }
    }

    if (
      createDraft.recurrenceFreq &&
      (!Number.isInteger(recurrenceInterval) || recurrenceInterval < 1)
    ) {
      failCreate("Recurrence interval must be a whole number of at least 1.", "recurrence");
      return;
    }
    if (
      createDraft.recurrenceFreq === "weekly" &&
      createDraft.recurrenceByWeekday.length === 0
    ) {
      failCreate("Choose at least one weekday for a weekly event.", "recurrence");
      return;
    }
    if (
      createDraft.recurrenceFreq &&
      createDraft.recurrenceEndMode === "count" &&
      (!Number.isInteger(recurrenceCount) || recurrenceCount < 1)
    ) {
      failCreate("Occurrence count must be a whole number of at least 1.", "recurrence");
      return;
    }

    setCreating(true);
    try {
      const response = await workspaceFetch("/api/calendar/events", {
        body: JSON.stringify({
          allDay: createDraft.allDay,
          attendeeEmails: createDraft.attendeeEmails,
          description: createDraft.description,
          endsAt,
          location: createDraft.location,
          optionalAttendeeEmails: createDraft.optionalAttendeeEmails,
          makeMeeting: false,
          recurrenceByWeekday:
            createDraft.recurrenceFreq === "weekly"
              ? createDraft.recurrenceByWeekday
              : null,
          recurrenceCount:
            createDraft.recurrenceFreq && createDraft.recurrenceEndMode === "count"
              ? recurrenceCount
              : null,
          recurrenceFreq: createDraft.recurrenceFreq || null,
          recurrenceInterval: createDraft.recurrenceFreq ? recurrenceInterval : 1,
          recurrenceUntil,
          scheduledTimeZone: createDraft.scheduledTimeZone,
          shares: createDraft.shareUserIds.map((userId) => ({
            permission: createDraft.sharePermission,
            userId,
          })),
          startsAt,
          title: createDraft.title,
          visibility: createDraft.visibility,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      const created = (await response.json()) as {
        event?: { eventId?: unknown };
      };
      if (typeof created.event?.eventId !== "string") {
        throw new Error("Calendar response did not include the created event.");
      }

      setCreateDraft(null);
      refetch();
      toast.success("Event created.");
    } catch (error) {
      failCreate(error instanceof Error ? error.message : "Calendar request failed.");
    } finally {
      setCreating(false);
    }
  }

  /**
   * Optimistic reschedule with a genuine snap-back: Foundation renders our
   * controlled array, so restoring the previous array on a 403 puts the block
   * back exactly where it started.
   */
  async function persistMovedEvent(eventId: string, start: Date, end: Date) {
    const feed = feedById.get(eventId);
    if (!feed) {
      return;
    }

    const props = feed.extendedProps;
    if (props.kind !== "calendar" || !props.viewerCanEditSchedule) {
      toast.error("You cannot reschedule this event.");
      return;
    }

    const snapshot = feedEvents;
    const nextStart = start.toISOString();
    const nextEnd = end.toISOString();
    setFeedEvents((current) =>
      current.map((candidate) =>
        candidate.id === eventId
          ? { ...candidate, end: nextEnd, start: nextStart }
          : candidate,
      ),
    );

    const isOccurrence = props.isRecurring && Boolean(props.recurrenceInstanceDate);
    try {
      const response = await workspaceFetch(
        `/api/calendar/events/${encodeURIComponent(props.eventId)}`,
        {
          body: JSON.stringify({
            allDay: feed.allDay,
            endsAt: nextEnd,
            expectedMeetingVersion:
              props.meetingId && props.meetingVersion !== null
                ? props.meetingVersion
                : undefined,
            recurrenceInstanceDate: isOccurrence ? props.recurrenceInstanceDate : null,
            scope: isOccurrence ? "occurrence" : "series",
            startsAt: nextStart,
          }),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      toast.success(
        isOccurrence ? "This occurrence was rescheduled." : "Event time updated.",
      );
      refetch();
    } catch (error) {
      setFeedEvents(snapshot);
      toast.error(
        error instanceof Error ? error.message : "The event could not be moved.",
      );
    }
  }

  async function deleteSelectedEvent() {
    if (!selectedEvent?.canDelete || deleting) {
      return;
    }

    const onlyOccurrence = selectedEvent.isRecurring && deleteScope === "occurrence";
    if (
      !(await confirmAction(
        onlyOccurrence
          ? {
              cancelLabel: "Keep it",
              confirmLabel: "Cancel occurrence",
              destructive: true,
              title: `Cancel only this occurrence of “${selectedEvent.title}”?`,
            }
          : {
              cancelLabel: "Keep it",
              confirmLabel: "Delete event",
              description: "A linked future meeting will be cancelled and its attendees notified.",
              destructive: true,
              title: `Delete “${selectedEvent.title}”?`,
            },
      ))
    ) {
      return;
    }

    setDeleting(true);
    try {
      const params = new URLSearchParams({
        scope: selectedEvent.isRecurring ? deleteScope : "series",
      });
      if (
        selectedEvent.isRecurring &&
        deleteScope === "occurrence" &&
        selectedEvent.recurrenceInstanceDate
      ) {
        params.set("recurrenceInstanceDate", selectedEvent.recurrenceInstanceDate);
      }
      const response = await workspaceFetch(
        `/api/calendar/events/${encodeURIComponent(selectedEvent.eventId)}?${params}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      setSelectedEvent(null);
      refetch();
      toast.success(
        selectedEvent.isRecurring && deleteScope === "occurrence"
          ? "This occurrence was cancelled."
          : "Event deleted.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The event could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function openEventDetails(eventId: string) {
    const feed = feedById.get(eventId);
    if (!feed) {
      return;
    }

    const selected = selectedFromFeed(feed);
    const defaultScope = selected.isRecurring ? "occurrence" : "series";
    setDeleteScope(defaultScope);
    setEditScope(defaultScope);
    setEditDraft(
      selected.editable && selected.kind === "calendar" ? editableDraft(selected) : null,
    );
    setEditTimeError(null);
    setSelectedEvent(selected);
  }

  async function saveSelectedEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedEvent || !editDraft || savingEdit) {
      return;
    }

    let startsAt: Date | null = null;
    let endsAt: Date | null = null;
    if (selectedEvent.canEditSchedule) {
      const editedStart = new Date(editDraft.start);
      const editedEnd = new Date(editDraft.end);
      if (
        !Number.isFinite(editedStart.getTime()) ||
        !Number.isFinite(editedEnd.getTime()) ||
        editedEnd.getTime() <= editedStart.getTime()
      ) {
        const form = event.currentTarget;
        setEditTimeError("End must be after start.");
        // Wait for the error to render, then bring it into view.
        requestAnimationFrame(() => scrollToFirstError(form));
        return;
      }
      setEditTimeError(null);

      startsAt = editedStart;
      endsAt = editedEnd;
      if (
        selectedEvent.isRecurring &&
        editScope === "series" &&
        selectedEvent.start &&
        selectedEvent.end
      ) {
        const seriesStart = new Date(selectedEvent.seriesStartsAt);
        const seriesEnd = new Date(selectedEvent.seriesEndsAt);
        startsAt = new Date(
          seriesStart.getTime() + editedStart.getTime() - selectedEvent.start.getTime(),
        );
        endsAt = new Date(
          seriesEnd.getTime() + editedEnd.getTime() - selectedEvent.end.getTime(),
        );
      }
    }

    setSavingEdit(true);
    try {
      const scope = selectedEvent.canEditSchedule && selectedEvent.isRecurring
        ? editScope
        : "series";
      const body = selectedEvent.canEditSchedule
        ? {
            allDay: editDraft.allDay,
            description: editDraft.description,
            endsAt: endsAt!.toISOString(),
            expectedMeetingVersion:
              selectedEvent.meetingVersion !== null
                ? selectedEvent.meetingVersion
                : undefined,
            location: editDraft.location,
            recurrenceInstanceDate:
              scope === "occurrence" ? selectedEvent.recurrenceInstanceDate : null,
            scope,
            startsAt: startsAt!.toISOString(),
            title: editDraft.title,
          }
        : {
            description: editDraft.description,
            location: editDraft.location,
            recurrenceInstanceDate: null,
            scope: "series",
          };
      const response = await workspaceFetch(
        `/api/calendar/events/${encodeURIComponent(selectedEvent.eventId)}`,
        {
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      setSelectedEvent(null);
      setEditDraft(null);
      refetch();
      toast.success(
        !selectedEvent.canEditSchedule
          ? "Calendar details updated."
          : !selectedEvent.isRecurring
            ? "Event updated."
            : scope === "occurrence"
              ? "This occurrence was updated."
              : "Series updated.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "The event could not be updated.",
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function updateRsvp(rsvpStatus: CalendarEventRsvpStatus) {
    if (!selectedEvent?.viewerCanRsvp || rsvpSaving) {
      return;
    }

    setRsvpSaving(rsvpStatus);
    try {
      const response = await workspaceFetch(
        `/api/calendar/events/${encodeURIComponent(selectedEvent.eventId)}/rsvp`,
        {
          body: JSON.stringify({ rsvpStatus }),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      setSelectedEvent((current) =>
        current ? { ...current, viewerRsvpStatus: rsvpStatus } : current,
      );
      refetch();
      toast.success(`Response saved: ${RSVP_STATUS_LABELS[rsvpStatus]}.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Your response could not be saved.",
      );
    } finally {
      setRsvpSaving(null);
    }
  }

  /** Chips open the real OpenMeet AI assistant with a prompt about this event. */
  function openAssistantPrompt(prompt: string, event: SelectedEvent) {
    const when = event.start
      ? new Intl.DateTimeFormat(displayLocale(false), {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(event.start)
      : "an upcoming slot";
    const request = `${prompt} for my calendar event “${event.title}” on ${when}.`;
    setSelectedEvent(null);
    void openAssistantChat(request, "draft")
      .then((path) => router.push(path))
      .catch((error) => {
        toast.error(error instanceof Error ? error.message : "OpenMeet AI could not open a chat.");
      });
  }

  const syncLabel = lastLoadedAt
    ? `Last refreshed ${LIST_TIME_FORMAT.format(lastLoadedAt)}`
    : loading
      ? "Loading events…"
      : "Not loaded yet";

  return (
    <div className="portal-connect-calendar-workspace flex h-full min-h-0 flex-col" dir="ltr" lang="en">
      {confirmDialog}
      {/* Sync strip: OpenMeet has no external calendar connector, so this
          reports the real Prisma-backed feed instead of claiming Outlook sync. */}
      <div className="portal-connect-calendar-live-strip flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-background px-4 py-2 sm:px-6">
        <div className="portal-connect-calendar-live-status flex items-center gap-2 text-sm">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
            <RefreshCw
              aria-hidden="true"
              className={cn("size-3.5", loading && "animate-spin")}
            />
          </span>
          <span className="font-medium text-foreground">
            Synced with OpenMeet calendar
          </span>
          {/* No "Outlook sync is not configured" notice: unbuilt features stay quiet. */}
          <span className="text-muted-foreground max-sm:hidden">&middot; {syncLabel}</span>
        </div>
        <Button
          appearance="ghost"
          className="portal-connect-calendar-refresh"
          disabled={loading}
          onClick={refetch}
          size="sm"
          variant="secondary"
        >
          {loading ? "Syncing…" : "Sync now"}
        </Button>
      </div>

      {fetchError ? (
        <div
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-destructive/5 px-4 py-2 text-sm text-destructive sm:px-6"
          role="alert"
        >
          <span>{fetchError}</span>
          <Button
            appearance="outline"
            onClick={refetch}
            size="sm"
            startIcon={<RefreshCw className="size-4" />}
            variant="secondary"
          >
            {COPY.retry}
          </Button>
        </div>
      ) : null}

      <Calendar
        className="calendar-panel flex min-h-0 flex-1 flex-col border-0"
        events={calendarEvents}
        onDateSelect={setSelectedDate}
        onViewChange={(view) => setDisplayView(view)}
        selectedDate={selectedDate}
        view={foundationView}
        weekStartsOn={1}
      >
        <CalendarHeader>
          <div className="flex w-full items-start justify-between gap-3">
            <CalendarTitle />
          </div>
          <div className="flex w-full flex-col gap-3 @[768px]:flex-row @[768px]:items-center @[768px]:gap-9">
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <SelectRoot
                items={VIEW_ITEMS}
                onValueChange={(value) => setDisplayView(value as CalendarDisplayView)}
                value={displayView}
              >
                <SelectTrigger
                  aria-label="Calendar view"
                  className="h-9 w-auto min-w-[72px] rounded-xl border-border bg-transparent px-3 text-sm font-medium text-foreground shadow-none"
                  shape="rounded"
                  size="sm"
                >
                  <SelectValue>
                    {VIEW_OPTIONS.find((option) => option.value === displayView)?.label ??
                      "Week"}
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup
                  align="start"
                  className="min-w-[100px] rounded-xl border border-border p-1 shadow-sm"
                  sideOffset={4}
                >
                  {VIEW_OPTIONS.map((option) => (
                    <SelectItem
                      className="rounded-lg text-sm font-medium"
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </SelectRoot>
              <CalendarNavigation />
              {teamMembers.length > 0 ? (
                <SelectRoot onValueChange={setTeamUserId} value={teamUserId}>
                  <SelectTrigger
                    aria-label={COPY.teamAvailability}
                    className="h-9 w-auto min-w-[160px] max-w-[15rem] rounded-xl border-border bg-transparent px-3 text-sm font-medium text-foreground shadow-none"
                    shape="rounded"
                    size="sm"
                  >
                    <SelectValue>
                      {selectedTeamMember?.name ?? COPY.teamAvailability}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup
                    align="start"
                    className="max-h-72 min-w-[220px] overflow-y-auto rounded-xl border border-border p-1 shadow-sm"
                    sideOffset={4}
                  >
                    <SelectItem
                      className="rounded-lg text-sm font-medium"
                      value={NO_TEAM_OVERLAY}
                    >
                      {COPY.noTeamOverlay}
                    </SelectItem>
                    {teamMembers.map((member) => (
                      <SelectItem
                        className="rounded-lg text-sm font-medium"
                        key={member.id}
                        value={member.id}
                      >
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </SelectRoot>
              ) : null}
            </div>
            <div className="flex w-full min-w-0 items-center gap-3 @[768px]:ms-auto @[768px]:justify-end">
              <CalendarSearch
                onChange={setSearchQuery}
                placeholder={COPY.searchEvents}
                value={searchQuery}
              />
              <CalendarActions className="shrink-0" onAddEvent={() => openCreate()} />
            </div>
          </div>
        </CalendarHeader>

        {displayView === "list" ? (
          <section
            aria-label="List calendar view"
            className="min-h-0 flex-1 overflow-y-auto"
            data-slot="calendar-content"
          >
            {listGroups.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground sm:px-6">
                No events in this week.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {listGroups.map((group) => (
                  <li key={group.date.toISOString()}>
                    <p className="bg-surface-1 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:px-6">
                      {LIST_DAY_FORMAT.format(group.date)}
                    </p>
                    <ul className="divide-y divide-border-subtle">
                      {group.events.map((feed) => (
                        <li key={feed.id}>
                          <button
                            className="flex w-full min-h-11 items-center gap-3 px-4 py-3 text-start hover:bg-accent sm:px-6"
                            onClick={() => openEventDetails(feed.id)}
                            type="button"
                          >
                            <span className="w-32 shrink-0 text-xs font-medium text-muted-foreground">
                              {formatTimeRange(
                                new Date(feed.start),
                                new Date(feed.end),
                                feed.allDay,
                              )}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                              {feed.title}
                            </span>
                            {feed.extendedProps.detailsVisibility === "busy" ? (
                              <LockKeyhole
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground"
                              />
                            ) : null}
                            {feed.extendedProps.meetingPath ? (
                              <Video
                                aria-hidden="true"
                                className="size-4 shrink-0 text-primary"
                              />
                            ) : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <CalendarContent
            autoScrollToNow
            onEventClick={(event) => openEventDetails(event.id)}
            onEventCreate={(info) =>
              openCreate({ allDay: info.allDay, end: info.end, start: info.start })
            }
            onEventDelete={(event) => openEventDetails(event.id)}
            onEventDrag={(info) =>
              void persistMovedEvent(info.event.id, info.start, info.end)
            }
            onEventEdit={(event) => openEventDetails(event.id)}
            onEventResize={(info) =>
              void persistMovedEvent(info.event.id, info.start, info.end)
            }
            showCurrentTimeMarker
            snapInterval={15}
          />
        )}
      </Calendar>

      <Dialog
        open={createDraft !== null}
        onOpenChange={(open) => {
          if (!open && !creating) {
            setCreateDraft(null);
          }
        }}
      >
        <Dialog.Popup
          finalFocus={() =>
            createReturnFocusRef.current?.isConnected ? createReturnFocusRef.current : true
          }
          layout="sectioned"
          size="form"
        >
          {createDraft ? (
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(event) => void createEvent(event)}
              ref={createFormRef}
            >
              <Dialog.Header>
                <Dialog.HeaderContent>
                  <Dialog.Title>{COPY.createHeading}</Dialog.Title>
                  <Dialog.Description>{COPY.createSubtitle}</Dialog.Description>
                </Dialog.HeaderContent>
              </Dialog.Header>
              <Dialog.Body className="gap-0">

                {createDraft.makeMeeting ? (
                  <div className="min-w-0">
                    <MeetingForm
                      afterTitle={
                        <MakeMeetingRow
                          checked={createDraft.makeMeeting}
                          disabled={creating}
                          onCheckedChange={(makeMeeting) => {
                            setCreateDraft({ ...createDraft, makeMeeting });
                            clearCreateErrors();
                          }}
                        />
                      }
                      currentUserId={user.id}
                      directory={directory}
                      disabled={creating}
                      draft={createDraft}
                      errors={meetingFormErrors}
                      idPrefix="calendar-meeting"
                      onChange={(meetingDraft) => {
                        setCreateDraft({ ...createDraft, ...meetingDraft });
                        setMeetingFormErrors({});
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <Input
                      appearance="headline"
                      aria-label={COPY.eventTitle}
                      className="min-h-11"
                      autoFocus
                      disabled={creating}
                      maxLength={200}
                      onChange={(event) =>
                        setCreateDraft({ ...createDraft, title: event.target.value })
                      }
                      placeholder={COPY.eventTitlePlaceholder}
                      required
                      value={createDraft.title}
                    />

                    <div className="mt-2 flex flex-col">
                      <MakeMeetingRow
                        checked={createDraft.makeMeeting}
                        disabled={creating}
                        onCheckedChange={(makeMeeting) => {
                          setCreateDraft({ ...createDraft, makeMeeting });
                          clearCreateErrors();
                        }}
                      />
                      <PropertyRow
                        controlId={false}
                        error={
                          createErrorField === "start" || createErrorField === "end"
                            ? createError
                            : undefined
                        }
                        icon={<Clock3 />}
                        label={COPY.when}
                      >
                        {(controlProps) => (
                          <DateTimeRangeField
                            accessory={
                              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted-foreground sm:min-h-9">
                                <Switch
                                  checked={createDraft.allDay}
                                  disabled={creating}
                                  onCheckedChange={(allDay) =>
                                    setCreateDraft({ ...createDraft, allDay })
                                  }
                                  size="sm"
                                />
                                {COPY.allDay}
                              </label>
                            }
                            allDay={createDraft.allDay}
                            describedBy={controlProps["aria-describedby"]}
                            disabled={creating}
                            endInvalid={createErrorField === "end"}
                            locale={displayLocale(false)}
                            onChange={({ start, end }) => {
                              setCreateDraft({ ...createDraft, end, start });
                              if (createErrorField === "start" || createErrorField === "end") {
                                clearCreateErrors();
                              }
                            }}
                            startInvalid={createErrorField === "start"}
                            value={{ end: createDraft.end, start: createDraft.start }}
                          />
                        )}
                      </PropertyRow>

                      <PropertyRow icon={<Globe />} label={COPY.timeZone}>
                        {(controlProps) => (
                          <TimeZonePicker
                            {...controlProps}
                            aria-label={COPY.timeZone}
                            disabled={creating}
                            onChange={(scheduledTimeZone) =>
                              setCreateDraft({ ...createDraft, scheduledTimeZone })
                            }
                            referenceDate={wallClockDate(createDraft.start)}
                            value={createDraft.scheduledTimeZone}
                          />
                        )}
                      </PropertyRow>

                      <RecurrenceRow
                        disabled={creating}
                        draft={createDraft}
                        error={createErrorField === "recurrence" ? createError : undefined}
                        onChange={(patch) => {
                          setCreateDraft({ ...createDraft, ...patch });
                          if (createErrorField === "recurrence") {
                            clearCreateErrors();
                          }
                        }}
                      />

                      <PropertyRow
                        description={COPY.attendeesHint}
                        icon={<UsersRound />}
                        label={COPY.attendees}
                      >
                        {(controlProps) => (
                          <AttendeeTokens
                            describedBy={controlProps["aria-describedby"]}
                            disabled={creating}
                            id={controlProps.id}
                            onChange={(attendeeEmails, optionalAttendeeEmails) =>
                              setCreateDraft({
                                ...createDraft,
                                attendeeEmails,
                                optionalAttendeeEmails,
                              })
                            }
                            optionalEmails={createDraft.optionalAttendeeEmails}
                            suggestions={teamMembers.map((member) => ({
                              description: member.email,
                              label: member.name || member.email,
                              value: member.email,
                            }))}
                            value={createDraft.attendeeEmails}
                          />
                        )}
                      </PropertyRow>

                      <PropertyRow icon={<MapPin />} label={COPY.location}>
                        {(controlProps) => (
                          <Input
                            {...controlProps}
                            appearance="ghost"
                            className="max-sm:h-11"
                            disabled={creating}
                            maxLength={500}
                            onChange={(event) =>
                              setCreateDraft({
                                ...createDraft,
                                location: event.target.value,
                              })
                            }
                            placeholder={COPY.locationPlaceholder}
                            value={createDraft.location}
                          />
                        )}
                      </PropertyRow>

                      <PropertyRow icon={<AlignLeft />} label={COPY.description}>
                        {(controlProps) => (
                          <Textarea
                            {...controlProps}
                            appearance="ghost"
                            className="max-h-60"
                            disabled={creating}
                            maxLength={10_000}
                            onChange={(event) =>
                              setCreateDraft({
                                ...createDraft,
                                description: event.target.value,
                              })
                            }
                            placeholder={COPY.descriptionPlaceholder}
                            value={createDraft.description}
                          />
                        )}
                      </PropertyRow>
                    </div>

                    <Disclosure
                      className="mt-2 border-t border-border/60 pt-2"
                      contentClassName="flex flex-col gap-1 pt-1"
                      forceOpen={createOptionsChanged}
                      summary={createOptionsSummary}
                      title={COPY.moreOptions}
                    >
                      <PropertyRow icon={<Eye />} label={COPY.visibility}>
                        {(controlProps) => (
                          <SelectRoot
                            disabled={creating}
                            onValueChange={(value) =>
                              setCreateDraft({
                                ...createDraft,
                                visibility: value as CalendarEventVisibility,
                              })
                            }
                            value={createDraft.visibility}
                          >
                            <SelectTrigger
                              aria-describedby={controlProps["aria-describedby"]}
                              className={cn(FIELD_SELECT_TRIGGER_CLASS, "w-auto max-w-full min-w-0")}
                              id={controlProps.id}
                              shape="rounded"
                              size="md"
                            >
                              <SelectValue>
                                {optionLabel(VISIBILITY_OPTIONS, createDraft.visibility)}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectPopup
                              align="start"
                              className={FIELD_SELECT_POPUP_CLASS}
                              sideOffset={4}
                            >
                              {VISIBILITY_OPTIONS.map((option) => (
                                <SelectItem
                                  className={FIELD_SELECT_ITEM_CLASS}
                                  key={option.value}
                                  value={option.value}
                                >
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectPopup>
                          </SelectRoot>
                        )}
                      </PropertyRow>

                      {/* Explicit sharing needs colleagues to pick; with none the rows add nothing. */}
                      {teamMembers.length > 0 ? (
                        <>
                      <PropertyRow
                        controlId={false}
                        description={COPY.shareHint}
                        icon={<Share2 />}
                        label={COPY.share}
                        labelVisible
                      >
                        {(controlProps, meta) => (
                          <ShareUserList
                            describedBy={controlProps["aria-describedby"]}
                            disabled={creating}
                            labelledBy={meta.labelId}
                            members={teamMembers}
                            onChange={(shareUserIds) =>
                              setCreateDraft({ ...createDraft, shareUserIds })
                            }
                            value={createDraft.shareUserIds}
                          />
                        )}
                      </PropertyRow>

                      <PropertyRow
                        controlId={false}
                        icon={<LockKeyhole />}
                        label={COPY.sharePermission}
                      >
                        {(_controlProps, meta) => (
                          <SegmentedControl
                            aria-labelledby={meta.labelId}
                            disabled={creating}
                            onValueChange={(sharePermission) =>
                              setCreateDraft({ ...createDraft, sharePermission })
                            }
                            options={SHARE_PERMISSION_OPTIONS}
                            value={createDraft.sharePermission}
                          />
                        )}
                      </PropertyRow>
                        </>
                      ) : null}
                    </Disclosure>
                  </div>
                )}

                {createError && createErrorField === null ? (
                  <div
                    className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
                    data-invalid=""
                    role="alert"
                  >
                    <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <span>{createError}</span>
                  </div>
                ) : null}
              </Dialog.Body>
              <Dialog.Footer layout="horizontal">
                <Dialog.SubmitHint>Create with</Dialog.SubmitHint>
                <Dialog.Cancel appearance="ghost" className="max-sm:h-11" disabled={creating}>
                  {COPY.cancel}
                </Dialog.Cancel>
                <Dialog.Action
                  className="max-sm:h-11"
                  disabled={creating}
                  loading={creating}
                  type="submit"
                >
                  {creating ? COPY.creating : COPY.create}
                </Dialog.Action>
              </Dialog.Footer>
            </form>
          ) : null}
        </Dialog.Popup>
      </Dialog>

      <Dialog
        open={selectedEvent !== null}
        onOpenChange={(open) => {
          if (!open && !deleting && !savingEdit && !rsvpSaving) {
            setSelectedEvent(null);
          }
        }}
      >
        <Dialog.Popup initialFocus={eventTitleRef} layout="sectioned" size="form">
          {selectedEvent ? (
            <>
              <Dialog.Header>
                <Dialog.HeaderContent>
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Dialog.Title
                      ref={eventTitleRef}
                      tabIndex={-1}
                      className="min-w-0 text-lg leading-7 break-words outline-none group-data-[layout=sectioned]/dialog:text-lg group-data-[layout=sectioned]/dialog:leading-7">
                      {selectedEvent.title}
                    </Dialog.Title>
                    {selectedEvent.detailsVisibility === "busy" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-foreground/[0.05] px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        <LockKeyhole aria-hidden="true" className="size-3" />
                        {COPY.busy}
                      </span>
                    ) : null}
                    {selectedEvent.meetingPath ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-soft-primary px-2 py-0.5 text-xs font-medium text-soft-primary-foreground">
                        <Video aria-hidden="true" className="size-3" />
                        OpenMeet
                      </span>
                    ) : null}
                  </div>
                  <Dialog.Description>
                    {formatEventDate(
                      selectedEvent.start,
                      selectedEvent.end,
                      selectedEvent.allDay,
                    )}
                  </Dialog.Description>
                </Dialog.HeaderContent>
              </Dialog.Header>
              <Dialog.Body className="gap-5">
                <dl className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">
                  <DetailRow icon={<UserRound />} label={COPY.owner}>
                    {selectedEvent.ownerName ?? "Unknown"}
                  </DetailRow>
                  <DetailRow icon={<CircleCheck />} label="Your response">
                    {selectedEvent.isOwner
                      ? "You're the organizer"
                      : selectedEvent.viewerRsvpStatus
                        ? RSVP_STATUS_LABELS[selectedEvent.viewerRsvpStatus]
                        : selectedEvent.viewerCanRsvp
                          ? "Awaiting response"
                          : "Not invited"}
                  </DetailRow>
                  <DetailRow icon={<Clock3 />} label="Type">
                    {selectedEvent.kind === "legacy-meeting"
                      ? "Scheduled meeting"
                      : selectedEvent.kind === "team-busy"
                        ? COPY.teamAvailability
                        : selectedEvent.meetingPath
                          ? "OpenMeet meeting"
                          : "Calendar event"}
                  </DetailRow>
                  {selectedEvent.location ? (
                    <DetailRow icon={<MapPin />} label={COPY.location}>
                      {selectedEvent.location}
                    </DetailRow>
                  ) : null}
                  {selectedEvent.recurrenceRule ? (
                    <DetailRow className="sm:col-span-2" icon={<Repeat2 />} label={COPY.recurrence}>
                      {describeRecurrenceRule(selectedEvent.recurrenceRule)}
                    </DetailRow>
                  ) : null}
                  {/* Invitees do not receive the attendee list, so an empty list
                      only means "none" for the owner. */}
                  {selectedEvent.detailsVisibility === "full" &&
                  (selectedEvent.attendees.length > 0 || selectedEvent.isOwner) ? (
                    <DetailRow className="sm:col-span-2" icon={<UsersRound />} label={COPY.attendees}>
                      {selectedEvent.attendees.length > 0 ? (
                        selectedEvent.attendees
                          .map((attendee) => attendee.name ?? attendee.email)
                          .join(", ")
                      ) : (
                        <span className="text-muted-foreground">No attendees added</span>
                      )}
                    </DetailRow>
                  ) : null}
                  {selectedEvent.description ? (
                    <DetailRow className="sm:col-span-2" icon={<AlignLeft />} label={COPY.description}>
                      <span className="whitespace-pre-line text-secondary-foreground">
                        {selectedEvent.description}
                      </span>
                    </DetailRow>
                  ) : null}
                </dl>

                {selectedEvent.detailsVisibility === "busy" ? (
                  <p className="flex items-start gap-2 rounded-xl bg-foreground/[0.03] px-3 py-2.5 text-sm text-muted-foreground">
                    <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    This time shows as busy. Its title and details are hidden.
                  </p>
                ) : null}

                {selectedEvent.detailsVisibility === "full" ? (
                  <section aria-labelledby="calendar-ai-prompts-title">
                    <h3
                      className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
                      id="calendar-ai-prompts-title"
                    >
                      <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
                      Ask the assistant
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {AI_PROMPT_CHIPS.map((prompt) => (
                        <Button
                          appearance="outline"
                          className="rounded-full max-sm:min-h-11"
                          key={prompt}
                          onClick={() => openAssistantPrompt(prompt, selectedEvent)}
                          size="sm"
                          variant="secondary"
                        >
                          {prompt}
                        </Button>
                      ))}
                    </div>
                  </section>
                ) : null}

                {selectedEvent.isOwner && selectedEvent.attendeeStatusSummary ? (
                  <section
                    aria-labelledby="calendar-attendee-status-title"
                    className="flex flex-col gap-3"
                  >
                    <h3
                      className="text-xs font-medium text-muted-foreground"
                      id="calendar-attendee-status-title"
                    >
                      Attendee responses
                    </h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {(
                        [
                          ["Accepted", selectedEvent.attendeeStatusSummary.accepted],
                          ["Tentative", selectedEvent.attendeeStatusSummary.tentative],
                          ["Declined", selectedEvent.attendeeStatusSummary.declined],
                          ["Pending", selectedEvent.attendeeStatusSummary.pending],
                        ] as const
                      ).map(([label, count]) => (
                        <div
                          className="flex flex-col rounded-xl border border-border px-3 py-2"
                          key={label}
                        >
                          <span className="text-lg leading-6 font-semibold tabular-nums">
                            {count}
                          </span>
                          <span className="text-xs text-muted-foreground">{label}</span>
                        </div>
                      ))}
                    </div>
                    {selectedEvent.attendees.length ? (
                      (["required", "optional"] as const).map((optionality) => {
                        const attendees = selectedEvent.attendees.filter(
                          (attendee) => attendee.optionality === optionality,
                        );

                        if (attendees.length === 0) {
                          return null;
                        }

                        return (
                          <div key={optionality}>
                            <h4 className="mb-1 text-xs text-muted-foreground">
                              {optionality === "required"
                                ? "Required attendees"
                                : "Optional attendees"}
                            </h4>
                            <ul className="divide-y divide-border rounded-xl border border-border">
                              {attendees.map((attendee) => (
                                <li
                                  className="flex min-w-0 items-center gap-3 px-3 py-2"
                                  key={attendee.email}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-soft-primary text-xs font-semibold text-soft-primary-foreground"
                                  >
                                    {(attendee.name ?? attendee.email).charAt(0).toUpperCase()}
                                  </span>
                                  <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="truncate text-sm">
                                      {attendee.name ?? attendee.email}
                                    </span>
                                    {attendee.name ? (
                                      <span className="truncate text-xs text-muted-foreground">
                                        {attendee.email}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="shrink-0 text-xs font-medium text-muted-foreground capitalize">
                                    {attendee.rsvpStatus ?? "pending"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground">No attendees.</p>
                    )}
                  </section>
                ) : null}

                {editDraft ? (
                  <Disclosure
                    contentClassName="pt-1"
                    title="Edit event"
                  >
                    <form
                      className="flex flex-col gap-1"
                      onSubmit={(event) => void saveSelectedEvent(event)}
                    >
                      {selectedEvent.isRecurring && selectedEvent.canEditSchedule ? (
                        <PropertyRow
                          controlId={false}
                          icon={<Repeat2 />}
                          label="Apply edit to"
                          labelVisible
                        >
                          {(_controlProps, meta) => (
                            <SegmentedControl
                              aria-labelledby={meta.labelId}
                              onValueChange={setEditScope}
                              options={MUTATION_SCOPE_OPTIONS}
                              value={editScope}
                            />
                          )}
                        </PropertyRow>
                      ) : null}
                      {!selectedEvent.canEditSchedule ? (
                        <p className="mb-1 rounded-xl bg-foreground/[0.03] px-3 py-2.5 text-sm text-muted-foreground">
                          The meeting organizer controls the title and schedule. You can
                          update the location and description here.
                        </p>
                      ) : null}
                      <PropertyRow icon={<Type />} label="Title">
                        {(controlProps) => (
                          <Input
                            {...controlProps}
                            className="max-sm:h-11"
                            disabled={!selectedEvent.canEditSchedule}
                            maxLength={200}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, title: event.target.value })
                            }
                            required
                            value={editDraft.title}
                          />
                        )}
                      </PropertyRow>
                      <PropertyRow
                        controlId={false}
                        error={editTimeError ?? undefined}
                        icon={<Clock3 />}
                        label={COPY.when}
                      >
                        {(controlProps) => (
                          <DateTimeRangeField
                            accessory={
                              <label
                                className={cn(
                                  "inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted-foreground sm:min-h-9",
                                  !selectedEvent.canEditSchedule && "cursor-not-allowed",
                                )}
                              >
                                <Switch
                                  checked={editDraft.allDay}
                                  disabled={!selectedEvent.canEditSchedule}
                                  onCheckedChange={(allDay) =>
                                    setEditDraft({ ...editDraft, allDay })
                                  }
                                  size="sm"
                                />
                                {COPY.allDay}
                              </label>
                            }
                            allDay={editDraft.allDay}
                            describedBy={controlProps["aria-describedby"]}
                            disabled={!selectedEvent.canEditSchedule}
                            endInvalid={Boolean(editTimeError)}
                            locale={displayLocale(false)}
                            onChange={({ start, end }) => {
                              setEditDraft({ ...editDraft, end, start });
                              setEditTimeError(null);
                            }}
                            value={{ end: editDraft.end, start: editDraft.start }}
                          />
                        )}
                      </PropertyRow>
                      <PropertyRow icon={<MapPin />} label={COPY.location}>
                        {(controlProps) => (
                          <Input
                            {...controlProps}
                            className="max-sm:h-11"
                            maxLength={500}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, location: event.target.value })
                            }
                            placeholder={COPY.locationPlaceholder}
                            value={editDraft.location}
                          />
                        )}
                      </PropertyRow>
                      <PropertyRow icon={<AlignLeft />} label={COPY.description}>
                        {(controlProps) => (
                          <Textarea
                            {...controlProps}
                            maxLength={10_000}
                            onChange={(event) =>
                              setEditDraft({
                                ...editDraft,
                                description: event.target.value,
                              })
                            }
                            className="field-sizing-content max-h-60 min-h-16 resize-none"
                            placeholder={COPY.descriptionPlaceholder}
                            rows={2}
                            value={editDraft.description}
                          />
                        )}
                      </PropertyRow>
                      <div className="flex justify-end pt-2">
                        <Button
                          appearance="outline"
                          className="rounded-xl max-sm:h-11 max-sm:w-full"
                          disabled={savingEdit}
                          size="md"
                          startIcon={
                            savingEdit ? (
                              <LoaderCircle className="size-4 animate-spin" />
                            ) : null
                          }
                          type="submit"
                          variant="secondary"
                        >
                          {selectedEvent.isRecurring && editScope === "occurrence"
                            ? "Save this event"
                            : selectedEvent.isRecurring
                              ? "Save entire series"
                              : "Save changes"}
                        </Button>
                      </div>
                    </form>
                  </Disclosure>
                ) : null}

                {selectedEvent.canDelete && selectedEvent.isRecurring ? (
                  <div className="flex flex-col gap-2">
                    <span
                      className="text-xs font-medium text-muted-foreground"
                      id="calendar-delete-scope-label"
                    >
                      Apply delete to
                    </span>
                    <SegmentedControl
                      aria-labelledby="calendar-delete-scope-label"
                      className="self-start"
                      onValueChange={setDeleteScope}
                      options={MUTATION_SCOPE_OPTIONS}
                      value={deleteScope}
                    />
                  </div>
                ) : null}

                {selectedEvent.isRecurring && selectedEvent.viewerCanRsvp ? (
                  <p className="text-sm text-muted-foreground">
                    For recurring events, your response applies to the entire series.
                  </p>
                ) : null}
              </Dialog.Body>
              <Dialog.Footer className="sm:flex-wrap" layout="horizontal">
                {selectedEvent.canDelete && selectedEvent.kind === "calendar" ? (
                  <Button
                    appearance="ghost"
                    className="rounded-xl max-sm:h-11 sm:me-auto"
                    disabled={deleting}
                    onClick={() => void deleteSelectedEvent()}
                    shape="rounded"
                    size="md"
                    startIcon={
                      deleting ? (
                        <LoaderCircle className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )
                    }
                    variant="destructive"
                  >
                    {COPY.delete}
                  </Button>
                ) : null}
                {selectedEvent.viewerCanRsvp ? (
                  <>
                    <Button
                      appearance="ghost"
                      className="rounded-xl max-sm:h-11"
                      aria-pressed={selectedEvent.viewerRsvpStatus === "declined"}
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("declined")}
                      startIcon={
                        selectedEvent.viewerRsvpStatus === "declined" ? (
                          <Check aria-hidden="true" className="size-4" />
                        ) : undefined
                      }
                      size="md"
                      variant="destructive"
                    >
                      {RSVP_LABELS.declined}
                    </Button>
                    <Button
                      appearance="outline"
                      className="rounded-xl max-sm:h-11"
                      aria-pressed={selectedEvent.viewerRsvpStatus === "tentative"}
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("tentative")}
                      startIcon={
                        selectedEvent.viewerRsvpStatus === "tentative" ? (
                          <Check aria-hidden="true" className="size-4" />
                        ) : undefined
                      }
                      size="md"
                      variant="secondary"
                    >
                      {RSVP_LABELS.tentative}
                    </Button>
                    <Button
                      appearance="outline"
                      className="rounded-xl max-sm:h-11"
                      aria-pressed={selectedEvent.viewerRsvpStatus === "accepted"}
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("accepted")}
                      startIcon={
                        selectedEvent.viewerRsvpStatus === "accepted" ? (
                          <Check aria-hidden="true" className="size-4" />
                        ) : undefined
                      }
                      size="md"
                      variant="secondary"
                    >
                      {RSVP_LABELS.accepted}
                    </Button>
                  </>
                ) : null}
                {selectedEvent.detailsVisibility === "full" ? (
                  <Button
                    appearance="outline"
                    className="rounded-xl max-sm:h-11"
                    onClick={() =>
                      openAssistantPrompt("Draft talking points", selectedEvent)
                    }
                    size="md"
                    startIcon={<MessageSquare className="size-4" />}
                    variant="secondary"
                  >
                    Chat
                  </Button>
                ) : null}
                {selectedEvent.meetingPath ? (
                  <Button
                    className="rounded-xl max-sm:h-11"
                    endIcon={<ExternalLink className="size-3.5" />}
                    onClick={() => {
                      const path = selectedEvent.meetingPath;
                      setSelectedEvent(null);
                      if (path) {
                        router.push(path);
                      }
                    }}
                    size="md"
                    startIcon={<Video className="size-4" />}
                  >
                    Open meeting
                  </Button>
                ) : (
                  <Button
                    appearance="outline"
                    className="rounded-xl max-sm:h-11"
                    onClick={() => setSelectedEvent(null)}
                    size="md"
                    variant="secondary"
                  >
                    Close
                  </Button>
                )}
              </Dialog.Footer>
            </>
          ) : null}
        </Dialog.Popup>
      </Dialog>
    </div>
  );
}

/** Wall-clock "YYYY-MM-DDTHH:mm" as a Date, for time zone offsets. Falls back to now. */
function wallClockDate(value: string) {
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : new Date();
}

const ATTENDEE_COMMIT_KEYS = ["Enter", ",", "،", "，"];

/**
 * Attendee chips with a Required/Optional menu on each chip. Parsing matches
 * EmailChipsInput: the same separators, email check and case-insensitive dedupe.
 */
function AttendeeTokens({
  describedBy,
  disabled,
  id,
  onChange,
  optionalEmails,
  suggestions,
  value,
}: {
  describedBy?: string;
  disabled?: boolean;
  id: string;
  onChange: (attendeeEmails: string[], optionalAttendeeEmails: string[]) => void;
  optionalEmails: string[];
  suggestions: TokenSuggestion[];
  value: string[];
}) {
  const optionalSet = new Set(optionalEmails.map((email) => email.trim().toLowerCase()));

  return (
    <TokenInput
      aria-describedby={describedBy}
      aria-label={COPY.attendees}
      commitKeys={ATTENDEE_COMMIT_KEYS}
      disabled={disabled}
      id={id}
      onChange={(attendeeEmails) => {
        const attendeeEmailSet = new Set(
          attendeeEmails.map((email) => email.trim().toLowerCase()),
        );
        onChange(
          attendeeEmails,
          optionalEmails.filter((email) =>
            attendeeEmailSet.has(email.trim().toLowerCase()),
          ),
        );
      }}
      placeholder="Add people by name or email"
      suggestions={suggestions}
      renderAddon={(email) => {
        const normalized = email.trim().toLowerCase();
        const optionality: AttendeeOptionality = optionalSet.has(normalized)
          ? "optional"
          : "required";
        return (
          <SelectRoot
            disabled={disabled}
            onValueChange={(next) => {
              const remaining = optionalEmails.filter(
                (optionalEmail) => optionalEmail.trim().toLowerCase() !== normalized,
              );
              onChange(value, next === "optional" ? [...remaining, email] : remaining);
            }}
            value={optionality}
          >
            <SelectTrigger
              aria-label={`Attendance role for ${email}`}
              className="h-6 min-h-0 w-auto gap-1 rounded-full border-transparent bg-transparent px-1.5 text-xs text-muted-foreground shadow-none hover:bg-foreground/8 hover:text-foreground [@media(pointer:coarse)]:min-h-0 [&_svg]:size-3.5"
              size="xs"
            >
              <SelectValue>{optionality === "optional" ? "Optional" : "Required"}</SelectValue>
            </SelectTrigger>
            <SelectPopup align="end" className={FIELD_SELECT_POPUP_CLASS} sideOffset={4}>
              <SelectItem className={FIELD_SELECT_ITEM_CLASS} value="required">
                Required
              </SelectItem>
              <SelectItem className={FIELD_SELECT_ITEM_CLASS} value="optional">
                Optional
              </SelectItem>
            </SelectPopup>
          </SelectRoot>
        );
      }}
      split={splitEmailTokens}
      validate={isValidEmailToken}
      value={value}
    />
  );
}

/** Checkbox list of colleagues for explicit sharing. Keeps directory order, like the old multi-select. */
function ShareUserList({
  describedBy,
  disabled,
  labelledBy,
  members,
  onChange,
  value,
}: {
  describedBy?: string;
  disabled?: boolean;
  labelledBy: string;
  members: CalendarDirectoryUser[];
  onChange: (userIds: string[]) => void;
  value: string[];
}) {
  if (members.length === 0) {
    return <p className="py-2 text-sm text-muted-foreground">No colleagues to share with yet.</p>;
  }

  const selected = new Set(value);

  return (
    <div
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      className="max-h-48 overflow-y-auto rounded-xl border border-input bg-card p-1 dark:bg-white/4"
      role="group"
    >
      {members.map((member) => (
        <label
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1 hover:bg-foreground/[0.04] sm:min-h-9"
          key={member.id}
        >
          <Checkbox
            checked={selected.has(member.id)}
            disabled={disabled}
            onCheckedChange={(checked) => {
              const next = new Set(selected);
              if (checked) {
                next.add(member.id);
              } else {
                next.delete(member.id);
              }
              onChange(members.filter((candidate) => next.has(candidate.id)).map((candidate) => candidate.id));
            }}
          />
          <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-2">
            <span className="truncate text-sm text-foreground">{member.name}</span>
            <span className="truncate text-xs text-muted-foreground">{member.email}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

type RecurrencePatch = Partial<
  Pick<
    CreateDraft,
    | "recurrenceByWeekday"
    | "recurrenceCount"
    | "recurrenceEndMode"
    | "recurrenceFreq"
    | "recurrenceInterval"
    | "recurrenceUntil"
  >
>;

const RECURRENCE_UNITS: Record<CalendarRecurrenceFrequency, [string, string]> = {
  daily: ["day", "days"],
  monthly: ["month", "months"],
  weekly: ["week", "weeks"],
};

/** "Does not repeat" by default; expands in place with interval, weekdays and end rule. */
/** "Add OpenMeet video meeting" as a property row: video icon, label and a switch on the right. */
function MakeMeetingRow({
  checked,
  disabled,
  onCheckedChange,
}: {
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <PropertyRow align="center" controlId={false} icon={<Video />} label={COPY.makeMeeting}>
      <label
        className={cn(
          "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl ps-3 pe-1 text-sm text-foreground transition-colors duration-150 hover:bg-foreground/[0.03] motion-reduce:transition-none sm:min-h-9",
          disabled && "cursor-not-allowed opacity-70",
        )}
      >
        <span aria-hidden="true">{COPY.makeMeeting}</span>
        <Switch
          aria-label={COPY.makeMeeting}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
          size="sm"
        />
      </label>
    </PropertyRow>
  );
}

function RecurrenceRow({
  disabled,
  draft,
  error,
  onChange,
}: {
  disabled?: boolean;
  draft: CreateDraft;
  error?: string | null;
  onChange: (patch: RecurrencePatch) => void;
}) {
  const freq = draft.recurrenceFreq;
  const until = splitDateTimeLocal(draft.recurrenceUntil);
  const startParts = splitDateTimeLocal(draft.start);
  const unit = freq
    ? RECURRENCE_UNITS[freq][draft.recurrenceInterval.trim() === "1" ? 0 : 1]
    : "";
  // A missing "On date" end is the likely cause of a recurrence error: mark that picker.
  const untilMissing = Boolean(error) && draft.recurrenceEndMode === "until" && !until.date;

  return (
    <PropertyRow error={error ?? undefined} icon={<Repeat2 />} label="Repeats">
      {(controlProps) => (
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SelectRoot
              disabled={disabled}
              onValueChange={(value) =>
                onChange({
                  recurrenceFreq:
                    value === RECURRENCE_FREQ_NONE
                      ? ""
                      : (value as CalendarRecurrenceFrequency),
                })
              }
              value={freq || RECURRENCE_FREQ_NONE}
            >
              <SelectTrigger
                aria-describedby={controlProps["aria-describedby"]}
                aria-invalid={untilMissing ? undefined : controlProps["aria-invalid"]}
                className="w-auto min-w-0 text-base max-sm:h-11 sm:text-sm"
                id={controlProps.id}
                shape="rounded"
                size="md"
              >
                <SelectValue>
                  {optionLabel(RECURRENCE_FREQ_OPTIONS, freq || RECURRENCE_FREQ_NONE)}
                </SelectValue>
              </SelectTrigger>
              <SelectPopup align="start" className={FIELD_SELECT_POPUP_CLASS} sideOffset={4}>
                {RECURRENCE_FREQ_OPTIONS.map((option) => (
                  <SelectItem
                    className={FIELD_SELECT_ITEM_CLASS}
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </SelectRoot>
            {freq ? (
              <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                every
                <Input
                  aria-label="Repeat every"
                  className="w-14 px-1 text-center tabular-nums max-sm:h-11"
                  disabled={disabled}
                  inputMode="numeric"
                  min={1}
                  onChange={(event) => onChange({ recurrenceInterval: event.target.value })}
                  required
                  type="number"
                  value={draft.recurrenceInterval}
                />
                {unit}
              </label>
            ) : null}
          </div>

          {freq === "weekly" ? (
            <div aria-label="Repeat on weekdays" className="flex flex-wrap gap-1.5" role="group">
              {WEEKDAYS.map((weekday) => {
                const selected = draft.recurrenceByWeekday.includes(weekday.value);
                return (
                  <button
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-medium outline-none transition-colors duration-150 motion-reduce:transition-none sm:h-8 sm:min-w-12",
                      "focus-visible:ring-[3px] focus-visible:ring-foreground/10",
                      selected
                        ? "border-transparent bg-primary text-primary-foreground hover:bg-(--primary-hover)"
                        : "border-input bg-card text-muted-foreground hover:bg-foreground/5 hover:text-foreground dark:bg-white/4",
                    )}
                    disabled={disabled}
                    key={weekday.value}
                    onClick={() =>
                      onChange({
                        recurrenceByWeekday: selected
                          ? draft.recurrenceByWeekday.filter((value) => value !== weekday.value)
                          : [...draft.recurrenceByWeekday, weekday.value].sort(),
                      })
                    }
                    type="button"
                  >
                    {weekday.label}
                  </button>
                );
              })}
            </div>
          ) : null}

          {freq ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">Ends</span>
              <SelectRoot
                disabled={disabled}
                onValueChange={(value) =>
                  onChange({ recurrenceEndMode: value as "count" | "never" | "until" })
                }
                value={draft.recurrenceEndMode}
              >
                <SelectTrigger
                  aria-label="Ends"
                  className="w-auto min-w-36 text-base max-sm:h-11 sm:text-sm"
                  shape="rounded"
                  size="md"
                >
                  <SelectValue>
                    {optionLabel(RECURRENCE_END_OPTIONS, draft.recurrenceEndMode)}
                  </SelectValue>
                </SelectTrigger>
                <SelectPopup align="start" className={FIELD_SELECT_POPUP_CLASS} sideOffset={4}>
                  {RECURRENCE_END_OPTIONS.map((option) => (
                    <SelectItem
                      className={FIELD_SELECT_ITEM_CLASS}
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </SelectRoot>
              {draft.recurrenceEndMode === "until" ? (
                <>
                  <DatePickerButton
                    aria-describedby={untilMissing ? controlProps["aria-describedby"] : undefined}
                    aria-invalid={untilMissing || undefined}
                    aria-label="Last occurrence date"
                    disabled={disabled}
                    locale={displayLocale(false)}
                    min={startParts.date || undefined}
                    onChange={(date) =>
                      onChange({
                        recurrenceUntil: joinDateTimeLocal(
                          date,
                          until.time || startParts.time || "00:00",
                        ),
                      })
                    }
                    placeholder="Pick a date"
                    value={until.date}
                  />
                  <TimePicker
                    aria-label="Last occurrence starts by"
                    disabled={disabled}
                    locale={displayLocale(false)}
                    onChange={(time) =>
                      onChange({
                        recurrenceUntil: joinDateTimeLocal(
                          until.date || startParts.date,
                          time,
                        ),
                      })
                    }
                    value={until.time}
                  />
                </>
              ) : null}
              {draft.recurrenceEndMode === "count" ? (
                <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  after
                  <Input
                    aria-label="Occurrence count"
                    className="w-16 tabular-nums max-sm:h-11"
                    disabled={disabled}
                    inputMode="numeric"
                    min={1}
                    onChange={(event) => onChange({ recurrenceCount: event.target.value })}
                    required
                    type="number"
                    value={draft.recurrenceCount}
                  />
                  times
                </label>
              ) : null}
            </div>
          ) : null}

          {freq === "monthly" ? (
            <p className="text-xs text-muted-foreground">
              Months without this day are skipped.
            </p>
          ) : null}
        </div>
      )}
    </PropertyRow>
  );
}

const MUTATION_SCOPE_OPTIONS: Array<{ label: string; value: CalendarMutationScope }> = [
  { label: "This event only", value: "occurrence" },
  { label: "Entire series", value: "series" },
];

/** Read-only property line in the event details dialog. */
function DetailRow({
  children,
  className,
  icon,
  label,
}: {
  children: ReactNode;
  className?: string;
  icon: ReactNode;
  label: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[1.25rem_minmax(0,1fr)] items-start gap-x-3 py-1.5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 items-center justify-center text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-sm break-words text-foreground">{children}</dd>
      </div>
    </div>
  );
}
