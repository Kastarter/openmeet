import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createOpenMeetAuthClient, type OpenMeetAuthClient } from "./auth-client";
import { loadServerUrl, saveServerUrl } from "./preferences";

export interface SessionUser {
  email: string;
  id: string;
  image?: string | null;
  name: string;
}

type SessionState =
  | { status: "loading" }
  | { status: "signedOut"; serverUrl: string | null }
  | { status: "signedIn"; serverUrl: string; user: SessionUser };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

export type ApiFetch = <T>(path: string, init?: { body?: unknown; method?: string; signal?: AbortSignal }) => Promise<T>;

interface SessionContextValue {
  api: ApiFetch;
  /** Checks that the URL is an OpenMeet server and remembers it. */
  connect: (serverUrl: string) => Promise<void>;
  serverUrl: string | null;
  /** `server` overrides the remembered server (for a sign-in right after connect). */
  signIn: (email: string, password: string, server?: string) => Promise<void>;
  signOut: () => Promise<void>;
  state: SessionState;
}

const SessionContext = createContext<SessionContextValue | null>(null);

async function readError(response: Response) {
  const body = (await response.json().catch(() => null)) as
    | { error?: unknown; message?: unknown; code?: unknown }
    | null;
  const message =
    (typeof body?.message === "string" && body.message) ||
    (typeof body?.error === "string" && body.error) ||
    `Request failed (${response.status})`;
  const code = typeof body?.code === "string" ? body.code : typeof body?.error === "string" ? body.error : undefined;
  return new ApiError(message, response.status, code);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const clientRef = useRef<{ client: OpenMeetAuthClient; url: string } | null>(null);

  const clientFor = useCallback((url: string) => {
    if (clientRef.current?.url !== url) {
      clientRef.current = { client: createOpenMeetAuthClient(url), url };
    }
    return clientRef.current.client;
  }, []);

  const restore = useCallback(
    async (url: string) => {
      const client = clientFor(url);
      const { data } = await client.getSession();
      if (data?.user) {
        setState({ serverUrl: url, status: "signedIn", user: data.user });
      } else {
        setState({ serverUrl: url, status: "signedOut" });
      }
    },
    [clientFor],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadServerUrl();
      if (cancelled) return;
      setServerUrl(saved);
      if (!saved) {
        setState({ serverUrl: null, status: "signedOut" });
        return;
      }
      try {
        await restore(saved);
      } catch {
        // Offline or server down: show the sign-in screen with the saved server.
        if (!cancelled) setState({ serverUrl: saved, status: "signedOut" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [restore]);

  const connect = useCallback(async (url: string) => {
    const response = await fetch(`${url}/api/health`, { credentials: "omit" }).catch(() => null);
    if (!response) throw new ApiError("Could not reach that server. Check the address and your connection.", 0);
    const body = (await response.json().catch(() => null)) as { service?: unknown } | null;
    if (body?.service !== "openmeet") throw new ApiError("That address is not an OpenMeet server.", response.status);
    await saveServerUrl(url);
    setServerUrl(url);
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, server?: string) => {
      const target = server ?? serverUrl;
      if (!target) throw new ApiError("Choose a server first.", 0);
      const client = clientFor(target);
      const { data, error } = await client.signIn.email({ email: email.trim().toLowerCase(), password });
      if (error || !data?.user) {
        const status = error?.status ?? 0;
        throw new ApiError(
          status === 429
            ? "Too many attempts. Wait a moment and try again."
            : status === 401 || status === 400
              ? "Email or password is incorrect."
              : error?.message || "Sign-in failed.",
          status,
        );
      }
      setState({ serverUrl: target, status: "signedIn", user: data.user });
    },
    [clientFor, serverUrl],
  );

  const signOut = useCallback(async () => {
    if (serverUrl) {
      await clientFor(serverUrl).signOut().catch(() => undefined);
    }
    setState({ serverUrl, status: "signedOut" });
  }, [clientFor, serverUrl]);

  const api = useCallback<ApiFetch>(
    async (path, init) => {
      if (!serverUrl) throw new ApiError("Not connected", 0);
      const cookie = await clientFor(serverUrl).getCookie();
      const headers: Record<string, string> = { accept: "application/json" };
      if (cookie) headers.cookie = cookie;
      if (init?.body !== undefined) headers["content-type"] = "application/json";
      const response = await fetch(`${serverUrl}${path}`, {
        body: init?.body === undefined ? undefined : JSON.stringify(init.body),
        // The session travels in the cookie header from secure storage, never
        // in the platform cookie jar.
        credentials: "omit",
        headers,
        method: init?.method ?? "GET",
        signal: init?.signal,
      });
      if (response.status === 401) {
        setState({ serverUrl, status: "signedOut" });
        throw new ApiError("Your session has ended. Sign in again.", 401);
      }
      if (!response.ok) throw await readError(response);
      return (await response.json()) as never;
    },
    [clientFor, serverUrl],
  );

  const value = useMemo<SessionContextValue>(
    () => ({ api, connect, serverUrl, signIn, signOut, state }),
    [api, connect, serverUrl, signIn, signOut, state],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

export function useSignedInUser() {
  const { state } = useSession();
  return state.status === "signedIn" ? state.user : null;
}
