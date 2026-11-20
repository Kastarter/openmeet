/** Shared theme helpers. No React here, so both the provider and the script use them. */

export type Theme = "light" | "dark";

/** What a caller may ask for before the person has chosen. */
export type ThemePreference = Theme | "system";

/**
 * The key OpenMeet has always saved the choice under. Keep it stable so
 * people keep their light or dark choice across upgrades.
 */
export const DEFAULT_THEME_STORAGE_KEY = "openmeet-theme";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function readStoredTheme(storageKey: string): Theme | null {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** A saved choice wins. Otherwise use the default, asking the OS for "system". */
export function resolveTheme(stored: Theme | null, fallback: ThemePreference | string): Theme {
  if (stored) return stored;
  if (fallback === "system") return systemTheme();
  return fallback === "dark" ? "dark" : "light";
}

export function applyThemeClass(theme: Theme) {
  const root = document.documentElement;
  // Native controls, scrollbars and autofill follow color-scheme, not the class.
  root.style.colorScheme = theme;
  if (root.classList.contains(theme) && !root.classList.contains(theme === "dark" ? "light" : "dark")) {
    return;
  }
  root.classList.remove("light", "dark");
  root.classList.add(theme);
}
