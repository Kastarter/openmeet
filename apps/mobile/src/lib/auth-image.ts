import { useEffect, useState } from "react";
import { useApi } from "./session";
import { serverUrl } from "./urls";

/**
 * A server image (avatars, Space files) as `{ uri, headers }`: absolute URL
 * plus the session cookie, since those routes are signed-in only.
 */
export function useAuthImage(path: string | null | undefined) {
  const api = useApi();
  const [headers, setHeaders] = useState<Record<string, string> | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    void api.authHeaders().then((value) => {
      if (!cancelled) setHeaders(value);
    });
    return () => {
      cancelled = true;
    };
  }, [api]);
  if (!path) return { headers, uri: null };
  const own = serverUrl(api.baseUrl, path.startsWith("/") || /^https?:\/\//i.test(path) ? path : `/${path}`);
  // A photo hosted elsewhere loads without the session cookie.
  if (!own) return { headers: undefined, uri: /^https:\/\//i.test(path) ? path : null };
  return { headers, uri: headers ? own : null };
}
