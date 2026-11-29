import type { CachedMessage } from "./message-cache";
import { formatDayHeading } from "../format";

/** Messages from one person within this window share one header (Slack style). */
export const GROUP_WINDOW_MS = 5 * 60_000;

export type TimelineRow =
  | { id: string; kind: "day"; label: string }
  | { count: number; id: "unread"; kind: "unread" }
  | { compact: boolean; id: string; kind: "message"; message: CachedMessage; repeat?: number };

export interface TimelineOptions {
  /** The first unread message (chronologically); a "New" divider goes above it. */
  firstUnreadId?: string | null;
  /** Thread view: every message belongs, none are filtered as replies. */
  thread?: boolean;
}

/** Room timelines leave thread replies out, unless they were also sent to the channel. */
export function inMainTimeline(message: CachedMessage) {
  return !message.threadId || message.showInChannel === true;
}

/**
 * Rows for an inverted list (newest first): day separators, an unread
 * divider, compact follow-ups from the same author, collapsed repeats of
 * identical system lines.
 */
/**
 * Message rows are reused while their message object and grouping are
 * unchanged, so the memoized rows on screen don't all re-render when one
 * event arrives (a room with thousands of loaded messages re-rendered every
 * visible row per event).
 */
const rowCache = new WeakMap<CachedMessage, Extract<TimelineRow, { kind: "message" }>>();

function messageRow(message: CachedMessage, compact: boolean): Extract<TimelineRow, { kind: "message" }> {
  const cached = rowCache.get(message);
  if (cached && cached.compact === compact) return cached;
  const row = { compact, id: message.id, kind: "message" as const, message };
  rowCache.set(message, row);
  return row;
}

export function buildTimeline(messages: CachedMessage[], options: TimelineOptions = {}): TimelineRow[] {
  const chronological = (options.thread ? [...messages] : messages.filter(inMainTimeline)).reverse();
  const rows: TimelineRow[] = [];
  let previous: CachedMessage | null = null;
  let previousDay = -1;
  let unreadCount = 0;
  let unreadIndex = -1;
  // Intl formatting is slow on Hermes: format each calendar day once, not twice per message.
  const labels = new Map<number, string>();
  for (const message of chronological) {
    const date = new Date(message.sentAt);
    const dayKey = date.getFullYear() * 10_000 + date.getMonth() * 100 + date.getDate();
    if (!previous || previousDay !== dayKey) {
      let label = labels.get(dayKey);
      if (label === undefined) {
        label = formatDayHeading(message.sentAt);
        labels.set(dayKey, label);
      }
      rows.push({ id: `day-${message.sentAt.slice(0, 10)}-${message.id}`, kind: "day", label });
      previous = null;
    }
    previousDay = dayKey;
    if (options.firstUnreadId && message.id === options.firstUnreadId) {
      unreadIndex = rows.length;
      rows.push({ count: 0, id: "unread", kind: "unread" });
      previous = null;
    }
    if (unreadIndex >= 0 && !message.local) unreadCount += 1;
    // Back-to-back identical system lines ("added someone") collapse into one.
    const last = rows[rows.length - 1];
    if (message.system && previous?.system && last?.kind === "message" && previous.sender.name === message.sender.name && previous.text === message.text) {
      // A copy: the cached row object is shared between builds.
      rows[rows.length - 1] = { ...last, repeat: (last.repeat ?? 1) + 1 };
      previous = message;
      continue;
    }
    const compact = Boolean(
      previous &&
        !previous.system &&
        !message.system &&
        previous.sender.id === message.sender.id &&
        date.getTime() - new Date(previous.sentAt).getTime() < GROUP_WINDOW_MS,
    );
    rows.push(messageRow(message, compact));
    previous = message;
  }
  if (unreadIndex >= 0) rows[unreadIndex] = { count: unreadCount, id: "unread", kind: "unread" };
  return rows.reverse();
}

/**
 * Where the unread divider goes when a room opens: above the `unread`-th
 * newest message from someone else. Counts only what the room timeline shows.
 */
export function firstUnreadMessageId(messages: CachedMessage[], unread: number, selfUserId: string | null | undefined) {
  if (unread <= 0) return null;
  let seen = 0;
  // `messages` is newest first.
  for (const message of messages) {
    if (message.local || !inMainTimeline(message) || message.system) continue;
    if (selfUserId && message.sender.id === selfUserId) continue;
    seen += 1;
    if (seen === unread) return message.id;
  }
  // Fewer loaded than unread: the divider sits above the oldest loaded one from others.
  const others = messages.filter((message) => !message.local && inMainTimeline(message) && !message.system && message.sender.id !== selfUserId);
  return others[others.length - 1]?.id ?? null;
}
