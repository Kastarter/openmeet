import type { PersistedClient } from "@tanstack/react-query-persist-client";
import { trimRoomMessages, type RoomMessages } from "../chat/message-cache";

/**
 * Limits for what is written to AsyncStorage. Without them the snapshot grew
 * with every page of history read (5,000 messages in one room made a multi-MB
 * JSON string serialized on the JS thread every second, and Android's
 * AsyncStorage cannot read a row past ~2 MB back).
 */
export const PERSIST_LIMITS = {
  /** Newest messages kept per room; older pages load again from the server. */
  messagesPerRoom: 100,
  /** Rooms whose messages are kept (most recently updated first). */
  rooms: 30,
  /** Open threads kept; a long thread is dropped (it refetches). */
  threads: 10,
  threadMessages: 100,
  /** Calendar ranges (weeks/months the person looked at). */
  calendarRanges: 6,
} as const;

type DehydratedQuery = PersistedClient["clientState"]["queries"][number];

function isKey(query: DehydratedQuery, ...parts: (string | null)[]) {
  const key = query.queryKey as unknown[];
  return key.length === parts.length && parts.every((part, index) => part === null || key[index] === part);
}

const updatedAt = (query: DehydratedQuery) => query.state.dataUpdatedAt ?? 0;

function newest(queries: DehydratedQuery[], count: number) {
  return new Set([...queries].sort((a, b) => updatedAt(b) - updatedAt(a)).slice(0, count));
}

/** The persisted snapshot with its size bounded (see PERSIST_LIMITS). Pure; the live cache is untouched. */
export function trimPersistedClient(client: PersistedClient, limits = PERSIST_LIMITS): PersistedClient {
  const queries = client.clientState.queries;
  const rooms = queries.filter((query) => isKey(query, "rooms", null, "messages"));
  const threads = queries.filter((query) => isKey(query, "rooms", null, "thread", null));
  const ranges = queries.filter((query) => isKey(query, "calendar", "range", null, null));
  const keepRooms = newest(rooms, limits.rooms);
  const keepThreads = newest(
    threads.filter((query) => ((query.state.data as RoomMessages | undefined)?.messages?.length ?? 0) <= limits.threadMessages),
    limits.threads,
  );
  const keepRanges = newest(ranges, limits.calendarRanges);

  const roomSet = new Set(rooms);
  const threadSet = new Set(threads);
  const rangeSet = new Set(ranges);
  const next: DehydratedQuery[] = [];
  for (const query of queries) {
    if (roomSet.has(query)) {
      if (!keepRooms.has(query)) continue;
      const data = query.state.data as RoomMessages | undefined;
      next.push(data ? { ...query, state: { ...query.state, data: trimRoomMessages(data, limits.messagesPerRoom) } } : query);
      continue;
    }
    if (threadSet.has(query) && !keepThreads.has(query)) continue;
    if (rangeSet.has(query) && !keepRanges.has(query)) continue;
    next.push(query);
  }
  return { ...client, clientState: { ...client.clientState, queries: next } };
}

export function serializePersistedClient(client: PersistedClient) {
  return JSON.stringify(trimPersistedClient(client));
}
