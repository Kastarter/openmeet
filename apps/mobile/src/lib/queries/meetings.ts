import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { isApiError, meetingSlugFromPath, type ApiClient, type CalendarEvent, type CalendarEventsResponse, type CreateMeetingResponse, type LiveKitGrant, type RsvpStatus } from "../api";
import type {
  AdmissionQueue,
  AdmissionRequestDto,
  AdmissionStatusResponse,
  CreateCalendarEventResponse,
  DirectoryPerson,
  DirectoryResponse,
  LiveCaptionsState,
  MeetingDetailResponse,
  MeetingNotes,
  MeetingRoomResponse,
  MeetingStatus,
} from "../api/meeting-types";
import { matchPeople } from "../meetings/people";
import { deviceTimeZone, normalizeTimeZone } from "../meetings/time";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

/** Join opens 15 minutes before the start, as in the web app's lifecycle grace. */
const JOIN_EARLY_MS = 15 * 60_000;
const CALENDAR_POLL_MS = 60_000;
const ADMISSION_QUEUE_POLL_MS = 6_000;

const meetingPath = (meetingId: string) => `/api/meetings/${encodeURIComponent(meetingId)}`;
const slugQuery = (slug: string) => `slug=${encodeURIComponent(slug)}`;

export function isJoinable(event: CalendarEvent, now = Date.now()) {
  if (!event.extendedProps.meetingId || !meetingSlugFromPath(event.extendedProps.meetingPath)) return false;
  return new Date(event.start).getTime() - JOIN_EARLY_MS <= now && now <= new Date(event.end).getTime();
}

// ---------------------------------------------------------------------------
// Calendar

export function useCalendarRange(start: string, end: string) {
  const api = useApi();
  return useQuery<CalendarEvent[]>({
    queryFn: ({ signal }) =>
      api
        .get<CalendarEventsResponse>(`/api/calendar/events?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`, { signal })
        .then((response) => response.events),
    queryKey: queryKeys.calendar.range(start, end),
    refetchInterval: CALENDAR_POLL_MS,
    // Moving between weeks keeps the last week on screen until the next arrives.
    placeholderData: keepPreviousData,
  });
}

/**
 * The zone meeting times show in: the person's OpenMeet profile zone (what
 * the web app and invite emails use), else the device's.
 */
export function useMeetingTimeZone() {
  const api = useApi();
  const query = useQuery({
    queryFn: ({ signal }) =>
      api.get<{ profile: { timeZone: string | null } }>("/api/profile", { signal }).then((response) => normalizeTimeZone(response.profile.timeZone)),
    queryKey: queryKeys.calendar.timeZone(),
    staleTime: 10 * 60_000,
  });
  const device = deviceTimeZone();
  const profile = query.data ?? null;
  return { device, profile, timeZone: profile ?? device };
}

/** An event from any loaded calendar range (detail screens open instantly from the list's cache). */
export function findCachedEvent(queryClient: QueryClient, id: string): CalendarEvent | null {
  for (const [, events] of queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all })) {
    const match = events?.find?.((event) => event.id === id);
    if (match) return match;
  }
  return null;
}

export function findCachedEventByMeetingId(queryClient: QueryClient, meetingId: string): CalendarEvent | null {
  for (const [, events] of queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all })) {
    const match = events?.find?.((event) => event.extendedProps.meetingId === meetingId);
    if (match) return match;
  }
  return null;
}

// ---------------------------------------------------------------------------
// One meeting

export function useMeetingDetail(meetingId: string | null | undefined) {
  const api = useApi();
  return useQuery({
    enabled: Boolean(meetingId),
    queryFn: ({ signal }) => api.get<MeetingDetailResponse>(`${meetingPath(meetingId!)}/detail`, { signal }),
    queryKey: queryKeys.meetings.detail(meetingId ?? ""),
  });
}

/** One transcript line as the web shows it (`normalizeTranscriptSegments`). */
export interface MeetingTranscriptSegment {
  index: number;
  speaker: string | null;
  text: string;
  timestamp: string | null;
}

/**
 * `GET /api/meetings/[id]/notes` with the fields the notes screen needs on top
 * of the base shape: who can edit, when the AI notes were edited, and the
 * transcript's speaker segments. Older servers omit them, so all are optional.
 */
export type MeetingNotesView = Omit<MeetingNotes, "aiNotes" | "transcript"> & {
  aiNotes: (NonNullable<MeetingNotes["aiNotes"]> & { editedAt?: string | null; editedByName?: string | null }) | null;
  canEdit?: boolean;
  transcript: (NonNullable<MeetingNotes["transcript"]> & { segments?: MeetingTranscriptSegment[] }) | null;
};

export function useMeetingNotes(meetingId: string) {
  const api = useApi();
  return useQuery({
    meta: { persist: false },
    queryFn: ({ signal }) => api.get<{ notes: MeetingNotesView }>(`${meetingPath(meetingId)}/notes`, { signal }).then((response) => response.notes),
    queryKey: queryKeys.meetings.notes(meetingId),
    // Notes generate a minute or two after a call; poll while they are being written.
    refetchInterval: (query) => (query.state.data?.aiNotes && /^(pending|running)$/.test(query.state.data.aiNotes.status) ? 15_000 : false),
  });
}

export interface SaveMeetingNotesResult {
  editedAt: string | null;
  editedByName: string | null;
  ok: true;
  updatedAt: string;
  version: number;
}

/**
 * The organizer's edit of the AI notes (`PUT /api/meetings/[id]/notes`). A
 * stale `expectedVersion` fails with a 409 ApiError carrying the server's
 * conflict message; reload the notes and edit again.
 */
export function useSaveMeetingNotes(meetingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contentMd, expectedVersion }: { contentMd: string; expectedVersion: number }) =>
      api.request<SaveMeetingNotesResult>(`${meetingPath(meetingId)}/notes`, {
        // The client sends JSON bodies with content-type: application/json.
        body: { contentMd, expectedVersion },
        method: "PUT",
      }),
    onSuccess: (result, { contentMd }) => {
      queryClient.setQueryData<MeetingNotesView>(queryKeys.meetings.notes(meetingId), (current) =>
        current?.aiNotes
          ? {
              ...current,
              aiNotes: { ...current.aiNotes, contentMd, editedAt: result.editedAt, editedByName: result.editedByName, updatedAt: result.updatedAt, version: result.version },
            }
          : current,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.meetings.notes(meetingId) }),
  });
}

// ---------------------------------------------------------------------------
// Scheduling

export type Recurrence = "none" | "daily" | "weekly" | "monthly";

export interface MeetingDraft {
  agenda: string;
  durationMinutes: number;
  invitees: { email: string; name: string }[];
  lobbyEnabled: boolean;
  recurrence: Recurrence;
  /** 0 = Sunday, in the meeting's zone (weekly only). */
  recurrenceWeekday: number;
  startsAt: Date;
  timeZone: string;
  title: string;
}

export interface EditTarget {
  meetingId: string;
  version: number;
  lobbyEnabled: boolean;
}

/** Body for `POST /api/calendar/events` (the web's schedule form). */
export function createEventBody(draft: MeetingDraft) {
  const endsAt = new Date(draft.startsAt.getTime() + draft.durationMinutes * 60_000);
  const recurring = draft.recurrence !== "none";
  return {
    agenda: draft.agenda.trim(),
    allDay: false,
    attendeeEmails: draft.invitees.map((person) => person.email),
    coHostEmails: [],
    description: draft.agenda.trim() || null,
    endsAt: endsAt.toISOString(),
    makeMeeting: true,
    meetingType: "regular",
    optionalAttendeeEmails: [],
    recurrenceByWeekday: draft.recurrence === "weekly" ? [draft.recurrenceWeekday] : null,
    recurrenceCount: null,
    recurrenceFreq: recurring ? draft.recurrence : null,
    recurrenceInterval: 1,
    recurrenceUntil: null,
    scheduledTimeZone: draft.timeZone,
    shares: [],
    startsAt: draft.startsAt.toISOString(),
    title: draft.title.trim(),
    visibility: "private",
  };
}

/** Body for `PATCH /api/meetings/[id]` (a full replacement, like the web's edit dialog). */
export function updateMeetingBody(draft: MeetingDraft, version: number) {
  return {
    agenda: draft.agenda.trim(),
    durationMinutes: draft.durationMinutes,
    expectedVersion: version,
    inviteeEmails: draft.invitees.map((person) => person.email),
    meetingType: "regular",
    optionalInviteeEmails: [],
    scheduledAt: draft.startsAt.toISOString(),
    scheduledTimeZone: draft.timeZone,
    title: draft.title.trim(),
  };
}

export function useSaveMeeting() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ draft, edit }: { draft: MeetingDraft; edit?: EditTarget }) => {
      let meetingId: string | null;
      if (edit) {
        await api.request(meetingPath(edit.meetingId), { body: updateMeetingBody(draft, edit.version), method: "PATCH" });
        meetingId = edit.meetingId;
      } else {
        const created = await api.post<CreateCalendarEventResponse>("/api/calendar/events", createEventBody(draft));
        meetingId = created.event.meetingId;
      }
      // The waiting room is its own setting (`PATCH .../admission`).
      const lobbyBefore = edit?.lobbyEnabled ?? false;
      if (meetingId && draft.lobbyEnabled !== lobbyBefore) {
        await setLobby(api, meetingId, draft.lobbyEnabled);
      }
      return { meetingId };
    },
    onSettled: (_data, _error, { edit }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      if (edit) void queryClient.invalidateQueries({ queryKey: queryKeys.meetings.detail(edit.meetingId) });
    },
  });
}

/**
 * Cancels (future meetings, invitees are emailed) or deletes a calendar
 * event. Recurring events can drop one occurrence or the whole series.
 */
export function useCancelMeeting() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ event, scope }: { event: CalendarEvent; scope: "occurrence" | "series" }) => {
      const params = new URLSearchParams({ scope });
      if (scope === "occurrence" && event.extendedProps.recurrenceInstanceDate) {
        params.set("recurrenceInstanceDate", event.extendedProps.recurrenceInstanceDate);
      }
      return api.delete(`/api/calendar/events/${encodeURIComponent(event.extendedProps.eventId)}?${params}`);
    },
    onMutate: async ({ event, scope }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.calendar.all });
      const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all });
      queryClient.setQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all }, (events) =>
        Array.isArray(events)
          ? events.filter((item) => (scope === "series" ? item.extendedProps.eventId !== event.extendedProps.eventId : item.id !== event.id))
          : events,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      for (const [key, data] of context?.previous ?? []) queryClient.setQueryData(key, data);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.meetings.all });
    },
  });
}

export function useRsvp() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, meetingId, status }: { eventId?: string; meetingId?: string | null; status: RsvpStatus }) =>
      eventId
        ? api.request(`/api/calendar/events/${encodeURIComponent(eventId)}/rsvp`, { body: { rsvpStatus: status }, method: "PATCH" })
        : api.request(`${meetingPath(meetingId!)}/rsvp`, { body: { rsvpStatus: status }, method: "PATCH" }),
    onMutate: async ({ eventId, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.calendar.all });
      const previous = queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all });
      queryClient.setQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all }, (events) =>
        Array.isArray(events)
          ? events.map((item) => (item.extendedProps.eventId === eventId ? { ...item, extendedProps: { ...item.extendedProps, viewerRsvpStatus: status } } : item))
          : events,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      for (const [key, data] of context?.previous ?? []) queryClient.setQueryData(key, data);
    },
    onSettled: (_data, _error, { meetingId }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      if (meetingId) void queryClient.invalidateQueries({ queryKey: queryKeys.meetings.detail(meetingId) });
    },
  });
}

/** Directory search for the people picker (your organization, without guests). */
export function usePeopleSearch(query: string) {
  const api = useApi();
  const trimmed = query.trim().slice(0, 80);
  return useQuery<DirectoryPerson[]>({
    meta: { persist: false },
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) =>
      api
        .get<DirectoryResponse>(`/api/messaging/directory?q=${encodeURIComponent(trimmed)}`, { signal })
        .then((response) => matchPeople(response.data.people, trimmed)),
    queryKey: queryKeys.meetings.people(trimmed),
    staleTime: 60_000,
  });
}

/** Creates an instant meeting (organizer = signed-in user) and opens the pre-join screen. */
export function useStartInstantMeeting() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => api.post<CreateMeetingResponse>("/api/meetings", { title }).then((response) => response.meeting),
    onSuccess: (meeting) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      openJoin(meeting.id, meeting.slug, meeting.title);
    },
  });
}

/** Pre-join screen (camera/mic preview, then the waiting room or the call). */
export function openJoin(meetingId: string, slug: string, title: string) {
  router.push({ params: { id: meetingId, slug, title }, pathname: "/join/[id]" });
}

/** Kept for callers that go straight into the call. */
export function openCall(meetingId: string, slug: string, title: string) {
  openJoin(meetingId, slug, title);
}

// ---------------------------------------------------------------------------
// Joining and the waiting room

export function requestCallToken(api: ApiClient, meetingId: string, slug: string, signal?: AbortSignal) {
  return api.post<LiveKitGrant>(`${meetingPath(meetingId)}/livekit/token`, { slug }, { signal });
}

export function knock(api: ApiClient, meetingId: string, slug: string) {
  return api.post<{ request: AdmissionRequestDto }>(`${meetingPath(meetingId)}/admission?${slugQuery(slug)}`).then((response) => response.request);
}

export function admissionStatus(api: ApiClient, meetingId: string, slug: string, signal?: AbortSignal) {
  return api.get<AdmissionStatusResponse>(`${meetingPath(meetingId)}/admission?${slugQuery(slug)}`, { signal });
}

export function meetingStatus(api: ApiClient, meetingId: string, slug: string, signal?: AbortSignal) {
  return api.get<MeetingStatus>(`${meetingPath(meetingId)}/status?${slugQuery(slug)}`, { signal });
}

/** Keeps a live meeting from expiring while the call is open (the web sends it every 5 minutes). */
export function meetingHeartbeat(api: ApiClient, meetingId: string, slug: string) {
  return api.post<{ endedAt: string | null }>(`${meetingPath(meetingId)}/status?${slugQuery(slug)}`);
}

function setLobby(api: ApiClient, meetingId: string, lobbyEnabled: boolean) {
  return api.request<{ deniedWaitingCount: number; lobbyEnabled: boolean }>(`${meetingPath(meetingId)}/admission`, {
    body: { lobbyEnabled },
    method: "PATCH",
  });
}

/** Host: who is knocking, and whether the waiting room is on. Polls every 6 s like the web. */
export function useAdmissionQueue(meetingId: string, enabled: boolean) {
  const api = useApi();
  return useQuery({
    enabled,
    meta: { persist: false },
    queryFn: ({ signal }) => api.get<AdmissionQueue>(`${meetingPath(meetingId)}/admission`, { signal }),
    queryKey: queryKeys.meetings.admission(meetingId),
    refetchInterval: ADMISSION_QUEUE_POLL_MS,
    retry: (count, error) => !(isApiError(error) && error.status === 403) && count < 2,
  });
}

export function useDecideAdmission(meetingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.meetings.admission(meetingId);
  return useMutation({
    mutationFn: ({ requestId, status }: { requestId: string; status: "admitted" | "denied" }) =>
      api.request(`${meetingPath(meetingId)}/admission/${encodeURIComponent(requestId)}`, { body: { status }, method: "PATCH" }),
    onMutate: async ({ requestId }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<AdmissionQueue>(key);
      queryClient.setQueryData<AdmissionQueue>(key, (queue) => (queue ? { ...queue, requests: queue.requests.filter((item) => item.id !== requestId) } : queue));
      return { previous };
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: key }),
  });
}

export function useSetLobby(meetingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.meetings.admission(meetingId);
  return useMutation({
    mutationFn: (lobbyEnabled: boolean) => setLobby(api, meetingId, lobbyEnabled),
    onMutate: async (lobbyEnabled) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<AdmissionQueue>(key);
      queryClient.setQueryData<AdmissionQueue>(key, (queue) => ({ lobbyEnabled, requests: lobbyEnabled ? (queue?.requests ?? []) : [] }));
      return { previous };
    },
    onError: (_error, _variables, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: queryKeys.meetings.detail(meetingId) });
    },
  });
}

// ---------------------------------------------------------------------------
// In the call

export function setHandRaised(api: ApiClient, meetingId: string, slug: string, raised: boolean, identity?: string) {
  return api.post<{ ok: true }>(`${meetingPath(meetingId)}/livekit/hand`, identity ? { identity, raised, slug } : { raised, slug });
}

export type ModerationAction = { action: "mute"; identity: string } | { action: "mute-all" } | { action: "remove"; identity: string };

export function moderate(api: ApiClient, meetingId: string, slug: string, action: ModerationAction) {
  return api.post<{ muted?: number; removed?: boolean }>(`${meetingPath(meetingId)}/livekit/moderation`, { ...action, slug });
}

export function useLiveCaptions(meetingId: string, slug: string, enabled: boolean) {
  const api = useApi();
  return useQuery({
    enabled,
    meta: { persist: false },
    queryFn: ({ signal }) => api.get<LiveCaptionsState>(`${meetingPath(meetingId)}/live-captions?${slugQuery(slug)}`, { signal }),
    queryKey: queryKeys.meetings.captions(meetingId),
    staleTime: 30_000,
  });
}

export function setLiveCaptions(api: ApiClient, meetingId: string, slug: string, enabled: boolean) {
  return api.post<{ requested: boolean }>(`${meetingPath(meetingId)}/live-captions`, { enabled, slug });
}

/** The meeting's chat room (Rocket.Chat group); the call chat reads and sends there. */
export function useMeetingRoom(meetingId: string, enabled: boolean) {
  const api = useApi();
  return useQuery({
    enabled,
    queryFn: () => api.post<MeetingRoomResponse>(`${meetingPath(meetingId)}/room`),
    queryKey: queryKeys.meetings.room(meetingId),
    retry: 1,
    staleTime: Infinity,
  });
}

export function endMeetingForAll(api: ApiClient, meetingId: string) {
  return api.post<{ endedAt: string | null }>(`${meetingPath(meetingId)}/end`);
}
