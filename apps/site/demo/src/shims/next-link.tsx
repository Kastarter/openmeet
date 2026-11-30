// next/link for the demo: a plain anchor whose href is the hash route.

import { forwardRef, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { hrefFor, navigate, toAppPath } from "../router";

type Href = string | { hash?: string; pathname?: string; query?: Record<string, string | string[] | undefined> };

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  children?: ReactNode;
  href: Href;
  prefetch?: boolean | null | "auto";
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
}

function hrefToString(href: Href) {
  if (typeof href === "string") return href;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(href.query ?? {})) {
    if (Array.isArray(value)) value.forEach((entry) => params.append(key, entry));
    else if (value !== undefined) params.set(key, value);
  }
  const query = params.toString();
  return `${href.pathname ?? ""}${query ? `?${query}` : ""}${href.hash ? `#${href.hash}` : ""}`;
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, onClick, prefetch: _prefetch, replace, scroll, shallow: _shallow, target, ...rest },
  ref,
) {
  const raw = hrefToString(href);
  const appPath = toAppPath(raw);
  const resolved = appPath === null ? raw : hrefFor(appPath);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || appPath === null) return;
    if (target === "_blank" || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(appPath, { replace, scroll });
  }

  return <a {...rest} data-demo-link="" href={resolved} onClick={handleClick} ref={ref} target={target} />;
});

export default Link;
export type { LinkProps };
