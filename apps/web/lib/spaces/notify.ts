import "server-only";

import type { SpaceSignal } from "./shared";
import { mintInternalSignalToken } from "./token";

/**
 * Tell everyone on a Space's canvas that something stored in Postgres changed
 * (cards, comments). The collab server rebroadcasts it as a stateless message
 * on the canvas document and clients refetch. Best effort: a missed signal is
 * caught up on the next refetch (focus, reconnect).
 */
export function collabInternalUrl() {
  const configured = process.env.COLLAB_INTERNAL_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  return `http://127.0.0.1:${Number(process.env.COLLAB_PORT) || 8794}`;
}

export function notifySpaceSignal(spaceId: string, signal: SpaceSignal) {
  void (async () => {
    try {
      const token = await mintInternalSignalToken(spaceId);
      const response = await fetch(`${collabInternalUrl()}/internal/signal`, {
        body: JSON.stringify({ signal, spaceId }),
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        method: "POST",
        signal: AbortSignal.timeout(2_000),
      });
      if (!response.ok && response.status !== 404) {
        console.warn("Space signal was refused", { spaceId, status: response.status });
      }
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Space signal failed (is the collab server running?)", {
          error: error instanceof Error ? error.message : String(error),
          spaceId,
        });
      }
    }
  })();
}
