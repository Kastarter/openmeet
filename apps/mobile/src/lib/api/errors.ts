/**
 * Every failure from the OpenMeet API becomes one ApiError with a `kind`, so
 * screens branch on meaning ("offline", "not allowed") instead of status codes.
 */
export type ApiErrorKind =
  | "aborted" // the caller cancelled (screen left); never shown
  | "network" // no connection or the server is unreachable
  | "timeout" // the server took longer than the request's timeout
  | "unauthorized" // 401: the session ended; the app signs out
  | "forbidden" // 403
  | "notFound" // 404
  | "conflict" // 409
  | "rateLimited" // 429
  | "invalid" // other 4xx (bad input)
  | "server"; // 5xx or an unreadable response

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number;
  /** Server error code (`admission_required`, `messaging_too_many_streams`). */
  readonly code?: string;
  /** From `Retry-After` on 429/503. */
  readonly retryAfterMs?: number;

  constructor(kind: ApiErrorKind, message: string, options: { code?: string; retryAfterMs?: number; status?: number } = {}) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = options.status ?? 0;
    this.code = options.code;
    this.retryAfterMs = options.retryAfterMs;
  }

  /** Worth retrying automatically (transient). */
  get retryable() {
    return this.kind === "network" || this.kind === "timeout" || this.kind === "server" || this.kind === "rateLimited";
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function kindForStatus(status: number): ApiErrorKind {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "notFound";
  if (status === 409) return "conflict";
  if (status === 429) return "rateLimited";
  if (status >= 500) return "server";
  return "invalid";
}

/** Seconds or an HTTP date → milliseconds; undefined when absent or unreadable. */
export function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

const FALLBACK: Record<ApiErrorKind, string> = {
  aborted: "Cancelled.",
  conflict: "Someone else changed this. Refresh and try again.",
  forbidden: "You don't have access to this.",
  invalid: "The server couldn't accept that. Check what you entered and try again.",
  network: "You're offline or the server can't be reached. Check your connection and try again.",
  notFound: "This no longer exists.",
  rateLimited: "Too many requests. Wait a moment and try again.",
  server: "The server had a problem. Try again in a moment.",
  timeout: "The server is taking too long to respond. Try again in a moment.",
  unauthorized: "Your session has ended. Sign in again.",
};

export function fallbackMessage(kind: ApiErrorKind) {
  return FALLBACK[kind];
}

/** Text to show a person for any thrown value. */
export function describeError(error: unknown) {
  if (error instanceof ApiError) {
    // Server messages for 4xx are written for people; transport and 5xx ones
    // are not. A 4xx message that names the services behind the server is
    // not either.
    if (error.kind === "invalid" || error.kind === "forbidden" || error.kind === "conflict" || error.kind === "notFound") {
      return error.message && !INTERNAL_JARGON.test(error.message) ? error.message : FALLBACK[error.kind];
    }
    return FALLBACK[error.kind];
  }
  if (error instanceof Error && error.message) {
    if (/network request failed|failed to fetch|load failed/i.test(error.message)) return FALLBACK.network;
    return INTERNAL_JARGON.test(error.message) ? UNEXPECTED : error.message;
  }
  return UNEXPECTED;
}

const UNEXPECTED = "Something unexpected happened. Try again.";
const INTERNAL_JARGON = /rocket\.?chat|livekit|prisma|bedrock|minio|postgres|mongo|egress|hocuspocus|\bECONN|\bETIMEDOUT|TypeError|undefined is not/i;
