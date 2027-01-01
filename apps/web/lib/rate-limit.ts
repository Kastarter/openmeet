import "server-only";

import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { isMultiTenant, trustedIpHeader } from "@/lib/identity-config";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

export const RATE_LIMIT_POLICIES = {
  advisor: {
    limit: 10,
    scope: "meeting-brain-advisor",
    windowMs: MINUTE_MS,
  },
  attachmentUploads: {
    limit: 30,
    scope: "meeting-attachment-uploads",
    windowMs: HOUR_MS,
  },
  chat: {
    limit: 20,
    scope: "meeting-chat",
    windowMs: MINUTE_MS,
  },
  freeBusy: {
    limit: 60,
    scope: "calendar-free-busy",
    windowMs: MINUTE_MS,
  },
  globalSearch: {
    limit: 60,
    scope: "global-search",
    windowMs: MINUTE_MS,
  },
  invites: {
    limit: 30,
    scope: "meeting-invites",
    windowMs: HOUR_MS,
  },
  login: {
    limit: 20,
    scope: "login-attempts",
    windowMs: 5 * MINUTE_MS,
  },
  meetingCreation: {
    limit: 20,
    scope: "meeting-creation",
    windowMs: HOUR_MS,
  },
  spaceAi: {
    limit: 20,
    scope: "space-ai",
    windowMs: 5 * MINUTE_MS,
  },
  meetingAgent: {
    limit: 12,
    scope: "meeting-agent",
    windowMs: 5 * MINUTE_MS,
  },
  meetingFeedback: {
    limit: 5,
    scope: "meeting-feedback",
    windowMs: HOUR_MS,
  },
  meetingAdmission: {
    limit: 12,
    scope: "meeting-admission",
    windowMs: HOUR_MS,
  },
  meetingUpdates: {
    limit: 30,
    scope: "meeting-updates",
    windowMs: HOUR_MS,
  },
  meetingBackgroundGeneration: {
    limit: 5,
    scope: "meeting-background-generation",
    windowMs: HOUR_MS,
  },
  notesFreshness: {
    limit: 12,
    scope: "meeting-notes-freshness",
    windowMs: MINUTE_MS,
  },
  regeneration: {
    limit: 3,
    scope: "ai-notes-regeneration",
    windowMs: MINUTE_MS,
  },
  spaceComments: {
    limit: 60,
    scope: "space-comments",
    windowMs: 10 * MINUTE_MS,
  },
} as const;

export const RATE_LIMIT_MESSAGES = {
  spaceComments: "You have posted many comments recently. Wait a moment and try again.",
  advisor:
    "Slow down a moment before asking Brain for another meeting recommendation.",
  attachmentUploads:
    "You have uploaded several meeting attachments recently. Wait a moment and try again.",
  chat: "Slow down a moment before asking another question.",
  freeBusy:
    "Availability was checked too quickly. Wait a moment and try again.",
  globalSearch: "Search was requested too quickly. Wait a moment and try again.",
  invites: "You have sent several invites recently. Slow down a moment and try again.",
  login: "Too many sign-in attempts. Wait a few minutes and try again.",
  meetingCreation:
    "You have started several meetings recently. Slow down a moment and try again.",
  meetingAgent: "OpenMeet AI is answering a lot of questions in this meeting. Try again in a moment.",
  spaceAi: "OpenMeet AI is busy in this Space. Try again in a moment.",
  meetingFeedback:
    "You have sent several feedback requests recently. Wait a moment and try again.",
  meetingAdmission:
    "You have sent several admission requests recently. Wait a moment and try again.",
  meetingUpdates:
    "You have edited meetings several times recently. Slow down a moment and try again.",
  meetingBackgroundGeneration:
    "You have generated several meeting backgrounds recently. Wait a moment and try again.",
  notesFreshness: "Meeting notes status was checked too quickly.",
  regeneration: "AI notes were requested too quickly. Wait a moment and try again.",
} as const;

interface HeaderReader {
  get(name: string): string | null;
}

interface RateLimitPolicy {
  limit: number;
  scope: string;
  windowMs: number;
}

interface ConsumeRateLimitOptions extends RateLimitPolicy {
  client?: Prisma.TransactionClient;
  cost?: number;
  headers?: HeaderReader;
  now?: Date;
  userId?: string | null;
}

type RefundRateLimitOptions = Pick<
  ConsumeRateLimitOptions,
  "client" | "cost" | "headers" | "now" | "scope" | "userId" | "windowMs"
>;

interface RateLimitRow {
  count: number;
  expiresAt: Date;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
  scope: string;
}

function readClientIp(headers?: HeaderReader) {
  if (isMultiTenant()) {
    const header = trustedIpHeader();
    const address = header && headers?.get(header)?.trim();
    if (!address || !isIP(address) || address.includes("%")) return "unknown";
    // Canonicalize alternate spellings of an IPv6 address.
    return address.includes(":") ? new URL(`http://[${address}]`).hostname.slice(1, -1) : address;
  }
  const forwardedFor =
    headers?.get("x-vercel-forwarded-for") ?? headers?.get("x-forwarded-for");
  const candidate =
    forwardedFor?.split(",")[0]?.trim() || headers?.get("x-real-ip")?.trim();

  return candidate?.slice(0, 256) || "unknown";
}

function hashSubject(userId: string | null | undefined, headers?: HeaderReader) {
  const normalizedUserId = userId?.trim();
  const subject = normalizedUserId
    ? `user:${normalizedUserId}`
    : `ip:${readClientIp(headers)}`;

  return createHash("sha256").update(subject).digest("hex");
}

function buildResult({
  allowed,
  count,
  limit,
  now,
  resetAt,
  scope,
}: {
  allowed: boolean;
  count: number;
  limit: number;
  now: Date;
  resetAt: Date;
  scope: string;
}): RateLimitResult {
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - count),
    resetAt,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((resetAt.getTime() - now.getTime()) / 1_000),
    ),
    scope,
  };
}

export class RateLimitExceededError extends Error {
  readonly result: RateLimitResult;

  constructor(result: RateLimitResult) {
    super(`Rate limit exceeded for ${result.scope}.`);
    this.name = "RateLimitExceededError";
    this.result = result;
  }
}

export async function consumeRateLimit({
  client,
  cost = 1,
  headers,
  limit,
  now = new Date(),
  scope,
  userId,
  windowMs,
}: ConsumeRateLimitOptions): Promise<RateLimitResult> {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Rate-limit limit must be a positive integer.");
  }

  if (!Number.isInteger(windowMs) || windowMs < 1) {
    throw new Error("Rate-limit window must be a positive integer.");
  }

  if (!Number.isInteger(cost) || cost < 1) {
    throw new Error("Rate-limit cost must be a positive integer.");
  }

  const windowStartMs = Math.floor(now.getTime() / windowMs) * windowMs;
  const windowStart = new Date(windowStartMs);
  const resetAt = new Date(windowStartMs + windowMs);

  if (cost > limit) {
    return buildResult({
      allowed: false,
      count: limit,
      limit,
      now,
      resetAt,
      scope,
    });
  }

  const database = client ?? prisma;
  const keyHash = hashSubject(userId, headers);

  // Keep the table bounded without a separate scheduler. The expiresAt index makes
  // this a cheap no-op for the common case where no old windows are present.
  await database.rateLimitCounter.deleteMany({
    where: {
      expiresAt: {
        lte: now,
      },
    },
  });

  const rows = await database.$queryRaw<RateLimitRow[]>`
    INSERT INTO "RateLimitCounter" (
      "scope",
      "keyHash",
      "windowStart",
      "count",
      "expiresAt",
      "updatedAt"
    )
    VALUES (
      ${scope},
      ${keyHash},
      ${windowStart},
      ${cost},
      ${resetAt},
      ${now}
    )
    ON CONFLICT ("scope", "keyHash") DO UPDATE
    SET
      "windowStart" = EXCLUDED."windowStart",
      "count" = CASE
        WHEN "RateLimitCounter"."windowStart" = EXCLUDED."windowStart"
          THEN "RateLimitCounter"."count" + EXCLUDED."count"
        ELSE EXCLUDED."count"
      END,
      "expiresAt" = EXCLUDED."expiresAt",
      "updatedAt" = EXCLUDED."updatedAt"
    WHERE
      "RateLimitCounter"."windowStart" < EXCLUDED."windowStart"
      OR (
        "RateLimitCounter"."windowStart" = EXCLUDED."windowStart"
        AND "RateLimitCounter"."count" + EXCLUDED."count" <= ${limit}
      )
    RETURNING "count", "expiresAt"
  `;

  const accepted = rows[0];

  if (accepted) {
    return buildResult({
      allowed: true,
      count: accepted.count,
      limit,
      now,
      resetAt: accepted.expiresAt,
      scope,
    });
  }

  const current = await database.rateLimitCounter.findUnique({
    select: {
      count: true,
      expiresAt: true,
    },
    where: {
      scope_keyHash: {
        keyHash,
        scope,
      },
    },
  });

  return buildResult({
    allowed: false,
    count: current?.count ?? limit,
    limit,
    now,
    resetAt: current?.expiresAt ?? resetAt,
    scope,
  });
}

export async function refundRateLimit({
  client,
  cost = 1,
  headers,
  now = new Date(),
  scope,
  userId,
  windowMs,
}: RefundRateLimitOptions) {
  if (!Number.isInteger(windowMs) || windowMs < 1) {
    throw new Error("Rate-limit window must be a positive integer.");
  }
  if (!Number.isInteger(cost) || cost < 1) {
    throw new Error("Rate-limit cost must be a positive integer.");
  }

  const database = client ?? prisma;
  const keyHash = hashSubject(userId, headers);
  const windowStartMs = Math.floor(now.getTime() / windowMs) * windowMs;
  const result = await database.rateLimitCounter.updateMany({
    data: {
      count: {
        decrement: cost,
      },
      updatedAt: new Date(),
    },
    where: {
      count: {
        gte: cost,
      },
      keyHash,
      scope,
      windowStart: new Date(windowStartMs),
    },
  });

  return result.count === 1;
}

export async function enforceRateLimit(options: ConsumeRateLimitOptions) {
  const result = await consumeRateLimit(options);

  if (!result.allowed) {
    throw new RateLimitExceededError(result);
  }

  return result;
}

export function rateLimitResponseHeaders(result: RateLimitResult) {
  return {
    "Retry-After": String(result.retryAfterSeconds),
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt.getTime() / 1_000)),
  };
}
