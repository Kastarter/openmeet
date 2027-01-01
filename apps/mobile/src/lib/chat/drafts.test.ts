import { createDraftStore, DRAFTS_STORAGE_KEY, parseStoredDrafts, pruneDrafts } from "./drafts";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: jest.fn(async (key: string) => data.get(key) ?? null),
    removeItem: jest.fn(async (key: string) => {
      data.delete(key);
    }),
    setItem: jest.fn(async (key: string, value: string) => {
      data.set(key, value);
    }),
  };
}

describe("draft store", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("keeps drafts per key and persists them after a pause", async () => {
    const storage = memoryStorage();
    const store = createDraftStore(storage);
    store.set("room:a", "hello");
    store.set("room:b", "other", [{ label: "@Omar", username: "om_omar_1" }]);
    expect(store.get("room:a")?.text).toBe("hello");
    expect(storage.setItem).not.toHaveBeenCalled();
    jest.advanceTimersByTime(500);
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    const saved = JSON.parse(storage.data.get(DRAFTS_STORAGE_KEY)!);
    expect(Object.keys(saved)).toEqual(["room:a", "room:b"]);
    expect(saved["room:b"].mentions).toEqual([{ label: "@Omar", username: "om_omar_1" }]);
  });

  it("removes a draft when the text is cleared", () => {
    const store = createDraftStore(memoryStorage());
    store.set("room:a", "hello");
    store.set("room:a", "   ");
    expect(store.get("room:a")).toBeUndefined();
  });

  it("loads stored drafts without losing text typed before the load", async () => {
    jest.useRealTimers();
    const storage = memoryStorage({
      [DRAFTS_STORAGE_KEY]: JSON.stringify({ "room:a": { mentions: [], text: "stored", updatedAt: Date.now() }, "room:b": { text: "old", updatedAt: Date.now() } }),
    });
    const store = createDraftStore(storage);
    store.set("room:b", "typed now");
    await store.load();
    expect(store.isLoaded()).toBe(true);
    expect(store.get("room:a")?.text).toBe("stored");
    expect(store.get("room:b")?.text).toBe("typed now");
  });

  it("a pending draft read cannot resurrect text after being cleared", async () => {
    const storage = memoryStorage({
      [DRAFTS_STORAGE_KEY]: JSON.stringify({ "room:a": { text: "private", updatedAt: Date.now() } }),
    });
    const store = createDraftStore(storage);
    const reading = store.load();
    await store.clearAll();
    await reading;
    expect(store.get("room:a")).toBeUndefined();
  });

  it("notifies subscribers and clears everything on sign-out", async () => {
    const storage = memoryStorage();
    const store = createDraftStore(storage);
    const listener = jest.fn();
    store.subscribe(listener);
    store.set("room:a", "x");
    expect(listener).toHaveBeenCalledTimes(1);
    await store.clearAll();
    expect(store.get("room:a")).toBeUndefined();
    expect(storage.removeItem).toHaveBeenCalledWith(DRAFTS_STORAGE_KEY);
  });
});

describe("stored draft parsing", () => {
  it("ignores malformed storage", () => {
    expect(parseStoredDrafts("not json")).toEqual({});
    expect(parseStoredDrafts("[]")).toEqual({});
    expect(parseStoredDrafts(JSON.stringify({ a: 5, b: { text: 3 } }))).toEqual({});
  });

  it("prunes empty and expired drafts", () => {
    const now = 1_000_000_000_000;
    const drafts = {
      empty: { mentions: [], text: " ", updatedAt: now },
      fresh: { mentions: [], text: "hi", updatedAt: now - 1000 },
      stale: { mentions: [], text: "hi", updatedAt: now - 40 * 86_400_000 },
    };
    expect(Object.keys(pruneDrafts(drafts, now))).toEqual(["fresh"]);
  });
});
