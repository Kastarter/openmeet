import "server-only";

import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

import { getTranslationProvider } from "@/lib/integrations";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const BEARER_PREFIX = "Bearer ";
const TRANSLATION_DEADLINE_MS = 10_000;
const MAX_CAPTION_ID_LENGTH = 160;
const MAX_CAPTION_TEXT_LENGTH = 4_000;
const MAX_ROOM_LENGTH = 200;

type TranslationLanguage = "ar" | "en";

interface TranslationPayload {
  occurredAt: string;
  room: string;
  sourceCaptionId: string;
  sourceLanguage: TranslationLanguage;
  targetLanguage: TranslationLanguage;
  text: string;
  continuation?: {
    sourceText: string;
    translatedText: string;
  };
}

const MAX_CONTEXT_TEXT_LENGTH = 2_000;

function readContinuation(value: unknown): TranslationPayload["continuation"] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  const body = value as Record<string, unknown>;
  const sourceText = stringValue(body.sourceText);
  const translatedText = stringValue(body.translatedText);

  if (
    !sourceText ||
    !translatedText ||
    sourceText.length > MAX_CONTEXT_TEXT_LENGTH ||
    translatedText.length > MAX_CONTEXT_TEXT_LENGTH
  ) {
    return undefined;
  }

  return { sourceText, translatedText };
}

class TranslationRequestError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "TranslationRequestError";
  }
}

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function translationJson(data: unknown, init?: ResponseInit) {
  const headers = new Headers(init?.headers);
  headers.set("Cache-Control", "private, no-store");

  return NextResponse.json(data, {
    ...init,
    headers,
  });
}

function bearerTokenFromRequest(request: Request) {
  const header = request.headers.get("authorization");

  if (!header?.startsWith(BEARER_PREFIX)) {
    return null;
  }

  const token = header.slice(BEARER_PREFIX.length).trim();
  return token || null;
}

function secretsMatch(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function authorizeTranslationRequest(request: Request) {
  const secret = readEnv("CAPTIONS_FINALIZE_SECRET");

  if (!secret) {
    console.error("CAPTIONS_FINALIZE_SECRET is required for caption translation.");
    return translationJson(
      { error: "Caption translation is not configured." },
      { status: 500 },
    );
  }

  const bearerToken = bearerTokenFromRequest(request);

  if (!bearerToken) {
    return translationJson(
      { error: "Translation authorization is required." },
      { status: 401 },
    );
  }

  if (!secretsMatch(bearerToken, secret)) {
    return translationJson(
      { error: "Translation authorization is invalid." },
      { status: 403 },
    );
  }

  return null;
}

function readLanguage(value: unknown, label: string): TranslationLanguage {
  if (value === "ar" || value === "en") {
    return value;
  }

  throw new TranslationRequestError(`${label} must be Arabic or English.`);
}

function requiredText(value: unknown, label: string, maximum: number) {
  const normalized = stringValue(value);

  if (!normalized || normalized.length > maximum) {
    throw new TranslationRequestError(
      `${label} must be between 1 and ${String(maximum)} characters.`,
    );
  }

  return normalized;
}

function readTranslationPayload(value: unknown): TranslationPayload {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TranslationRequestError("Request body must be an object.");
  }

  const body = value as Record<string, unknown>;
  const occurredAt = requiredText(body.occurredAt, "Caption timestamp", 64);

  if (!Number.isFinite(Date.parse(occurredAt))) {
    throw new TranslationRequestError("Caption timestamp is invalid.");
  }

  const sourceLanguage = readLanguage(body.sourceLanguage, "Source language");
  const targetLanguage = readLanguage(body.targetLanguage, "Target language");

  if (sourceLanguage === targetLanguage) {
    throw new TranslationRequestError(
      "Source and target languages must be different.",
    );
  }

  return {
    continuation: readContinuation(body.continuation),
    occurredAt: new Date(occurredAt).toISOString(),
    room: requiredText(body.room, "Room", MAX_ROOM_LENGTH),
    sourceCaptionId: requiredText(
      body.sourceCaptionId,
      "Source caption id",
      MAX_CAPTION_ID_LENGTH,
    ),
    sourceLanguage,
    targetLanguage,
    text: requiredText(body.text, "Caption text", MAX_CAPTION_TEXT_LENGTH),
  };
}

function deliveryStatus(reason: string) {
  switch (reason) {
    case "not-configured":
      return 503;
    case "provider-unavailable":
      return 502;
    case "deadline-exceeded":
      return 504;
    case "policy-blocked":
      return 409;
    case "cancelled":
    default:
      return 408;
  }
}

export async function POST(request: Request) {
  const authorizationError = authorizeTranslationRequest(request);

  if (authorizationError) {
    return authorizationError;
  }

  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return translationJson({ error: "Invalid JSON body." }, { status: 400 });
  }

  let payload: TranslationPayload;

  try {
    payload = readTranslationPayload(rawBody);
  } catch (error) {
    return translationJson(
      {
        error:
          error instanceof Error
            ? error.message
            : "Invalid caption translation request.",
      },
      { status: error instanceof TranslationRequestError ? error.status : 400 },
    );
  }

  const meeting = await prisma.meeting.findUnique({
    select: {
      id: true,
      messagingRoomOrganizationId: true,
      organizerId: true,
    },
    where: { slug: payload.room },
  });

  if (!meeting) {
    return translationJson({ error: "Meeting not found." }, { status: 404 });
  }

  const membership = meeting.messagingRoomOrganizationId
    ? null
    : await prisma.membership.findFirst({
        orderBy: { createdAt: "asc" },
        select: { organizationId: true },
        where: { userId: meeting.organizerId },
      });
  const organizationId = meeting.messagingRoomOrganizationId ?? membership?.organizationId;

  if (!organizationId) {
    return translationJson(
      { error: "Caption translation requires an organization membership." },
      { status: 403 },
    );
  }

  const observedAt = new Date();
  const outcome = await getTranslationProvider().translate({
    caption: {
      captionId: payload.sourceCaptionId,
      freshness: {
        capturedAt: new Date(payload.occurredAt),
        digest: payload.sourceCaptionId,
        finality: "final",
        observedAt,
      },
      kind: "caption",
      occurredAt: new Date(payload.occurredAt),
      sourceLanguage: payload.sourceLanguage,
      sourceProvider: "sautech-live",
      text: payload.text,
    },
    control: {
      abortSignal: request.signal,
      deadlineAt: new Date(Date.now() + TRANSLATION_DEADLINE_MS),
    },
    ...(payload.continuation ? { continuation: payload.continuation } : {}),
    scope: {
      meetingId: meeting.id,
      organizationId,
    },
    targetLanguage: payload.targetLanguage,
  });

  if (outcome.status === "delivered") {
    return translationJson({
      status: outcome.status,
      translation: outcome.value,
    });
  }

  return translationJson(
    {
      reason: outcome.reason,
      retryable: outcome.retryable,
      status: outcome.status,
    },
    { status: deliveryStatus(outcome.reason) },
  );
}
