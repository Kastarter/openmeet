import NetInfo from "@react-native-community/netinfo";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { focusManager, onlineManager, QueryClient, type Query } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";
import { isApiError } from "../api/errors";
import { timed } from "../perf";
import { serializePersistedClient } from "./persist";
import { QUERY_STORAGE_KEY, type accountStorage } from "./storage";

/** Retry transient failures (offline, timeout, 5xx, 429) up to 3 times; never 4xx. */
export function shouldRetry(failureCount: number, error: unknown) {
  if (isApiError(error)) return error.retryable && failureCount < 3;
  return failureCount < 2;
}

export function retryDelay(attempt: number, error: unknown) {
  if (isApiError(error) && error.retryAfterMs) return Math.min(error.retryAfterMs, 30_000);
  return Math.min(1000 * 2 ** attempt, 15_000);
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: {
        // Cached data stays on screen while it revalidates; screens never blank on refetch.
        gcTime: 24 * 60 * 60 * 1000,
        networkMode: "offlineFirst",
        retry: shouldRetry,
        retryDelay,
        staleTime: 10_000,
      },
    },
  });
}

export function createQueryPersister(storage: ReturnType<typeof accountStorage>) {
  return createAsyncStoragePersister({
    key: QUERY_STORAGE_KEY,
    serialize: (client) => timed("persist", () => serializePersistedClient(client), (text) => text.length),
    storage,
    throttleTime: 3000,
  });
}

export const PERSIST_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** Only settled data is written to disk; local "sending" messages are rehydrated as failed by the room screen. */
export function shouldPersistQuery(query: Query) {
  return query.state.status === "success" && query.meta?.persist !== false;
}

let wired = false;

/**
 * Connects TanStack Query to the device: queries pause while offline and
 * refetch on reconnect (NetInfo), and refetch when the app returns to the
 * foreground (AppState). Polling (`refetchInterval`) stops in the background.
 */
export function wireQueryToDevice() {
  if (wired) return;
  wired = true;
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      setOnline(state.isConnected !== false);
    }),
  );
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (Platform.OS !== "web") handleFocus(status === "active");
    });
    return () => subscription.remove();
  });
}
