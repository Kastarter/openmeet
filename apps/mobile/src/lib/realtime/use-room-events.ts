import NetInfo from "@react-native-community/netinfo";
import { useQueryClient } from "@tanstack/react-query";
import { fetch as expoFetch } from "expo/fetch";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import type { RoomEvent, RoomsResponse } from "../api";
import { applyRoomEvent, applyThreadEvent, type RoomMessages, type ThreadMessages } from "../chat/message-cache";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { EventStream, type StreamFetch, type StreamStatus } from "./event-stream";

/** Typing indicators expire if the matching "stopped" never arrives. */
const TYPING_TTL_MS = 6_000;

export interface TypingUser {
  name: string;
  username: string;
}

export interface RoomEventsState {
  /** True while the stream is connected; polling is off then. */
  live: boolean;
  status: StreamStatus;
  typing: TypingUser[];
}

const streamFetch = expoFetch as unknown as StreamFetch;

/**
 * Live room updates from `GET /api/messaging/rooms/[roomId]/events` (SSE,
 * read with expo/fetch streaming). Events are written straight into the
 * room's message cache. The stream closes in the background and while
 * offline, reconnects with backoff, and refetches the newest page after every
 * reconnect so nothing sent during a gap is missed. When the stream is down
 * the caller polls (see `useRoomMessagesQuery`).
 */
export function useRoomEvents(roomId: string, { enabled = true }: { enabled?: boolean } = {}): RoomEventsState {
  const api = useApi();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [typing, setTyping] = useState<TypingUser[]>([]);
  const typingTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    if (!enabled) return undefined;
    const key = queryKeys.rooms.messages(roomId);
    const timers = typingTimers.current;
    const selfUsername = () => queryClient.getQueryData<RoomsResponse["data"]>(queryKeys.rooms.list())?.self.rcUsername;

    const stopTyping = (username: string) => {
      const timer = timers.get(username);
      if (timer) clearTimeout(timer);
      timers.delete(username);
      setTyping((current) => current.filter((user) => user.username !== username));
    };

    const handle = (event: RoomEvent) => {
      if (event.type === "typing.started") {
        if (event.user.username === selfUsername()) return;
        const existing = timers.get(event.user.username);
        if (existing) clearTimeout(existing);
        timers.set(event.user.username, setTimeout(() => stopTyping(event.user.username), TYPING_TTL_MS));
        setTyping((current) => (current.some((user) => user.username === event.user.username) ? current : [...current, event.user]));
        return;
      }
      if (event.type === "typing.stopped") {
        stopTyping(event.user.username);
        return;
      }
      if (event.type === "message.created") {
        stopTyping(event.message.sender.username);
        // Development builds only: lets scripts measure end-to-end delivery from the Metro log.
        if (__DEV__) console.log(`[realtime] message.created ${event.message.id} at ${Date.now()}`);
      }
      queryClient.setQueryData<RoomMessages>(key, (current) => applyRoomEvent(current, event));
      // Open threads of this room get their replies and parent updates from the same stream.
      queryClient.setQueriesData<ThreadMessages>({ queryKey: queryKeys.rooms.threads(roomId) }, (thread) => applyThreadEvent(thread, event));
      if (event.type === "message.created") void queryClient.invalidateQueries({ exact: true, queryKey: queryKeys.rooms.list() });
    };

    const stream = new EventStream({
      fetch: streamFetch,
      headers: api.authHeaders,
      onFatal: (code) => {
        // A 401 here means the session ended: a normal request lets the API client sign out.
        if (code === 401) void queryClient.invalidateQueries({ queryKey: key });
      },
      onMessage: (message) => {
        if (message.event !== "message") return;
        try {
          handle(JSON.parse(message.data) as RoomEvent);
        } catch (error) {
          // A malformed event is skipped; the next resync covers it.
          if (__DEV__) console.warn("[realtime] skipped event", error);
        }
      },
      onOpen: ({ reconnected }) => {
        if (reconnected) {
          void queryClient.invalidateQueries({ queryKey: key });
          void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.threads(roomId) });
        }
      },
      onStatus: setStatus,
      url: `${api.baseUrl}/api/messaging/rooms/${encodeURIComponent(roomId)}/events`,
    });

    let appActive = AppState.currentState === "active";
    let online = true;
    const sync = () => (appActive && online ? stream.resume() : stream.pause());

    const appSubscription = AppState.addEventListener("change", (next) => {
      appActive = next === "active";
      sync();
    });
    const netUnsubscribe = NetInfo.addEventListener((state) => {
      const next = state.isConnected !== false;
      if (next === online) return;
      online = next;
      sync();
    });
    if (appActive) stream.start();
    else stream.pause();

    return () => {
      appSubscription.remove();
      netUnsubscribe();
      stream.close();
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      setTyping([]);
      setStatus("idle");
    };
  }, [api, enabled, queryClient, roomId]);

  return { live: status === "open", status, typing };
}
