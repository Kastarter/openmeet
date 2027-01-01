import AsyncStorage from "@react-native-async-storage/async-storage";
import { DRAFTS_STORAGE_KEY } from "../chat/drafts";

export const QUERY_STORAGE_KEY = "openmeet-query-cache";
let generation = 0;

/**
 * Self-hosted offline storage is private to a server and account. One slot per
 * resource keeps storage bounded. Never adopt a snapshot from before scoping.
 * Cloud sessions keep query results and drafts in memory only.
 */
export function accountStorage(scope: string | null) {
  const current = generation;
  const prefix = `${scope}\n`;
  const allowed = () => scope !== null && current === generation;
  return {
    async getItem(key: string) {
      if (!allowed()) return null;
      const value = await AsyncStorage.getItem(key);
      return allowed() && value?.startsWith(prefix) ? value.slice(prefix.length) : null;
    },
    async removeItem(key: string) {
      if (allowed()) await AsyncStorage.removeItem(key);
    },
    async setItem(key: string, value: string) {
      if (allowed()) await AsyncStorage.setItem(key, prefix + value);
    },
  };
}

/** Revoke delayed snapshot and draft writers before removing the last account. */
export async function clearAccountStorage() {
  generation++;
  await Promise.all([QUERY_STORAGE_KEY, DRAFTS_STORAGE_KEY].map((key) => AsyncStorage.removeItem(key).catch(() => undefined)));
}
