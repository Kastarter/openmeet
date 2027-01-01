import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import type { MentionToken } from "./mentions";

/**
 * Unsent composer text per conversation (`room:<id>`, `thread:<roomId>:<id>`),
 * kept on the device so a draft survives leaving the room and restarting the
 * app. Writes are debounced; sign-out clears them with the rest of the cache.
 */
export interface Draft {
  mentions: MentionToken[];
  text: string;
  updatedAt: number;
}

export type DraftMap = Record<string, Draft>;

export const DRAFTS_STORAGE_KEY = "openmeet.chat.drafts.v1";
export const DRAFT_MAX_AGE_MS = 30 * 86_400_000;
const WRITE_DELAY_MS = 400;

export const draftKey = {
  room: (roomId: string) => `room:${roomId}`,
  thread: (roomId: string, threadId: string) => `thread:${roomId}:${threadId}`,
};

/** Drops empty and month-old drafts. */
export function pruneDrafts(drafts: DraftMap, now = Date.now(), maxAgeMs = DRAFT_MAX_AGE_MS): DraftMap {
  const next: DraftMap = {};
  for (const [key, draft] of Object.entries(drafts)) {
    if (draft && typeof draft.text === "string" && draft.text.trim() && now - draft.updatedAt <= maxAgeMs) next[key] = draft;
  }
  return next;
}

/** Reads stored JSON defensively: anything malformed becomes no drafts. */
export function parseStoredDrafts(raw: string | null): DraftMap {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as unknown;
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const drafts: DraftMap = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      const draft = entry as Partial<Draft> | null;
      if (!draft || typeof draft.text !== "string") continue;
      drafts[key] = {
        mentions: Array.isArray(draft.mentions)
          ? draft.mentions.filter((token): token is MentionToken => typeof token?.label === "string" && typeof token?.username === "string")
          : [],
        text: draft.text,
        updatedAt: typeof draft.updatedAt === "number" ? draft.updatedAt : 0,
      };
    }
    return pruneDrafts(drafts);
  } catch {
    return {};
  }
}

export function createDraftStore(storage: Pick<typeof AsyncStorage, "getItem" | "removeItem" | "setItem"> = AsyncStorage) {
  let drafts: DraftMap = {};
  let generation = 0;
  let loaded = false;
  let loading: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());

  const persist = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      void storage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(pruneDrafts(drafts))).catch(() => undefined);
    }, WRITE_DELAY_MS);
  };

  return {
    clearAll: async () => {
      generation++;
      if (timer) clearTimeout(timer);
      timer = null;
      drafts = {};
      emit();
      await storage.removeItem(DRAFTS_STORAGE_KEY).catch(() => undefined);
    },
    flush: async () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      await storage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(pruneDrafts(drafts))).catch(() => undefined);
    },
    get: (key: string): Draft | undefined => drafts[key],
    isLoaded: () => loaded,
    load: () => {
      const initial = generation;
      loading ??= storage
        .getItem(DRAFTS_STORAGE_KEY)
        .then((raw) => {
          if (initial !== generation) return;
          // Typing that happened before the load finished wins.
          drafts = { ...parseStoredDrafts(raw), ...drafts };
        })
        .catch(() => undefined)
        .finally(() => {
          loaded = true;
          emit();
        });
      return loading;
    },
    set: (key: string, text: string, mentions: MentionToken[] = []) => {
      const current = drafts[key];
      if (!text.trim()) {
        if (!current) return;
        const { [key]: _removed, ...rest } = drafts;
        drafts = rest;
      } else {
        if (current?.text === text && current.mentions === mentions) return;
        drafts = { ...drafts, [key]: { mentions, text, updatedAt: Date.now() } };
      }
      emit();
      persist();
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type DraftStore = ReturnType<typeof createDraftStore>;

/** SessionCache supplies a separate store to each account and team. */
export const drafts = createDraftStore();
export const DraftStoreContext = createContext(drafts);

/** Has a saved draft (room list "Draft" label). Re-renders when drafts change. */
export function useDraft(key: string) {
  const drafts = useContext(DraftStoreContext);
  const subscribe = useCallback((listener: () => void) => {
    void drafts.load();
    return drafts.subscribe(listener);
  }, [drafts]);
  return useSyncExternalStore(subscribe, () => drafts.get(key));
}
