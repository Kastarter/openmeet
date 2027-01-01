import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, createApiClient, fallbackMessage, type ApiClient, type HealthResponse, type SignInProvider, type TeamsView } from "./api";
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
import { clearAccountStorage } from "./query/storage";
import { runSignOutTasks } from "./sign-out-tasks";

export type SessionUser = StoredUser;

export type SessionState =
  | { status: "loading" }
  | { status: "signedOut"; serverUrl: string | null; reason?: "expired" }
  | { status: "signedIn"; serverUrl: string; user: SessionUser };

/** What the server offers on its sign-in screen (from `/api/health`). */
export interface SignInMethods {
  emailOtp?: boolean;
  password: boolean;
  providers: SignInProvider[];
  teams?: boolean;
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
  sendEmailCode: (email: string) => Promise<void>;
  signInWithEmailCode: (email: string, name: string, code: string) => Promise<void>;
  /** Commit a successful server-side workspace change to this device. */
  activateWorkspace: (workspaceId: string) => Promise<void>;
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
    emailOtp: health.signIn.emailOtp === true,
    teams: health.signIn.teams === true,
    password: health.signIn.password === true,
    providers: Array.isArray(health.signIn.providers)
      ? health.signIn.providers.filter((provider) => typeof provider?.id === "string" && typeof provider?.label === "string")
      : [],
  };
}

function toUser(user: { email: string; id: string; image?: string | null; name: string }): SessionUser {
  return { email: user.email, id: user.id, image: user.image ?? null, name: user.name };
}

async function resolveWorkspace(url: string, client: OpenMeetAuthClient) {
  const api = createApiClient({ baseUrl: url, getCookie: () => client.getCookie(), timeoutMs: SESSION_CHECK_TIMEOUT_MS });
  const view = await api.get<TeamsView>("/api/teams");
  if (!view?.activeId || !view.teams?.some((team) => team.id === view.activeId)) {
    throw new ApiError("unauthorized", "Sign in again to open your team.");
  }
  return view.activeId;
}

function codeError(status?: number) {
  if (status === 429) return new ApiError("rateLimited", "Too many attempts. Wait a few minutes and try again.");
  if (status === 400 || status === 401) return new ApiError("invalid", "Check your email address and code, or request a new code.");
  return new ApiError("server", "Could not sign in by email. Try again in a moment.");
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // Captured by requests. An old response cannot expire a later sign-in or
  // re-use its cookie, including when the user reconnects to the same server.
  const generation = useRef(0);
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
    generation.current++;
    clientRef.current = null;
    await Promise.all([clearAccountStorage(), clearAuthStorage(), saveStoredUser(null)]);
  }, []);

  const markSignedIn = useCallback(async (url: string, user: SessionUser, epoch = generation.current) => {
    if (epoch !== generation.current) return;
    await Promise.all([saveStoredUser(user), saveLastEmail(user.email)]);
    if (epoch !== generation.current) return;
    setLastEmail(user.email);
    setState({ serverUrl: url, status: "signedIn", user });
  }, []);

  // Self-hosted sessions can open offline. Cloud sessions wait for the
  // server's current membership, including after an interrupted switch.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (await claimFreshInstall()) await clearLocalSession();
      const [saved, storedUser, email] = await Promise.all([loadServerUrl(), loadStoredUser(), loadLastEmail()]);
      if (cancelled) return;
      setServerUrl(saved);
      setLastEmail(email);
      if (!saved) {
        if (storedUser) await clearLocalSession();
        setState({ serverUrl: null, status: "signedOut" });
        return;
      }
      const client = clientFor(saved);
      const epoch = generation.current;
      const current = () => !cancelled && epoch === generation.current;
      const methods = fetchHealth(saved).then((health) => {
        const result = methodsFrom(health);
        if (current()) setSignInMethods(result);
        return result;
      }).catch(() => null);
      const cookie = await client.getCookie();
      if (!current()) return;
      const offline = storedUser && cookie && !storedUser.workspaceId;
      if (offline) setState({ serverUrl: saved, status: "signedIn", user: storedUser });
      if (!cookie) {
        if (storedUser) await clearLocalSession();
        setState({ serverUrl: saved, status: "signedOut" });
        return;
      }
      try {
        const { data, error } = await withTimeout(client.getSession(), SESSION_CHECK_TIMEOUT_MS);
        if (!current()) return;
        if (data?.user) {
          const user = toUser(data.user);
          const capabilities = await methods;
          if (!current()) return;
          if (storedUser?.workspaceId || capabilities?.teams) user.workspaceId = await resolveWorkspace(saved, client);
          else if (!capabilities && !offline) throw new ApiError("network", fallbackMessage("network"));
          if (current()) await markSignedIn(saved, user, epoch);
          return;
        }
        if (error && error.status !== 401) throw new ApiError("network", fallbackMessage("network"));
      } catch (error) {
        if (!current()) return;
        const denied = error instanceof ApiError && (error.kind === "unauthorized" || error.kind === "forbidden");
        if (!denied) {
          if (!offline) setState({ serverUrl: saved, status: "signedOut" });
          return;
        }
      }
      await clearLocalSession();
      if (!cancelled) setState({ reason: storedUser ? "expired" : undefined, serverUrl: saved, status: "signedOut" });
    })().catch(() => {
      if (!cancelled) setState({ serverUrl: null, status: "signedOut" });
    });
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

  const sendEmailCode = useCallback(async (email: string) => {
    if (!serverUrl || !signInMethods?.emailOtp) throw new ApiError("invalid", "Connect to a server with email sign-in.");
    const { error } = await clientFor(serverUrl).emailOtp.sendVerificationOtp({ email: email.trim().toLowerCase(), type: "sign-in" });
    if (error) throw codeError(error.status);
  }, [clientFor, serverUrl, signInMethods]);

  const signInWithEmailCode = useCallback(async (email: string, name: string, otp: string) => {
    if (!serverUrl || !signInMethods?.emailOtp) throw new ApiError("invalid", "Connect to a server with email sign-in.");
    const client = clientFor(serverUrl);
    const epoch = generation.current;
    const { data, error } = await client.signIn.emailOtp({ email: email.trim().toLowerCase(), name: name.trim(), otp });
    if (error || !data?.user) throw codeError(error?.status);
    const workspaceId = await resolveWorkspace(serverUrl, client);
    await markSignedIn(serverUrl, { ...toUser(data.user), workspaceId }, epoch);
  }, [clientFor, markSignedIn, serverUrl, signInMethods]);

  const signInWithProvider = useCallback(
    async (providerId: string) => {
      if (!serverUrl) throw new ApiError("invalid", "Choose a server first.");
      const client = clientFor(serverUrl);
      const epoch = generation.current;
      // The Expo plugin opens the provider in an auth browser session and stores
      // the cookie the server hands back on `openmeet:///?cookie=…`.
      const { error } = await client.signIn.social({ callbackURL: "/", provider: providerId });
      if (error) throw new ApiError(error.status === 429 ? "rateLimited" : "server", error.message || "Sign-in failed.", { status: error.status });
      const { data } = await client.getSession();
      if (!data?.user) throw new ApiError("aborted", "Sign-in was cancelled.");
      const workspaceId = signInMethods?.teams ? await resolveWorkspace(serverUrl, client) : undefined;
      await markSignedIn(serverUrl, { ...toUser(data.user), workspaceId }, epoch);
    },
    [clientFor, markSignedIn, serverUrl, signInMethods],
  );

  const signOut = useCallback(async () => {
    // While the session still works: unregister this phone's push token, etc.
    await runSignOutTasks();
    if (serverUrl) await clientFor(serverUrl).signOut().catch(() => undefined);
    await clearLocalSession();
    setState({ serverUrl, status: "signedOut" });
  }, [clearLocalSession, clientFor, serverUrl]);

  const userId = state.status === "signedIn" ? state.user.id : null;
  const workspaceId = state.status === "signedIn" ? state.user.workspaceId : undefined;
  const epoch = generation.current;

  const updateUser = useCallback(
    async (patch: Partial<Pick<SessionUser, "image" | "name">>) => {
      if (state.status !== "signedIn") return;
      await markSignedIn(state.serverUrl, { ...state.user, ...patch }, epoch);
    },
    [epoch, markSignedIn, state],
  );

  const activateWorkspace = useCallback(async (activeId: string) => {
    if (epoch !== generation.current || state.status !== "signedIn" || !state.user.workspaceId || !activeId) return;
    if (activeId === state.user.workspaceId) return;
    generation.current++;
    const user = { ...state.user, workspaceId: activeId };
    setState({ ...state, user });
    // If the OS refuses a write, cold start still resolves the server's current team.
    await saveStoredUser(user).catch(() => undefined);
  }, [epoch, state]);

  const api = useMemo(() => {
    if (!serverUrl || !userId) return null;
    const current = () => epoch === generation.current && clientRef.current?.url === serverUrl;
    return createApiClient({
      baseUrl: serverUrl,
      getCookie: async () => {
        if (!current()) return "";
        const cookie = await clientRef.current!.client.getCookie();
        return current() ? cookie : "";
      },
      onUnauthorized: () => {
        if (!current()) return;
        void clearLocalSession().then(() => setState({ reason: "expired", serverUrl, status: "signedOut" }));
      },
      workspaceId,
    });
  }, [clearLocalSession, epoch, serverUrl, userId, workspaceId]);

  const value = useMemo<SessionContextValue>(
    () => ({
      activateWorkspace, api, connect, lastEmail, sendEmailCode, serverUrl, signInMethods, signInWithEmailCode,
      signInWithPassword, signInWithProvider, signOut, state, updateUser,
    }),
    [activateWorkspace, api, connect, lastEmail, sendEmailCode, serverUrl, signInMethods, signInWithEmailCode,
      signInWithPassword, signInWithProvider, signOut, state, updateUser],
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
