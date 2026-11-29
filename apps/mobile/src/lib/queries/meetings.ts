import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { meetingSlugFromPath, type CalendarEvent, type CalendarEventsResponse, type CreateMeetingResponse } from "../api";

/** Join opens 15 minutes before the start, as in the web app's lifecycle grace. */
const JOIN_EARLY_MS = 15 * 60_000;

export function isJoinable(event: CalendarEvent, now = Date.now()) {
  if (!event.extendedProps.meetingId || !meetingSlugFromPath(event.extendedProps.meetingPath)) return false;
  return new Date(event.start).getTime() - JOIN_EARLY_MS <= now && now <= new Date(event.end).getTime();
}
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

export const UPCOMING_DAYS = 14;

/** Today 00:00 local to `days` later, as ISO instants. Stable within a day so the key doesn't churn. */
export function upcomingRange(days = UPCOMING_DAYS, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + days * 86_400_000);
  return { end: end.toISOString(), start: start.toISOString() };
}

export function useCalendarRange(start: string, end: string) {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api
        .get<CalendarEventsResponse>(`/api/calendar/events?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`, { signal })
        .then((response) => response.events),
    queryKey: queryKeys.calendar.range(start, end),
    refetchInterval: 60_000,
  });
}

/** An event from any loaded calendar range (the detail screen opens instantly from the list's cache). */
export function findCachedEvent(queryClient: QueryClient, id: string): CalendarEvent | null {
  for (const [, events] of queryClient.getQueriesData<CalendarEvent[]>({ queryKey: queryKeys.calendar.all })) {
    const match = events?.find((event) => event.id === id);
    if (match) return match;
  }
  return null;
}

/** Creates an instant meeting (organizer = signed-in user) and opens the call. */
export function useStartInstantMeeting() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (title: string) => api.post<CreateMeetingResponse>("/api/meetings", { title }).then((response) => response.meeting),
    onSuccess: (meeting) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
      openCall(meeting.id, meeting.slug, meeting.title);
    },
  });
}

export function openCall(meetingId: string, slug: string, title: string) {
  router.push({ params: { id: meetingId, slug, title }, pathname: "/call/[id]" });
}
