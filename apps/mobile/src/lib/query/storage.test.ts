import AsyncStorage from "@react-native-async-storage/async-storage";
import { createDraftStore, DRAFTS_STORAGE_KEY } from "../chat/drafts";
import { accountStorage, clearAccountStorage, QUERY_STORAGE_KEY } from "./storage";

describe("account-scoped offline storage", () => {
  beforeEach(clearAccountStorage);

  it("never reads unscoped snapshots or another account's drafts", async () => {
    await AsyncStorage.setItem(QUERY_STORAGE_KEY, "old snapshot");
    const first = accountStorage("origin-a/user-a");
    expect(await first.getItem(QUERY_STORAGE_KEY)).toBeNull();
    await first.setItem(QUERY_STORAGE_KEY, "messages");
    await first.setItem(DRAFTS_STORAGE_KEY, "draft");
    for (const other of ["origin-a/user-b", "origin-b/user-a", null]) {
      expect(await accountStorage(other).getItem(QUERY_STORAGE_KEY)).toBeNull();
      expect(await accountStorage(other).getItem(DRAFTS_STORAGE_KEY)).toBeNull();
    }
    expect(await accountStorage("origin-a/user-a").getItem(QUERY_STORAGE_KEY)).toBe("messages");
  });

  it("a debounced write cannot resurrect signed-out data or overwrite the next login", async () => {
    const storage = accountStorage("origin-a/user-a");
    const store = createDraftStore(storage);
    store.set("room:1", "previous draft");
    await clearAccountStorage();
    const current = accountStorage("origin-a/user-a");
    await current.setItem(QUERY_STORAGE_KEY, "new");
    await storage.setItem(QUERY_STORAGE_KEY, "stale");
    await store.flush();
    expect(await current.getItem(QUERY_STORAGE_KEY)).toBe("new");
    expect(await current.getItem(DRAFTS_STORAGE_KEY)).toBeNull();
    expect(await storage.getItem(QUERY_STORAGE_KEY)).toBeNull();
  });

  it("cloud teams never persist queries or drafts on disk", async () => {
    const storage = accountStorage(null);
    await storage.setItem(QUERY_STORAGE_KEY, "secret");
    const drafts = createDraftStore(storage);
    drafts.set("room:1", "private message");
    await drafts.flush();
    expect(await AsyncStorage.getItem(DRAFTS_STORAGE_KEY)).toBeNull();
    expect(await AsyncStorage.getItem(QUERY_STORAGE_KEY)).toBeNull();
    expect(drafts.get("room:1")?.text).toBe("private message");
    const nextTeam = createDraftStore(accountStorage(null));
    await nextTeam.load();
    expect(nextTeam.get("room:1")).toBeUndefined();
  });
});
