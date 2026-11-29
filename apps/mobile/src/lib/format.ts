import type { Room } from "./api";

const timeFormat = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });
const weekdayFormat = new Intl.DateTimeFormat("en", { weekday: "short" });
const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" });
const longDateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", weekday: "long" });

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayDiff(a: Date, b: Date) {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86_400_000);
}

export function formatTime(iso: string) {
  return timeFormat.format(new Date(iso));
}

/** Room list style: time today, "Yesterday", weekday this week, else date. */
export function formatListTimestamp(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  const diff = dayDiff(new Date(), date);
  if (diff <= 0) return timeFormat.format(date);
  if (diff === 1) return "Yesterday";
  if (diff < 7) return weekdayFormat.format(date);
  return dateFormat.format(date);
}

export function formatDayHeading(iso: string) {
  const date = new Date(iso);
  const diff = dayDiff(date, new Date());
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return longDateFormat.format(date);
}

export function formatRelative(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604_800) return `${Math.floor(seconds / 86_400)}d`;
  return dateFormat.format(new Date(iso));
}

export function formatTimeRange(startIso: string, endIso: string) {
  return `${timeFormat.format(new Date(startIso))} – ${timeFormat.format(new Date(endIso))}`;
}

export function durationLabel(startIso: string, endIso: string) {
  const minutes = Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Meeting chat groups are named `meeting-<title-slug>-<random>`. */
export function isMeetingRoom(room: Pick<Room, "kind" | "name">) {
  return (room.kind === "group" || room.kind === "private") && room.name.startsWith("meeting-");
}

export function roomTitle(room: Pick<Room, "displayName" | "kind" | "name">) {
  if (isMeetingRoom(room) && room.displayName === room.name) {
    // The suffix is 16 random bytes in base64url (22 characters, which may
    // themselves contain "-"), so cut by length rather than by separator.
    const base = room.name.replace(/^meeting-/, "");
    const words = (/^.+-[A-Za-z0-9_-]{22}$/.test(base) ? base.slice(0, -23) : base)
      .split("-")
      .filter(Boolean);
    const text = words.join(" ");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Meeting chat";
  }
  return room.displayName || room.name;
}
