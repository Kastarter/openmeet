"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { toast } from "@openmeet/ui";
import { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";

/**
 * Presence values the portal speaks to Rocket.Chat through
 * `/api/messaging/status`. The account menu, the profile page and the profile
 * panel all read and write the same seam.
 */
export type PresenceStatus = "away" | "busy" | "offline" | "online";

export const PRESENCE_OPTIONS: readonly {
  dotClassName: string;
  label: string;
  value: PresenceStatus;
}[] = [
  { dotClassName: "bg-success", label: "Available", value: "online" },
  { dotClassName: "bg-destructive", label: "Busy", value: "busy" },
  { dotClassName: "bg-warning", label: "Away", value: "away" },
  { dotClassName: "bg-muted-foreground", label: "Appear offline", value: "offline" },
];

export function presenceOption(value: PresenceStatus) {
  return PRESENCE_OPTIONS.find((option) => option.value === value) ?? PRESENCE_OPTIONS[0];
}

const PRESENCE_EVENT = "openmeet:presence";

type PresenceSnapshot = { status: PresenceStatus; statusText: string };

function isPresenceStatus(value: unknown): value is PresenceStatus {
  return value === "online" || value === "away" || value === "busy" || value === "offline";
}

export const PresenceEnabled = createContext(true);

export function usePresence() {
  const enabled = useContext(PresenceEnabled);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [status, setStatus] = useState<PresenceStatus>("online");
  const [statusText, setStatusTextState] = useState("");
  const [pending, setPending] = useState(false);
  const statusRef = useRef<{ status: PresenceStatus; statusText: string }>({
    status: "online",
    statusText: "",
  });

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await workspaceFetch("/api/messaging/status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          setAvailable(false);
          return;
        }
        const payload = (await response.json()) as { data?: { status?: string; statusText?: string } };
        const next = isPresenceStatus(payload.data?.status) ? payload.data.status : "online";
        const text = payload.data?.statusText ?? "";
        statusRef.current = { status: next, statusText: text };
        setStatus(next);
        setStatusTextState(text);
        setAvailable(true);
      } catch {
        if (!controller.signal.aborted) setAvailable(false);
      }
    })();
    // Other surfaces (account menu, profile panel) apply each other's saves.
    const onPresence = (event: Event) => {
      const detail = (event as CustomEvent<PresenceSnapshot>).detail;
      statusRef.current = detail;
      setStatus(detail.status);
      setStatusTextState(detail.statusText);
    };
    window.addEventListener(PRESENCE_EVENT, onPresence);
    return () => {
      controller.abort();
      window.removeEventListener(PRESENCE_EVENT, onPresence);
    };
  }, [enabled]);

  const save = useCallback(async (patch: Partial<{ status: PresenceStatus; statusText: string }>) => {
    const previous = statusRef.current;
    const next = { ...previous, ...patch };
    if (next.status === previous.status && next.statusText === previous.statusText) return true;
    statusRef.current = next;
    setStatus(next.status);
    setStatusTextState(next.statusText);
    setPending(true);
    try {
      const response = await workspaceFetch("/api/messaging/status", {
        body: JSON.stringify(next),
        headers: { "content-type": "application/json" },
        method: "PATCH",
      });
      if (!response.ok) throw new Error(`status update failed: ${response.status}`);
      const payload = (await response.json()) as { data?: { status?: string; statusText?: string } };
      const saved = {
        status: isPresenceStatus(payload.data?.status) ? payload.data.status : next.status,
        statusText: payload.data?.statusText ?? next.statusText,
      };
      window.dispatchEvent(new CustomEvent<PresenceSnapshot>(PRESENCE_EVENT, { detail: saved }));
      return true;
    } catch {
      statusRef.current = previous;
      setStatus(previous.status);
      setStatusTextState(previous.statusText);
      toast.error("Could not update your status");
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  return {
    available: enabled && available,
    pending,
    setStatus: (value: PresenceStatus) => save({ status: value }),
    setStatusText: (value: string) => save({ statusText: value }),
    status,
    statusText,
  };
}
