import type { CalendarEvent, CalendarViewType, WeekStart } from "./types";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export function dayStart(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

export function addDays(value: Date, amount: number): Date {
  const next = new Date(value);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(value: Date, amount: number): Date {
  const next = new Date(value.getFullYear(), value.getMonth() + amount, 1);
  // Keep the day of month when the target month is long enough.
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(value.getDate(), lastDay));
  next.setHours(value.getHours(), value.getMinutes(), value.getSeconds(), value.getMilliseconds());
  return next;
}

export function weekStartOf(value: Date, weekStartsOn: WeekStart): Date {
  const start = dayStart(value);
  return addDays(start, -((start.getDay() - weekStartsOn + 7) % 7));
}

export function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function dayKey(value: Date): string {
  return `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`;
}

export function isWeekendDay(value: Date): boolean {
  const day = value.getDay();
  return day === 0 || day === 6;
}

export function daysApart(a: Date, b: Date): number {
  return Math.round((dayStart(a).getTime() - dayStart(b).getTime()) / (24 * HOUR));
}

/** Start and exclusive end of an event. Missing end means one hour, or one day if all-day. */
export function eventRange(event: CalendarEvent): { start: Date; end: Date } {
  const start = toDate(event.start);
  let end = event.end ? toDate(event.end) : null;
  if (!end || !Number.isFinite(end.getTime()) || end.getTime() <= start.getTime()) {
    end = new Date(start.getTime() + (event.allDay ? 24 * HOUR : HOUR));
  }
  return { start, end };
}

export function overlapsDay(event: CalendarEvent, day: Date): boolean {
  const { start, end } = eventRange(event);
  const from = dayStart(day);
  const to = addDays(from, 1);
  if (!Number.isFinite(start.getTime())) return false;
  return start < to && end > from;
}

/** Ordered weekday dates starting at the given week start. */
export function weekDays(anchor: Date, weekStartsOn: WeekStart): Date[] {
  const first = weekStartOf(anchor, weekStartsOn);
  return Array.from({ length: 7 }, (_, index) => addDays(first, index));
}

/** Whole weeks covering the anchor's month. */
export function monthWeeks(anchor: Date, weekStartsOn: WeekStart): Date[][] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const weeks: Date[][] = [];
  let cursor = weekStartOf(first, weekStartsOn);
  while (cursor <= last) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(cursor, index)));
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

export function shiftDate(value: Date, view: CalendarViewType, direction: 1 | -1): Date {
  if (view === "month") return addMonths(value, direction);
  return addDays(value, view === "week" ? 7 * direction : direction);
}

const titleFormat = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
});
const monthYearFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const shortDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const weekdayShort = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const weekdayLong = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const hourFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric" });

export const formatTitle = (value: Date) => titleFormat.format(value);
export const formatMonthYear = (value: Date) => monthYearFormat.format(value);
export const formatShortDate = (value: Date) => shortDateFormat.format(value);
export const formatWeekdayShort = (value: Date) => weekdayShort.format(value);
export const formatWeekdayLong = (value: Date) => weekdayLong.format(value);
export const formatTime = (value: Date) => timeFormat.format(value);

export function formatHourLabel(hour: number): string {
  return hourFormat.format(new Date(2000, 0, 1, hour));
}

export function rangeAnnouncement(value: Date, view: CalendarViewType): string {
  if (view === "month") return formatMonthYear(value);
  if (view === "week") return `Week of ${formatShortDate(value)}`;
  return formatTitle(value);
}
