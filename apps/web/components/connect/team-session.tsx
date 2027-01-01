"use client";

import { useEffect } from "react";

const CHANGE_KEY = "openmeet:team-change";

/** A workspace change invalidates cached RSC payloads, subscriptions and
 * in-memory data in every tab sharing the browser session. Never fetch a
 * team id from storage. The server reads the current session again. */
export function reloadTeamSession(destination?: string) {
  try {
    window.localStorage.setItem(CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage is optional. The initiating tab must reload regardless.
  }
  if (destination) window.location.replace(destination);
  else window.location.reload();
}

export function TeamSessionSync() {
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === CHANGE_KEY) window.location.reload();
    }
    function onShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      try {
        if (!window.localStorage.getItem(CHANGE_KEY)) return;
      } catch {
        // Unknown state after resuming a tab with storage disabled.
      }
      window.location.reload();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}
