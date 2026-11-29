import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NotificationsResponse } from "../api";
import { queryKeys } from "../query/keys";
import { useApi } from "../session";

type NotificationsData = NotificationsResponse["data"];

/** The activity ledger. One query feeds both the Activity screen and the tab badge. */
export function useNotificationsQuery() {
  const api = useApi();
  return useQuery({
    queryFn: ({ signal }) => api.get<NotificationsResponse>("/api/notifications?limit=50", { signal }).then((response) => response.data),
    queryKey: queryKeys.notifications.list(),
    refetchInterval: 30_000,
  });
}

export function applyRead(data: NotificationsData | undefined, ids: string[] | "all", stamp = new Date().toISOString()) {
  if (!data) return data;
  const notifications = data.notifications.map((item) =>
    ids === "all" || ids.includes(item.id) ? { ...item, readAt: item.readAt ?? stamp } : item,
  );
  return { ...data, notifications, unreadCount: notifications.filter((item) => !item.readAt).length };
}

/** Optimistic mark-as-read; rolls back if the server refuses. */
export function useMarkNotificationsRead() {
  const api = useApi();
  const queryClient = useQueryClient();
  const key = queryKeys.notifications.list();
  return useMutation({
    mutationFn: (ids: string[] | "all") => api.post("/api/notifications/read", ids === "all" ? { all: true } : { ids }),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<NotificationsData>(key);
      queryClient.setQueryData<NotificationsData>(key, (data) => applyRead(data, ids));
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
    },
  });
}
