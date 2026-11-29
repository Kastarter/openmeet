import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetch as expoFetch } from "expo/fetch";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, describeError, type Message } from "../api";
import {
  applyMeetingAiEvent,
  EMPTY_ANSWER,
  isMeetingAiEvent,
  NdjsonParser,
  type MeetingAiThread,
  type StreamingAnswer,
} from "../ai/meeting-ai";
import { addPending, applyRoomEvent, createClientId, failPending, resolvePending, type CachedMessage, type RoomMessages } from "../chat/message-cache";
import { queryKeys } from "../query/keys";
import { useApi, useSignedInUser } from "../session";

/** `GET /api/messaging/ai/conversations` (MessagingAiConversationDto). */
export interface AiConversation {
  archived: boolean;
  createdAt: string;
  id: string;
  lastMessageAt: string | null;
  /** The Rocket.Chat room that holds the thread's messages. */
  roomId: string;
  title: string;
  titleSetByUser: boolean;
}

/** The OpenMeet AI threads, most recent first; archived ones are hidden as on the web. */
export function useAiConversationsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) =>
      api
        .get<{ data: { conversations: AiConversation[] } }>("/api/messaging/ai/conversations", { signal })
        .then((response) =>
          response.data.conversations
            .filter((conversation) => !conversation.archived)
            .sort((left, right) => (right.lastMessageAt ?? right.createdAt).localeCompare(left.lastMessageAt ?? left.createdAt)),
        ),
    queryKey: queryKeys.ai.conversations(),
    refetchInterval: 30_000,
  });
}

interface CreatedAiRoom {
  aiConversation: { id: string; title: string } | null;
  displayName: string;
  id: string;
}

export function useCreateAiConversation() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<{ data: { room: CreatedAiRoom } }>("/api/messaging/ai/conversations", {}).then((response) => response.data.room),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.ai.conversations() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.list() });
    },
  });
}

export function useRenameAiConversation() {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.ai.conversations();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) => api.patch(`/api/messaging/ai/conversations/${encodeURIComponent(id)}`, { title }),
    onMutate: async ({ id, title }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<AiConversation[]>(key);
      queryClient.setQueryData<AiConversation[]>(key, (list) => list?.map((entry) => (entry.id === id ? { ...entry, title, titleSetByUser: true } : entry)));
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
  });
}

export function useArchiveAiConversation() {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.ai.conversations();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/messaging/ai/conversations/${encodeURIComponent(id)}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<AiConversation[]>(key);
      queryClient.setQueryData<AiConversation[]>(key, (list) => list?.filter((entry) => entry.id !== id));
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.list() }),
  });
}

interface AiTurnResponse {
  data: { assistantMessage: Message; room: { displayName: string }; userMessage: Message };
}

/**
 * Sends a prompt to an OpenMeet AI thread. The prompt shows at once; the reply
 * streams into the room cache from the room's event stream (the server posts
 * it on the first text and edits it about twice a second). `stop()` closes the
 * request, which ends the turn on the server and keeps what streamed.
 */
export function useAiTurn(conversationId: string, roomId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const user = useSignedInUser();
  const controller = useRef<AbortController | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = queryKeys.rooms.messages(roomId);

  useEffect(() => () => controller.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const prompt = text.trim();
      if (!prompt || controller.current) return;
      const clientId = createClientId();
      const local: CachedMessage = {
        editedAt: null,
        files: [],
        id: clientId,
        local: { clientId, status: "sending" },
        reactions: {},
        replyCount: 0,
        roomId,
        sender: { id: user?.id ?? "self", name: user?.name ?? "You", username: "" },
        sentAt: new Date().toISOString(),
        system: null,
        text: prompt,
        threadId: null,
      };
      queryClient.setQueryData<RoomMessages>(key, (current) => addPending(current, local));
      const abort = new AbortController();
      controller.current = abort;
      setPending(true);
      setError(null);
      try {
        // The server allows a turn 90 s (tools, web research).
        const response = await api.post<AiTurnResponse>(
          "/api/messaging/ai/room",
          { conversationId, text: prompt },
          { signal: abort.signal, timeoutMs: 95_000 },
        );
        queryClient.setQueryData<RoomMessages>(key, (current) => {
          const withPrompt = resolvePending(current, clientId, response.data.userMessage);
          return applyRoomEvent(applyRoomEvent(withPrompt, { message: response.data.assistantMessage, type: "message.created" }), {
            message: response.data.assistantMessage,
            type: "message.updated",
          });
        });
        void queryClient.invalidateQueries({ queryKey: queryKeys.ai.conversations() });
      } catch (caught) {
        if (caught instanceof ApiError && caught.kind === "aborted") {
          // Stopped: the prompt was sent; the server keeps what streamed (marked "Stopped.")
          // and drops the reply when nothing had streamed yet.
          queryClient.setQueryData<RoomMessages>(key, (current) =>
            current ? { ...current, messages: current.messages.filter((message) => message.local?.clientId !== clientId) } : current,
          );
          void queryClient.invalidateQueries({ queryKey: key });
        } else {
          queryClient.setQueryData<RoomMessages>(key, (current) => failPending(current, clientId));
          setError(describeError(caught));
        }
      } finally {
        controller.current = null;
        setPending(false);
        // Streamed edits can arrive after the final one (or, after Stop, the server
        // writes the kept text a moment later): resync the thread once it settles.
        for (const delay of [1_500, 5_000]) {
          setTimeout(() => void queryClient.invalidateQueries({ exact: true, queryKey: key }), delay);
        }
      }
    },
    [api, conversationId, key, queryClient, roomId, user],
  );

  const stop = useCallback(() => controller.current?.abort(), []);

  return { error, pending, send, stop };
}

/** The person's private Meeting AI thread for one meeting (organizer and invitees only). */
export function useMeetingAiThread(meetingId: string) {
  const api = useApi();
  return useQuery({
    meta: { persist: false },
    queryFn: ({ signal }) => api.get<MeetingAiThread>(`/api/meetings/${encodeURIComponent(meetingId)}/chat?limit=50`, { signal }),
    queryKey: queryKeys.ai.meeting(meetingId),
  });
}

/**
 * Asks Meeting AI and streams the NDJSON answer with expo/fetch. Stop aborts
 * the request; the server stores the answer as stopped.
 */
export function useMeetingAiAsk(meetingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const controller = useRef<AbortController | null>(null);
  const [answer, setAnswer] = useState<StreamingAnswer | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const ask = useCallback(
    async (text: string) => {
      const prompt = text.trim();
      if (!prompt || controller.current) return;
      const abort = new AbortController();
      controller.current = abort;
      setQuestion(prompt);
      setAnswer(EMPTY_ANSWER);
      setError(null);
      try {
        const response = await expoFetch(`${api.baseUrl}/api/meetings/${encodeURIComponent(meetingId)}/chat`, {
          body: JSON.stringify({ message: prompt }),
          credentials: "omit",
          headers: { accept: "application/x-ndjson", "content-type": "application/json", ...(await api.authHeaders()) },
          method: "POST",
          signal: abort.signal,
        });
        if (!response.ok || !response.body) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new ApiError(response.status === 429 ? "rateLimited" : response.status === 404 ? "notFound" : "server", body?.error ?? "Meeting AI is unavailable right now.", {
            status: response.status,
          });
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const parser = new NdjsonParser();
        const apply = (values: unknown[]) => {
          const events = values.filter(isMeetingAiEvent);
          if (events.length) setAnswer((current) => events.reduce(applyMeetingAiEvent, current ?? EMPTY_ANSWER));
        };
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          apply(parser.push(decoder.decode(value, { stream: true })));
        }
        apply(parser.flush());
      } catch (caught) {
        if (!abort.signal.aborted) setError(caught instanceof ApiError ? caught.message : describeError(caught));
      } finally {
        controller.current = null;
        // The stored thread now holds the turn (complete, failed or stopped).
        await queryClient.invalidateQueries({ queryKey: queryKeys.ai.meeting(meetingId) });
        setAnswer(null);
        setQuestion(null);
      }
    },
    [api, meetingId, queryClient],
  );

  const stop = useCallback(() => controller.current?.abort(), []);

  return { answer, ask, error, question, stop, streaming: answer !== null };
}
