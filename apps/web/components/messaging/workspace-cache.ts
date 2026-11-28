"use client";

import type {
  MessagingConversationListCollectionDto,
  MessagingMessageDto,
  MessagingMessagePageDto,
  MessagingRoomListDto,
} from "@/lib/messaging/contracts";

/**
 * In-memory state that outlives the chat page, so leaving Chat for another
 * section and coming back (or switching rooms) paints the last known rooms,
 * messages, drafts and scroll position at once while fresh data loads. Lives
 * in this tab's memory (drafts are also saved to localStorage) and is keyed by
 * the signed-in user, so another account in the same tab starts empty.
 */

export interface RoomSnapshot {
  messages: MessagingMessageDto[];
  page: MessagingMessagePageDto | null;
}

export interface RoomScroll {
  atBottom: boolean;
  top: number;
}

const MAX_ROOM_SNAPSHOTS = 24;
/** Messages kept per cached room; the newest are what a room opens on. */
const MAX_SNAPSHOT_MESSAGES = 200;
/** An idle room stream stays open this long after the room or page closes. */
const STREAM_GRACE_MS = 30_000;

const MAX_DRAFTS = 50;

/**
 * Unsent text per room. Kept in memory and mirrored to localStorage per
 * viewer, so a reload or a closed tab does not lose a half-written message.
 * Storage can be missing or full; then drafts live in memory only.
 */
class DraftStore {
  private readonly entries: Map<string, string>;
  private readonly key: string;

  constructor(viewerId: string) {
    this.key = `openmeet:chat-drafts:${viewerId}`;
    this.entries = new Map(this.read());
  }

  get(roomId: string) {
    return this.entries.get(roomId);
  }

  set(roomId: string, text: string) {
    if (this.entries.get(roomId) === text) return;
    this.entries.delete(roomId);
    this.entries.set(roomId, text);
    while (this.entries.size > MAX_DRAFTS) {
      const oldest = this.entries.keys().next().value;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
    this.write();
  }

  delete(roomId: string) {
    if (this.entries.delete(roomId)) this.write();
  }

  private read(): Array<[string, string]> {
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(this.key) ?? "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry): entry is [string, string] =>
          Array.isArray(entry) && typeof entry[0] === "string" && typeof entry[1] === "string",
      );
    } catch {
      return [];
    }
  }

  private write() {
    try {
      if (this.entries.size) window.localStorage.setItem(this.key, JSON.stringify([...this.entries]));
      else window.localStorage.removeItem(this.key);
    } catch {
      // Private windows and full storage: keep the in-memory copy.
    }
  }
}

class MessagingClientCache {
  readonly drafts: DraftStore;
  lastRoomId: string | null = null;
  lists: MessagingConversationListCollectionDto | null = null;
  rooms: MessagingRoomListDto | null = null;
  scroll = new Map<string, RoomScroll>();
  private snapshots = new Map<string, RoomSnapshot>();

  constructor(readonly viewerId: string) {
    this.drafts = new DraftStore(viewerId);
  }

  roomSnapshot(roomId: string) {
    return this.snapshots.get(roomId) ?? null;
  }

  saveRoomSnapshot(roomId: string, messages: MessagingMessageDto[], page: MessagingMessagePageDto | null) {
    this.snapshots.delete(roomId);
    this.snapshots.set(roomId, {
      messages: messages.length > MAX_SNAPSHOT_MESSAGES ? messages.slice(-MAX_SNAPSHOT_MESSAGES) : messages,
      page,
    });
    while (this.snapshots.size > MAX_ROOM_SNAPSHOTS) {
      const oldest = this.snapshots.keys().next().value;
      if (oldest === undefined) break;
      this.snapshots.delete(oldest);
    }
  }

  dropRoom(roomId: string) {
    this.snapshots.delete(roomId);
    this.drafts.delete(roomId);
    this.scroll.delete(roomId);
    if (this.lastRoomId === roomId) this.lastRoomId = null;
  }
}

/** Drops every saved chat draft in this browser, for sign-out. */
export function clearChatDrafts() {
  try {
    for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("openmeet:chat-drafts:")) window.localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable: nothing was saved.
  }
  current = null;
}

let current: MessagingClientCache | null = null;

export function messagingClientCache(viewerId: string) {
  if (!current || current.viewerId !== viewerId) {
    closeIdleStream();
    current = new MessagingClientCache(viewerId);
  }
  return current;
}

/*
 * Room event streams. Only the open room streams, but a stream released by a
 * room switch or by leaving Chat stays open for a short grace period, so
 * coming straight back reuses the connection instead of reconnecting. At most
 * one idle stream is kept: dev servers speak HTTP/1.1, where every open
 * EventSource holds one of the browser's six connections to the origin.
 */

interface PooledStream {
  closeTimer: ReturnType<typeof setTimeout> | null;
  source: EventSource;
  url: string;
  users: number;
}

const streams = new Map<string, PooledStream>();

function closeIdleStream(except?: string) {
  for (const [url, stream] of streams) {
    if (url === except || stream.users > 0) continue;
    if (stream.closeTimer) clearTimeout(stream.closeTimer);
    stream.source.close();
    streams.delete(url);
  }
}

export function acquireRoomStream(url: string) {
  let stream = streams.get(url);
  if (stream && stream.source.readyState === EventSource.CLOSED) {
    if (stream.closeTimer) clearTimeout(stream.closeTimer);
    streams.delete(url);
    stream = undefined;
  }
  if (!stream) {
    stream = { closeTimer: null, source: new EventSource(url), url, users: 0 };
    streams.set(url, stream);
  }
  if (stream.closeTimer) clearTimeout(stream.closeTimer);
  stream.closeTimer = null;
  stream.users += 1;
  const held = stream;
  let released = false;
  return {
    release() {
      if (released) return;
      released = true;
      held.users -= 1;
      if (held.users > 0) return;
      closeIdleStream(held.url);
      held.closeTimer = setTimeout(() => {
        if (held.users > 0) return;
        held.source.close();
        if (streams.get(held.url) === held) streams.delete(held.url);
      }, STREAM_GRACE_MS);
    },
    source: held.source,
  };
}
