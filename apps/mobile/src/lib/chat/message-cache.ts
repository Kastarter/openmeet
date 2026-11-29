import type { Message, RoomEvent } from "../api/types";

/** A message the app is still sending, or failed to send. Its id starts with `local-`. */
export interface LocalState {
  clientId: string;
  status: "sending" | "failed";
}

export type CachedMessage = Message & { local?: LocalState };

/**
 * One room's timeline in the query cache (`queryKeys.rooms.messages(id)`),
 * newest first, deduplicated by id. Fetches, realtime events and optimistic
 * sends all write it through the pure functions below.
 */
export interface RoomMessages {
  hasMore: boolean;
  messages: CachedMessage[];
}

export const EMPTY_ROOM: RoomMessages = { hasMore: false, messages: [] };

function newestFirst(a: CachedMessage, b: CachedMessage) {
  // Pending messages always sit at the bottom of the timeline (newest).
  if (a.local && !b.local) return -1;
  if (b.local && !a.local) return 1;
  return b.sentAt.localeCompare(a.sentAt);
}

function upsertAll(messages: CachedMessage[], incoming: Message[]) {
  const byId = new Map(messages.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort(newestFirst);
}

/** The newest page arrived (first load, poll, resync): merge it, keep older pages already loaded. */
export function mergeLatest(current: RoomMessages | undefined, page: { hasMore: boolean; messages: Message[] }): RoomMessages {
  if (!current || current.messages.length === 0) {
    return { hasMore: page.hasMore, messages: [...page.messages].sort(newestFirst) };
  }
  // A pending copy whose server twin has arrived is dropped.
  const pending = dropEchoedPending(current.messages, page.messages);
  return { hasMore: current.hasMore, messages: upsertAll(pending, page.messages) };
}

/** An older page arrived (scrolling up). */
export function appendOlder(current: RoomMessages | undefined, page: { hasMore: boolean; messages: Message[] }): RoomMessages {
  return { hasMore: page.hasMore, messages: upsertAll(current?.messages ?? [], page.messages) };
}

function dropEchoedPending(messages: CachedMessage[], incoming: Message[]) {
  const texts = new Map<string, number>();
  for (const message of incoming) texts.set(message.text, (texts.get(message.text) ?? 0) + 1);
  return messages.filter((message) => {
    if (!message.local || message.local.status !== "sending") return true;
    const left = texts.get(message.text) ?? 0;
    if (left === 0) return true;
    texts.set(message.text, left - 1);
    return false;
  });
}

/** Applies one realtime event. Typing events don't touch the timeline. */
export function applyRoomEvent(current: RoomMessages | undefined, event: RoomEvent): RoomMessages | undefined {
  if (event.type === "typing.started" || event.type === "typing.stopped") return current;
  const base = current ?? EMPTY_ROOM;
  if (event.type === "message.deleted") {
    return { ...base, messages: base.messages.filter((message) => message.id !== event.messageId) };
  }
  if (event.type === "message.updated" && !base.messages.some((message) => message.id === event.message.id)) {
    // An edit to a message we haven't loaded (older history): nothing to update.
    return base;
  }
  const messages = event.type === "message.created" ? dropEchoedPending(base.messages, [event.message]) : base.messages;
  return { ...base, messages: upsertAll(messages, [event.message]) };
}

export function addPending(current: RoomMessages | undefined, pending: CachedMessage): RoomMessages {
  const base = current ?? EMPTY_ROOM;
  return { ...base, messages: [pending, ...base.messages.filter((message) => message.id !== pending.id)].sort(newestFirst) };
}

/** The send succeeded: swap the pending row for the server's message. */
export function resolvePending(current: RoomMessages | undefined, clientId: string, sent: Message): RoomMessages {
  const base = current ?? EMPTY_ROOM;
  const without = base.messages.filter((message) => message.local?.clientId !== clientId);
  return { ...base, messages: upsertAll(without, [sent]) };
}

export function failPending(current: RoomMessages | undefined, clientId: string): RoomMessages | undefined {
  if (!current) return current;
  return {
    ...current,
    messages: current.messages.map((message) =>
      message.local?.clientId === clientId ? { ...message, local: { ...message.local, status: "failed" as const } } : message,
    ),
  };
}

export function removePending(current: RoomMessages | undefined, clientId: string): RoomMessages | undefined {
  if (!current) return current;
  return { ...current, messages: current.messages.filter((message) => message.local?.clientId !== clientId) };
}

/** Sends interrupted by a restart come back from the persisted cache as "sending"; show them as failed. */
export function settleStalePending(messages: CachedMessage[], now = Date.now(), maxAgeMs = 30_000): CachedMessage[] {
  return messages.map((message) =>
    message.local?.status === "sending" && now - new Date(message.sentAt).getTime() > maxAgeMs
      ? { ...message, local: { ...message.local, status: "failed" as const } }
      : message,
  );
}

let counter = 0;
export function createClientId() {
  counter += 1;
  return `local-${Date.now().toString(36)}-${counter}`;
}
