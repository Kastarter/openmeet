import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { useSession } from "./session";

interface Options {
  /** Refetch on this interval while the screen is focused and the app active. */
  pollMs?: number;
}

/**
 * Small fetch-and-cache hook: loads on mount, refetches when the screen
 * regains focus and, optionally, polls while focused. `refresh` drives
 * pull-to-refresh.
 */
export function useApiQuery<T>(path: string | null, options: Options = {}) {
  const { api } = useSession();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [refreshing, setRefreshing] = useState(false);
  const inflight = useRef<AbortController | null>(null);

  const load = useCallback(
    async (mode: "initial" | "refresh" | "background") => {
      if (!path) return;
      inflight.current?.abort();
      const controller = new AbortController();
      inflight.current = controller;
      if (mode === "refresh") setRefreshing(true);
      try {
        const next = await api<T>(path, { signal: controller.signal });
        if (!controller.signal.aborted) {
          setData(next);
          setError(null);
        }
      } catch (caught) {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught : new Error(String(caught)));
      } finally {
        if (inflight.current === controller) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [api, path],
  );

  useEffect(() => () => inflight.current?.abort(), []);

  // Runs on mount, whenever the screen regains focus, and when `path` changes.
  useFocusEffect(
    useCallback(() => {
      void load("initial");
      if (!options.pollMs) return undefined;
      const timer = setInterval(() => {
        if (AppState.currentState === "active") void load("background");
      }, options.pollMs);
      return () => clearInterval(timer);
    }, [load, options.pollMs]),
  );

  const refresh = useCallback(() => load("refresh"), [load]);
  const reload = useCallback(() => load("background"), [load]);

  return { data, error, loading, refresh, refreshing, reload, setData };
}
