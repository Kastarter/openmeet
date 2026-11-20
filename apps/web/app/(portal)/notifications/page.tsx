"use client";

import { Bell, Calendar, CheckCheck, Clock, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState, Separator, Tabs, TabsContent, TabsList, TabsTrigger } from "@openmeet/ui";
import {
  NotificationTypeIcon,
  relativeTime,
  safeNotificationHref,
} from "@/components/notification-center";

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

type Filter = "all" | "unread";

function LegacyNotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAllRead, setMarkingAllRead] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);

    try {
      const response = await fetch("/api/notifications?limit=50", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const payload = (await response.json()) as NotificationResponse;

      if (!response.ok || !payload.ok || !payload.data) {
        throw new Error("Notifications could not be loaded.");
      }

      setItems(payload.data.notifications);
      setUnreadCount(payload.data.unreadCount);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Notifications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const visibleItems = useMemo(
    () => (filter === "unread" ? items.filter((item) => !item.readAt) : items),
    [filter, items],
  );

  async function markRead(ids: string[]) {
    const response = await fetch("/api/notifications/read", {
      body: JSON.stringify({ ids }),
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Notification could not be marked read.");
    }
  }

  function openNotification(notification: NotificationItem) {
    if (!notification.readAt) {
      const readAt = new Date().toISOString();
      setItems((current) =>
        current.map((item) =>
          item.id === notification.id ? { ...item, readAt } : item,
        ),
      );
      setUnreadCount((current) => Math.max(0, current - 1));
      void markRead([notification.id]).catch(() => void refresh());
    }

    router.push(safeNotificationHref(notification.href));
  }

  async function markAllRead() {
    if (unreadCount === 0 || markingAllRead) {
      return;
    }

    const readAt = new Date().toISOString();
    setMarkingAllRead(true);
    setItems((current) => current.map((item) => ({ ...item, readAt })));
    setUnreadCount(0);

    try {
      const response = await fetch("/api/notifications/read", {
        body: JSON.stringify({ all: true }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Notifications could not be marked read.");
      }
    } catch {
      await refresh();
    } finally {
      setMarkingAllRead(false);
    }
  }

  return (
    <div className="portal-screen-panel portal-connect-notifications-screen">
      <header className="portal-screen-topbar portal-connect-page-toolbar">
        <div className="portal-connect-notifications-toolbar-title">
          <Bell aria-hidden="true" size={17} />
          <span>Notifications</span>
        </div>
      </header>

      <div className="portal-connect-notifications-scroll">
        <main
          aria-label="Notifications"
          className="portal-screen-main portal-connect-page-main portal-connect-notifications-main"
          id="notifications-content"
        >
          <div className="portal-connect-page-heading portal-connect-notifications-heading">
            <div>
              <h1 className="portal-connect-page-title">Notifications</h1>
              <p className="portal-connect-page-description">
                {unreadCount
                  ? `${unreadCount} unread ${unreadCount === 1 ? "notification" : "notifications"}`
                  : "You’re all caught up."}
              </p>
            </div>
            <button
              className="portal-connect-mark-all-read"
              disabled={unreadCount === 0 || markingAllRead}
              onClick={() => void markAllRead()}
              type="button"
            >
              {markingAllRead ? (
                <LoaderCircle className="portal-connect-spin" aria-hidden="true" size={15} />
              ) : (
                <CheckCheck aria-hidden="true" size={15} />
              )}
              Mark all read
            </button>
          </div>

          <div className="portal-connect-notifications-filter" role="group" aria-label="Notification filters">
            <button
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              type="button"
            >
              All
            </button>
            <button
              aria-pressed={filter === "unread"}
              onClick={() => setFilter("unread")}
              type="button"
            >
              Unread{unreadCount ? ` (${unreadCount})` : ""}
            </button>
          </div>

          <section className="portal-connect-notifications-list" aria-live="polite">
            {loading ? (
              <div className="portal-connect-notifications-state">
                <LoaderCircle className="portal-connect-spin" aria-hidden="true" size={19} />
                Loading notifications…
              </div>
            ) : error ? (
              <div className="portal-connect-notifications-state" role="alert">
                <span>{error}</span>
                <button onClick={() => void refresh()} type="button">Try again</button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="portal-connect-notifications-state">
                <span className="portal-connect-notifications-empty-icon" aria-hidden="true">
                  <Bell size={22} />
                </span>
                <strong>{filter === "unread" ? "No unread notifications" : "No notifications yet"}</strong>
                <span>
                  {filter === "unread"
                    ? "You’re all caught up."
                    : "Updates about meetings, notes, and messages will appear here."}
                </span>
              </div>
            ) : (
              visibleItems.map((notification) => (
                <button
                  className="portal-connect-notification-row"
                  data-unread={String(!notification.readAt)}
                  key={notification.id}
                  onClick={() => openNotification(notification)}
                  type="button"
                >
                  <NotificationTypeIcon type={notification.type} />
                  <span className="portal-connect-notification-copy">
                    <span>{notification.title}</span>
                    <span>{notification.body}</span>
                    <time dateTime={notification.createdAt}>
                      {relativeTime(notification.createdAt)}
                    </time>
                  </span>
                  {!notification.readAt ? (
                    <span className="portal-connect-notification-unread" aria-label="Unread" />
                  ) : null}
                </button>
              ))
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

function isToday(value: string) {
  return new Date(value).toDateString() === new Date().toDateString();
}

function PrototypeNotificationRow({
  notification,
  onOpen,
}: {
  notification: NotificationItem;
  onOpen: (notification: NotificationItem) => void;
}) {
  const unread = !notification.readAt;

  return (
    <div className="relative flex w-full items-start gap-3 px-4 py-3 transition-colors hover:bg-accent">
      <button
        aria-label={`${notification.title}. Open notification.`}
        className="absolute inset-0 z-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        onClick={() => onOpen(notification)}
        type="button"
      />
      <div className="pointer-events-none relative z-10 flex w-full items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-secondary-foreground">
          <NotificationTypeIcon type={notification.type} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{notification.title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(notification.createdAt)}</span>
          </div>
          <p className={unread ? "mt-0.5 text-sm font-medium text-foreground" : "mt-0.5 text-sm text-secondary-foreground"}>
            {notification.body}
          </p>
          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar aria-hidden="true" className="size-3.5" />
              {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(notification.createdAt))}
            </span>
            <span className="flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" />
              {new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(new Date(notification.createdAt))}
            </span>
          </div>
        </div>
        {unread ? <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" role="img" /> : null}
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAllRead, setMarkingAllRead] = useState(false);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch("/api/notifications?limit=50", { cache: "no-store", credentials: "same-origin" });
      const payload = (await response.json()) as NotificationResponse;
      if (!response.ok || !payload.ok || !payload.data) throw new Error("Notifications could not be loaded.");
      setItems(payload.data.notifications);
      setUnreadCount(payload.data.unreadCount);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Notifications could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const visibleItems = useMemo(
    () => (filter === "unread" ? items.filter((item) => !item.readAt) : items),
    [filter, items],
  );
  const today = visibleItems.filter((item) => isToday(item.createdAt));
  const earlier = visibleItems.filter((item) => !isToday(item.createdAt));

  async function markRead(ids: string[]) {
    const response = await fetch("/api/notifications/read", {
      body: JSON.stringify({ ids }), credentials: "same-origin", headers: { "Content-Type": "application/json" }, method: "POST",
    });
    if (!response.ok) throw new Error("Notification could not be marked read.");
  }

  function openNotification(notification: NotificationItem) {
    if (!notification.readAt) {
      const readAt = new Date().toISOString();
      setItems((current) => current.map((item) => item.id === notification.id ? { ...item, readAt } : item));
      setUnreadCount((current) => Math.max(0, current - 1));
      void markRead([notification.id]).catch(() => void refresh());
    }
    router.push(safeNotificationHref(notification.href));
  }

  async function markAllRead() {
    if (unreadCount === 0 || markingAllRead) return;
    const readAt = new Date().toISOString();
    setMarkingAllRead(true);
    setItems((current) => current.map((item) => ({ ...item, readAt })));
    setUnreadCount(0);
    try {
      const response = await fetch("/api/notifications/read", {
        body: JSON.stringify({ all: true }), credentials: "same-origin", headers: { "Content-Type": "application/json" }, method: "POST",
      });
      if (!response.ok) throw new Error("Notifications could not be marked read.");
    } catch {
      await refresh();
    } finally {
      setMarkingAllRead(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-secondary-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "You're all caught up."}
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
          disabled={unreadCount === 0 || markingAllRead}
          onClick={() => void markAllRead()}
          type="button"
        >
          {markingAllRead ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <CheckCheck aria-hidden="true" className="size-4" />}
          Mark all read
        </button>
      </div>
      <Tabs onValueChange={(value) => setFilter(value as Filter)} value={filter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread {unreadCount > 0 ? unreadCount : ""}</TabsTrigger>
        </TabsList>
        <TabsContent className="mt-4" value={filter}>
          {loading ? (
            <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-card p-6 text-sm text-secondary-foreground"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" />Loading notifications…</div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-destructive" role="alert"><p>{error}</p><button className="mt-2 font-medium underline" onClick={() => void refresh()} type="button">Try again</button></div>
          ) : visibleItems.length === 0 ? (
            <EmptyState
              description={filter === "unread" ? "You're all caught up." : "New notifications will show up here."}
              illustrationVariant="box"
              media="illustration"
              title={filter === "unread" ? "No unread notifications" : "No notifications"}
            />
          ) : (
            <section className="rounded-2xl border border-border-subtle bg-card shadow-sm">
              <div className="flex flex-col">
                {today.length > 0 ? <div><p className="px-4 pb-2 pt-3 text-sm font-medium text-secondary-foreground">Today</p><div className="flex flex-col">{today.map((notification) => <PrototypeNotificationRow key={notification.id} notification={notification} onOpen={openNotification} />)}</div></div> : null}
                {today.length > 0 && earlier.length > 0 ? <Separator /> : null}
                {earlier.length > 0 ? <div><p className="px-4 pb-2 pt-3 text-sm font-medium text-secondary-foreground">Earlier</p><div className="flex flex-col">{earlier.map((notification) => <PrototypeNotificationRow key={notification.id} notification={notification} onOpen={openNotification} />)}</div></div> : null}
              </div>
            </section>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
