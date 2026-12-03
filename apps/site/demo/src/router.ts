// A hash router: the app path lives after "#", so /demo/#/chat?room=x opens
// /chat?room=x. Hash routes work on any static host with no rewrite rules.

import { useSyncExternalStore } from "react";

export interface DemoLocation {
  hash: string;
  href: string;
  pathname: string;
  search: string;
}

function parse(): DemoLocation {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const url = new URL(raw.startsWith("/") ? raw : `/${raw}`, "https://demo.invalid");
  return { hash: url.hash, href: `${url.pathname}${url.search}${url.hash}`, pathname: url.pathname, search: url.search };
}

let current = parse();
const listeners = new Set<() => void>();

function emit() {
  const next = parse();
  if (next.href === current.href) return;
  current = next;
  listeners.forEach((listener) => listener());
}

const demoPathname = typeof window === "undefined" ? "/demo/" : window.location.pathname;

/**
 * Inside the landing page's iframe, every move replaces the current entry.
 * A same-origin frame shares the page's back button, so pushing would make
 * Back step through demo screens instead of leaving the page.
 */
const embedded = (() => {
  try {
    return typeof window !== "undefined" && window.self !== window.top;
  } catch {
    return true;
  }
})();

/**
 * The real address for an app path. The app's query is mirrored before the
 * hash (/demo/?room=x#/chat?room=x), because some components read
 * window.location.search directly (chat picks its room from it on popstate).
 */
function realUrl(appPath: string) {
  const url = new URL(appPath.startsWith("/") ? appPath : `/${appPath}`, "https://demo.invalid");
  return `${demoPathname}${url.search}#${url.pathname}${url.search}${url.hash}`;
}

if (typeof window !== "undefined") {
  window.addEventListener("hashchange", emit);
  window.addEventListener("popstate", emit);

  // Some components write the URL themselves (chat's ?room=, Spaces' ?item=)
  // with history.pushState/replaceState and an app path like "/chat?room=x",
  // or with window.location.pathname plus a new query. Keep those inside the
  // hash route, so the demo's own address never changes.
  for (const method of ["pushState", "replaceState"] as const) {
    const original = window.history[embedded ? "replaceState" : method].bind(window.history);
    window.history[method] = (state: unknown, unused: string, url?: string | URL | null) => {
      if (url == null) return original(state, unused, url);
      let resolved: URL;
      try {
        resolved = new URL(String(url), window.location.href);
      } catch {
        return original(state, unused, url);
      }
      if (resolved.origin !== window.location.origin) return original(state, unused, url);
      const appPath =
        resolved.pathname !== demoPathname
          ? `${resolved.pathname}${resolved.search}${resolved.hash}`
          : resolved.hash.startsWith("#/")
            ? resolved.hash.slice(1)
            : `${current.pathname}${resolved.search}${resolved.hash}`;
      original(state, unused, realUrl(appPath));
      emit();
    };
  }
}

/** Rewrites the first address into the mirrored form. boot.ts calls it after reading ?theme=. */
export function normalizeAddress() {
  const target = realUrl(current.href);
  if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== target) {
    window.history.replaceState(window.history.state, "", target);
  }
}

export function getLocation() {
  return current;
}

export function subscribeLocation(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDemoLocation() {
  return useSyncExternalStore(subscribeLocation, getLocation, getLocation);
}

/** Turns any app href ("/chat", "?room=x", "https://…/chat") into an app path, or null when it is not one. */
export function toAppPath(href: string): string | null {
  if (!href) return null;
  if (href.startsWith("#/")) return href.slice(1);
  if (href.startsWith("#")) return `${current.pathname}${current.search}${href}`;
  if (href.startsWith("?")) return `${current.pathname}${href}`;
  if (href.startsWith("/demo/")) {
    const hashIndex = href.indexOf("#/");
    return hashIndex >= 0 ? href.slice(hashIndex + 1) : "/";
  }
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    if (url.pathname.startsWith("/demo/")) return url.hash.startsWith("#/") ? url.hash.slice(1) : "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

/** The real browser href for an app path. */
export function hrefFor(appPath: string) {
  return `#${appPath}`;
}

export function navigate(href: string, options: { replace?: boolean; scroll?: boolean } = {}) {
  const appPath = toAppPath(href);
  if (appPath === null) {
    window.open(href, "_blank", "noopener,noreferrer");
    return;
  }
  const target = realUrl(appPath);
  if (options.replace || embedded) window.history.replaceState(window.history.state, "", target);
  else window.history.pushState(window.history.state, "", target);
  emit();
  if (options.scroll !== false) window.scrollTo(0, 0);
}

// Page data comes from the mock store; refresh() re-reads it, like
// router.refresh() re-runs a server component.
let refreshVersion = 0;
const refreshListeners = new Set<() => void>();

export function refreshPage() {
  refreshVersion += 1;
  refreshListeners.forEach((listener) => listener());
}

export function useRefreshVersion() {
  return useSyncExternalStore(
    (listener) => {
      refreshListeners.add(listener);
      return () => refreshListeners.delete(listener);
    },
    () => refreshVersion,
    () => refreshVersion,
  );
}
