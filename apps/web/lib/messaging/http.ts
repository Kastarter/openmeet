import "server-only";

import { isJsonRequest, readBoundedText } from "@/lib/http/request";

import { getCurrentUser, type CurrentUser, type WorkspaceUser } from "@/lib/auth";
import { MessagingError } from "@/lib/messaging/errors";
import { requireFullMessagingSession } from "@/lib/messaging/service";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
} from "@/lib/rate-limit";

export const MESSAGING_NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  Pragma: "no-cache",
} as const;

interface MessagingApiDependencies {
  enforceRateLimit: typeof enforceRateLimit;
  getCurrentUser: typeof getCurrentUser;
  requireFullMessagingSession: (user: CurrentUser) => Promise<CurrentUser>;
}

const defaultMessagingApiDependencies: MessagingApiDependencies = {
  enforceRateLimit,
  getCurrentUser,
  requireFullMessagingSession,
};

export function messagingJson(body: unknown, init: ResponseInit = {}) {
  return Response.json(body, {
    ...init,
    headers: { ...MESSAGING_NO_STORE_HEADERS, ...init.headers },
  });
}

type MessagingOptions = {
  rateLimit?: { limit: number; scope: string; windowMs?: number };
  write?: boolean;
};

export function handleMessagingApi(
  action: (user: WorkspaceUser) => Promise<Response>,
  options: MessagingOptions = {},
  dependencies: MessagingApiDependencies = defaultMessagingApiDependencies,
) {
  return withMessagingUser(async (user) => {
    if (user.sessionScope !== "full") {
      throw new MessagingError("Full portal access is required.", 403, "forbidden");
    }
    return action(user);
  }, options, dependencies);
}

export function handleScopedMessagingApi(
  action: (user: CurrentUser) => Promise<Response>,
  options: MessagingOptions = {},
) {
  return withMessagingUser(action, options, {
    ...defaultMessagingApiDependencies,
    async requireFullMessagingSession(user) {
      if (user.sessionScope !== "invite") {
        throw new MessagingError("Use the messaging API for this account.", 403, "meeting_scope_required");
      }
      return user;
    },
  });
}

async function withMessagingUser(
  action: (user: CurrentUser) => Promise<Response>,
  options: MessagingOptions,
  dependencies: MessagingApiDependencies,
) {
  try {
    const user = await dependencies.getCurrentUser();
    if (!user) {
      throw new MessagingError("Sign in to use team messaging.", 401, "authentication_required");
    }
    await dependencies.requireFullMessagingSession(user);
    const ratePolicy = options.rateLimit ?? {
      limit: options.write ? 30 : 180,
      scope: options.write ? "messaging-write" : "messaging-read",
      windowMs: 60_000,
    };
    await dependencies.enforceRateLimit({
      limit: ratePolicy.limit,
      scope: ratePolicy.scope,
      userId: user.id,
      windowMs: ratePolicy.windowMs ?? 60_000,
    });
    return await action(user);
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return messagingJson(
        {
          error: "rate_limited",
          message: `Messaging quota exceeded. Retry in ${error.result.retryAfterSeconds} seconds.`,
          ok: false,
        },
        {
          headers: rateLimitResponseHeaders(error.result),
          status: 429,
        },
      );
    }
    const normalized =
      error instanceof MessagingError
        ? error
        : error instanceof SyntaxError
          ? new MessagingError("Request body must be valid JSON.", 400, "invalid_json")
          : new MessagingError(
              "The messaging request could not be completed.",
              500,
              "messaging_server_error",
              { cause: error },
            );
    if (!(error instanceof MessagingError) && !(error instanceof SyntaxError)) {
      console.error("Messaging API request failed", error);
    }
    return messagingJson(
      { error: normalized.code, message: normalized.message, ok: false },
      { status: normalized.status },
    );
  }
}

export async function readMessagingJson(request: Request) {
  if (!isJsonRequest(request)) {
    throw new MessagingError("Messaging requests require application/json.", 415, "unsupported_media_type");
  }
  const text = await readBoundedText(request, 32 * 1_024);
  if (text === null) {
    throw new MessagingError("Messaging request is too large.", 413, "payload_too_large");
  }
  return text ? (JSON.parse(text) as unknown) : {};
}

export function objectInput(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new MessagingError("Request body must be a JSON object.", 400, "invalid_arguments");
  }
  return value as Record<string, unknown>;
}

export function booleanInput(object: Record<string, unknown>, key: string) {
  const value = object[key];
  if (typeof value !== "boolean") {
    throw new MessagingError(`${key} must be a boolean.`, 400, "invalid_arguments");
  }
  return value;
}

export function stringInput(
  object: Record<string, unknown>,
  key: string,
  options: { allowEmpty?: boolean; max: number; optional: true },
): string | undefined;
export function stringInput(
  object: Record<string, unknown>,
  key: string,
  options: { allowEmpty?: boolean; max: number; optional?: false },
): string;
export function stringInput(
  object: Record<string, unknown>,
  key: string,
  options: { allowEmpty?: boolean; max: number; optional?: boolean },
) {
  const value = object[key];
  if (value == null && options.optional) return undefined;
  if (
    typeof value !== "string" ||
    (!options.allowEmpty && !value.trim()) ||
    value.length > options.max
  ) {
    throw new MessagingError(
      `${key} must be ${options.allowEmpty ? "a string" : "a non-empty string"} no longer than ${options.max} characters.`,
      400,
      "invalid_arguments",
    );
  }
  return value.trim();
}

export function stringArrayInput(
  object: Record<string, unknown>,
  key: string,
  options: { max: number; maxItems: number },
) {
  const value = object[key];
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > options.maxItems ||
    value.some(
      (item) => typeof item !== "string" || !item.trim() || item.trim().length > options.max,
    )
  ) {
    throw new MessagingError(
      `${key} must contain between 1 and ${options.maxItems} valid strings.`,
      400,
      "invalid_arguments",
    );
  }
  return [...new Set(value.map((item) => (item as string).trim()))];
}

export function integerQuery(
  value: string | null,
  fallback: number,
  minimum: number,
  maximum: number,
) {
  if (value == null || value === "") return fallback;
  if (!/^\d+$/.test(value)) {
    throw new MessagingError("Pagination parameters must be integers.", 400, "invalid_arguments");
  }
  const parsed = Number(value);
  if (parsed < minimum || parsed > maximum) {
    throw new MessagingError(
      `Pagination parameter must be between ${minimum} and ${maximum}.`,
      400,
      "invalid_arguments",
    );
  }
  return parsed;
}
