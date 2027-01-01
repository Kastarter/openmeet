"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { EN_DISPLAY_LOCALE } from "@/lib/display-locale";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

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

function BellIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d="M10.3 21a2 2 0 0 0 3.4 0" />
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
    </svg>
  );
}

function TypeIcon({ children }: { children: ReactNode }) {
  return (
    <span className="portal-notification-type-icon" aria-hidden="true">
      {children}
    </span>
  );
}

export function NotificationTypeIcon({ type }: { type: string }) {
  const svgProps = {
    fill: "none",
    height: 17,
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 2,
    viewBox: "0 0 24 24",
    width: 17,
  };

  switch (type) {
    case "meeting_cancelled":
      return (
        <TypeIcon>
          <svg {...svgProps}><path d="m8 8 8 8M16 8l-8 8" /><rect height="18" rx="2" width="18" x="3" y="3" /></svg>
        </TypeIcon>
      );
    case "meeting_participant_joined":
      return (
        <TypeIcon>
          <svg {...svgProps}><circle cx="9" cy="8" r="3" /><path d="M3 20c.8-3.5 2.8-5 6-5s5.2 1.5 6 5M17 8h4M19 6v4" /></svg>
        </TypeIcon>
      );
    case "meeting_starting_soon":
      return (
        <TypeIcon>
          <svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
        </TypeIcon>
      );
    case "mention":
      return <TypeIcon><span className="portal-notification-at">@</span></TypeIcon>;
    case "ai_notes_ready":
      return (
        <TypeIcon>
          <svg {...svgProps}><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m18 14 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z" /></svg>
        </TypeIcon>
      );
    case "action_item_assigned":
      return (
        <TypeIcon>
          <svg {...svgProps}><path d="m7 12 3 3 7-7" /><rect height="18" rx="2" width="18" x="3" y="3" /></svg>
        </TypeIcon>
      );
    default:
      return (
        <TypeIcon>
          <svg {...svgProps}><rect height="16" rx="2" width="18" x="3" y="5" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
        </TypeIcon>
      );
  }
}

export function relativeTime(value: string) {
  const timestamp = new Date(value).getTime();

  if (!Number.isFinite(timestamp)) {
    return "Recently";
  }

  const elapsedSeconds = Math.round((timestamp - Date.now()) / 1_000);
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  if (Math.abs(elapsedSeconds) < 60) return formatter.format(elapsedSeconds, "second");
  const minutes = Math.round(elapsedSeconds / 60);
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return formatter.format(days, "day");
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { dateStyle: "medium" }).format(timestamp);
}

export function safeNotificationHref(value: string) {
  return value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !/[\u0000-\u001f\u007f]/u.test(value)
    ? value
    : "/";
}

export function NotificationCenter({ navLabel }: { navLabel?: string } = {}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  // The trigger lives in the left sidebar; fixed positioning from the trigger
  // rect keeps the panel out of any clipping/overflow context on every route.
  const positionPanel = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect || typeof window === "undefined") return;
    const width = Math.min(390, window.innerWidth - 16);
    const fitsRight = rect.right + 10 + width <= window.innerWidth - 8;
    const left = fitsRight
      ? rect.right + 10
      : Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const top = Math.max(8, Math.min(rect.top, window.innerHeight - 560));
    setPanelStyle({ left, position: "fixed", top, width });
  }, []);

  const refresh = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await workspaceFetch("/api/notifications?limit=20", {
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

  useEffect(() => {
    if (!open) return;

    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", close);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function markRead(ids: string[]) {
    const response = await workspaceFetch("/api/notifications/read", {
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
      const response = await workspaceFetch("/api/notifications/read", {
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

  return (
    <div className="portal-notification-center" ref={rootRef}>
      <button
        aria-controls="portal-notification-panel"
        aria-expanded={open}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className="portal-notification-trigger"
        onClick={() => {
          if (!open) {
            positionPanel();
            void refresh();
          }
          setOpen((current) => !current);
        }}
        ref={triggerRef}
        type="button"
      >
        <span className="portal-notification-trigger-icon">
          <BellIcon />
          {unreadCount > 0 ? (
            <span className="portal-notification-badge" aria-hidden="true">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </span>
        {navLabel ? (
          <span className="side-hide portal-notification-trigger-label">
            {navLabel}
          </span>
        ) : null}
      </button>

      {open ? (
        <section
          aria-label="Notifications"
          className="portal-notification-panel"
          id="portal-notification-panel"
          style={panelStyle}
        >
          <header className="portal-notification-header">
            <div>
              <h2>Notifications</h2>
              <p>{unreadCount ? `${unreadCount} unread` : "You’re all caught up"}</p>
            </div>
            <button disabled={unreadCount === 0} onClick={() => void markAllRead()} type="button">
              Mark all read
            </button>
          </header>

          <div className="portal-notification-list" aria-live="polite">
            {loading && items.length === 0 ? (
              <div className="portal-notification-state">Loading notifications…</div>
            ) : error && items.length === 0 ? (
              <div className="portal-notification-state">
                <p>Notifications couldn’t be loaded.</p>
                <button onClick={() => void refresh()} type="button">Try again</button>
              </div>
            ) : items.length === 0 ? (
              <div className="portal-notification-state">No notifications yet.</div>
            ) : (
              items.map((notification) => (
                <button
                  className="portal-notification-item"
                  data-unread={String(!notification.readAt)}
                  key={notification.id}
                  onClick={() => openNotification(notification)}
                  type="button"
                >
                  <NotificationTypeIcon type={notification.type} />
                  <span className="portal-notification-copy">
                    <span className="portal-notification-title">{notification.title}</span>
                    <span className="portal-notification-body">{notification.body}</span>
                    <time dateTime={notification.createdAt}>{relativeTime(notification.createdAt)}</time>
                  </span>
                  {!notification.readAt ? <span className="portal-notification-unread-dot" /> : null}
                </button>
              ))
            )}
          </div>
          <footer className="portal-notification-footer">
            <Link href="/notifications" onClick={() => setOpen(false)}>
              View all notifications
            </Link>
          </footer>
        </section>
      ) : null}
    </div>
  );
}
