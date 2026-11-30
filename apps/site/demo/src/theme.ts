// The demo keeps its theme under its own key, so it never changes a real
// OpenMeet tab on the same origin. `?theme=dark|light` (set by the landing
// page iframe to match the site) overrides it for this visit.

export const THEME_STORAGE_KEY = "openmeet-demo-theme";

export function applyThemeFromQuery() {
  const requested = new URLSearchParams(window.location.search).get("theme");
  if (requested !== "dark" && requested !== "light") return;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, requested);
  } catch {
    // Storage blocked: the class below still applies for this load.
  }
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(requested);
  root.style.colorScheme = requested;
}
