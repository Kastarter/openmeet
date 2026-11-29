"use client";

import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import {
  Avatar,
  Button,
  NotificationIconTile,
  NotificationItem,
  NotificationSection,
  SegmentedControl,
} from "@openmeet/ui";
import {
  AtSign,
  Bell,
  CalendarPlus,
  CalendarX,
  Clock,
  ListChecks,
  Phone,
  Sparkles,
  UserPlus,
} from "lucide-react";
import type { ReactNode } from "react";
import type { NotificationItemData } from "@/components/notifications/use-notifications";

export type ActivityFilter = "all" | "unread" | "mentions";

const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Mentions", value: "mentions" },
] as const;

export function ActivityFilterControl({
  onValueChange,
  value,
}: {
  onValueChange: (value: ActivityFilter) => void;
  value: ActivityFilter;
}) {
  return (
    <SegmentedControl
      aria-label="Filter activity"
      className="self-start"
      onValueChange={onValueChange}
      options={FILTER_OPTIONS}
      value={value}
    />
  );
}

export function filterActivity(items: NotificationItemData[], filter: ActivityFilter) {
  if (filter === "unread") return items.filter((item) => !item.readAt);
  if (filter === "mentions") return items.filter((item) => item.type === "mention");
  return items;
}

// System updates that repeat for one meeting collapse into one row.
const GROUPED_TYPES = new Set([
  "ai_notes_ready",
  "meeting_participant_joined",
  "meeting_starting_soon",
]);
// Things a person asked of you, listed above system updates while unread.
const NEEDS_YOU_TYPES = new Set(["action_item_assigned", "call_invite", "meeting_invited", "mention"]);

/** Newest-first items, with repeats of a grouped type for the same place merged. */
export function groupActivity(items: NotificationItemData[]) {
  const groups = new Map<string, NotificationItemData[]>();
  const order: string[] = [];
  for (const item of items) {
    const key = GROUPED_TYPES.has(item.type)
      ? `${item.type}|${item.href.split("#")[0]}|${isToday(item.createdAt) ? "today" : "earlier"}`
      : item.id;
    if (!groups.has(key)) {
      groups.set(key, []);
      order.push(key);
    }
    groups.get(key)!.push(item);
  }
  return order.map((key) => {
    const members = groups.get(key)!;
    if (members.length === 1) return members[0];
    const unread = members.filter((member) => !member.readAt).length;
    const [newest] = members;
    return {
      ...newest,
      body: `${newest.body} (${members.length} updates)`,
      groupedIds: members.map((member) => member.id),
      groupedUnreadCount: unread,
      readAt: unread > 0 ? null : newest.readAt,
    };
  });
}

const TYPE_ICONS: Record<string, ReactNode> = {
  action_item_assigned: <ListChecks />,
  ai_notes_ready: <Sparkles />,
  call_invite: <Phone />,
  meeting_cancelled: <CalendarX />,
  meeting_invited: <CalendarPlus />,
  meeting_participant_joined: <UserPlus />,
  meeting_starting_soon: <Clock />,
  mention: <AtSign />,
};

/**
 * Generated titles read "What: Where" ("AI notes ready: Weekly sync"). The row
 * shows them as "What · Where" so the place reads as secondary.
 */
function rowTitle(title: string) {
  const index = title.indexOf(": ");
  if (index <= 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-muted-foreground"> · {title.slice(index + 2)}</span>
    </>
  );
}

/** "now", "5m", "3h", "2d", then a short date. */
export function compactTime(value: string, now = Date.now()) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const minutes = Math.floor((now - timestamp) / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { day: "numeric", month: "short" }).format(timestamp);
}

function isToday(value: string) {
  const date = new Date(value);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function ActivityRow({
  item,
  onOpen,
}: {
  item: NotificationItemData;
  onOpen: (item: NotificationItemData) => void;
}) {
  const leading = item.actor ? (
    <Avatar
      alt={item.actor.name}
      className="size-7"
      fallback={item.actor.name}
      shape="circle"
      size="xs"
      src={item.actor.image ?? undefined}
    />
  ) : (
    <NotificationIconTile>{TYPE_ICONS[item.type] ?? <Bell />}</NotificationIconTile>
  );

  return (
    <NotificationItem
      aria-label={`${item.readAt ? "" : "Unread. "}${item.title}. ${item.body}`}
      dateTime={item.createdAt}
      description={item.body}
      leading={leading}
      onClick={() => onOpen(item)}
      time={compactTime(item.createdAt)}
      title={rowTitle(item.title)}
      unread={!item.readAt}
    />
  );
}

export function ActivityList({
  emptyAction,
  error,
  filter,
  items,
  loading,
  onOpen,
  onRetry,
}: {
  emptyAction?: ReactNode;
  error: boolean;
  filter: ActivityFilter;
  items: NotificationItemData[];
  loading: boolean;
  onOpen: (item: NotificationItemData) => void;
  onRetry: () => void;
}) {
  const visible = filterActivity(items, filter);

  if (loading && items.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-muted-foreground">Loading activity…</p>;
  }
  if (error && items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">Activity couldn’t be loaded.</p>
        <Button appearance="outline" onClick={onRetry} size="sm" variant="secondary">
          Try again
        </Button>
      </div>
    );
  }
  if (visible.length === 0) {
    const copy =
      filter === "unread"
        ? "You’re all caught up."
        : filter === "mentions"
          ? "When someone @mentions you, it shows up here."
          : "Mentions, meeting updates and AI notes show up here.";
    return (
      <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
        <p className="text-sm font-medium text-foreground">
          {filter === "unread" ? "No unread activity" : filter === "mentions" ? "No mentions yet" : "No activity yet"}
        </p>
        <p className="text-[13px] text-muted-foreground">{copy}</p>
        {emptyAction}
      </div>
    );
  }

  const grouped = groupActivity(visible);
  const needsYou = grouped.filter((item) => !item.readAt && NEEDS_YOU_TYPES.has(item.type));
  const needsYouIds = new Set(needsYou.map((item) => item.id));
  const rest = grouped.filter((item) => !needsYouIds.has(item.id));
  const today = rest.filter((item) => isToday(item.createdAt));
  const earlier = rest.filter((item) => !isToday(item.createdAt));

  return (
    <>
      {needsYou.length > 0 && filter !== "mentions" ? (
        <NotificationSection title="Needs you">
          {needsYou.map((item) => (
            <ActivityRow item={item} key={item.id} onOpen={onOpen} />
          ))}
        </NotificationSection>
      ) : null}
      {needsYou.length > 0 && filter === "mentions" ? (
        <NotificationSection title="Unread">
          {needsYou.map((item) => (
            <ActivityRow item={item} key={item.id} onOpen={onOpen} />
          ))}
        </NotificationSection>
      ) : null}
      {today.length > 0 ? (
        <NotificationSection title="Today">
          {today.map((item) => (
            <ActivityRow item={item} key={item.id} onOpen={onOpen} />
          ))}
        </NotificationSection>
      ) : null}
      {earlier.length > 0 ? (
        <NotificationSection title="Earlier">
          {earlier.map((item) => (
            <ActivityRow item={item} key={item.id} onOpen={onOpen} />
          ))}
        </NotificationSection>
      ) : null}
    </>
  );
}
