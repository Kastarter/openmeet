// Reset: forget the visitor's changes and start again from the seed.

import { db } from "./db";

const resetHooks = new Set<() => void>();

/** Domains with state outside the store (timers, Yjs docs) clean up here. */
export function onReset(hook: () => void) {
  resetHooks.add(hook);
}

export function resetDemo() {
  resetHooks.forEach((hook) => {
    try {
      hook();
    } catch {
      // keep resetting
    }
  });
  db.reset();
  try {
    sessionStorage.clear();
  } catch {
    // ignore
  }
  // A clean start: the app's own caches (chat workspace cache, call session)
  // live in module state, so reload the page on the home route.
  window.location.replace(`${window.location.pathname}${window.location.search}#/`);
  window.location.reload();
}
