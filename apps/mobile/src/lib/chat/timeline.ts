import type { CachedMessage } from "./message-cache";
import { formatDayHeading } from "../format";

/** Messages from one person within this window share one header (Slack style). */
export const GROUP_WINDOW_MS = 5 * 60_000;

export type TimelineRow =
  | { id: string; kind: "day"; label: string }
  | { compact: boolean; id: string; kind: "message"; message: CachedMessage; repeat?: number };

/**
 * Rows for an inverted room list (newest first): day separators, compact
 * follow-ups from the same author, collapsed repeats of identical system
 * lines. Thread replies stay out of the main timeline.
 */
export function buildTimeline(messages: CachedMessage[]): TimelineRow[] {
  const chronological = [...messages].filter((message) => !message.threadId).reverse();
  const rows: TimelineRow[] = [];
  let previous: CachedMessage | null = null;
  for (const message of chronological) {
    const day = formatDayHeading(message.sentAt);
    if (!previous || formatDayHeading(previous.sentAt) !== day) {
      rows.push({ id: `day-${message.sentAt.slice(0, 10)}-${message.id}`, kind: "day", label: day });
      previous = null;
    }
    // Back-to-back identical system lines ("added someone") collapse into one.
    const last = rows[rows.length - 1];
    if (message.system && previous?.system && last?.kind === "message" && previous.sender.name === message.sender.name && previous.text === message.text) {
      last.repeat = (last.repeat ?? 1) + 1;
      previous = message;
      continue;
    }
    const compact = Boolean(
      previous &&
        !previous.system &&
        !message.system &&
        previous.sender.id === message.sender.id &&
        new Date(message.sentAt).getTime() - new Date(previous.sentAt).getTime() < GROUP_WINDOW_MS,
    );
    rows.push({ compact, id: message.id, kind: "message", message });
    previous = message;
  }
  return rows.reverse();
}
