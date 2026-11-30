// Unit tests for the demo's mock store (src/mock/db.ts).
//   npm test --prefix apps/site/demo

import assert from "node:assert/strict";
import { test } from "node:test";
import { DemoDb, SCHEMA_VERSION, STORAGE_KEY, type StorageLike } from "../src/mock/db.ts";

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

function makeDb(storage: StorageLike | null, now = 1_700_000_000_000) {
  // persistDelayMs 0: commit() writes at once, so tests need no timers.
  return new DemoDb(storage, () => now, 0);
}

test("a slice is seeded lazily, once, relative to the seed time", () => {
  const db = makeDb(new MemoryStorage(), 1000);
  let calls = 0;
  const notes = db.define("notes", ({ now }) => {
    calls += 1;
    return { items: [{ at: now - 10, text: "hello" }] };
  });
  assert.equal(calls, 0);
  assert.equal(notes().items[0].at, 990);
  notes();
  assert.equal(calls, 1);
});

test("defining a slice twice throws", () => {
  const db = makeDb(null);
  db.define("a", () => ({}));
  assert.throws(() => db.define("a", () => ({})), /defined twice/);
});

test("reading an unknown slice throws", () => {
  const db = makeDb(null);
  assert.throws(() => db.slice("missing"), /Unknown demo slice/);
});

test("commit notifies subscribers and bumps the version", () => {
  const db = makeDb(null);
  const counter = db.define("counter", () => ({ value: 0 }));
  let notified = 0;
  const unsubscribe = db.subscribe(() => {
    notified += 1;
  });
  counter().value += 1;
  db.commit();
  assert.equal(notified, 1);
  assert.equal(db.version, 1);
  unsubscribe();
  db.commit();
  assert.equal(notified, 1);
});

test("changes survive a reload through storage", () => {
  const storage = new MemoryStorage();
  const first = makeDb(storage, 5000);
  const rooms = first.define("rooms", () => ({ messages: ["seeded"] }));
  rooms().messages.push("sent by the visitor");
  first.commit();

  const second = makeDb(storage, 9999);
  let reseeded = false;
  const again = second.define("rooms", () => {
    reseeded = true;
    return { messages: [] as string[] };
  });
  assert.deepEqual(again().messages, ["seeded", "sent by the visitor"]);
  assert.equal(reseeded, false);
  // Seeded times stay anchored to the first visit.
  assert.equal(second.seededAt, 5000);
});

test("a slice added after the first visit seeds alongside stored ones", () => {
  const storage = new MemoryStorage();
  const first = makeDb(storage);
  first.define("old", () => ({ value: 1 }))();
  first.commit();

  const second = makeDb(storage);
  second.define("old", () => ({ value: 2 }));
  const fresh = second.define("fresh", () => ({ value: 3 }));
  assert.equal(second.slice<{ value: number }>("old").value, 1);
  assert.equal(fresh().value, 3);
  second.commit();
  const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}");
  assert.deepEqual(Object.keys(stored.slices).sort(), ["fresh", "old"]);
});

test("stored state from another schema version is ignored", () => {
  const storage = new MemoryStorage();
  storage.setItem(STORAGE_KEY, JSON.stringify({ schema: SCHEMA_VERSION + 1, seededAt: 1, slices: { a: { value: "old" } } }));
  const db = makeDb(storage, 2000);
  const a = db.define("a", () => ({ value: "new" }));
  assert.equal(a().value, "new");
  assert.equal(db.seededAt, 2000);
});

test("corrupt storage is ignored", () => {
  const storage = new MemoryStorage();
  storage.setItem(STORAGE_KEY, "{not json");
  const db = makeDb(storage);
  assert.equal(db.define("a", () => ({ ok: true }))().ok, true);
});

test("reset forgets changes, clears storage and reseeds from the new time", () => {
  const storage = new MemoryStorage();
  let now = 1000;
  const db = new DemoDb(storage, () => now, 0);
  const list = db.define("list", ({ now: seededAt }) => ({ items: [] as string[], seededAt }));
  list().items.push("changed");
  db.commit();
  now = 50_000;
  db.reset();
  assert.deepEqual(list().items, []);
  assert.equal(list().seededAt, 50_000);
});

test("a storage that throws does not break the demo", () => {
  const storage: StorageLike = {
    getItem() {
      throw new Error("blocked");
    },
    removeItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("quota");
    },
  };
  const db = makeDb(storage);
  const slice = db.define("s", () => ({ n: 1 }));
  slice().n = 2;
  assert.doesNotThrow(() => db.commit());
  assert.doesNotThrow(() => db.reset());
  assert.equal(slice().n, 1);
});

test("flush writes a pending change at once", () => {
  const storage = new MemoryStorage();
  const db = new DemoDb(storage, () => 1, 10_000);
  const s = db.define("s", () => ({ n: 0 }));
  s().n = 7;
  db.commit();
  assert.equal(storage.getItem(STORAGE_KEY), null);
  db.flush();
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}").slices.s.n, 7);
  db.flush();
});

test("persisting is debounced", async () => {
  const storage = new MemoryStorage();
  let writes = 0;
  const counting: StorageLike = {
    getItem: (key) => storage.getItem(key),
    removeItem: (key) => storage.removeItem(key),
    setItem: (key, value) => {
      writes += 1;
      storage.setItem(key, value);
    },
  };
  const db = new DemoDb(counting, () => 1, 20);
  const s = db.define("s", () => ({ n: 0 }));
  for (let index = 0; index < 5; index += 1) {
    s().n += 1;
    db.commit();
  }
  assert.equal(writes, 0);
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.equal(writes, 1);
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY) ?? "{}").slices.s.n, 5);
});
