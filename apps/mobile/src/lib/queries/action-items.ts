import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { ActionItem, MeetingNotes } from "../api/meeting-types";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

/** A meeting an action item belongs to, as `GET /api/action-items` returns it. */
export interface ActionItemMeeting {
  createdAt: string;
  id: string;
  scheduledAt: string | null;
  slug: string;
  title: string;
}

/** The web's `SerializedMeetingActionItem` (apps/web/lib/action-items.ts). */
export interface MeetingActionItem {
  createdAt: string;
  done: boolean;
  due: string | null;
  id: string;
  meeting: ActionItemMeeting;
  meetingId: string;
  normalizedText: string;
  owner: string | null;
  source: "ai" | "manual";
  text: string;
  updatedAt: string;
}

export interface ActionItemsResponse {
  items: MeetingActionItem[];
  meetings: ActionItemMeeting[];
  openCount: number;
}

export interface ActionItemInput {
  due: string | null;
  owner: string | null;
  text: string;
}

/** The server rejects mutations without a JSON content type (400), even DELETE. */
const JSON_HEADERS = { "content-type": "application/json" };
const itemPath = (id: string) => `/api/action-items/${encodeURIComponent(id)}`;

/**
 * Items the notes payload derives from AI notes JSON before they are tracked
 * as rows carry ids like `notes-0`; the action-items API does not know them.
 */
export function isTrackedActionItem(item: Pick<ActionItem, "id">) {
  return !item.id.startsWith("notes-");
}

export function useActionItems() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<ActionItemsResponse>("/api/action-items", { signal }),
    queryKey: queryKeys.actionItems.list(),
    // Section lists refetch every time their section is shown (cached rows stay while it runs).
    refetchOnMount: "always",
  });
}

function invalidate(queryClient: QueryClient, meetingId: string) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.actionItems.list() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.meetings.notes(meetingId) }),
  ]);
}

type Snapshot = { list?: ActionItemsResponse; notes?: MeetingNotes };

/** Applies one change to both caches that show the item, and returns what to roll back to. */
async function patchCaches(
  queryClient: QueryClient,
  meetingId: string,
  change: { list: (items: MeetingActionItem[]) => MeetingActionItem[]; notes: (items: ActionItem[]) => ActionItem[] },
): Promise<Snapshot> {
  await Promise.all([
    queryClient.cancelQueries({ queryKey: queryKeys.actionItems.list() }),
    queryClient.cancelQueries({ queryKey: queryKeys.meetings.notes(meetingId) }),
  ]);
  const snapshot: Snapshot = {
    list: queryClient.getQueryData<ActionItemsResponse>(queryKeys.actionItems.list()),
    notes: queryClient.getQueryData<MeetingNotes>(queryKeys.meetings.notes(meetingId)),
  };
  if (snapshot.list) {
    const items = change.list(snapshot.list.items);
    queryClient.setQueryData<ActionItemsResponse>(queryKeys.actionItems.list(), { ...snapshot.list, items, openCount: items.filter((item) => !item.done).length });
  }
  if (snapshot.notes) {
    queryClient.setQueryData<MeetingNotes>(queryKeys.meetings.notes(meetingId), { ...snapshot.notes, actionItems: change.notes(snapshot.notes.actionItems) });
  }
  return snapshot;
}

function restore(queryClient: QueryClient, meetingId: string, snapshot: Snapshot | undefined) {
  if (!snapshot) return;
  if (snapshot.list) queryClient.setQueryData(queryKeys.actionItems.list(), snapshot.list);
  if (snapshot.notes) queryClient.setQueryData(queryKeys.meetings.notes(meetingId), snapshot.notes);
}

export function useCreateActionItem() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ meetingId, ...input }: ActionItemInput & { meetingId: string }) =>
      api.post<{ item: MeetingActionItem }>("/api/action-items", { meetingId, ...input }, { headers: JSON_HEADERS }).then((response) => response.item),
    onSettled: (_data, _error, variables) => invalidate(queryClient, variables.meetingId),
  });
}

export function useUpdateActionItem() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActionItemInput; meetingId: string }) =>
      api.patch<{ item: MeetingActionItem }>(itemPath(id), input, { headers: JSON_HEADERS }).then((response) => response.item),
    onSettled: (_data, _error, variables) => invalidate(queryClient, variables.meetingId),
  });
}

/** Flips `done` at once in the To-dos list and the meeting's notes; rolls back if the server refuses. */
export function useToggleActionItem() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ done, id }: { done: boolean; id: string; meetingId: string }) =>
      api.patch<{ item: MeetingActionItem }>(itemPath(id), { done }, { headers: JSON_HEADERS }).then((response) => response.item),
    onError: (_error, variables, context) => restore(queryClient, variables.meetingId, context as Snapshot | undefined),
    onMutate: ({ done, id, meetingId }) =>
      patchCaches(queryClient, meetingId, {
        list: (items) => items.map((item) => (item.id === id ? { ...item, done } : item)),
        notes: (items) => items.map((item) => (item.id === id ? { ...item, done } : item)),
      }),
    onSettled: (_data, _error, variables) => invalidate(queryClient, variables.meetingId),
  });
}

export function useDeleteActionItem() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; meetingId: string }) => api.delete<{ id: string }>(itemPath(id), { headers: JSON_HEADERS }),
    onError: (_error, variables, context) => restore(queryClient, variables.meetingId, context as Snapshot | undefined),
    onMutate: ({ id, meetingId }) =>
      patchCaches(queryClient, meetingId, {
        list: (items) => items.filter((item) => item.id !== id),
        notes: (items) => items.filter((item) => item.id !== id),
      }),
    onSettled: (_data, _error, variables) => invalidate(queryClient, variables.meetingId),
  });
}
