/**
 * Meeting times in the person's time zone. The zone comes from their OpenMeet
 * profile (`GET /api/profile` `timeZone`, the one the web app shows and emails
 * use); without one, the device zone. Everything here is pure (the zone and
 * "now" are arguments) so it is unit tested in any machine zone.
 */

const MINUTE = 60_000;
export const DAY_MS = 86_400_000;

/** The device's IANA zone ("Asia/Riyadh"), or UTC when the platform hides it. */
export function deviceTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** A valid IANA zone, or null (so a bad profile value falls back to the device zone). */
export function normalizeTimeZone(zone: string | null | undefined) {
  if (!zone) return null;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone }).format(0);
    return zone;
  } catch {
    return null;
  }
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string, options: Intl.DateTimeFormatOptions) {
  const key = `${timeZone}|${JSON.stringify(options)}`;
  let value = formatters.get(key);
  if (!value) {
    value = new Intl.DateTimeFormat("en", { ...options, timeZone });
    formatters.set(key, value);
  }
  return value;
}

/** Calendar date (year, month 1-12, day) of an instant in a zone. */
export function zonedParts(instant: Date | number | string, timeZone: string) {
  const date = new Date(instant);
  const parts = formatter(timeZone, { day: "numeric", hour: "numeric", hourCycle: "h23", minute: "numeric", month: "numeric", year: "numeric" }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { day: get("day"), hour: get("hour") % 24, minute: get("minute"), month: get("month"), year: get("year") };
}

/** "2026-11-29": the day an instant falls on in a zone (a stable grouping key). */
export function dayKey(instant: Date | number | string, timeZone: string) {
  const { day, month, year } = zonedParts(instant, timeZone);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Offset of a zone from UTC at an instant, in minutes (Riyadh = +180). */
export function zoneOffsetMinutes(instant: Date | number, timeZone: string) {
  const date = new Date(instant);
  const { day, hour, minute, month, year } = zonedParts(date, timeZone);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const truncated = Math.floor(date.getTime() / MINUTE) * MINUTE;
  return Math.round((asUtc - truncated) / MINUTE);
}

/**
 * The instant of a wall-clock time in a zone (`zonedTime("2026-11-29", 9, 30,
 * "Asia/Riyadh")` = 06:30Z). Handles DST: the offset is re-read at the guess.
 */
export function zonedTime(key: string, hour: number, minute: number, timeZone: string) {
  const [year, month, day] = key.split("-").map(Number) as [number, number, number];
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const first = guess - zoneOffsetMinutes(guess, timeZone) * MINUTE;
  const second = guess - zoneOffsetMinutes(first, timeZone) * MINUTE;
  return new Date(second);
}

/** Midnight that starts a day key, in a zone. */
export function startOfZonedDay(key: string, timeZone: string) {
  return zonedTime(key, 0, 0, timeZone);
}

/** Day key `days` after `key` (calendar arithmetic, no zone needed). */
export function addDays(key: string, days: number) {
  const [year, month, day] = key.split("-").map(Number) as [number, number, number];
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday, for a day key. */
export function weekday(key: string) {
  const [year, month, day] = key.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Whole days from `a` to `b` (both day keys). */
export function daysBetween(a: string, b: string) {
  const toUtc = (key: string) => {
    const [year, month, day] = key.split("-").map(Number) as [number, number, number];
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
}

/** First day (key) of the week containing `key`. Weeks start on `weekStartsOn` (0 Sunday, 1 Monday). */
export function startOfWeek(key: string, weekStartsOn = 0) {
  return addDays(key, -((weekday(key) - weekStartsOn + 7) % 7));
}

export function formatTimeIn(instant: Date | number | string, timeZone: string) {
  return formatter(timeZone, { hour: "numeric", minute: "2-digit" }).format(new Date(instant));
}

export function formatTimeRangeIn(start: string, end: string, timeZone: string) {
  return `${formatTimeIn(start, timeZone)} – ${formatTimeIn(end, timeZone)}`;
}

/** "Today", "Tomorrow", "Yesterday", else "Wednesday, 3 December". */
export function formatDayLabel(key: string, todayKey: string, timeZone = "UTC") {
  const diff = daysBetween(todayKey, key);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return formatter(timeZone, { day: "numeric", month: "long", weekday: "long" }).format(startOfZonedDay(key, timeZone));
}

/** "Sat 29 Nov" style label for the full date (headers, detail screen). */
export function formatLongDate(instant: Date | number | string, timeZone: string) {
  return formatter(timeZone, { day: "numeric", month: "long", weekday: "long", year: "numeric" }).format(new Date(instant));
}

/** Short weekday and date for the week strip: { weekday: "Mon", day: "1" }. */
export function formatStripDay(key: string, timeZone: string) {
  const date = startOfZonedDay(key, timeZone);
  return {
    day: String(Number(key.slice(8, 10))),
    weekday: formatter(timeZone, { weekday: "short" }).format(date),
  };
}

/** "November 2026" for a day key. */
export function formatMonthTitle(key: string, timeZone: string) {
  return formatter(timeZone, { month: "long", year: "numeric" }).format(startOfZonedDay(key, timeZone));
}

/** "GMT+3" style abbreviation of a zone at an instant. */
export function zoneAbbreviation(instant: Date | number | string, timeZone: string) {
  const parts = formatter(timeZone, { hour: "numeric", timeZoneName: "short" }).formatToParts(new Date(instant));
  return parts.find((part) => part.type === "timeZoneName")?.value ?? timeZone;
}

/** "Starts in 5 min", "Started 3 min ago", "In progress", "Ended". */
export function relativeStart(start: string, end: string, now: number) {
  const startMs = new Date(start).getTime();
  const endMs = new Date(end).getTime();
  if (now >= endMs) return "Ended";
  if (now >= startMs) {
    const minutes = Math.floor((now - startMs) / MINUTE);
    return minutes < 1 ? "Just started" : `Started ${minutes} min ago`;
  }
  const minutes = Math.ceil((startMs - now) / MINUTE);
  if (minutes <= 60) return `Starts in ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Starts in ${hours} h`;
  return null;
}

/** Meeting length: "30 min", "1 h", "1 h 15 min". */
export function durationLabel(start: string, end: string) {
  const minutes = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / MINUTE));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** Next half hour boundary after `now` (the default start for a new meeting), as a Date. */
export function nextHalfHour(now: number) {
  const step = 30 * MINUTE;
  return new Date(Math.ceil((now + MINUTE) / step) * step);
}
