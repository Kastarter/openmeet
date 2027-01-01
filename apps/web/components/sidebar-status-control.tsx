"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Check, LoaderCircle } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ProfileAvatar } from "@/components/profile-avatar";

type PresenceStatus = "away" | "busy" | "offline" | "online";

const STATUS_OPTIONS: readonly { label: string; value: PresenceStatus }[] = [
  { label: "Online", value: "online" },
  { label: "Away", value: "away" },
  { label: "Busy", value: "busy" },
  { label: "Appear offline", value: "offline" },
];

interface SidebarStatusControlProps {
  avatarUrl?: string | null;
  userName: string;
}

/**
 * Universal presence control on the sidebar account avatar: click to set
 * online/away/busy/offline plus an optional status message from any page.
 * Renders a plain avatar when messaging is unavailable to this user. The
 * popover is fixed-positioned from the trigger rect so the collapsed rail or
 * any overflow container can never clip it.
 */
export function SidebarStatusControl({ avatarUrl, userName }: SidebarStatusControlProps) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [presence, setPresence] = useState<PresenceStatus>("offline");
  const [statusText, setStatusText] = useState("");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<PresenceStatus>("online");
  const [textDraft, setTextDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({});

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const response = await workspaceFetch("/api/messaging/status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          setAvailable(false);
          return;
        }
        const payload = (await response.json()) as {
          data?: { status?: string; statusText?: string };
        };
        const status = payload.data?.status;
        if (
          status === "online" ||
          status === "away" ||
          status === "busy" ||
          status === "offline"
        ) {
          setPresence(status);
        }
        setStatusText(payload.data?.statusText ?? "");
        setAvailable(true);
      } catch {
        if (!controller.signal.aborted) {
          setAvailable(false);
        }
      }
    })();

    return () => controller.abort();
  }, []);

  const positionPanel = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(280, window.innerWidth - 16);
    const left = Math.min(
      Math.max(8, rect.right + 10),
      window.innerWidth - width - 8,
    );
    const bottom = Math.max(8, window.innerHeight - rect.bottom);
    setPanelStyle({ bottom, left, position: "fixed", width });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", positionPanel);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", positionPanel);
    };
  }, [open, pending, positionPanel]);

  function toggle() {
    if (available !== true) return;
    if (!open) {
      setDraft(presence);
      setTextDraft(statusText);
      setSaveError(false);
      positionPanel();
    }
    setOpen((current) => !current);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setSaveError(false);
    try {
      const response = await workspaceFetch("/api/messaging/status", {
        body: JSON.stringify({ status: draft, statusText: textDraft }),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      if (!response.ok) {
        throw new Error(`status update failed: ${response.status}`);
      }
      const payload = (await response.json()) as {
        data?: { status?: PresenceStatus; statusText?: string };
      };
      setPresence(payload.data?.status ?? draft);
      setStatusText(payload.data?.statusText ?? textDraft);
      setOpen(false);
    } catch {
      setSaveError(true);
    } finally {
      setPending(false);
    }
  }

  const avatar = (
    <>
      <ProfileAvatar name={userName} size={32} src={avatarUrl} />
      <span
        aria-hidden="true"
        className="portal-sidebar-presence"
        data-presence={available === true ? presence : undefined}
      />
    </>
  );

  if (available !== true) {
    return <div className="portal-sidebar-avatar">{avatar}</div>;
  }

  return (
    <div className="portal-sidebar-status-control" ref={rootRef}>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Set your status"
        className="portal-sidebar-avatar portal-sidebar-avatar-button"
        onClick={toggle}
        ref={triggerRef}
        title={statusText ? `${presence} — ${statusText}` : "Set your status"}
        type="button"
      >
        {avatar}
      </button>
      {open ? (
        <form
          aria-label="Set your status"
          className="portal-sidebar-status-menu"
          onSubmit={save}
          role="dialog"
          style={panelStyle}
        >
          <strong>Status</strong>
          <div className="portal-sidebar-status-options" role="radiogroup" aria-label="Presence">
            {STATUS_OPTIONS.map((option) => (
              <label data-selected={draft === option.value} key={option.value}>
                <input
                  checked={draft === option.value}
                  disabled={pending}
                  name="presence"
                  onChange={() => setDraft(option.value)}
                  type="radio"
                  value={option.value}
                />
                <span
                  aria-hidden="true"
                  className="portal-sidebar-presence"
                  data-presence={option.value}
                />
                {option.label}
              </label>
            ))}
          </div>
          <label className="portal-sidebar-status-text">
            <span className="sr-only">Status message (optional)</span>
            <input
              dir="auto"
              disabled={pending}
              maxLength={120}
              onChange={(event) => setTextDraft(event.target.value)}
              placeholder="Status message (optional)"
              value={textDraft}
            />
          </label>
          {saveError ? (
            <span className="portal-sidebar-status-error" role="alert">
              Could not update your status. Try again.
            </span>
          ) : null}
          <button disabled={pending} type="submit">
            {pending ? (
              <LoaderCircle className="portal-sidebar-status-spin" size={14} />
            ) : (
              <Check aria-hidden="true" size={14} />
            )}
            Save status
          </button>
        </form>
      ) : null}
    </div>
  );
}
