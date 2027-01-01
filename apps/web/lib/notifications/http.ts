import "server-only";

import { isJsonRequest, readBoundedText } from "@/lib/http/request";

import { getCurrentUser, type WorkspaceUser } from "@/lib/auth";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
} from "@/lib/rate-limit";

export const NOTIFICATION_NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  Pragma: "no-cache",
} as const;

export class NotificationHttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
    this.name = "NotificationHttpError";
  }
}

interface NotificationApiDependencies {
  enforceRateLimit: typeof enforceRateLimit;
  getCurrentUser: typeof getCurrentUser;
}

const defaultDependencies: NotificationApiDependencies = {
  enforceRateLimit,
  getCurrentUser,
};

export function notificationJson(body: unknown, init: ResponseInit = {}) {
  return Response.json(body, {
    ...init,
    headers: { ...NOTIFICATION_NO_STORE_HEADERS, ...init.headers },
  });
}

export async function handleNotificationApi(
  action: (user: WorkspaceUser) => Promise<Response>,
  options: { write?: boolean } = {},
  dependencies: NotificationApiDependencies = defaultDependencies,
) {
  try {
    const user = await dependencies.getCurrentUser();

    if (!user) {
      throw new NotificationHttpError(
        "Sign in to view notifications.",
        401,
        "authentication_required",
      );
    }

    if (user.sessionScope !== "full") {
      throw new NotificationHttpError(
        "A full portal session is required.",
        403,
        "full_session_required",
      );
    }

    await dependencies.enforceRateLimit({
      limit: options.write ? 30 : 180,
      scope: options.write ? "notifications-write" : "notifications-read",
      userId: user.id,
      windowMs: 60_000,
    });

    return await action(user);
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return notificationJson(
        {
          error: "rate_limited",
          message: `Notification quota exceeded. Retry in ${error.result.retryAfterSeconds} seconds.`,
          ok: false,
        },
        { headers: rateLimitResponseHeaders(error.result), status: 429 },
      );
    }

    const normalized =
      error instanceof NotificationHttpError
        ? error
        : error instanceof SyntaxError
          ? new NotificationHttpError(
              "Request body must be valid JSON.",
              400,
              "invalid_json",
            )
          : new NotificationHttpError(
              "The notification request could not be completed.",
              500,
              "notification_server_error",
            );

    if (!(error instanceof NotificationHttpError) && !(error instanceof SyntaxError)) {
      console.error("Notification API request failed", error);
    }

    return notificationJson(
      { error: normalized.code, message: normalized.message, ok: false },
      { status: normalized.status },
    );
  }
}

export async function readNotificationJson(request: Request) {
  if (!isJsonRequest(request)) {
    throw new NotificationHttpError(
      "Notification requests require application/json.",
      415,
      "unsupported_media_type",
    );
  }

  const text = await readBoundedText(request, 16 * 1_024);
  if (text === null) {
    throw new NotificationHttpError(
      "Notification request is too large.",
      413,
      "payload_too_large",
    );
  }

  return text ? (JSON.parse(text) as unknown) : {};
}
