import type { Href } from "expo-router";

/**
 * An in-app link to a tab section (`/meetings?view=webinars`). `linkAt` makes each link unique,
 * so `useTabSection` opens the section even when the tab is focused and already had that `view`.
 */
export function sectionLink(path: string, view: string, now = Date.now()): Href {
  return `${path}?view=${encodeURIComponent(view)}&linkAt=${now}` as Href;
}
