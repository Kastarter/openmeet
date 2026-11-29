/**
 * URL checks for anything that leaves the app or carries the session cookie.
 * Pure (no native modules) so it is unit tested directly.
 */

function parse(url: string, base?: string) {
  try {
    return new URL(url, base);
  } catch {
    return null;
  }
}

/** http(s) only: what the in-app browser may open. */
export function isWebUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  const parsed = parse(url.trim());
  return parsed !== null && (parsed.protocol === "http:" || parsed.protocol === "https:") && Boolean(parsed.hostname);
}

export function isMailtoUrl(url: unknown): url is string {
  return typeof url === "string" && /^mailto:[^\s]+$/i.test(url.trim());
}

/**
 * The absolute URL of `path` on the OpenMeet server, or null when it would
 * point anywhere else. Only these URLs may get the session cookie.
 *
 * Accepts a root-relative path ("/api/…", never "//host" or "/\\host") or an
 * absolute URL with the server's own origin. Rejects tricks such as
 * "@evil.example/…" that turn `${baseUrl}${path}` into another host.
 */
export function serverUrl(baseUrl: string, path: string | null | undefined): string | null {
  if (!path || typeof path !== "string") return null;
  const base = parse(baseUrl);
  if (!base) return null;
  if (path.startsWith("/")) {
    if (path.startsWith("//") || path.startsWith("/\\")) return null;
    const resolved = parse(path, base.origin);
    return resolved && resolved.origin === base.origin ? resolved.href : null;
  }
  const absolute = parse(path);
  if (!absolute || absolute.origin !== base.origin) return null;
  return absolute.href;
}
