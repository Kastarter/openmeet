import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import type {
  ApiClient,
  DirectoryPerson,
  DirectoryResponse,
  MeetingPreviewResponse,
  MentionSuggestion,
  MentionSuggestionsResponse,
  Message,
  PublicChannel,
  PublicChannelsResponse,
  RoomMembersResponse,
  Room,
  RoomResponse,
  RoomsResponse,
  SearchResponse,
  SearchResult,
  SendMessageResponse,
  StartCallResponse,
  ThreadResponse,
} from "../api";
import {
  addPending,
  applyReaction,
  applyRoomEvent,
  createClientId,
  failPending,
  removeMessage,
  resolvePending,
  updateMessage,
  withExactCount,
  type CachedMessage,
  type LocalUpload,
  type RoomMessages,
  type ThreadMessages,
} from "../chat/message-cache";
import { rankCandidates } from "../chat/mentions";
import { isSendInFlight, markSendInFlight, sendScope } from "../chat/send-queue";
import { uploadChatFile } from "../chat/upload";
import { roomTitle } from "../format";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";
import { openJoin } from "./meetings";

const roomPath = (roomId: string) => `/api/messaging/rooms/${encodeURIComponent(roomId)}`;
export const THREAD_PAGE_SIZE = 50;

type RoomList = RoomsResponse["data"];

/* ------------------------------------------------------------------ self */

/** The signed-in person as chat knows them (Rocket.Chat id and username), from the room list. */
export function useChatSelf() {
  const api = useApi();
  const { data } = useQuery({
    queryFn: ({ signal }) => api.get<RoomsResponse>("/api/messaging/rooms", { signal }).then((response) => response.data),
    queryKey: queryKeys.rooms.list(),
    select: (list: RoomList) => list.self,
  });
  return data ?? null;
}

function selfOf(queryClient: QueryClient) {
  return queryClient.getQueryData<RoomList>(queryKeys.rooms.list())?.self ?? null;
}

/** A pending row as the server will echo it. */
export function pendingMessage(queryClient: QueryClient, input: { clientId: string; roomId: string; text: string; threadId?: string | null; upload?: LocalUpload }): CachedMessage {
  const self = selfOf(queryClient);
  return {
    attachments: [],
    editedAt: null,
    files: [],
    id: input.clientId,
    local: { clientId: input.clientId, status: "sending", upload: input.upload },
    reactions: {},
    replyCount: 0,
    roomId: input.roomId,
    sender: { id: self?.rcUserId ?? "self", name: self?.name ?? "You", username: self?.rcUsername ?? "" },
    sentAt: new Date().toISOString(),
    system: null,
    text: input.text,
    threadId: input.threadId ?? null,
  };
}

/* ------------------------------------------------------- thread caching */

/** Every thread cache of a room (the realtime hook writes them all). */
export function writeThreads(queryClient: QueryClient, roomId: string, update: (thread: ThreadMessages | undefined) => ThreadMessages | undefined) {
  queryClient.setQueriesData<ThreadMessages>({ queryKey: queryKeys.rooms.threads(roomId) }, update);
}

/** Writes a message change into the room timeline and any open thread that holds it. */
function writeEverywhere(queryClient: QueryClient, roomId: string, update: <T extends RoomMessages>(current: T | undefined) => T | undefined) {
  queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages(roomId), (current) => update(current));
  writeThreads(queryClient, roomId, (thread) => {
    if (!thread) return thread;
    const next = update(thread);
    const parent = thread.parent ? update({ hasMore: false, messages: [thread.parent] })?.messages[0] ?? null : null;
    return next === thread && parent === thread.parent ? thread : { ...(next ?? thread), parent };
  });
}

/**
 * Thread replies page from the oldest. The first load reads the total, then
 * the newest page, so a long thread opens at its latest replies.
 */
export async function fetchThreadLatest(api: ApiClient, queryClient: QueryClient, roomId: string, threadId: string, signal?: AbortSignal): Promise<ThreadMessages> {
  const path = `${roomPath(roomId)}/threads/${encodeURIComponent(threadId)}`;
  let page = (await api.get<ThreadResponse>(`${path}?count=${THREAD_PAGE_SIZE}&offset=0`, { signal })).data;
  if (page.total > THREAD_PAGE_SIZE) {
    page = (await api.get<ThreadResponse>(`${path}?count=${THREAD_PAGE_SIZE}&offset=${page.total - THREAD_PAGE_SIZE}`, { signal })).data;
  }
  const current = queryClient.getQueryData<ThreadMessages>(queryKeys.rooms.thread(roomId, threadId));
  const loadedOffset = Math.max(0, page.total - page.messages.length);
  const keepOlder = current && current.oldestOffset < loadedOffset;
  const pending = (current?.messages ?? []).filter((message) => message.local);
  const older = keepOlder ? current.messages.filter((message) => !message.local && new Date(message.sentAt) < new Date(page.messages[0]?.sentAt ?? 0)) : [];
  const merged = [...pending, ...[...page.messages].reverse(), ...older.filter((message) => !page.messages.some((item) => item.id === message.id))];
  // Pending replies whose echo arrived are dropped by the room-event merge.
  const messages = applyEchoes(merged, page.messages);
  const oldestOffset = keepOlder ? current.oldestOffset : loadedOffset;
  return withExactCount({ following: page.following, hasMore: oldestOffset > 0, messages, oldestOffset, parent: page.parent });
}

function applyEchoes(messages: CachedMessage[], server: Message[]) {
  let result: RoomMessages = { hasMore: false, messages: messages.filter((message) => !message.local) };
  for (const message of messages) if (message.local) result = addPending(result, message);
  for (const message of server) result = applyRoomEvent(result, { message, type: "message.created" }) ?? result;
  return result.messages;
}

export async function fetchOlderThread(api: ApiClient, queryClient: QueryClient, roomId: string, threadId: string) {
  const key = queryKeys.rooms.thread(roomId, threadId);
  const current = queryClient.getQueryData<ThreadMessages>(key);
  if (!current || current.oldestOffset <= 0) return false;
  const offset = Math.max(0, current.oldestOffset - THREAD_PAGE_SIZE);
  const count = current.oldestOffset - offset;
  const page = (await api.get<ThreadResponse>(`${roomPath(roomId)}/threads/${encodeURIComponent(threadId)}?count=${count}&offset=${offset}`)).data;
  queryClient.setQueryData<ThreadMessages>(key, (latest) => {
    if (!latest) return latest;
    const known = new Set(latest.messages.map((message) => message.id));
    const older = [...page.messages].reverse().filter((message) => !known.has(message.id));
    return { ...latest, hasMore: offset > 0, messages: [...latest.messages, ...older], oldestOffset: offset };
  });
  return offset > 0;
}

export function useThreadQuery(roomId: string, threadId: string, options: { refetchInterval: number | false }) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useQuery({
    queryFn: ({ signal }) => fetchThreadLatest(api, queryClient, roomId, threadId, signal),
    queryKey: queryKeys.rooms.thread(roomId, threadId),
    refetchInterval: options.refetchInterval,
    staleTime: 5_000,
  });
}

/* -------------------------------------------------------------- sending */

interface SendVariables {
  clientId: string;
  text: string;
}

/** Optimistic thread reply, like `useSendMessage` for the room. */
export function useSendThreadReply(roomId: string, threadId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.rooms.thread(roomId, threadId);

  const mutation = useMutation({
    mutationFn: ({ text }: SendVariables) =>
      api.post<SendMessageResponse>(`${roomPath(roomId)}/threads/${encodeURIComponent(threadId)}`, { text }).then((response) => response.data.message),
    onMutate: async ({ clientId, text }) => {
      markSendInFlight(clientId, true);
      await queryClient.cancelQueries({ queryKey: key });
      const pending = pendingMessage(queryClient, { clientId, roomId, text, threadId });
      queryClient.setQueryData<ThreadMessages>(key, (current) => (current ? { ...current, ...addPending(current, pending) } : current));
    },
    onError: (_error, { clientId }) => {
      queryClient.setQueryData<ThreadMessages>(key, (current) => (current ? { ...current, ...failPending(current, clientId)! } : current));
    },
    onSuccess: (message, { clientId }) => {
      const thread = queryClient.setQueryData<ThreadMessages>(key, (current) =>
        current ? withExactCount({ ...current, ...resolvePending(current, clientId, message) }) : current,
      );
      // The parent row in the room shows the thread's exact count.
      queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages(roomId), (current) => {
        const withReply = applyRoomEvent(current, { message, type: "message.created" });
        return thread?.parent ? updateMessage(withReply, threadId, { replyCount: thread.parent.replyCount }) : withReply;
      });
    },
    onSettled: (_data, _error, { clientId }) => markSendInFlight(clientId, false),
    scope: sendScope(roomId, threadId),
  });

  return {
    ...mutation,
    retry: (message: CachedMessage) => {
      if (message.local && !isSendInFlight(message.local.clientId)) mutation.mutate({ clientId: message.local.clientId, text: message.text });
    },
    send: (text: string) => mutation.mutate({ clientId: createClientId(), text }),
  };
}

/** Uploads with a pending row and progress; failed uploads retry from the same row. */
export function useUploadFile(roomId: string, threadId?: string | null) {
  const api = useApi();
  const queryClient = useQueryClient();

  const write = useCallback(
    (update: (current: RoomMessages | undefined) => RoomMessages | undefined) => {
      if (threadId) {
        const key = queryKeys.rooms.thread(roomId, threadId);
        queryClient.setQueryData<ThreadMessages>(key, (current) => (current ? { ...current, ...(update(current) ?? current) } : current));
      } else {
        queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages(roomId), update);
      }
    },
    [queryClient, roomId, threadId],
  );

  const start = useCallback(
    async (clientId: string, file: LocalUpload, text = "") => {
      markSendInFlight(clientId, true);
      write((current) => addPending(current, pendingMessage(queryClient, { clientId, roomId, text, threadId, upload: file })));
      try {
        const message = await uploadChatFile(api, { clientId, file, roomId, text, threadId });
        write((current) => resolvePending(current, clientId, message));
        if (threadId) queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages(roomId), (current) => applyRoomEvent(current, { message, type: "message.created" }));
        void queryClient.invalidateQueries({ exact: true, queryKey: queryKeys.rooms.list() });
        return message;
      } catch (error) {
        write((current) => failPending(current, clientId));
        throw error;
      } finally {
        markSendInFlight(clientId, false);
      }
    },
    [api, queryClient, roomId, threadId, write],
  );

  return {
    retry: (message: CachedMessage) =>
      message.local?.upload && !isSendInFlight(message.local.clientId) ? start(message.local.clientId, message.local.upload, message.text) : Promise.resolve(undefined),
    upload: (file: LocalUpload, text?: string) => start(createClientId(), file, text),
  };
}

/* ------------------------------------------------- edit, delete, react */

export function useEditMessage(roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, text }: { messageId: string; previous: string; text: string }) =>
      api.patch<SendMessageResponse>(`${roomPath(roomId)}/messages/${encodeURIComponent(messageId)}`, { text }).then((response) => response.data.message),
    onMutate: ({ messageId, text }) => {
      writeEverywhere(queryClient, roomId, (current) => updateMessage(current, messageId, { editedAt: new Date().toISOString(), text }));
    },
    onError: (_error, { messageId, previous }) => {
      writeEverywhere(queryClient, roomId, (current) => updateMessage(current, messageId, { text: previous }));
    },
    onSuccess: (message) => {
      writeEverywhere(queryClient, roomId, (current) => updateMessage(current, message.id, message));
    },
  });
}

export function useDeleteMessage(roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ message }: { message: CachedMessage }) =>
      message.local ? Promise.resolve(null) : api.delete(`${roomPath(roomId)}/messages/${encodeURIComponent(message.id)}`),
    onMutate: async ({ message }) => {
      // A fetch already in flight would bring the message back.
      await queryClient.cancelQueries({ exact: true, queryKey: queryKeys.rooms.messages(roomId) });
      const snapshot = {
        room: queryClient.getQueryData<RoomMessages>(queryKeys.rooms.messages(roomId)),
        threads: queryClient.getQueriesData<ThreadMessages>({ queryKey: queryKeys.rooms.threads(roomId) }),
      };
      writeEverywhere(queryClient, roomId, (current) => removeMessage(current, message.id));
      return snapshot;
    },
    onError: (_error, _variables, snapshot) => {
      if (!snapshot) return;
      queryClient.setQueryData(queryKeys.rooms.messages(roomId), snapshot.room);
      for (const [key, value] of snapshot.threads) queryClient.setQueryData(key, value);
    },
    onSuccess: () => void queryClient.invalidateQueries({ exact: true, queryKey: queryKeys.rooms.list() }),
  });
}

export function useToggleReaction(roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ emoji, messageId, react }: { emoji: string; messageId: string; react: boolean }) =>
      api.post(`${roomPath(roomId)}/messages/${encodeURIComponent(messageId)}/reactions`, { emoji, react }),
    onMutate: ({ emoji, messageId, react }) => {
      const username = selfOf(queryClient)?.rcUsername ?? "";
      writeEverywhere(queryClient, roomId, (current) => applyReaction(current, messageId, emoji, username, react));
      return { username };
    },
    onError: (_error, { emoji, messageId, react }, context) => {
      writeEverywhere(queryClient, roomId, (current) => applyReaction(current, messageId, emoji, context?.username ?? "", !react));
    },
    // Rapid toggles reach the server in the order they were tapped, so it ends where the screen does.
    scope: { id: `reactions:${roomId}` },
  });
}

/* ---------------------------------------------------------------- typing */

/** Tells the room you're typing at most every 4 s (the server allows 30 a minute). */
export function useTypingSignal(roomId: string) {
  const api = useApi();
  const last = useRef(0);
  const active = useRef(false);
  const post = useCallback(
    (typing: boolean) => void api.post(`${roomPath(roomId)}/typing`, { typing }).catch(() => undefined),
    [api, roomId],
  );
  return {
    stop: useCallback(() => {
      if (!active.current) return;
      active.current = false;
      last.current = 0;
      post(false);
    }, [post]),
    typed: useCallback(() => {
      const now = Date.now();
      if (now - last.current < 4_000) return;
      last.current = now;
      active.current = true;
      post(true);
    }, [post]),
  };
}

/* -------------------------------------------------------------- lookups */

export function useMentionSuggestions(roomId: string, query: string | null) {
  const api = useApi();
  return useQuery<MentionSuggestion[]>({
    enabled: query !== null,
    meta: { persist: false },
    placeholderData: (previous) => previous,
    queryFn: ({ signal }) =>
      api
        .get<MentionSuggestionsResponse>(`${roomPath(roomId)}/mentions?q=${encodeURIComponent(query ?? "")}`, { signal })
        .then((response) => response.data.suggestions),
    queryKey: queryKeys.rooms.mentions(roomId, query ?? ""),
    staleTime: 60_000,
  });
}

/**
 * People to @mention: the room's members (ranked locally, so "om" finds Omar
 * even though every generated username starts with "om_") merged with the
 * server's workspace suggestions for the query.
 */
export function useMentionCandidates(roomId: string, query: string | null) {
  const api = useApi();
  const members = useQuery<MentionSuggestion[]>({
    enabled: query !== null,
    meta: { persist: false },
    queryFn: ({ signal }) =>
      api.get<RoomMembersResponse>(`${roomPath(roomId)}/members`, { signal }).then((response) =>
        response.data.members.map((member) => ({ id: member.id, kind: "person" as const, name: member.name || member.username, username: member.username })),
      ),
    queryKey: queryKeys.rooms.members(roomId),
    staleTime: 5 * 60_000,
  });
  const suggestions = useMentionSuggestions(roomId, query);
  const self = useChatSelf();
  return useMemo(() => {
    if (query === null) return [];
    const byUsername = new Map<string, MentionSuggestion>();
    for (const candidate of [...(members.data ?? []), ...(suggestions.data ?? [])]) {
      if (candidate.username === self?.rcUsername || byUsername.has(candidate.username)) continue;
      byUsername.set(candidate.username, candidate);
    }
    return rankCandidates([...byUsername.values()], query, 6);
  }, [members.data, query, self?.rcUsername, suggestions.data]);
}

export function useMessageSearch(query: string) {
  const api = useApi();
  const q = query.trim();
  return useQuery<SearchResult[]>({
    enabled: q.length >= 2,
    meta: { persist: false },
    placeholderData: (previous) => previous,
    queryFn: ({ signal }) => api.get<SearchResponse>(`/api/messaging/search?q=${encodeURIComponent(q)}&limit=40`, { signal }).then((response) => response.data.results),
    queryKey: queryKeys.chat.search(q),
    staleTime: 30_000,
  });
}

export function useDirectory(query: string) {
  const api = useApi();
  const q = query.trim();
  return useQuery<DirectoryPerson[]>({
    meta: { persist: false },
    placeholderData: (previous) => previous,
    queryFn: ({ signal }) => api.get<DirectoryResponse>(`/api/messaging/directory?q=${encodeURIComponent(q)}`, { signal }).then((response) => response.data.people),
    queryKey: queryKeys.chat.directory(q),
    staleTime: 60_000,
  });
}

export function usePublicChannels(query: string) {
  const api = useApi();
  const q = query.trim();
  return useQuery<PublicChannel[]>({
    meta: { persist: false },
    placeholderData: (previous) => previous,
    queryFn: ({ signal }) =>
      api.get<PublicChannelsResponse>(`/api/messaging/channels/browse?query=${encodeURIComponent(q)}`, { signal }).then((response) => response.data.channels),
    queryKey: queryKeys.chat.channels(q),
    staleTime: 30_000,
  });
}

/** What a call card shows; refreshed every 30 s while on screen, like the web card. */
export function useMeetingPreview(slug: string | null) {
  const api = useApi();
  return useQuery({
    enabled: Boolean(slug),
    meta: { persist: false },
    queryFn: ({ signal }) => api.get<MeetingPreviewResponse>(`/api/meetings/preview?slug=${encodeURIComponent(slug ?? "")}`, { signal }).then((response) => response.data),
    queryKey: queryKeys.chat.meetingPreview(slug ?? ""),
    refetchInterval: 30_000,
    retry: false,
    staleTime: 20_000,
  });
}

/* ------------------------------------------------- creating conversations */

/** Opens a room the server just returned (DM, group, channel) and refreshes the list. */
export function openCreatedRoom(queryClient: QueryClient, room: Room, options: { replace?: boolean } = {}) {
  queryClient.setQueryData<RoomList>(queryKeys.rooms.list(), (list) =>
    list && !list.rooms.some((item) => item.id === room.id) ? { ...list, rooms: [room, ...list.rooms] } : list,
  );
  void queryClient.invalidateQueries({ exact: true, queryKey: queryKeys.rooms.list() });
  const target = { params: { kind: room.kind, roomId: room.id, title: roomTitle(room) }, pathname: "/room/[roomId]" as const };
  if (options.replace) router.replace(target);
  else router.push(target);
}

/** One person: a DM. Several: a group DM, or a named private group when `groupName` is set. */
export function useCreateConversation() {
  const api = useApi();
  return useMutation({
    mutationFn: ({ groupName, userIds }: { groupName?: string; userIds: string[] }) =>
      api.post<RoomResponse>("/api/messaging/dms", { groupName: groupName?.trim() || undefined, targetUserIds: userIds }).then((response) => response.data.room),
  });
}

export function useCreateChannel() {
  const api = useApi();
  return useMutation({
    mutationFn: (input: { description?: string; name: string; private: boolean }) =>
      api
        .post<RoomResponse>("/api/messaging/rooms", { description: input.description ?? "", memberUserIds: [], name: input.name, private: input.private })
        .then((response) => response.data.room),
  });
}

export function useJoinChannel() {
  const api = useApi();
  return useMutation({
    mutationFn: (roomId: string) => api.post<RoomResponse>(`/api/messaging/channels/${encodeURIComponent(roomId)}/join`).then((response) => response.data.room),
  });
}

/** Starts a call from a conversation: the server posts the call card, then the call opens. */
export function useStartRoomCall(roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mode: "audio" | "video") => api.post<StartCallResponse>(`${roomPath(roomId)}/calls`, { mode }).then((response) => response.data),
    onSuccess: ({ meeting, message }) => {
      queryClient.setQueryData<RoomMessages>(queryKeys.rooms.messages(roomId), (current) => applyRoomEvent(current, { message, type: "message.created" }));
      openJoin(meeting.id, meeting.slug, meeting.title);
    },
  });
}
