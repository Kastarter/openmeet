// The demo's in-memory database.
//
// Each domain (messaging, meetings, spaces...) owns one slice: a plain JSON
// object created by its seed function. Handlers read the slice, mutate it in
// place and call `commit()`, which notifies subscribers and persists the whole
// state to sessionStorage (so a reload keeps the visitor's changes, and a new
// tab starts fresh). `reset()` drops everything and reseeds.
//
// This file has no browser or React imports so the unit tests can run it in
// plain Node with a fake storage.

export interface StorageLike {
  getItem(key: string): string | null;
  removeItem(key: string): void;
  setItem(key: string, value: string): void;
}

export interface SeedContext {
  /** Milliseconds; every seeded time is relative to this. */
  now: number;
}

type Seed<T> = (context: SeedContext) => T;

export const STORAGE_KEY = "openmeet-demo-state-v1";
/** Bump when the seed shape changes, so old sessions reseed instead of breaking. */
export const SCHEMA_VERSION = 1;

interface PersistedState {
  schema: number;
  seededAt: number;
  slices: Record<string, unknown>;
}

export class DemoDb {
  private seeds = new Map<string, Seed<unknown>>();
  private slices = new Map<string, unknown>();
  private listeners = new Set<() => void>();
  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private loaded: PersistedState | null = null;
  private readonly storage: StorageLike | null;
  private readonly clock: () => number;
  private readonly persistDelayMs: number;
  seededAt: number;
  version = 0;

  constructor(storage: StorageLike | null, clock: () => number = () => Date.now(), persistDelayMs = 250) {
    this.storage = storage;
    this.clock = clock;
    this.persistDelayMs = persistDelayMs;
    this.loaded = this.read();
    this.seededAt = this.loaded?.seededAt ?? this.clock();
  }

  private read(): PersistedState | null {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed?.schema !== SCHEMA_VERSION || typeof parsed.seededAt !== "number" || !parsed.slices) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  /** Registers a slice. Its seed runs on first use unless sessionStorage already has it. */
  define<T>(name: string, seed: Seed<T>): () => T {
    if (this.seeds.has(name)) throw new Error(`Demo slice "${name}" is defined twice.`);
    this.seeds.set(name, seed as Seed<unknown>);
    return () => this.slice<T>(name);
  }

  slice<T>(name: string): T {
    if (!this.slices.has(name)) {
      const seed = this.seeds.get(name);
      if (!seed) throw new Error(`Unknown demo slice "${name}".`);
      const stored = this.loaded?.slices[name];
      this.slices.set(name, stored !== undefined ? stored : seed({ now: this.seededAt }));
    }
    return this.slices.get(name) as T;
  }

  /** Call after changing a slice. */
  commit() {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
    this.schedulePersist();
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private schedulePersist() {
    if (!this.storage) return;
    if (this.persistTimer) return;
    if (this.persistDelayMs <= 0) {
      this.persist();
      return;
    }
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      this.persist();
    }, this.persistDelayMs);
  }

  /** Writes a pending change now (the page is going away). */
  flush() {
    if (!this.persistTimer) return;
    clearTimeout(this.persistTimer);
    this.persistTimer = null;
    this.persist();
  }

  persist() {
    if (!this.storage) return;
    const slices: Record<string, unknown> = { ...(this.loaded?.slices ?? {}) };
    for (const [name, value] of this.slices) slices[name] = value;
    const state: PersistedState = { schema: SCHEMA_VERSION, seededAt: this.seededAt, slices };
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked (private mode): the demo keeps working in memory.
    }
  }

  /** Forgets every change and reseeds from now. */
  reset() {
    if (this.persistTimer) clearTimeout(this.persistTimer);
    this.persistTimer = null;
    try {
      this.storage?.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    this.loaded = null;
    this.slices.clear();
    this.seededAt = this.clock();
    this.commit();
  }
}

function browserStorage(): StorageLike | null {
  try {
    if (typeof sessionStorage === "undefined") return null;
    return sessionStorage;
  } catch {
    return null;
  }
}

export const db = new DemoDb(browserStorage());

// A reload right after a change must not lose it to the persist debounce.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => db.flush());
}

let idCounter = 0;
/** Short unique ids for rows created in the browser. */
export function newId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
