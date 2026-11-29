"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Saves the browser's time zone once for a person who has none, so
 * server-rendered times stop showing in UTC. Refreshes the page after a save.
 */
export function TimeZoneSync({ missing }: { missing: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!missing) return;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timeZone) return;
    const controller = new AbortController();
    void fetch("/api/profile/time-zone", {
      body: JSON.stringify({ timeZone }),
      headers: { "content-type": "application/json" },
      method: "POST",
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { saved?: boolean } | null) => {
        if (result?.saved) router.refresh();
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [missing, router]);
  return null;
}
