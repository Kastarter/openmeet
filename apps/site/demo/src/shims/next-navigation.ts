// next/navigation for the demo: the same hooks, backed by the hash router.

import { createContext, useContext, useMemo } from "react";
import { getLocation, navigate, refreshPage, useDemoLocation } from "../router";

export const RouteParamsContext = createContext<Record<string, string>>({});

export class ReadonlyURLSearchParams extends URLSearchParams {}

export function usePathname() {
  return useDemoLocation().pathname;
}

export function useSearchParams() {
  const { search } = useDemoLocation();
  return useMemo(() => new ReadonlyURLSearchParams(search), [search]);
}

export function useParams<T extends Record<string, string> = Record<string, string>>() {
  return useContext(RouteParamsContext) as T;
}

export function useSelectedLayoutSegment() {
  return null;
}

export function useSelectedLayoutSegments() {
  return [] as string[];
}

const router = {
  back: () => window.history.back(),
  forward: () => window.history.forward(),
  prefetch: (_href: string, _options?: unknown) => undefined,
  push: (href: string, options?: { scroll?: boolean }) => navigate(href, options),
  refresh: () => refreshPage(),
  replace: (href: string, options?: { scroll?: boolean }) => navigate(href, { ...options, replace: true }),
};

export function useRouter() {
  return router;
}

/** Thrown by redirect(); the route renderer catches it and navigates. */
export class DemoRedirect extends Error {
  constructor(readonly href: string) {
    super(`NEXT_REDIRECT:${href}`);
  }
}

export class DemoNotFound extends Error {
  constructor() {
    super("NEXT_NOT_FOUND");
  }
}

export function redirect(href: string): never {
  throw new DemoRedirect(href);
}

export function permanentRedirect(href: string): never {
  throw new DemoRedirect(href);
}

export function notFound(): never {
  throw new DemoNotFound();
}

export function unstable_rethrow() {}

export { getLocation };

export const RedirectType = { push: "push", replace: "replace" } as const;
