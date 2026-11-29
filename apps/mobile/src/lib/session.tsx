import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, createApiClient, fallbackMessage, type ApiClient, type HealthResponse, type SignInProvider } from "./api";
import { clearAuthStorage, createOpenMeetAuthClient, type OpenMeetAuthClient } from "./auth-client";
import {
  claimFreshInstall,
  loadLastEmail,
  loadServerUrl,
  loadStoredUser,
  saveLastEmail,
  saveServerUrl,
  saveStoredUser,
  type StoredUser,
} from "./preferences";
import { queryPersister } from "./query/client";
import { runSignOutTasks } from "./sign-out-tasks";

export type SessionUser = StoredUser;

export type SessionState =
  | { status: "loading" }
  | { status: "signedOut"; serverUrl: string | null; reason?: "expired" }
  | { status: "signedIn"; serverUrl: string; user: SessionUser };

/** What the server offers on its sign-in screen (from `/api/health`). */
export interface SignInMethods {
  password: boolean;
  providers: SignInProvider[];
}

/** Servers from before mobile SSO don't report methods; they only had password sign-in for the app. */
const LEGACY_METHODS: SignInMethods = { password: true, providers: [] };

interface SessionContextValue {
  /** API client for the current server; null before a server is chosen. */
  api: ApiClient | null;
  /** Checks that the URL is an OpenMeet server, remembers it, and loads its sign-in methods. */
  connect: (serverUrl: string) => Promise<SignInMethods>;
  lastEmail: string;
  serverUrl: string | null;
  signInMethods: SignInMethods | null;
  /** `server` overrides the remembered server (a sign-in right after connect). */
  signInWithPassword: (email: string, password: string, server?: string) => Promise<void>;
  /** Browser-based sign-in (Microsoft Entra and any other configured provider). */
  signInWithProvider: (providerId: string) => Promise<void>;
  /** Ends the session on the server, then clears the cookie, the cached user and the query cache. */
  signOut: () => Promise<void>;
  state: SessionState;
  /** After a profile edit: the signed-in user's name or photo changed. */
  updateUser: (patch: Partial<Pick<SessionUser, "image" | "name">>) => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

async function fetchHealth(url: string): Promise<HealthResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(`${url}/api/health`, { credentials: "omit", signal: controller.signal });
    const body = (await response.json().catch(() => null)) as HealthResponse | null;
    if (body?.service !== "openmeet") throw new ApiError("invalid", "That address is not an OpenMeet server.", { status: response.status });
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("network", "Could not reach that server. Check the address and your connection.");
  } finally {
    clearTimeout(timer);
  }
}

const SESSION_CHECK_TIMEOUT_MS = 12_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new ApiError("timeout", fallbackMessage("timeout"))), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function methodsFrom(health: HealthResponse): SignInMethods {
  if (!health.signIn) return LEGACY_METHODS;
  return {
    password: health.signIn.password === true,
    providers: Array.isArray(health.signIn.providers)
      ? health.signIn.providers.filter((provider) => typeof provider?.id === "string" && typeof provider?.label === "string")
      : [],
  };
}

function toUser(user: { email: string; id: string; image?: string | null; name: string }): SessionUser {
  return { email: user.email, id: user.id, image: user.image ?? null, name: user.name };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<SessionState>({ status: "loading" });
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [signInMethods, setSignInMethods] = useState<SignInMethods | null>(null);
  const [lastEmail, setLastEmail] = useState("");
  const clientRef = useRef<{ client: OpenMeetAuthClient; url: string } | null>(null);

  const clientFor = useCallback((url: string) => {
    if (clientRef.current?.url !== url) clientRef.current = { client: createOpenMeetAuthClient(url), url };
    return clientRef.current.client;
  }, []);

  const clearLocalSession = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await Promise.all([queryPersister.removeClient(), clearAuthStorage(), saveStoredUser(null)]);
  }, [queryClient]);

  const markSignedIn = useCallback(async (url: string, user: SessionUser) => {
    await Promise.all([saveStoredUser(user), saveLastEmail(user.email)]);
    setLastEmail(user.email);
    setState({ serverUrl: url, status: "signedIn", user });
  }, []);

  // Cold start: open straight into the app with the stored user (works offline),
  // then confirm the session with the server in the background.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // A reinstall starts signed out (the Keychain outlives the app on iOS).
      if (await claimFreshInstall()) await Promise.all([clearAuthStorage(), saveStoredUser(null)]);
      const [saved, storedUser, email] = await Promise.all([loadServerUrl(), loadStoredUser(), loadLastEmail()]);
      if (cancelled) return;
      setServerUrl(saved);
      setLastEmail(email);
      if (!saved) {
        setState({ serverUrl: null, status: "signedOut" });
        return;
      }
      const client = clientFor(saved);
      const cookie = await client.getCookie();
      if (storedUser && cookie) setState({ serverUrl: saved, status: "signedIn", user: storedUser });

      void fetchHealth(saved)
        .then((health) => !cancelled && setSignInMethods(methodsFrom(health)))
        .catch(() => undefined);

      try {
        // Without a stored user the splash waits on this answer; a stalled
        // network must not hold it forever.
        const { data, error } = await withTimeout(client.getSession(), SESSION_CHECK_TIMEOUT_MS);
        if (cancelled) return;
        if (data?.user) {
          await markSignedIn(saved, toUser(data.user));
        } else if (!error || error.status === 401) {
          // The server answered: there is no session any more.
          if (storedUser) await clearLocalSession();
          setState({ reason: storedUser ? "expired" : undefined, serverUrl: saved, status: "signedOut" });
        } else if (!storedUser) {
          setState({ serverUrl: saved, status: "signedOut" });
        }
      } catch {
        // Offline or the server is down: keep the stored session if there is one.
        if (!cancelled && !storedUser) setState({ serverUrl: saved, status: "signedOut" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clearLocalSession, clientFor, markSignedIn]);

  const connect = useCallback(
    async (url: string) => {
      const health = await fetchHealth(url);
      const methods = methodsFrom(health);
      if (url !== serverUrl) await clearLocalSession();
      await saveServerUrl(url);
      setServerUrl(url);
      setSignInMethods(methods);
      return methods;
    },
    [clearLocalSession, serverUrl],
  );

  const signInWithPassword = useCallback(
    async (email: string, password: string, server?: string) => {
      const target = server ?? serverUrl;
      if (!target) throw new ApiError("invalid", "Choose a server first.");
      const { data, error } = await clientFor(target).signIn.email({ email: email.trim().toLowerCase(), password });
      if (error || !data?.user) {
        const status = error?.status ?? 0;
        throw new ApiError(
          status === 429 ? "rateLimited" : status === 401 || status === 400 ? "unauthorized" : status ? "server" : "network",
          status === 429
            ? "Too many attempts. Wait a moment and try again."
            : status === 401 || status === 400
              ? "Email or password is incorrect."
              : status === 403
                ? "This server doesn't allow app sign-in with a password."
                : error?.message || fallbackMessage("network"),
          { status },
        );
      }
      await markSignedIn(target, toUser(data.user));
    },
    [clientFor, markSignedIn, serverUrl],
  );

  const signInWithProvider = useCallback(
    async (providerId: string) => {
      if (!serverUrl) throw new ApiError("invalid", "Choose a server first.");
      const client = clientFor(serverUrl);
      // The Expo plugin opens the provider in an auth browser session and stores
      // the cookie the server hands back on `openmeet:///?cookie=…`.
      const { error } = await client.signIn.social({ callbackURL: "/", provider: providerId });
      if (error) throw new ApiError(error.status === 429 ? "rateLimited" : "server", error.message || "Sign-in failed.", { status: error.status });
      const { data } = await client.getSession();
      if (!data?.user) throw new ApiError("aborted", "Sign-in was cancelled.");
      await markSignedIn(serverUrl, toUser(data.user));
    },
    [clientFor, markSignedIn, serverUrl],
  );

  const signOut = useCallback(async () => {
    // While the session still works: unregister this phone's push token, etc.
    await runSignOutTasks();
    if (serverUrl) await clientFor(serverUrl).signOut().catch(() => undefined);
    await clearLocalSession();
    setState({ serverUrl, status: "signedOut" });
  }, [clearLocalSession, clientFor, serverUrl]);

  const updateUser = useCallback(
    async (patch: Partial<Pick<SessionUser, "image" | "name">>) => {
      if (state.status !== "signedIn") return;
      await markSignedIn(state.serverUrl, { ...state.user, ...patch });
    },
    [markSignedIn, state],
  );

  const expireSession = useCallback(() => {
    setState((current) => {
      if (current.status !== "signedIn") return current;
      void clearLocalSession();
      return { reason: "expired", serverUrl: current.serverUrl, status: "signedOut" };
    });
  }, [clearLocalSession]);

  const api = useMemo(() => {
    if (!serverUrl) return null;
    return createApiClient({
      baseUrl: serverUrl,
      getCookie: () => clientFor(serverUrl).getCookie(),
      onUnauthorized: expireSession,
    });
  }, [clientFor, expireSession, serverUrl]);

  const value = useMemo<SessionContextValue>(
    () => ({ api, connect, lastEmail, serverUrl, signInMethods, signInWithPassword, signInWithProvider, signOut, state, updateUser }),
    [api, connect, lastEmail, serverUrl, signInMethods, signInWithPassword, signInWithProvider, signOut, state, updateUser],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

/** The API client. Only call under signed-in routes (it throws before a server is chosen). */
export function useApi(): ApiClient {
  const { api } = useSession();
  if (!api) throw new Error("useApi needs a connected server");
  return api;
}

export function useSignedInUser() {
  const { state } = useSession();
  return state.status === "signedIn" ? state.user : null;
}
