import "server-only";

import * as Y from "yjs";

import { prisma } from "@/lib/prisma";

import { collabInternalUrl } from "./notify";
import { mintInternalSignalToken } from "./token";

/**
 * A Space Yjs document's current state: live from the collab server, else as
 * last saved. Works for both the canvas (`space:<id>`) and an item
 * (`item:<id>`) document.
 */
export async function loadLiveDoc(spaceId: string, name: string) {
  const doc = new Y.Doc();
  try {
    const token = await mintInternalSignalToken(spaceId);
    const response = await fetch(`${collabInternalUrl()}/internal/state?name=${encodeURIComponent(name)}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(3_000),
    });
    if (response.ok) {
      Y.applyUpdate(doc, new Uint8Array(await response.arrayBuffer()));
      return doc;
    }
  } catch {
    // Not loaded there (or the server is down): use the stored state.
  }
  const stored = await prisma.collabDocument.findUnique({ select: { state: true }, where: { name } });
  if (stored) Y.applyUpdate(doc, new Uint8Array(stored.state));
  return doc;
}
