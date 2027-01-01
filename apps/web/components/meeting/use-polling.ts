"use client";

import { useEffect } from "react";

/** Poll one request at a time. Leaving the room cancels the request and the next tick. */
export function usePolling(
  refresh: (signal: AbortSignal) => Promise<unknown>,
  enabled: boolean,
  intervalMs: number,
  initialDelayMs = 0,
) {
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;

    async function poll() {
      try {
        await refresh(signal);
      } catch {
        // A transient failure leaves the last good snapshot in place.
      }
      if (!signal.aborted) timer = window.setTimeout(poll, intervalMs);
    }

    let timer = window.setTimeout(poll, initialDelayMs);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [enabled, initialDelayMs, intervalMs, refresh]);
}
