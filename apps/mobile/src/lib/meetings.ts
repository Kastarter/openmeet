import { meetingSlugFromPath, type CalendarEvent } from "./api";

/**
 * Calendar events the Meetings list has loaded, keyed by event id, so the
 * detail screen opens instantly without a per-event endpoint.
 */
const events = new Map<string, CalendarEvent>();

export function rememberEvents(list: CalendarEvent[]) {
  for (const event of list) events.set(event.id, event);
}

export function cachedEvent(id: string) {
  return events.get(id) ?? null;
}

/** Join opens 15 minutes before the start, as in the web app's lifecycle grace. */
const JOIN_EARLY_MS = 15 * 60_000;

export function isJoinable(event: CalendarEvent, now = Date.now()) {
  if (!event.extendedProps.meetingId || !meetingSlugFromPath(event.extendedProps.meetingPath)) return false;
  return new Date(event.start).getTime() - JOIN_EARLY_MS <= now && now <= new Date(event.end).getTime();
}
