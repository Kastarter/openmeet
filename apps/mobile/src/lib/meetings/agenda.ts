import type { CalendarEvent } from "../api";
import { addDays, dayKey, startOfWeek, startOfZonedDay } from "./time";

/**
 * Agenda logic for the calendar screen: which range to load, and how events
 * group into days. Pure (the zone and "now" are arguments); unit tested.
 */

export type AgendaMode = "day" | "week";

export interface AgendaDay {
  /** "2026-11-29" in the person's zone. */
  key: string;
  /** All-day events first, then by start time. */
  events: CalendarEvent[];
}

/** The days a view shows: one day, or the week (Sunday first by default) containing `anchor`. */
export function visibleDays(mode: AgendaMode, anchor: string, weekStartsOn = 0) {
  if (mode === "day") return [anchor];
  const first = startOfWeek(anchor, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(first, index));
}

/** The ISO range to request for a list of day keys (midnight to midnight in the zone). */
export function rangeForDays(days: string[], timeZone: string) {
  const first = days[0]!;
  const last = days[days.length - 1]!;
  return {
    end: startOfZonedDay(addDays(last, 1), timeZone).toISOString(),
    start: startOfZonedDay(first, timeZone).toISOString(),
  };
}

function compareEvents(a: CalendarEvent, b: CalendarEvent) {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  return a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.title.localeCompare(b.title);
}

/**
 * Groups events into the given days. A timed event appears on every day it
 * overlaps (a meeting across midnight shows on both). All-day events carry
 * date-only bounds (`end` exclusive), so they map by date, not by zone.
 * Duplicate ids (one event from two overlapping range loads) collapse.
 */
export function groupByDay(events: CalendarEvent[], days: string[], timeZone: string): AgendaDay[] {
  const unique = new Map<string, CalendarEvent>();
  for (const event of events) unique.set(event.id, event);
  const byDay = new Map<string, CalendarEvent[]>(days.map((key) => [key, []]));
  for (const event of unique.values()) {
    for (const key of days) {
      if (occursOn(event, key, timeZone)) byDay.get(key)!.push(event);
    }
  }
  return days.map((key) => ({ events: (byDay.get(key) ?? []).sort(compareEvents), key }));
}

export function occursOn(event: CalendarEvent, key: string, timeZone: string) {
  if (event.allDay) {
    const start = event.start.slice(0, 10);
    const end = event.end ? event.end.slice(0, 10) : addDays(start, 1);
    return start <= key && key < (end > start ? end : addDays(start, 1));
  }
  const dayStart = startOfZonedDay(key, timeZone).getTime();
  const dayEnd = startOfZonedDay(addDays(key, 1), timeZone).getTime();
  const start = new Date(event.start).getTime();
  const end = Math.max(new Date(event.end).getTime(), start + 1);
  return start < dayEnd && end > dayStart;
}

export type EventPhase = "upcoming" | "live" | "ended";

export function eventPhase(event: CalendarEvent, now: number): EventPhase {
  const start = new Date(event.start).getTime();
  const end = new Date(event.end).getTime();
  if (now >= end) return "ended";
  if (now >= start) return "live";
  return "upcoming";
}

/** The event to highlight as "next up" on today: live first, else the next to start. */
export function nextUp(events: CalendarEvent[], now: number) {
  const timed = events.filter((event) => !event.allDay);
  return timed.find((event) => eventPhase(event, now) === "live") ?? timed.find((event) => eventPhase(event, now) === "upcoming") ?? null;
}

/** Number of timed events per day key, for the dots in the week strip. */
export function countsByDay(days: AgendaDay[]) {
  return Object.fromEntries(days.map((day) => [day.key, day.events.length]));
}

/** Shift an anchor day by one step of the current mode. */
export function shiftAnchor(mode: AgendaMode, anchor: string, direction: 1 | -1) {
  return addDays(anchor, mode === "day" ? direction : direction * 7);
}

export function todayKey(now: number, timeZone: string) {
  return dayKey(now, timeZone);
}
