// The demo keeps its theme under its own key, so it never changes a real
// OpenMeet tab on the same origin. `?theme=dark|light` (set by the landing
// page iframe to match the site) overrides it for this visit.

export const THEME_STORAGE_KEY = "openmeet-demo-theme";

function applyTheme(theme: "dark" | "light") {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the class below still applies for this load.
  }
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  root.style.colorScheme = theme;
  // ThemeProvider re-reads storage on a storage event for its key.
  window.dispatchEvent(new StorageEvent("storage", { key: THEME_STORAGE_KEY, newValue: theme }));
}

export function applyThemeFromQuery() {
  const requested = new URLSearchParams(window.location.search).get("theme");
  if (requested === "dark" || requested === "light") applyTheme(requested);

  // The landing page posts its theme when the visitor toggles it.
  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    const data = event.data as { theme?: unknown; type?: unknown } | null;
    if (data?.type === "openmeet-demo-theme" && (data.theme === "dark" || data.theme === "light")) applyTheme(data.theme);
  });
}
