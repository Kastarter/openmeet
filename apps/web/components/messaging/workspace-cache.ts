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
 * only in this tab's memory and is keyed by the signed-in user, so another
 * account in the same tab starts empty.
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

class MessagingClientCache {
  drafts = new Map<string, string>();
  lastRoomId: string | null = null;
  lists: MessagingConversationListCollectionDto | null = null;
  rooms: MessagingRoomListDto | null = null;
  scroll = new Map<string, RoomScroll>();
  private snapshots = new Map<string, RoomSnapshot>();

  constructor(readonly viewerId: string) {}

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
