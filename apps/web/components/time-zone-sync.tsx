"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Saves the browser's time zone once for a person who has none, so
 * server-rendered times stop showing in UTC. Refreshes the page after a save.
 */
export function TimeZoneSync({ missing }: { missing: boolean }) {
  const router = useRouter();
  const pending = useRef<Promise<boolean> | null>(null);
  useEffect(() => {
    if (!missing) return;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) return;
    // Complete one idempotent save even when the effect is replayed or the
    // user navigates. Only a mounted layout should refresh after it succeeds.
    let active = true;
    pending.current ??= workspaceFetch("/api/profile/time-zone", {
      body: JSON.stringify({ timeZone }),
      headers: { "content-type": "application/json" },
      method: "POST",
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { saved?: boolean } | null) => result?.saved === true)
      .catch(() => false)
      .finally(() => {
        pending.current = null;
      });
    void pending.current.then((saved) => {
      if (active && saved) router.refresh();
    });
    return () => {
      active = false;
    };
  }, [missing, router]);
  return null;
}
