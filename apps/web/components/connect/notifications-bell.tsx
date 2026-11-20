"use client";

import {
  Button,
  NotificationPanel,
  NotificationPanelItem,
  NotificationSection,
  Popover,
} from "@openmeet/ui";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { relativeTime, safeNotificationHref } from "@/components/notification-center";

interface NotificationItem {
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
    notifications: NotificationItem[];
    unreadCount: number;
  };
  ok?: boolean;
}

/** Maps the portal's notification kinds onto Foundation's four item types. */
function panelType(type: string) {
  if (type.startsWith("meeting_")) return "meeting" as const;
  if (type === "mention") return "message" as const;
  if (type === "action_item_assigned") return "task" as const;
  return "system" as const;
}

function isToday(value: string) {
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) return false;
  const now = new Date();
  return (
    timestamp.getFullYear() === now.getFullYear() &&
    timestamp.getMonth() === now.getMonth() &&
    timestamp.getDate() === now.getDate()
  );
}

/** The prototype's small bell while retaining the portal notification ledger. */
export function NotificationsBell() {
  const router = useRouter();
  const requestRef = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await fetch("/api/notifications?limit=20", {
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
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;

    const poll = async () => {
      if (document.visibilityState === "visible") {
        await refresh();
      }

      if (!disposed) {
        timer = setTimeout(() => void poll(), 30_000);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };

    void poll();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      if (timer) clearTimeout(timer);
      requestRef.current?.abort();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refresh]);

  async function markRead(ids: string[]) {
    const response = await fetch("/api/notifications/read", {
      body: JSON.stringify({ ids }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Could not mark notification read.");
    }
  }

  function openNotification(notification: NotificationItem) {
    setOpen(false);

    if (!notification.readAt) {
      setItems((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item,
        ),
      );
      setUnreadCount((current) => Math.max(0, current - 1));

      void markRead([notification.id]).catch(() => void refresh());
    }

    router.push(safeNotificationHref(notification.href));
  }

  async function markAllRead() {
    if (unreadCount === 0) return;

    const readAt = new Date().toISOString();
    setItems((current) => current.map((item) => ({ ...item, readAt })));
    setUnreadCount(0);

    try {
      const response = await fetch("/api/notifications/read", {
        body: JSON.stringify({ all: true }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (!response.ok) throw new Error("Could not mark notifications read.");
    } catch {
      void refresh();
    }
  }

  async function clearAll() {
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
  }

  const today = items.filter((item) => isToday(item.createdAt));
  const earlier = items.filter((item) => !isToday(item.createdAt));

  const renderItem = (notification: NotificationItem) => (
    <NotificationPanelItem
      description={notification.body}
      id={notification.id}
      key={notification.id}
      name={notification.title}
      onClick={() => openNotification(notification)}
      time={relativeTime(notification.createdAt)}
      title={notification.title}
      type={panelType(notification.type)}
      unread={!notification.readAt}
    />
  );

  return (
    <Popover
      onOpenChange={(next: boolean) => {
        if (next) void refresh();
        setOpen(next);
      }}
      open={open}
      trigger={
        <Button
          appearance="ghost"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
          className="relative"
          size="icon-sm"
          variant="secondary"
        >
          <Bell aria-hidden="true" className="size-4" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-white"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      }
    >
      <Popover.Popup
        align="end"
        aria-label="Notifications"
        className="w-[380px] gap-0 border-0 bg-transparent p-0 shadow-none ring-0"
        side="right"
        sideOffset={8}
      >
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-xl">
          <NotificationPanel
            className="max-h-none min-h-0 flex-1 overflow-y-auto rounded-none border-0 shadow-none"
            onClearAll={() => void clearAll()}
            onClose={() => setOpen(false)}
            onMarkAllRead={() => void markAllRead()}
            onSettingsClick={() => {
              setOpen(false);
              router.push("/settings");
            }}
            title="Notifications"
            variant="desktop"
            width={380}
          >
            {loading && items.length === 0 ? (
              <p className="p-6 text-center text-sm text-secondary-foreground">
                Loading notifications…
              </p>
            ) : error && items.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-secondary-foreground">
                  Notifications couldn’t be loaded.
                </p>
                <Button
                  appearance="outline"
                  className="mt-3"
                  onClick={() => void refresh()}
                  size="sm"
                  variant="secondary"
                >
                  Try again
                </Button>
              </div>
            ) : items.length === 0 ? (
              <p className="p-6 text-center text-sm text-secondary-foreground">
                You&apos;re all caught up.
              </p>
            ) : (
              <>
                {today.length > 0 && (
                  <NotificationSection title="Today">{today.map(renderItem)}</NotificationSection>
                )}
                {earlier.length > 0 && (
                  <NotificationSection title="Earlier">
                    {earlier.map(renderItem)}
                  </NotificationSection>
                )}
              </>
            )}
          </NotificationPanel>
          <button
            className="shrink-0 border-t border-border-subtle py-2.5 text-center text-sm font-medium text-primary hover:bg-accent"
            onClick={() => {
              setOpen(false);
              router.push("/notifications");
            }}
            type="button"
          >
            View all notifications
          </button>
        </div>
      </Popover.Popup>
    </Popover>
  );
}
