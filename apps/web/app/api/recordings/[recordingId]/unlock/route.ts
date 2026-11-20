import { verifyPassword } from "better-auth/crypto";
import { NextResponse } from "next/server";
import {
  normalizeRecordingId,
  visibleRecordingWhere,
} from "@/app/api/recordings/access";
import {
  issueRecordingUnlockToken,
  UNLOCK_TOKEN_TTL_SECONDS,
} from "@/app/api/recordings/unlock-token";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

// Password guesses are the one place a viewer can brute force a recording, so
// they get their own tight budget rather than sharing a broader policy.
const UNLOCK_RATE_LIMIT = {
  limit: 10,
  scope: "recording-unlock",
  windowMs: 5 * 60 * 1_000,
};

interface RecordingUnlockRouteContext {
  params: Promise<{ recordingId: string }>;
}

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    { headers: { ...NO_STORE_HEADERS, ...headers }, status },
  );
}

export async function POST(
  request: Request,
  context: RecordingUnlockRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return errorResponse("Unauthorized", 401);
  }

  const { recordingId: rawRecordingId } = await context.params;
  const recordingId = normalizeRecordingId(rawRecordingId);
  if (!recordingId) {
    return errorResponse("Recording not found", 404);
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return errorResponse("A password is required.", 400);
  }

  if (!password || password.length > 200) {
    return errorResponse("A password is required.", 400);
  }

  const recording = await prisma.recording.findFirst({
    select: { id: true, passwordHash: true },
    where: { ...visibleRecordingWhere(user, recordingId), status: "uploaded" },
  });

  if (!recording) {
    return errorResponse("Recording not found", 404);
  }

  const rateLimit = await consumeRateLimit({
    ...UNLOCK_RATE_LIMIT,
    headers: request.headers,
    userId: user.id,
  });

  if (!rateLimit.allowed) {
    return errorResponse(
      "Too many password attempts. Wait a few minutes and try again.",
      429,
      rateLimitResponseHeaders(rateLimit),
    );
  }

  if (!recording.passwordHash) {
    return errorResponse("This recording is not password protected.", 409);
  }

  const matches = await verifyPassword({
    hash: recording.passwordHash,
    password,
  });

  if (!matches) {
    return errorResponse("Incorrect password. Try again.", 403);
  }

  const token = await issueRecordingUnlockToken({
    passwordHash: recording.passwordHash,
    recordingId: recording.id,
    userId: user.id,
  });

  return NextResponse.json(
    { expiresInSeconds: UNLOCK_TOKEN_TTL_SECONDS, token },
    { headers: NO_STORE_HEADERS },
  );
}
