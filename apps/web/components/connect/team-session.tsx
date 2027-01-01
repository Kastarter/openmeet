"use client";

import { createContext, useContext, useEffect } from "react";
import type { WorkspaceExpectation } from "@/lib/workspaces/browser";

const CHANGE_KEY = "openmeet:team-change";
let changes: BroadcastChannel | null = null;

export const WorkspaceContext = createContext<WorkspaceExpectation | null>(null);

/** Attach the identity shown on this form. It is only a precondition.
 * Neither value grants access or chooses a workspace on the server. */
export function WorkspaceFormFields() {
  const expected = useContext(WorkspaceContext);
  if (!expected) return null;
  return (
    <>
      <input type="hidden" name="expectedAccountId" value={expected.accountId} />
      <input type="hidden" name="expectedTeamId" value={expected.organizationId} />
    </>
  );
}

/** Clear cached RSC payloads, subscriptions and in-memory data in every other
 * tab sharing the cookie. Broadcast no identity, team or session details. */
export function notifySessionChange() {
  if (changes) {
    changes.postMessage("reload");
    return;
  }
  try {
    window.localStorage.setItem(CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage is optional. The initiating tab still navigates.
  }
}

export function reloadTeamSession(destination?: string) {
  notifySessionChange();
  if (destination) window.location.replace(destination);
  else window.location.reload();
}

export function TeamSessionSync() {
  useEffect(() => {
    function reload() {
      window.location.reload();
    }
    function onStorage(event: StorageEvent) {
      if (event.key === CHANGE_KEY) reload();
    }
    function onShow(event: PageTransitionEvent) {
      // A suspended page can miss all messages while in the back/forward cache.
      if (event.persisted) reload();
    }
    try {
      changes = new BroadcastChannel(CHANGE_KEY);
      changes.onmessage = reload;
    } catch {
      // Older browsers and restricted contexts can still use storage events.
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onShow);
    return () => {
      changes?.close();
      changes = null;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}
