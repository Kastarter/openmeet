import { useEffect, useState } from "react";
import { useApi } from "./session";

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
  const uri = /^https?:\/\//.test(path) ? path : `${api.baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
  return { headers, uri: headers ? uri : null };
}
