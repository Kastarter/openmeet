// Stand-in for @hocuspocus/provider in the demo. components/spaces/collab.ts
// runs unchanged on top of it: the "socket" connects at once, and each
// provider syncs its document with the in-browser live document of the same
// name (src/mock/spaces/collab-registry.ts) instead of a collab server. No
// network, no WebSocket.

import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
import { linkPeers, liveDoc, onStateless } from "../mock/spaces/collab-registry";
import { startSpaceRuntime } from "../mock/spaces/runtime";

startSpaceRuntime();

type Listener = (...args: any[]) => void; // eslint-disable-line @typescript-eslint/no-explicit-any

class Emitter {
  private listeners = new Map<string, Set<Listener>>();

  on(event: string, listener: Listener) {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener);
    return this;
  }

  off(event: string, listener?: Listener) {
    if (!listener) this.listeners.delete(event);
    else this.listeners.get(event)?.delete(listener);
    return this;
  }

  emit(event: string, ...args: unknown[]) {
    this.listeners.get(event)?.forEach((listener) => listener(...args));
  }
}

export class HocuspocusProviderWebsocket extends Emitter {
  status = "connecting";
  readonly configuration: Record<string, unknown>;

  constructor(configuration: Record<string, unknown> = {}) {
    super();
    this.configuration = configuration;
    setTimeout(() => {
      if (this.status === "disconnected") return;
      this.status = "connected";
      this.emit("status", { status: "connected" });
      this.emit("connect");
    }, 60);
  }

  connect() {
    return Promise.resolve();
  }

  disconnect() {}

  destroy() {
    this.status = "disconnected";
  }
}

interface ProviderOptions {
  document?: Y.Doc;
  name: string;
  onAwarenessChange?: (data: unknown) => void;
  onSynced?: (data: { state: boolean }) => void;
  onStateless?: (data: { payload: string }) => void;
  token?: unknown;
  websocketProvider?: HocuspocusProviderWebsocket;
}

const REMOTE = Symbol("demo-remote");

export class HocuspocusProvider extends Emitter {
  readonly awareness: Awareness;
  readonly configuration: ProviderOptions & { document: Y.Doc };
  readonly document: Y.Doc;
  isSynced = false;
  synced = false;
  unsyncedChanges = 0;
  private attached = false;
  private destroyed = false;
  private cleanups: Array<() => void> = [];

  constructor(options: ProviderOptions) {
    super();
    this.document = options.document ?? new Y.Doc();
    this.configuration = { ...options, document: this.document };
    this.awareness = new Awareness(this.document);
    if (options.onSynced) this.on("synced", options.onSynced);
    if (options.onStateless) this.on("stateless", options.onStateless);
    if (options.onAwarenessChange) this.on("awarenessChange", options.onAwarenessChange);
    const awarenessChange = () => this.emit("awarenessChange", { states: [...this.awareness.getStates().values()] });
    this.awareness.on("change", awarenessChange);
    this.cleanups.push(() => this.awareness.off("change", awarenessChange));
  }

  get name() {
    return this.configuration.name;
  }

  attach() {
    if (this.attached || this.destroyed) return;
    this.attached = true;
    void this.sync();
  }

  connect() {
    this.attach();
    return Promise.resolve();
  }

  private async sync() {
    const name = this.configuration.name;
    const live = await liveDoc(name);
    if (this.destroyed) return;
    const own = this.document;
    // Bring both sides level, then forward every later change.
    Y.applyUpdate(own, Y.encodeStateAsUpdate(live, Y.encodeStateVector(own)), REMOTE);
    Y.applyUpdate(live, Y.encodeStateAsUpdate(own, Y.encodeStateVector(live)), this);
    const fromOwn = (update: Uint8Array, origin: unknown) => {
      if (origin !== REMOTE) Y.applyUpdate(live, update, this);
    };
    const fromLive = (update: Uint8Array, origin: unknown) => {
      if (origin !== this) Y.applyUpdate(own, update, REMOTE);
    };
    own.on("update", fromOwn);
    live.on("update", fromLive);
    this.cleanups.push(() => {
      own.off("update", fromOwn);
      live.off("update", fromLive);
    });
    this.cleanups.push(linkPeers(name, this.awareness));
    this.cleanups.push(onStateless(name, (payload) => this.emit("stateless", { payload })));
    // The server answers a few frames after connect; keep that rhythm so the
    // skeleton-to-content transition looks the same.
    setTimeout(() => {
      if (this.destroyed) return;
      this.synced = true;
      this.isSynced = true;
      this.emit("synced", { state: true });
      this.emit("sync", { state: true });
    }, 30);
  }

  setAwarenessField(key: string, value: unknown) {
    this.awareness.setLocalStateField(key, value);
  }

  sendStateless(_payload: string) {
    // Clients only send "summon" (ask everyone to follow). The server would
    // rebroadcast it to the others; the simulated teammates just keep working.
  }

  disconnect() {}

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cleanups.forEach((cleanup) => cleanup());
    this.cleanups = [];
    this.awareness.destroy();
    this.emit("destroy");
  }
}
