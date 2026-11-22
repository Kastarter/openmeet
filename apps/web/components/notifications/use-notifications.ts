"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { safeNotificationHref } from "@/components/notification-center";

export interface NotificationActor {
  image: string | null;
  name: string;
}

export interface NotificationItemData {
  actor: NotificationActor | null;
  body: string;
  createdAt: string;
  href: string;
  id: string;
  readAt: string | null;
  title: string;
  type: string;
}

interface NotificationResponse {
  data?: {
    notifications: NotificationItemData[];
    unreadCount: number;
  };
  ok?: boolean;
}

/**
 * The signed-in member's notification ledger: polls every 30 seconds while the
 * tab is visible, and applies read and clear actions optimistically.
 */
export function useNotifications({ limit = 20 }: { limit?: number } = {}) {
  const router = useRouter();
  const requestRef = useRef<AbortController | null>(null);
  const [items, setItems] = useState<NotificationItemData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await fetch(`/api/notifications?limit=${limit}`, {
        cache: "no-store",
        credentials: "same-origin",
        signal: controller.signal,
      });
      const payload = (await response.json()) as NotificationResponse;
      if (!response.ok || !payload.ok || !payload.data) {
        throw new Error("Notification request failed.");
      }
      setItems(payload.data.notifications);
      setUnreadCount(payload.data.unreadCount);
      setError(false);
    } catch (refreshError) {
      if (!(refreshError instanceof DOMException && refreshError.name === "AbortError")) {
        setError(true);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;

    const poll = async () => {
      if (document.visibilityState === "visible") await refresh();
      if (!disposed) timer = setTimeout(() => void poll(), 30_000);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    void poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      disposed = true;
      if (timer) clearTimeout(timer);
      requestRef.current?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const postRead = useCallback(async (body: object) => {
    const response = await fetch("/api/notifications/read", {
      body: JSON.stringify(body),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    if (!response.ok) throw new Error("Could not mark notifications read.");
  }, []);

  const open = useCallback(
    (notification: NotificationItemData) => {
      if (!notification.readAt) {
        const readAt = new Date().toISOString();
        setItems((current) =>
          current.map((item) => (item.id === notification.id ? { ...item, readAt } : item)),
        );
        setUnreadCount((current) => Math.max(0, current - 1));
        void postRead({ ids: [notification.id] }).catch(() => void refresh());
      }
      router.push(safeNotificationHref(notification.href));
    },
    [postRead, refresh, router],
  );

  const markAllRead = useCallback(async () => {
    if (unreadCount === 0) return;
    const readAt = new Date().toISOString();
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? readAt })));
    setUnreadCount(0);
    try {
      await postRead({ all: true });
    } catch {
      void refresh();
    }
  }, [postRead, refresh, unreadCount]);

  const clearAll = useCallback(async () => {
    if (items.length === 0) return;
    setItems([]);
    setUnreadCount(0);
    try {
      const response = await fetch("/api/notifications", {
        credentials: "same-origin",
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Could not clear notifications.");
    } catch {
      void refresh();
    }
  }, [items.length, refresh]);

  return { clearAll, error, items, loading, markAllRead, open, refresh, unreadCount };
}
