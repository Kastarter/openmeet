import type { Message, RoomEvent } from "../api/types";
import { isSendInFlight } from "./send-queue";

/** A file being uploaded with a pending message. */
export interface LocalUpload {
  height?: number | null;
  /** "image" shows the local picture while it uploads. */
  kind: "file" | "image";
  mimeType: string;
  name: string;
  size?: number | null;
  /** Local file URI (picker or document copy). */
  uri: string;
  width?: number | null;
}

/** A message the app is still sending, or failed to send. Its id starts with `local-`. */
export interface LocalState {
  clientId: string;
  status: "sending" | "failed";
  upload?: LocalUpload;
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
  // Plain comparison: ISO strings sort by time, and localeCompare is slow on Hermes.
  return a.sentAt < b.sentAt ? 1 : a.sentAt > b.sentAt ? -1 : 0;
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
  if (leavesGap(pending, page)) {
    // More than a page arrived while we were away: what we had is no longer
    // adjacent, and offset paging from it would skip the messages between.
    // Start again from this page (local rows stay).
    return { hasMore: true, messages: upsertAll(pending.filter((message) => message.local), page.messages) };
  }
  return { hasMore: current.hasMore, messages: upsertAll(pending, page.messages) };
}

/** The newest page shares no message with the cache and is entirely newer than it. */
function leavesGap(cached: CachedMessage[], page: { hasMore: boolean; messages: Message[] }) {
  if (!page.hasMore || page.messages.length === 0) return false;
  let newestCached = "";
  const ids = new Set<string>();
  for (const message of cached) {
    if (message.local) continue;
    ids.add(message.id);
    if (message.sentAt > newestCached) newestCached = message.sentAt;
  }
  if (ids.size === 0) return false;
  let oldestPage = page.messages[0]!.sentAt;
  for (const message of page.messages) {
    if (ids.has(message.id)) return false;
    if (message.sentAt < oldestPage) oldestPage = message.sentAt;
  }
  return newestCached < oldestPage;
}

/** An older page arrived (scrolling up). */
export function appendOlder(current: RoomMessages | undefined, page: { hasMore: boolean; messages: Message[] }): RoomMessages {
  return { hasMore: page.hasMore, messages: upsertAll(current?.messages ?? [], page.messages) };
}

function echoKey(message: Pick<Message, "text" | "threadId">) {
  return `${message.threadId ?? ""}\u0000${message.text}`;
}

function dropEchoedPending(messages: CachedMessage[], incoming: Message[]) {
  const texts = new Map<string, number>();
  for (const message of incoming) texts.set(echoKey(message), (texts.get(echoKey(message)) ?? 0) + 1);
  const senders = new Set(incoming.map((message) => message.sender.id));
  return messages.filter((message) => {
    // Uploads resolve only through their own request (their echo has no matching text).
    if (!message.local || message.local.upload) return true;
    // A send that timed out may still have reached the server: its echo from
    // us replaces the failed row, so a retry can't post it twice.
    if (message.local.status === "failed" && !senders.has(message.sender.id)) return true;
    const left = texts.get(echoKey(message)) ?? 0;
    if (left === 0) return true;
    texts.set(echoKey(message), left - 1);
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
  // A thread reply does not bump its parent here: Rocket.Chat sends the
  // parent's own update (tcount), sometimes before the reply, so a local bump
  // could count the reply twice. Open threads count exactly (`applyThreadEvent`).
  const messages = event.type === "message.created" ? dropEchoedPending(base.messages, [event.message]) : base.messages;
  return { ...base, messages: upsertAll(messages, [event.message]) };
}

function bumpReplies(messages: CachedMessage[], parentId: string, delta: number) {
  return messages.map((message) => (message.id === parentId ? { ...message, replyCount: Math.max(0, message.replyCount + delta) } : message));
}

/** Patches one message (optimistic edit). Unknown ids leave the cache alone. */
export function updateMessage<T extends RoomMessages>(current: T | undefined, id: string, patch: Partial<Message>): T | undefined {
  if (!current?.messages.some((message) => message.id === id)) return current;
  return { ...current, messages: current.messages.map((message) => (message.id === id ? { ...message, ...patch } : message)) };
}

/** Removes a message (optimistic delete); a deleted thread reply lowers its parent's count. */
export function removeMessage<T extends RoomMessages>(current: T | undefined, id: string): T | undefined {
  if (!current) return current;
  const target = current.messages.find((message) => message.id === id);
  if (!target) return current;
  let messages = current.messages.filter((message) => message.id !== id);
  if (target.threadId) messages = bumpReplies(messages, target.threadId, -1);
  return { ...current, messages };
}

/**
 * Adds or removes `username`'s reaction on a message. Keys are Rocket.Chat
 * shortnames with colons; a reaction nobody holds any more disappears.
 */
export function withReaction<T extends Pick<Message, "reactions">>(message: T, emoji: string, username: string, react: boolean): T {
  const key = `:${emoji.replace(/^:+|:+$/g, "").toLocaleLowerCase("en")}:`;
  const existing = message.reactions[key];
  const usernames = existing?.usernames ?? [];
  const had = existing?.mineReacted ?? usernames.includes(username);
  if (had === react) return message;
  const nextUsernames = react ? [...usernames.filter((name) => name !== username), username] : usernames.filter((name) => name !== username);
  const count = Math.max(0, (existing?.count ?? usernames.length) + (react ? 1 : -1));
  const reactions = { ...message.reactions };
  if (count === 0) delete reactions[key];
  else reactions[key] = { count, mineReacted: react, usernames: nextUsernames };
  return { ...message, reactions };
}

export function applyReaction<T extends RoomMessages>(current: T | undefined, messageId: string, emoji: string, username: string, react: boolean): T | undefined {
  if (!current?.messages.some((message) => message.id === messageId)) return current;
  return {
    ...current,
    messages: current.messages.map((message) => (message.id === messageId ? withReaction(message, emoji, username, react) : message)),
  };
}

/**
 * One thread in the cache (`queryKeys.rooms.thread(roomId, threadId)`): the
 * parent plus its replies, newest first like a room. Replies page from the
 * oldest, so `oldestOffset` is where the loaded window starts.
 */
export interface ThreadMessages extends RoomMessages {
  following: boolean;
  oldestOffset: number;
  parent: CachedMessage | null;
}

/** Replies in a loaded thread: the ones before the window plus the sent ones in it. */
export function threadReplyCount(thread: Pick<ThreadMessages, "messages" | "oldestOffset">) {
  return thread.oldestOffset + thread.messages.filter((message) => !message.local).length;
}

/** The open thread knows its exact count, whatever order the events come in. */
export function withExactCount(thread: ThreadMessages): ThreadMessages {
  if (!thread.parent) return thread;
  const replyCount = threadReplyCount(thread);
  return replyCount === thread.parent.replyCount ? thread : { ...thread, parent: { ...thread.parent, replyCount } };
}

/** A realtime event for the thread's room: replies and parent updates land here too. */
export function applyThreadEvent(current: ThreadMessages | undefined, event: RoomEvent): ThreadMessages | undefined {
  if (!current?.parent) return current;
  const parent = current.parent;
  if (event.type === "message.deleted") {
    if (event.messageId === parent.id) return { ...current, parent: null };
    if (!current.messages.some((message) => message.id === event.messageId)) return current;
    return withExactCount({ ...current, messages: current.messages.filter((message) => message.id !== event.messageId) });
  }
  if (event.type !== "message.created" && event.type !== "message.updated") return current;
  if (event.message.id === parent.id) return withExactCount({ ...current, parent: { ...parent, ...event.message } });
  if (event.message.threadId !== parent.id) return current;
  const isNew = !current.messages.some((message) => message.id === event.message.id);
  // An update for a reply we have not seen yet is still a reply to show.
  const next = applyRoomEvent(current, isNew ? { message: event.message, type: "message.created" } : event)!;
  return withExactCount({ ...current, messages: next.messages });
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

/** Keeps the `limit` newest messages and every local (pending/failed) one; a trimmed room has more to load. */
export function trimRoomMessages<T extends RoomMessages>(data: T, limit: number): T {
  if (!data || !Array.isArray(data.messages)) return data;
  let kept = 0;
  let trimmed = false;
  const messages = data.messages.filter((message) => {
    if (message.local) return true;
    if (kept < limit) {
      kept += 1;
      return true;
    }
    trimmed = true;
    return false;
  });
  return trimmed ? { ...data, hasMore: true, messages } : data;
}

/**
 * A "sending" row whose request is not running is orphaned: the app was
 * killed or restarted mid-send or mid-upload (the in-flight set lives in
 * memory, the rows in the persisted cache). Show it as failed so it can be
 * retried. A send that is queued or paused offline stays "sending".
 */
export function settleStalePending(messages: CachedMessage[], inFlight: (clientId: string) => boolean = isSendInFlight): CachedMessage[] {
  if (!messages.some((message) => message.local?.status === "sending" && !inFlight(message.local.clientId))) return messages;
  return messages.map((message) =>
    message.local?.status === "sending" && !inFlight(message.local.clientId)
      ? { ...message, local: { ...message.local, status: "failed" as const } }
      : message,
  );
}

let counter = 0;
export function createClientId() {
  counter += 1;
  return `local-${Date.now().toString(36)}-${counter}`;
}
