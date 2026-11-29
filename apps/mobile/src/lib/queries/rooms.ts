import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { ApiClient, MessagesResponse, Room, RoomsResponse, SendMessageResponse } from "../api";
import {
  addPending,
  appendOlder,
  createClientId,
  failPending,
  mergeLatest,
  resolvePending,
  trimRoomMessages,
  type CachedMessage,
  type RoomMessages,
} from "../chat/message-cache";
import { inMainTimeline } from "../chat/timeline";
import { isMeetingRoom } from "../format";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { isSendInFlight, markSendInFlight, sendScope } from "../chat/send-queue";
import { pendingMessage } from "./chat";

export const MESSAGE_PAGE_SIZE = 50;
/** One scroll-up load reads up to this many pages (a long thread is hundreds of replies) to find this many timeline rows. */
const OLDER_PAGES_PER_LOAD = 30;
const MIN_VISIBLE_PER_LOAD = 15;
/** The web sidebar polls the room list every 15 s; so does the app. */
export const ROOM_LIST_POLL_MS = 15_000;

const roomPath = (roomId: string) => `/api/messaging/rooms/${encodeURIComponent(roomId)}`;

export function useRoomsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<RoomsResponse>("/api/messaging/rooms", { signal }).then((response) => response.data),
    queryKey: queryKeys.rooms.list(),
    refetchInterval: ROOM_LIST_POLL_MS,
  });
}

/** Web rules (lib/messaging/unread-badge.ts): DMs count unread, channels count @mentions. */
export function roomBadgeCount(room: Room) {
  return room.kind === "direct" ? room.unread : room.mentions;
}

/** Rooms that light up the Chat tab badge. */
export function chatTabBadge(rooms: Room[] | undefined) {
  return (rooms ?? []).filter((room) => !isMeetingRoom(room) && roomBadgeCount(room) > 0).length;
}

export function findRoom(queryClient: QueryClient, roomId: string) {
  return queryClient.getQueryData<RoomsResponse["data"]>(queryKeys.rooms.list())?.rooms.find((room) => room.id === roomId) ?? null;
}

/** Fetches the newest page and merges it into what is already cached. */
export async function fetchLatestMessages(api: ApiClient, queryClient: QueryClient, roomId: string, signal?: AbortSignal) {
  const response = await api.get<MessagesResponse>(`${roomPath(roomId)}/messages?count=${MESSAGE_PAGE_SIZE}`, { signal });
  const current = queryClient.getQueryData<RoomMessages>(queryKeys.rooms.messages(roomId));
  return mergeLatest(current, response.data);
}

export interface RoomMessagesOptions {
  /** Poll interval while the realtime stream is down; `false` when it is live. */
  refetchInterval: number | false;
}

export function useRoomMessagesQuery(roomId: string, options: RoomMessagesOptions) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useQuery({
    queryFn: ({ signal }) => fetchLatestMessages(api, queryClient, roomId, signal),
    queryKey: queryKeys.rooms.messages(roomId),
    refetchInterval: options.refetchInterval,
    // Realtime keeps it fresh; a focus refetch still resyncs after a gap.
    staleTime: 5_000,
  });
}

/** Loads the next older page into the cache. Returns false when there is nothing more. */
export async function fetchOlderMessages(api: ApiClient, queryClient: QueryClient, roomId: string, signal?: AbortSignal) {
  const key = queryKeys.rooms.messages(roomId);
  // History pages include thread replies, which the room timeline hides. A
  // page of only replies (a long thread) grows nothing on screen, so the list
  // never asks again; keep reading until something visible arrives.
  let visible = 0;
  for (let page = 0; page < OLDER_PAGES_PER_LOAD; page += 1) {
    const current = queryClient.getQueryData<RoomMessages>(key);
    if (!current?.hasMore) return false;
    const offset = current.messages.filter((message) => !message.local).length;
    const response = await api.get<MessagesResponse>(`${roomPath(roomId)}/messages?count=${MESSAGE_PAGE_SIZE}&offset=${offset}`, { signal });
    queryClient.setQueryData<RoomMessages>(key, (latest) => appendOlder(latest, response.data));
    if (!response.data.hasMore) return false;
    visible += response.data.messages.filter(inMainTimeline).length;
    if (visible >= MIN_VISIBLE_PER_LOAD) return true;
  }
  return true;
}

export function markRoomRead(api: ApiClient, queryClient: QueryClient, roomId: string) {
  // Clear the badge at once; the next room-list poll confirms.
  queryClient.setQueryData<RoomsResponse["data"]>(queryKeys.rooms.list(), (data) =>
    data ? { ...data, rooms: data.rooms.map((room) => (room.id === roomId ? { ...room, mentions: 0, unread: 0 } : room)) } : data,
  );
  return api.post(`${roomPath(roomId)}/read`).catch(() => undefined);
}

interface SendVariables {
  clientId: string;
  text: string;
}

/** Older pages of a room you left are dropped from memory (they load again on scroll). */
export const ROOM_MEMORY_MESSAGES = 150;

export function trimRoomCache(queryClient: QueryClient, roomId: string, limit = ROOM_MEMORY_MESSAGES) {
  const key = queryKeys.rooms.messages(roomId);
  const current = queryClient.getQueryData<RoomMessages>(key);
  if (!current || current.messages.length <= limit) return;
  const next = trimRoomMessages(current, limit);
  if (next !== current) queryClient.setQueryData<RoomMessages>(key, next, { updatedAt: queryClient.getQueryState(key)?.dataUpdatedAt });
}

/**
 * Optimistic send: the message shows at once with `local.status = "sending"`,
 * becomes the server's message on success, and turns `failed` (tap to retry)
 * on error.
 */
export function useSendMessage(roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.rooms.messages(roomId);

  const mutation = useMutation({
    mutationFn: ({ text }: SendVariables) =>
      api.post<SendMessageResponse>(`${roomPath(roomId)}/messages`, { text }).then((response) => response.data.message),
    onError: (_error, { clientId }) => {
      queryClient.setQueryData<RoomMessages>(key, (current) => failPending(current, clientId));
    },
    onMutate: async ({ clientId, text }) => {
      markSendInFlight(clientId, true);
      await queryClient.cancelQueries({ queryKey: key });
      const pending = pendingMessage(queryClient, { clientId, roomId, text });
      queryClient.setQueryData<RoomMessages>(key, (current) => addPending(current, pending));
    },
    onSuccess: (message, { clientId }) => {
      queryClient.setQueryData<RoomMessages>(key, (current) => resolvePending(current, clientId, message));
      void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.list() });
    },
    onSettled: (_data, _error, { clientId }) => markSendInFlight(clientId, false),
    scope: sendScope(roomId),
  });

  return {
    ...mutation,
    /** Retries a failed message with the same row. */
    retry: (message: CachedMessage) => {
      // onMutate replaces the failed row (same client id) with a sending one.
      if (message.local && !isSendInFlight(message.local.clientId)) mutation.mutate({ clientId: message.local.clientId, text: message.text });
    },
    send: (text: string) => mutation.mutate({ clientId: createClientId(), text }),
  };
}
