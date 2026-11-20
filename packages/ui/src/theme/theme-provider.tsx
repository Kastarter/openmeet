"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME_STORAGE_KEY,
  applyThemeClass,
  readStoredTheme,
  resolveTheme,
  type Theme,
  type ThemePreference,
} from "./theme-core";

export interface ThemeContextValue {
  /** The theme in effect right now. Always "light" or "dark". */
  theme: Theme;
  /** Same as `theme`. Kept for callers that read the resolved value. */
  resolvedTheme: Theme;
  /** Pick a theme and remember it. */
  setTheme: (theme: Theme) => void;
  /** Flip between light and dark. */
  toggleTheme: () => void;
}

export interface ThemeProviderProps {
  children: ReactNode;
  /**
   * Used until the person picks a theme. "system" follows the OS setting.
   * Defaults to "system".
   */
  defaultTheme?: ThemePreference;
  /** localStorage key for the saved choice. Defaults to "openmeet-theme". */
  storageKey?: string;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
ThemeContext.displayName = "ThemeContext";

/** Fired on window when this tab changes the theme, so every provider re-reads it. */
const LOCAL_CHANGE_EVENT = "openmeet:theme-change";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeToTheme(storageKey: string, onChange: () => void) {
  const media = window.matchMedia?.(DARK_QUERY);

  function handleStorage(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) onChange();
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOCAL_CHANGE_EVENT, onChange);
  media?.addEventListener("change", onChange);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOCAL_CHANGE_EVENT, onChange);
    media?.removeEventListener("change", onChange);
  };
}

/**
 * Holds the light or dark choice, saves it to localStorage, keeps the `.dark`
 * class on <html> in sync, and follows other tabs and OS changes.
 * Pair it with <ThemeScript> in <head> so the first paint is already right.
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = DEFAULT_THEME_STORAGE_KEY,
}: ThemeProviderProps) {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToTheme(storageKey, onChange),
    [storageKey],
  );

  const theme = useSyncExternalStore<Theme>(
    subscribe,
    () => resolveTheme(readStoredTheme(storageKey), defaultTheme),
    // The server cannot see storage or the OS, so it renders the default.
    // React swaps in the real value right after hydration.
    () => (defaultTheme === "dark" ? "dark" : "light"),
  );

  // Keep <html> in step with the theme. This reads the live value instead of
  // `theme`, because the hydration pass still holds the server default and
  // applying that would flash the wrong theme. ThemeScript usually set the
  // class already, so on first load this changes nothing.
  useEffect(() => {
    applyThemeClass(resolveTheme(readStoredTheme(storageKey), defaultTheme));
  }, [theme, storageKey, defaultTheme]);

  const setTheme = useCallback(
    (next: Theme) => {
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Storage can be blocked (private mode). The class still changes.
      }
      applyThemeClass(next);
      window.dispatchEvent(new Event(LOCAL_CHANGE_EVENT));
    },
    [storageKey],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme: theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Theme context. Throws when there is no ThemeProvider above. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme needs a <ThemeProvider> above it.");
  }
  return context;
}

/** Theme context, or null when there is no ThemeProvider above. */
export function useThemeOptional(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
