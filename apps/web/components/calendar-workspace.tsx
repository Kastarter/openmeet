"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Calendar,
  CalendarActions,
  CalendarContent,
  CalendarHeader,
  CalendarNavigation,
  CalendarSearch,
  CalendarTitle,
  Dialog,
  SelectItem,
  SelectPopup,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  cn,
  toast,
  type CalendarEvent as FoundationCalendarEvent,
  type CalendarViewType,
  type EventColor,
} from "@openmeet/ui";
import {
  CalendarPlus,
  Clock3,
  ExternalLink,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  MessageSquare,
  RefreshCw,
  Repeat2,
  Sparkles,
  Trash2,
  UserRound,
  Video,
  X,
} from "lucide-react";
import { EmailChipsInput } from "@/components/email-chips-input";
import {
  buildMeetingCreateRequest,
  createMeetingFormDraft,
  MeetingForm,
  MeetingFormValidationError,
  postMeetingCreateRequest,
  resolveWallClockInstant,
  TimeZoneField,
  uploadMeetingAttachments,
  type MeetingFormDraft,
  type MeetingFormErrors,
} from "@/components/meeting-form/meeting-form";
import type { CurrentUser } from "@/lib/auth";
import type {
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
  attendeesHint:
    "Type an email and press Enter, or paste a list separated by commas, spaces, semicolons, or new lines.",
  busy: "Busy",
  cancel: "Cancel",
  create: "Create event",
  createHeading: "New event",
  creating: "Creating…",
  delete: "Delete event",
  description: "Description",
  details: "Event details",
  editShare: "Can edit",
  end: "End",
  eventTitle: "Event title",
  location: "Location",
  loadError: "The calendar could not be loaded.",
  makeMeeting: "Make this an OpenMeet meeting",
  noTeamOverlay: "No availability overlay",
  owner: "Organizer",
  recurrence: "Recurrence rule",
  retry: "Retry",
  searchEvents: "Search events",
  share: "Explicit sharing",
  shareHint:
    "Share visibility with colleagues without inviting them — they see details; others see only a busy block.",
  start: "Start",
  teamAvailability: "Team availability",
  viewShare: "View only",
  visibility: "Visibility",
  visibilityBusy: "Organization: show busy time",
  visibilityDetails: "Organization: show details",
  visibilityPrivate: "Private: owner, attendees, and shares",
} as const;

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
const FIELD_SELECT_TRIGGER_CLASS = "w-full";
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

  const dateFormat = new Intl.DateTimeFormat(displayLocale(false), {
    dateStyle: "medium",
    ...(allDay ? {} : { timeStyle: "short" }),
  });
  const startText = dateFormat.format(start);

  return end ? `${startText} – ${dateFormat.format(end)}` : startText;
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
  const browserTimeZone = useBrowserTimeZone();
  const [feedEvents, setFeedEvents] = useState<CalendarFeedEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [displayView, setDisplayView] = useState<CalendarDisplayView>("week");
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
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
        const eventRequest = fetch(`/api/calendar/events?${params}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        const freeBusyRequest =
          teamUserId && teamUserId !== NO_TEAM_OVERLAY
            ? fetch(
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

  function openCreate(info?: { allDay?: boolean; end: Date; start: Date }) {
    setCreateError(null);
    setMeetingFormErrors({});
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

    setCreateError(null);
    setMeetingFormErrors({});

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
      setCreateError(
        "Choose a valid start in this time zone. Times skipped or repeated by daylight saving time are not supported.",
      );
      return;
    }
    try {
      endsAt = resolveWallClockInstant(
        createDraft.end,
        createDraft.scheduledTimeZone,
      );
    } catch {
      setCreateError(
        "Choose a valid end in this time zone. Times skipped or repeated by daylight saving time are not supported.",
      );
      return;
    }

    if (Date.parse(endsAt) <= Date.parse(startsAt)) {
      setCreateError("End must be after start.");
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
        setCreateError("Choose a valid recurrence end date in the selected time zone.");
        return;
      }
    }

    if (
      createDraft.recurrenceFreq &&
      (!Number.isInteger(recurrenceInterval) || recurrenceInterval < 1)
    ) {
      setCreateError("Recurrence interval must be a whole number of at least 1.");
      return;
    }
    if (
      createDraft.recurrenceFreq === "weekly" &&
      createDraft.recurrenceByWeekday.length === 0
    ) {
      setCreateError("Choose at least one weekday for a weekly event.");
      return;
    }
    if (
      createDraft.recurrenceFreq &&
      createDraft.recurrenceEndMode === "count" &&
      (!Number.isInteger(recurrenceCount) || recurrenceCount < 1)
    ) {
      setCreateError("Occurrence count must be a whole number of at least 1.");
      return;
    }

    setCreating(true);
    try {
      const response = await fetch("/api/calendar/events", {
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
      setCreateError(error instanceof Error ? error.message : "Calendar request failed.");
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
      const response = await fetch(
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

    if (
      !window.confirm(
        selectedEvent.isRecurring && deleteScope === "occurrence"
          ? `Cancel only this occurrence of “${selectedEvent.title}”?`
          : `Delete “${selectedEvent.title}”? A linked future meeting will be cancelled and its attendees notified.`,
      )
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
      const response = await fetch(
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

  function changeShareUsers(event: ChangeEvent<HTMLSelectElement>) {
    const shareUserIds = Array.from(event.target.selectedOptions, (option) => option.value);
    setCreateDraft((current) => (current ? { ...current, shareUserIds } : current));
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
        toast.error("End must be after start.");
        return;
      }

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
      const response = await fetch(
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
      const response = await fetch(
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
      toast.success(`Response saved: ${RSVP_LABELS[rsvpStatus]}.`);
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
    router.push(`/chat?prompt=${encodeURIComponent(request)}`);
  }

  const syncLabel = lastLoadedAt
    ? `Last refreshed ${LIST_TIME_FORMAT.format(lastLoadedAt)}`
    : loading
      ? "Loading events…"
      : "Not loaded yet";

  return (
    <div className="portal-connect-calendar-workspace flex h-full min-h-0 flex-col" dir="ltr" lang="en">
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
          <span className="text-muted-foreground">
            &middot; {syncLabel} &middot; Outlook Calendar sync is not configured
          </span>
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
          className="max-h-[calc(100dvh-2rem)] grid-rows-[minmax(0,1fr)] sm:max-w-[calc(100vw-2rem)] lg:max-w-[60rem]"
          size="xl"
        >
          {createDraft ? (
            <form
              className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] gap-4"
              onSubmit={(event) => void createEvent(event)}
            >
              <Dialog.Header>
                <div>
                  <Dialog.Title>{COPY.createHeading}</Dialog.Title>
                  <Dialog.Description>
                    Set the basics now — you can edit details and invite more people
                    later.
                  </Dialog.Description>
                </div>
              </Dialog.Header>
              <Dialog.Body className="@container min-h-0 overflow-y-auto">
                <div className="portal-calendar-create-fields grid items-start gap-3 @[40rem]:grid-cols-2 @[40rem]:gap-x-5">
                  <label className="portal-calendar-meeting-toggle col-span-full">
                    <input
                      checked={createDraft.makeMeeting}
                      disabled={creating}
                      onChange={(event) => {
                        setCreateDraft({
                          ...createDraft,
                          makeMeeting: event.target.checked,
                        });
                        setCreateError(null);
                        setMeetingFormErrors({});
                      }}
                      type="checkbox"
                    />
                    <span className="portal-calendar-meeting-toggle-icon">
                      <Video aria-hidden="true" size={17} />
                    </span>
                    <span>
                      <strong>{COPY.makeMeeting}</strong>
                      <small>
                        Uses the same meeting fields and invitation path as Dashboard and
                        Meetings.
                      </small>
                    </span>
                  </label>

                  {createDraft.makeMeeting ? (
                    <div className="col-span-full min-w-0">
                      <MeetingForm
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
                    <>
                      <label className="portal-calendar-field portal-calendar-field-wide">
                        <span>{COPY.eventTitle}</span>
                        <input
                          autoFocus
                          maxLength={200}
                          onChange={(event) =>
                            setCreateDraft({ ...createDraft, title: event.target.value })
                          }
                          placeholder="e.g. Planning review"
                          required
                          value={createDraft.title}
                        />
                      </label>

                      <label className="portal-calendar-field">
                        <span>{COPY.start}</span>
                        <input
                          onChange={(event) =>
                            setCreateDraft({ ...createDraft, start: event.target.value })
                          }
                          required
                          type="datetime-local"
                          value={createDraft.start}
                        />
                      </label>
                      <label className="portal-calendar-field">
                        <span>{COPY.end}</span>
                        <input
                          onChange={(event) =>
                            setCreateDraft({ ...createDraft, end: event.target.value })
                          }
                          required
                          type="datetime-local"
                          value={createDraft.end}
                        />
                      </label>

                      <TimeZoneField
                        disabled={creating}
                        id="calendar-event-scheduledTimeZone"
                        onChange={(scheduledTimeZone) =>
                          setCreateDraft({ ...createDraft, scheduledTimeZone })
                        }
                        value={createDraft.scheduledTimeZone}
                      />

                      <label className="portal-calendar-check-row @[40rem]:mt-6 @[40rem]:min-h-10">
                        <input
                          checked={createDraft.allDay}
                          onChange={(event) =>
                            setCreateDraft({
                              ...createDraft,
                              allDay: event.target.checked,
                            })
                          }
                          type="checkbox"
                        />
                        <span>All day</span>
                      </label>

                      <label className="portal-calendar-field">
                        <span>{COPY.location}</span>
                        <input
                          maxLength={500}
                          onChange={(event) =>
                            setCreateDraft({
                              ...createDraft,
                              location: event.target.value,
                            })
                          }
                          placeholder="Room or link"
                          value={createDraft.location}
                        />
                      </label>
                      <div className="portal-calendar-field">
                        <span>{COPY.visibility}</span>
                        <SelectRoot
                          onValueChange={(value) =>
                            setCreateDraft({
                              ...createDraft,
                              visibility: value as CalendarEventVisibility,
                            })
                          }
                          value={createDraft.visibility}
                        >
                          <SelectTrigger
                            aria-label={COPY.visibility}
                            className={FIELD_SELECT_TRIGGER_CLASS}
                            shape="rounded"
                            size="lg"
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
                      </div>

                      <label className="portal-calendar-field portal-calendar-field-wide">
                        <span>{COPY.description}</span>
                        <textarea
                          maxLength={10_000}
                          onChange={(event) =>
                            setCreateDraft({
                              ...createDraft,
                              description: event.target.value,
                            })
                          }
                          rows={3}
                          value={createDraft.description}
                        />
                      </label>

                      <div className="portal-calendar-field portal-calendar-field-wide">
                        <span>{COPY.attendees}</span>
                        <EmailChipsInput
                          describedBy="calendar-attendees-hint"
                          label={COPY.attendees}
                          onChange={(attendeeEmails) => {
                            const attendeeEmailSet = new Set(
                              attendeeEmails.map((email) => email.trim().toLowerCase()),
                            );
                            setCreateDraft({
                              ...createDraft,
                              attendeeEmails,
                              optionalAttendeeEmails:
                                createDraft.optionalAttendeeEmails.filter((email) =>
                                  attendeeEmailSet.has(email.trim().toLowerCase()),
                                ),
                            });
                          }}
                          onOptionalityChange={(email, optionality) => {
                            const normalizedEmail = email.trim().toLowerCase();
                            const remainingOptionalAttendeeEmails =
                              createDraft.optionalAttendeeEmails.filter(
                                (optionalEmail) =>
                                  optionalEmail.trim().toLowerCase() !== normalizedEmail,
                              );
                            setCreateDraft({
                              ...createDraft,
                              optionalAttendeeEmails:
                                optionality === "optional"
                                  ? [...remainingOptionalAttendeeEmails, email]
                                  : remainingOptionalAttendeeEmails,
                            });
                          }}
                          optionalEmails={createDraft.optionalAttendeeEmails}
                          placeholder="name@company.com, guest@example.com"
                          value={createDraft.attendeeEmails}
                        />
                        <small id="calendar-attendees-hint">{COPY.attendeesHint}</small>
                      </div>

                      <label className="portal-calendar-field">
                        <span>{COPY.share}</span>
                        <small>{COPY.shareHint}</small>
                        <select
                          aria-label={COPY.share}
                          multiple
                          onChange={changeShareUsers}
                          size={Math.min(4, Math.max(2, teamMembers.length))}
                          value={createDraft.shareUserIds}
                        >
                          {teamMembers.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.name} · {member.email}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="portal-calendar-field">
                        <span>Share permission</span>
                        <SelectRoot
                          onValueChange={(value) =>
                            setCreateDraft({
                              ...createDraft,
                              sharePermission: value as CalendarEventPermission,
                            })
                          }
                          value={createDraft.sharePermission}
                        >
                          <SelectTrigger
                            aria-label="Share permission"
                            className={FIELD_SELECT_TRIGGER_CLASS}
                            shape="rounded"
                            size="lg"
                          >
                            <SelectValue>
                              {optionLabel(
                                SHARE_PERMISSION_OPTIONS,
                                createDraft.sharePermission,
                              )}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectPopup
                            align="start"
                            className={FIELD_SELECT_POPUP_CLASS}
                            sideOffset={4}
                          >
                            {SHARE_PERMISSION_OPTIONS.map((option) => (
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
                      </div>

                      <fieldset className="portal-calendar-recurrence-fieldset col-span-full">
                        <legend>
                          <Repeat2 aria-hidden="true" size={16} />
                          {COPY.recurrence}
                        </legend>
                        <div className="portal-calendar-form-grid">
                          <div className="portal-calendar-field">
                            <span>Repeats</span>
                            <SelectRoot
                              onValueChange={(value) =>
                                setCreateDraft({
                                  ...createDraft,
                                  recurrenceFreq:
                                    value === RECURRENCE_FREQ_NONE
                                      ? ""
                                      : (value as CalendarRecurrenceFrequency),
                                })
                              }
                              value={createDraft.recurrenceFreq || RECURRENCE_FREQ_NONE}
                            >
                              <SelectTrigger
                                aria-label="Repeats"
                                className={FIELD_SELECT_TRIGGER_CLASS}
                                shape="rounded"
                                size="lg"
                              >
                                <SelectValue>
                                  {optionLabel(
                                    RECURRENCE_FREQ_OPTIONS,
                                    createDraft.recurrenceFreq || RECURRENCE_FREQ_NONE,
                                  )}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectPopup
                                align="start"
                                className={FIELD_SELECT_POPUP_CLASS}
                                sideOffset={4}
                              >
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
                          </div>
                          {createDraft.recurrenceFreq ? (
                            <label className="portal-calendar-field">
                              <span>Repeat every</span>
                              <span className="portal-calendar-inline-input">
                                <input
                                  inputMode="numeric"
                                  min={1}
                                  onChange={(event) =>
                                    setCreateDraft({
                                      ...createDraft,
                                      recurrenceInterval: event.target.value,
                                    })
                                  }
                                  required
                                  type="number"
                                  value={createDraft.recurrenceInterval}
                                />
                                <span>
                                  {createDraft.recurrenceFreq === "daily"
                                    ? "day(s)"
                                    : createDraft.recurrenceFreq === "weekly"
                                      ? "week(s)"
                                      : "month(s)"}
                                </span>
                              </span>
                            </label>
                          ) : null}
                        </div>

                        {createDraft.recurrenceFreq === "weekly" ? (
                          <div
                            aria-label="Repeat on weekdays"
                            className="portal-calendar-weekdays"
                          >
                            {WEEKDAYS.map((weekday) => {
                              const selected = createDraft.recurrenceByWeekday.includes(
                                weekday.value,
                              );
                              return (
                                <button
                                  aria-pressed={selected}
                                  className={selected ? "is-selected" : ""}
                                  key={weekday.value}
                                  onClick={() =>
                                    setCreateDraft({
                                      ...createDraft,
                                      recurrenceByWeekday: selected
                                        ? createDraft.recurrenceByWeekday.filter(
                                            (value) => value !== weekday.value,
                                          )
                                        : [
                                            ...createDraft.recurrenceByWeekday,
                                            weekday.value,
                                          ].sort(),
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

                        {createDraft.recurrenceFreq ? (
                          <div className="portal-calendar-form-grid">
                            <div className="portal-calendar-field">
                              <span>Ends</span>
                              <SelectRoot
                                onValueChange={(value) =>
                                  setCreateDraft({
                                    ...createDraft,
                                    recurrenceEndMode: value as
                                      | "count"
                                      | "never"
                                      | "until",
                                  })
                                }
                                value={createDraft.recurrenceEndMode}
                              >
                                <SelectTrigger
                                  aria-label="Ends"
                                  className={FIELD_SELECT_TRIGGER_CLASS}
                                  shape="rounded"
                                  size="lg"
                                >
                                  <SelectValue>
                                    {optionLabel(
                                      RECURRENCE_END_OPTIONS,
                                      createDraft.recurrenceEndMode,
                                    )}
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectPopup
                                  align="start"
                                  className={FIELD_SELECT_POPUP_CLASS}
                                  sideOffset={4}
                                >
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
                            </div>
                            {createDraft.recurrenceEndMode === "until" ? (
                              <label className="portal-calendar-field">
                                <span>Last occurrence starts by</span>
                                <input
                                  onChange={(event) =>
                                    setCreateDraft({
                                      ...createDraft,
                                      recurrenceUntil: event.target.value,
                                    })
                                  }
                                  required
                                  type="datetime-local"
                                  value={createDraft.recurrenceUntil}
                                />
                              </label>
                            ) : null}
                            {createDraft.recurrenceEndMode === "count" ? (
                              <label className="portal-calendar-field">
                                <span>Occurrence count</span>
                                <input
                                  inputMode="numeric"
                                  min={1}
                                  onChange={(event) =>
                                    setCreateDraft({
                                      ...createDraft,
                                      recurrenceCount: event.target.value,
                                    })
                                  }
                                  required
                                  type="number"
                                  value={createDraft.recurrenceCount}
                                />
                              </label>
                            ) : null}
                          </div>
                        ) : null}
                        <small>
                          Recurrence is expanded server-side in UTC. Monthly events skip
                          months without the selected day.
                        </small>
                      </fieldset>
                    </>
                  )}

                  {createError ? (
                    <div className="portal-calendar-form-error col-span-full" role="alert">
                      {createError}
                    </div>
                  ) : null}
                </div>
              </Dialog.Body>
              <Dialog.Footer>
                <Button
                  appearance="outline"
                  disabled={creating}
                  onClick={() => setCreateDraft(null)}
                  shape="rounded"
                  size="md"
                  type="button"
                  variant="secondary"
                >
                  {COPY.cancel}
                </Button>
                <Button
                  appearance="solid"
                  disabled={creating}
                  shape="rounded"
                  size="md"
                  startIcon={
                    creating ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <CalendarPlus className="size-4" />
                    )
                  }
                  type="submit"
                  variant="primary"
                >
                  {creating ? COPY.creating : COPY.create}
                </Button>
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
        <Dialog.Popup size="md">
          {selectedEvent ? (
            <>
              <Dialog.Header>
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Dialog.Title>{selectedEvent.title}</Dialog.Title>
                    {selectedEvent.detailsVisibility === "busy" ? (
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
                        <LockKeyhole className="size-3.5" />
                        {COPY.busy}
                      </span>
                    ) : null}
                  </div>
                  <Dialog.Description>
                    {formatEventDate(
                      selectedEvent.start,
                      selectedEvent.end,
                      selectedEvent.allDay,
                    )}
                    {selectedEvent.meetingPath ? " · OpenMeet" : ""}
                  </Dialog.Description>
                </div>
              </Dialog.Header>
              <Dialog.Body>
                <div className="grid gap-5">
                  <div className="grid gap-3 rounded-xl border border-border-subtle bg-surface-1 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">{COPY.owner}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                        <UserRound aria-hidden="true" className="size-3.5" />
                        {selectedEvent.ownerName ?? "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Your response</p>
                      <p className="mt-1 text-sm font-medium">
                        {selectedEvent.viewerRsvpStatus
                          ? RSVP_LABELS[selectedEvent.viewerRsvpStatus]
                          : selectedEvent.viewerCanRsvp
                            ? "Awaiting response"
                            : "Not an attendee"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Kind</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                        <Clock3 aria-hidden="true" className="size-3.5" />
                        {selectedEvent.kind === "legacy-meeting"
                          ? "Scheduled meeting"
                          : selectedEvent.kind === "team-busy"
                            ? COPY.teamAvailability
                            : selectedEvent.meetingPath
                              ? "OpenMeet meeting"
                              : "Calendar event"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{COPY.location}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        {selectedEvent.location ?? "—"}
                      </p>
                    </div>
                    {selectedEvent.recurrenceRule ? (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-muted-foreground">{COPY.recurrence}</p>
                        <p className="portal-calendar-monospace mt-1 flex items-center gap-1.5 text-sm font-medium">
                          <Repeat2 aria-hidden="true" className="size-3.5" />
                          {selectedEvent.recurrenceRule}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  {selectedEvent.description ? (
                    <div>
                      <p className="text-sm font-semibold">{COPY.description}</p>
                      <p className="mt-1 whitespace-pre-line text-sm text-secondary-foreground">
                        {selectedEvent.description}
                      </p>
                    </div>
                  ) : null}

                  {selectedEvent.detailsVisibility === "busy" ? (
                    <p className="flex items-start gap-2 rounded-xl border border-border-subtle bg-surface-1 p-3 text-sm text-muted-foreground">
                      <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                      Visibility policy exposes this time as busy without revealing its
                      title or details.
                    </p>
                  ) : null}

                  {selectedEvent.detailsVisibility === "full" ? (
                    <div>
                      <p className="text-sm font-semibold">{COPY.attendees}</p>
                      <p className="mt-1 text-sm text-secondary-foreground">
                        {selectedEvent.attendees.length > 0
                          ? selectedEvent.attendees
                              .map((attendee) => attendee.name ?? attendee.email)
                              .join(", ")
                          : "No attendees added"}
                      </p>
                    </div>
                  ) : null}

                  {selectedEvent.detailsVisibility === "full" ? (
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <Sparkles className="size-4 text-primary" /> AI suggested prompts
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {AI_PROMPT_CHIPS.map((prompt) => (
                          <Button
                            appearance="outline"
                            key={prompt}
                            onClick={() => openAssistantPrompt(prompt, selectedEvent)}
                            size="sm"
                            variant="secondary"
                          >
                            {prompt}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {editDraft ? (
                    <form
                      className="portal-calendar-edit-form"
                      onSubmit={(event) => void saveSelectedEvent(event)}
                    >
                      <div className="portal-calendar-edit-heading">
                        <h4>Edit event</h4>
                        {selectedEvent.isRecurring && selectedEvent.canEditSchedule ? (
                          <div
                            aria-label="Apply edit to"
                            className="portal-calendar-edit-scope"
                            role="radiogroup"
                          >
                            <label>
                              <input
                                checked={editScope === "occurrence"}
                                name="calendar-edit-scope"
                                onChange={() => setEditScope("occurrence")}
                                type="radio"
                              />
                              This event only
                            </label>
                            <label>
                              <input
                                checked={editScope === "series"}
                                name="calendar-edit-scope"
                                onChange={() => setEditScope("series")}
                                type="radio"
                              />
                              Entire series
                            </label>
                          </div>
                        ) : null}
                      </div>
                      {!selectedEvent.canEditSchedule ? (
                        <p className="portal-calendar-private-note">
                          The meeting organizer controls the title and schedule. Editors
                          can update calendar-only location and description details.
                        </p>
                      ) : null}
                      <label className="portal-calendar-field">
                        <span>Title</span>
                        <input
                          disabled={!selectedEvent.canEditSchedule}
                          maxLength={200}
                          onChange={(event) =>
                            setEditDraft({ ...editDraft, title: event.target.value })
                          }
                          required
                          value={editDraft.title}
                        />
                      </label>
                      <div className="portal-calendar-form-grid">
                        <label className="portal-calendar-field">
                          <span>{COPY.start}</span>
                          <input
                            disabled={!selectedEvent.canEditSchedule}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, start: event.target.value })
                            }
                            required
                            type="datetime-local"
                            value={editDraft.start}
                          />
                        </label>
                        <label className="portal-calendar-field">
                          <span>{COPY.end}</span>
                          <input
                            disabled={!selectedEvent.canEditSchedule}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, end: event.target.value })
                            }
                            required
                            type="datetime-local"
                            value={editDraft.end}
                          />
                        </label>
                      </div>
                      <div className="portal-calendar-form-grid">
                        <label className="portal-calendar-field">
                          <span>{COPY.location}</span>
                          <input
                            maxLength={500}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, location: event.target.value })
                            }
                            value={editDraft.location}
                          />
                        </label>
                        <label className="portal-calendar-check-row portal-calendar-edit-all-day">
                          <input
                            checked={editDraft.allDay}
                            disabled={!selectedEvent.canEditSchedule}
                            onChange={(event) =>
                              setEditDraft({ ...editDraft, allDay: event.target.checked })
                            }
                            type="checkbox"
                          />
                          <span>All day</span>
                        </label>
                      </div>
                      <label className="portal-calendar-field">
                        <span>{COPY.description}</span>
                        <textarea
                          maxLength={10_000}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              description: event.target.value,
                            })
                          }
                          rows={2}
                          value={editDraft.description}
                        />
                      </label>
                      <button
                        className="portal-calendar-secondary-button portal-calendar-save-edit"
                        disabled={savingEdit}
                        type="submit"
                      >
                        {savingEdit ? (
                          <LoaderCircle
                            aria-hidden="true"
                            className="portal-calendar-spin"
                            size={14}
                          />
                        ) : null}
                        {selectedEvent.isRecurring && editScope === "occurrence"
                          ? "Save this event"
                          : selectedEvent.isRecurring
                            ? "Save entire series"
                            : "Save changes"}
                      </button>
                    </form>
                  ) : null}

                  {selectedEvent.isOwner && selectedEvent.attendeeStatusSummary ? (
                    <section
                      aria-labelledby="calendar-attendee-status-title"
                      className="portal-calendar-attendee-status"
                    >
                      <h4 id="calendar-attendee-status-title">Attendee responses</h4>
                      <div className="portal-calendar-status-summary">
                        <span>Accepted {selectedEvent.attendeeStatusSummary.accepted}</span>
                        <span>
                          Tentative {selectedEvent.attendeeStatusSummary.tentative}
                        </span>
                        <span>Declined {selectedEvent.attendeeStatusSummary.declined}</span>
                        <span>Pending {selectedEvent.attendeeStatusSummary.pending}</span>
                      </div>
                      {selectedEvent.attendees.length ? (
                        <div>
                          {(["required", "optional"] as const).map((optionality) => {
                            const attendees = selectedEvent.attendees.filter(
                              (attendee) => attendee.optionality === optionality,
                            );

                            if (attendees.length === 0) {
                              return null;
                            }

                            return (
                              <div key={optionality}>
                                <h5>
                                  {optionality === "required"
                                    ? "Required attendees"
                                    : "Optional attendees"}
                                </h5>
                                <ul>
                                  {attendees.map((attendee) => (
                                    <li key={attendee.email}>
                                      <span>{attendee.name ?? attendee.email}</span>
                                      {attendee.name ? <small>{attendee.email}</small> : null}
                                      <strong>{attendee.rsvpStatus ?? "pending"}</strong>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="portal-calendar-muted">No attendees.</p>
                      )}
                    </section>
                  ) : null}

                  {selectedEvent.canDelete && selectedEvent.isRecurring ? (
                    <fieldset className="portal-calendar-delete-scope">
                      <legend>Apply delete to</legend>
                      <label>
                        <input
                          checked={deleteScope === "occurrence"}
                          name="calendar-delete-scope"
                          onChange={() => setDeleteScope("occurrence")}
                          type="radio"
                        />
                        This event only
                      </label>
                      <label>
                        <input
                          checked={deleteScope === "series"}
                          name="calendar-delete-scope"
                          onChange={() => setDeleteScope("series")}
                          type="radio"
                        />
                        Entire series
                      </label>
                    </fieldset>
                  ) : null}

                  {selectedEvent.isRecurring && selectedEvent.viewerCanRsvp ? (
                    <p className="text-sm text-muted-foreground">
                      For recurring events, your response applies to the entire series.
                    </p>
                  ) : null}
                </div>
              </Dialog.Body>
              <Dialog.Footer className="flex-wrap">
                {selectedEvent.canDelete && selectedEvent.kind === "calendar" ? (
                  <Button
                    appearance="ghost"
                    className="me-auto"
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
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("declined")}
                      size="md"
                      variant="destructive"
                    >
                      {RSVP_LABELS.declined}
                    </Button>
                    <Button
                      appearance="outline"
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("tentative")}
                      size="md"
                      variant="secondary"
                    >
                      {RSVP_LABELS.tentative}
                    </Button>
                    <Button
                      appearance="outline"
                      disabled={Boolean(rsvpSaving)}
                      onClick={() => void updateRsvp("accepted")}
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
                    onClick={() => setSelectedEvent(null)}
                    size="md"
                    startIcon={<X className="size-4" />}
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
