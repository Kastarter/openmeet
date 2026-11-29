import type { NotificationItem } from "./api";

export type ActivityFilter = "all" | "mentions" | "calls" | "meetings";

export const ACTIVITY_FILTERS: { label: string; value: ActivityFilter }[] = [
  { label: "All", value: "all" },
  { label: "Mentions", value: "mentions" },
  { label: "Calls", value: "calls" },
  { label: "Meetings", value: "meetings" },
];

const FILTER_TYPES: Record<Exclude<ActivityFilter, "all">, ReadonlySet<string>> = {
  calls: new Set(["call_invite", "meeting_participant_joined"]),
  meetings: new Set(["meeting_invited", "meeting_cancelled", "meeting_starting_soon", "ai_notes_ready", "action_item_assigned"]),
  mentions: new Set(["mention"]),
};

export function matchesFilter(item: Pick<NotificationItem, "type">, filter: ActivityFilter) {
  return filter === "all" || FILTER_TYPES[filter].has(item.type);
}

export interface ActivitySection {
  data: NotificationItem[];
  key: string;
  title: string;
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** "Today", "Yesterday", a weekday within the last week, then "Mon, 3 Nov" (and the year when it differs). */
export function dayTitle(date: Date, now = new Date()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - day.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return day.toLocaleDateString(undefined, { weekday: "long" });
  return day.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    weekday: "short",
    ...(day.getFullYear() === today.getFullYear() ? {} : { year: "numeric" }),
  });
}

/** Newest-first items, filtered, in one section per local day. */
export function groupActivityByDay(items: NotificationItem[], filter: ActivityFilter = "all", now = new Date()): ActivitySection[] {
  const sections: ActivitySection[] = [];
  for (const item of items) {
    if (!matchesFilter(item, filter)) continue;
    const date = new Date(item.createdAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = dayKey(date);
    const last = sections[sections.length - 1];
    if (last?.key === key) last.data.push(item);
    else sections.push({ data: [item], key, title: dayTitle(date, now) });
  }
  return sections;
}

export function unreadIn(items: NotificationItem[], filter: ActivityFilter) {
  return items.filter((item) => !item.readAt && matchesFilter(item, filter)).length;
}
