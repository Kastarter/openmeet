"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { HocuspocusProvider, HocuspocusProviderWebsocket } from "@hocuspocus/provider";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import * as Y from "yjs";

import type { SpaceRole } from "@/lib/spaces/shared";

/**
 * Browser side of Spaces realtime. One WebSocket per tab carries the canvas
 * document and every doc or sheet that is open or showing a live thumbnail
 * (Hocuspocus multiplexes them). Item documents are reference counted and
 * kept for a short while after the last user goes, so flicking a file open
 * and closed does not resync it.
 */

export interface PresenceUser {
  color: string;
  id: string;
  name: string;
  role: SpaceRole;
}

/** What each person shares on the canvas document's awareness. */
export interface CanvasPresence {
  /** Pointer position in canvas coordinates, or null when off the canvas. */
  cursor: { x: number; y: number } | null;
  /** The card they are working in (entered on the canvas, or full screen). */
  openItemId: string | null;
  /** True while that card is full screen (their canvas cursor is hidden). */
  fullscreen?: boolean;
  /** Their camera: canvas point at the top-left of their view and zoom. */
  viewport: { h: number; w: number; x: number; y: number; zoom: number } | null;
  user?: PresenceUser;
}

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

interface ItemEntry {
  doc: Y.Doc;
  provider: HocuspocusProvider;
  refs: number;
  releaseTimer: ReturnType<typeof setTimeout> | null;
  synced: boolean;
  syncListeners: Set<() => void>;
}

const ITEM_KEEPALIVE_MS = 20_000;

export class SpaceCollabClient {
  readonly canvasDoc = new Y.Doc();
  readonly canvas: HocuspocusProvider;
  readonly socket: HocuspocusProviderWebsocket;
  private items = new Map<string, ItemEntry>();
  private statusListeners = new Set<() => void>();
  private currentStatus: ConnectionStatus = "connecting";
  private cachedToken: { expires: number; promise: Promise<string> } | null;

  constructor(
    readonly options: {
      canvasDocName: string;
      initialToken: string;
      onRoleChange?: (role: SpaceRole) => void;
      tokenUrl: string;
      url: string;
    },
  ) {
    this.cachedToken = { expires: Date.now() + 4 * 60_000, promise: Promise.resolve(options.initialToken) };
    this.socket = new HocuspocusProviderWebsocket({ maxDelay: 10_000, url: options.url });
    this.socket.on("status", ({ status }: { status: ConnectionStatus }) => {
      if (status === "disconnected") this.cachedToken = null;
      this.currentStatus = status;
      this.statusListeners.forEach((listener) => listener());
    });
    this.canvas = new HocuspocusProvider({
      document: this.canvasDoc,
      name: options.canvasDocName,
      token: () => this.token(),
      websocketProvider: this.socket,
    });
    this.canvas.attach();
  }

  /**
   * Tokens for connecting documents. One token serves every document that
   * connects within a few minutes (it lives 10); after a disconnect the next
   * connect always fetches a new one, so a lost right applies on reconnect.
   */
  private token(): Promise<string> {
    const now = Date.now();
    if (this.cachedToken && this.cachedToken.expires > now) return this.cachedToken.promise;
    const promise = workspaceFetch(this.options.tokenUrl, { credentials: "same-origin", method: "POST" }).then(
      async (response) => {
        if (!response.ok) throw new Error(`Token refused (${response.status})`);
        const body = (await response.json()) as { role: SpaceRole; token: string };
        this.options.onRoleChange?.(body.role);
        return body.token;
      },
    );
    this.cachedToken = { expires: now + 4 * 60_000, promise };
    promise.catch(() => {
      this.cachedToken = null;
    });
    return promise;
  }

  get status() {
    return this.currentStatus;
  }

  subscribeStatus(listener: () => void) {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  acquireItem(docName: string): ItemEntry {
    let entry = this.items.get(docName);
    if (!entry) {
      const doc = new Y.Doc();
      const created: ItemEntry = {
        doc,
        provider: new HocuspocusProvider({
          document: doc,
          name: docName,
          onSynced: () => {
            created.synced = true;
            created.syncListeners.forEach((listener) => listener());
          },
          token: () => this.token(),
          websocketProvider: this.socket,
        }),
        refs: 0,
        releaseTimer: null,
        synced: false,
        syncListeners: new Set(),
      };
      created.provider.attach();
      entry = created;
      this.items.set(docName, entry);
    }
    if (entry.releaseTimer) {
      clearTimeout(entry.releaseTimer);
      entry.releaseTimer = null;
    }
    entry.refs += 1;
    return entry;
  }

  releaseItem(docName: string) {
    const entry = this.items.get(docName);
    if (!entry) return;
    entry.refs -= 1;
    if (entry.refs > 0) return;
    entry.releaseTimer = setTimeout(() => {
      if (entry.refs > 0) return;
      entry.provider.destroy();
      entry.doc.destroy();
      this.items.delete(docName);
    }, ITEM_KEEPALIVE_MS);
  }

  destroy() {
    for (const entry of this.items.values()) {
      if (entry.releaseTimer) clearTimeout(entry.releaseTimer);
      entry.provider.destroy();
      entry.doc.destroy();
    }
    this.items.clear();
    this.canvas.destroy();
    this.canvasDoc.destroy();
    this.socket.destroy();
  }
}

export const SpaceCollabContext = createContext<SpaceCollabClient | null>(null);

export function useSpaceCollab() {
  const client = useContext(SpaceCollabContext);
  if (!client) throw new Error("useSpaceCollab must be used inside a Space.");
  return client;
}

export function useConnectionStatus(client: SpaceCollabClient) {
  return useSyncExternalStore(
    (listener) => client.subscribeStatus(listener),
    () => client.status,
    () => "connecting" as ConnectionStatus,
  );
}

/** The Yjs document of a doc or sheet card, live while mounted. */
export function useItemDoc(docName: string | null, enabled = true) {
  const client = useSpaceCollab();
  const [state, setState] = useState<{
    doc: Y.Doc;
    docName: string;
    provider: HocuspocusProvider;
    synced: boolean;
  } | null>(null);

  useEffect(() => {
    if (!docName || !enabled) return;
    const entry = client.acquireItem(docName);
    const update = () => setState({ doc: entry.doc, docName, provider: entry.provider, synced: entry.synced });
    update();
    entry.syncListeners.add(update);
    return () => {
      entry.syncListeners.delete(update);
      client.releaseItem(docName);
    };
  }, [client, docName, enabled]);

  return state && state.docName === docName && enabled ? state : null;
}

/**
 * Re-renders on every change of a Yjs type. Remote changes are throttled to
 * one frame; this tab's own changes render at once, so what someone just made
 * (a sticky they are about to type in) is on screen before their next key.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function useYjsVersion(type: Y.AbstractType<any> | null | undefined) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!type) return;
    let frame = 0;
    const handler = (_events: unknown, transaction: Y.Transaction) => {
      if (transaction.local) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        setVersion((value) => value + 1);
        return;
      }
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setVersion((value) => value + 1);
      });
    };
    type.observeDeep(handler);
    return () => {
      type.unobserveDeep(handler);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [type]);
  return version;
}

/** Live awareness states of a provider, keyed by Yjs client id, own state excluded. */
export function useAwarenessStates<T>(provider: HocuspocusProvider | null | undefined) {
  const [states, setStates] = useState<Map<number, T>>(new Map());
  useEffect(() => {
    const awareness = provider?.awareness;
    if (!awareness) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const next = new Map<number, T>();
      awareness.getStates().forEach((value, clientId) => {
        if (clientId !== awareness.clientID && value) next.set(clientId, value as T);
      });
      setStates(next);
    };
    const handler = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    awareness.on("change", handler);
    return () => {
      awareness.off("change", handler);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [provider]);
  return states;
}
