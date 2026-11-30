// The demo's stand-in for the Spaces collab server (lib/spaces/collab-server.ts).
//
// One "live" Y.Doc per document name ("space:<id>" for a canvas, "item:<id>"
// for a doc or sheet card), loaded on first use from sessionStorage or seeded
// (seed-content.ts), the way the server loads from Postgres or imports the
// meeting file. Every HocuspocusProvider in the page (src/shims) syncs its own
// Y.Doc with the live one by exchanging updates, so the real Spaces client
// runs unchanged. Simulated teammates (teammates.ts) and the mock API (AI
// suggestions, accept/reject, version restore) edit the live doc as one more
// peer, and their changes reach the editors as remote updates.
//
// Loaded only on the Space page (and lazily by the mock API).

import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import { onReset } from "../reset";

const STORAGE_PREFIX = "openmeet-demo-yjs:";
const PERSIST_DELAY_MS = 400;

type Seeder = (name: string, doc: Y.Doc) => Promise<void> | void;

interface LiveEntry {
  doc: Y.Doc;
  /** Teammates' and other peers' awareness, mirrored into every provider. */
  peers: Awareness;
  ready: Promise<Y.Doc>;
  timer: ReturnType<typeof setTimeout> | null;
}

const live = new Map<string, LiveEntry>();
const statelessListeners = new Map<string, Set<(payload: string) => void>>();
let seeder: Seeder | null = null;
/** Initial state for a document nobody has opened yet (OpenMeet AI's drafts). */
const pendingSeeds = new Map<string, Uint8Array>();

/** The origin of changes made by the demo itself (teammates, AI, review). */
export const DEMO_ORIGIN = Symbol("demo-peer");

export function setSeeder(next: Seeder) {
  seeder = next;
}

function toBase64(bytes: Uint8Array) {
  let text = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    text += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(text);
}

function fromBase64(value: string) {
  const text = atob(value);
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  return bytes;
}

function readStored(name: string): Uint8Array | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + name);
    return raw ? fromBase64(raw) : null;
  } catch {
    return null;
  }
}

function persist(name: string, doc: Y.Doc) {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + name, toBase64(Y.encodeStateAsUpdate(doc)));
  } catch {
    // Storage full or blocked: the change stays in memory for this visit.
  }
}

/** The live document for `name`, loaded or seeded on first use. */
export function liveDoc(name: string): Promise<Y.Doc> {
  const existing = live.get(name);
  if (existing) return existing.ready;
  const doc = new Y.Doc();
  const peers = new Awareness(new Y.Doc());
  // The peers' own (local) state is never shown; only teammates set through it.
  peers.setLocalState(null);
  const entry: LiveEntry = { doc, peers, ready: Promise.resolve(doc), timer: null };
  entry.ready = (async () => {
    const stored = readStored(name);
    if (stored) {
      Y.applyUpdate(doc, stored, DEMO_ORIGIN);
    } else {
      const pending = pendingSeeds.get(name);
      if (pending) {
        Y.applyUpdate(doc, pending, DEMO_ORIGIN);
        pendingSeeds.delete(name);
      }
      if (seeder) await seeder(name, doc);
      persist(name, doc);
    }
    doc.on("update", () => {
      if (entry.timer) return;
      entry.timer = setTimeout(() => {
        entry.timer = null;
        persist(name, doc);
      }, PERSIST_DELAY_MS);
    });
    return doc;
  })();
  live.set(name, entry);
  return entry.ready;
}

/** The live document if it is loaded, without loading it. */
export function peekLiveDoc(name: string): Y.Doc | null {
  return live.get(name)?.doc ?? null;
}

/** Whether a document has content anywhere (loaded, stored or pending). */
export function hasDocument(name: string) {
  return live.has(name) || pendingSeeds.has(name) || readStored(name) !== null;
}

/** Gives a new document its first state before anyone opens it. */
export function seedDocument(name: string, update: Uint8Array) {
  const entry = live.get(name);
  if (entry) Y.applyUpdate(entry.doc, update, DEMO_ORIGIN);
  else pendingSeeds.set(name, update);
}

/** Drops a document (its card was deleted). */
export function forgetDocument(name: string) {
  const entry = live.get(name);
  if (entry?.timer) clearTimeout(entry.timer);
  live.delete(name);
  pendingSeeds.delete(name);
  try {
    sessionStorage.removeItem(STORAGE_PREFIX + name);
  } catch {
    // ignore
  }
}

/* ----------------------------------------------------------- signals */

export function onStateless(name: string, listener: (payload: string) => void) {
  let set = statelessListeners.get(name);
  if (!set) {
    set = new Set();
    statelessListeners.set(name, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}

/** Like the collab server's broadcastStateless: every open provider of `name` gets it. */
export function broadcastStateless(name: string, payload: unknown) {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload);
  statelessListeners.get(name)?.forEach((listener) => {
    try {
      listener(text);
    } catch (error) {
      console.warn("[demo] stateless listener failed", error);
    }
  });
}

/* ------------------------------------------------------------ awareness */

const openCounts = new Map<string, number>();
const openListeners = new Set<(name: string, open: boolean) => void>();

/** Called when the first provider of a document attaches and when the last one leaves. */
export function onDocumentOpenChange(listener: (name: string, open: boolean) => void) {
  openListeners.add(listener);
  return () => {
    openListeners.delete(listener);
  };
}

function countOpen(name: string, delta: number) {
  const before = openCounts.get(name) ?? 0;
  const after = Math.max(0, before + delta);
  openCounts.set(name, after);
  if ((before === 0) !== (after === 0)) openListeners.forEach((listener) => listener(name, after > 0));
}

/** Mirrors the simulated peers of `name` into a provider's awareness; returns a cleanup. */
export function linkPeers(name: string, target: Awareness) {
  countOpen(name, 1);
  let closed = false;
  const cleanup = linkPeerStates(name, target);
  return () => {
    if (closed) return;
    closed = true;
    cleanup();
    // A Space remounts its providers on some changes; wait before calling it closed.
    setTimeout(() => countOpen(name, -1), 1500);
  };
}

function linkPeerStates(name: string, target: Awareness) {
  let entry = live.get(name);
  if (!entry) {
    void liveDoc(name);
    entry = live.get(name)!;
  }
  const peers = entry.peers;
  const ids = [...peers.getStates().keys()].filter((id) => id !== peers.clientID);
  if (ids.length) applyAwarenessUpdate(target, encodeAwarenessUpdate(peers, ids), DEMO_ORIGIN);
  const forward = ({ added, updated, removed }: { added: number[]; removed: number[]; updated: number[] }) => {
    const changed = [...added, ...updated].filter((id) => id !== peers.clientID);
    if (changed.length) applyAwarenessUpdate(target, encodeAwarenessUpdate(peers, changed), DEMO_ORIGIN);
    if (removed.length) removeAwarenessStates(target, removed, DEMO_ORIGIN);
  };
  peers.on("change", forward);
  return () => peers.off("change", forward);
}

/**
 * A simulated person's awareness on a document. Each teammate is one Awareness
 * client whose state is pushed to the document's peers; call `set` to move
 * them and `leave` to remove them.
 */
export function teammatePresence(name: string) {
  void liveDoc(name);
  const entry = live.get(name)!;
  const own = new Awareness(new Y.Doc());
  const push = () => {
    const update = encodeAwarenessUpdate(own, [own.clientID]);
    applyAwarenessUpdate(entry.peers, update, DEMO_ORIGIN);
  };
  // Awareness drops a peer after 30 s without news; renew like a real client.
  const keepAlive = setInterval(() => {
    if (own.getLocalState()) {
      own.setLocalState({ ...own.getLocalState() });
      push();
    }
  }, 12_000);
  return {
    clientId: own.clientID,
    leave() {
      clearInterval(keepAlive);
      own.setLocalState(null);
      removeAwarenessStates(entry.peers, [own.clientID], DEMO_ORIGIN);
      own.destroy();
    },
    set(state: Record<string, unknown>) {
      own.setLocalState(state);
      push();
    },
    update(fields: Record<string, unknown>) {
      own.setLocalState({ ...(own.getLocalState() ?? {}), ...fields });
      push();
    },
  };
}

onReset(() => {
  for (const entry of live.values()) if (entry.timer) clearTimeout(entry.timer);
  live.clear();
  pendingSeeds.clear();
});
