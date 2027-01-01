import { serverUrl } from "../urls";
import { ApiError, fallbackMessage, kindForStatus, parseRetryAfter } from "./errors";

export interface RequestOptions {
  /** JSON-serialized unless it is FormData. */
  body?: unknown;
  headers?: Record<string, string>;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  signal?: AbortSignal;
  /** Per-request timeout; default from the client (15 s). Uploads should pass more. */
  timeoutMs?: number;
}

export interface ApiClient {
  /** Server origin, e.g. `https://openmeet.example.com`. */
  readonly baseUrl: string;
  /** Session cookie header for clients that make their own requests (streams, images). */
  authHeaders: () => Promise<Record<string, string>>;
  request: <T>(path: string, options?: RequestOptions) => Promise<T>;
  get: <T>(path: string, options?: Omit<RequestOptions, "body" | "method">) => Promise<T>;
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body" | "method">) => Promise<T>;
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body" | "method">) => Promise<T>;
  delete: <T>(path: string, options?: Omit<RequestOptions, "body" | "method">) => Promise<T>;
}

export interface ApiClientConfig {
  baseUrl: string;
  /** Returns the Better Auth cookie header from secure storage ("" when signed out). */
  getCookie: () => string | Promise<string>;
  /** Called once per 401 response; the session signs out. */
  onUnauthorized?: () => void;
  /** Pins requests (and streamed responses) to this server-verified team. */
  workspaceId?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export const DEFAULT_TIMEOUT_MS = 15_000;

function readErrorBody(body: unknown) {
  const value = (body && typeof body === "object" ? body : {}) as { code?: unknown; error?: unknown; message?: unknown };
  const message =
    (typeof value.message === "string" && value.message) || (typeof value.error === "string" && !/^[a-z0-9_]+$/.test(value.error) && value.error) || "";
  const code = typeof value.code === "string" ? value.code : typeof value.error === "string" ? value.error : undefined;
  return { code, message };
}

/**
 * The app's one HTTP client for the OpenMeet API (the web app's own routes).
 * It sends the session as a `cookie` header with `credentials: "omit"` (never
 * the platform cookie jar), applies a timeout, and turns every failure into an
 * ApiError. Get it in components with `useApi()`.
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  const fetchImpl = config.fetch ?? fetch;
  const baseUrl = config.baseUrl.replace(/\/+$/, "");

  async function authHeaders(): Promise<Record<string, string>> {
    const cookie = await config.getCookie();
    if (!cookie) return {};
    if (!config.workspaceId) return { cookie };
    return { cookie, "expo-origin": "openmeet://", "x-openmeet-workspace": config.workspaceId };
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = serverUrl(baseUrl, path);
    if (!url) throw new ApiError("invalid", "This link belongs to a different server.");
    const { body, method = body === undefined ? "GET" : "POST", signal, timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS } = options;
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const onAbort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    signal?.addEventListener("abort", onAbort);

    const headers: Record<string, string> = { accept: "application/json", ...(await authHeaders()), ...options.headers };
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    if (body !== undefined && !isForm) headers["content-type"] = "application/json";

    const failure = (error: unknown) => {
      if (timedOut) return new ApiError("timeout", fallbackMessage("timeout"));
      if (signal?.aborted) return new ApiError("aborted", fallbackMessage("aborted"));
      return new ApiError("network", fallbackMessage("network"), { code: error instanceof Error ? error.name : undefined });
    };

    // The timeout covers the whole exchange, body included: on a slow or
    // stalled link the headers can arrive and the body never finish.
    let response: Response;
    let text: string;
    try {
      if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
      response = await fetchImpl(url, {
        body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
        credentials: "omit",
        headers,
        method,
        signal: controller.signal,
      });
      if (response.status === 401) {
        config.onUnauthorized?.();
        throw new ApiError("unauthorized", fallbackMessage("unauthorized"), { status: 401 });
      }
      text = await Promise.race([
        response.text(),
        new Promise<never>((_resolve, reject) => {
          if (controller.signal.aborted) reject(new DOMException("Aborted", "AbortError"));
          controller.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
        }),
      ]);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw failure(error);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }

    let parsed: unknown = undefined;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = undefined;
      }
    }

    if (!response.ok) {
      const kind = kindForStatus(response.status);
      const { code, message } = readErrorBody(parsed);
      throw new ApiError(kind, message || fallbackMessage(kind), {
        code,
        retryAfterMs: parseRetryAfter(response.headers.get("retry-after")),
        status: response.status,
      });
    }
    if (text && parsed === undefined) {
      throw new ApiError("server", "The server sent a response the app couldn't read.", { status: response.status });
    }
    return parsed as T;
  }

  return {
    authHeaders,
    baseUrl,
    delete: (path, options) => request(path, { ...options, method: "DELETE" }),
    get: (path, options) => request(path, { ...options, method: "GET" }),
    patch: (path, body, options) => request(path, { ...options, body, method: "PATCH" }),
    post: (path, body, options) => request(path, { ...options, body, method: "POST" }),
    request,
  };
}
