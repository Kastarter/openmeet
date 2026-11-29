import AsyncStorage from "@react-native-async-storage/async-storage";
import { claimFreshInstall } from "./preferences";

describe("claimFreshInstall", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("is true once per install (AsyncStorage is wiped on uninstall, the Keychain is not)", async () => {
    await expect(claimFreshInstall()).resolves.toBe(true);
    await expect(claimFreshInstall()).resolves.toBe(false);
    await expect(claimFreshInstall()).resolves.toBe(false);
  });

  it("keeps the session when storage can't be read", async () => {
    const spy = jest.spyOn(AsyncStorage, "getItem").mockRejectedValueOnce(new Error("disk"));
    await expect(claimFreshInstall()).resolves.toBe(false);
    spy.mockRestore();
  });
});
