import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";
import type { VoiceAvailabilityDto, VoiceSessionDto } from "@/lib/voice/contracts";
import { buildVoiceSystemPrompt } from "@/lib/voice/persona";
import { getVoiceProvider, VoiceProviderError } from "@/lib/voice/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

// Every session dispatches a paid agent, so keep this tight.
const VOICE_SESSION_RATE_LIMIT = {
  limit: 10,
  scope: "voice-session",
  windowMs: 10 * 60 * 1_000,
};

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    { headers: { ...NO_STORE_HEADERS, ...headers }, status },
  );
}

/**
 * The provider only ever sees an opaque per-user handle, never the user id or
 * email: a stable hash for the identity plus a random suffix per session.
 */
function sessionNames(userId: string) {
  const handle = createHash("sha256")
    .update(`openmeet-voice:${userId}`)
    .digest("hex")
    .slice(0, 16);
  const nonce = randomBytes(6).toString("hex");
  return {
    identity: `openmeet-${handle}-${nonce}`,
    roomName: `openmeet-voice-${handle}-${Date.now().toString(36)}-${nonce}`,
  };
}

/** Whether voice mode is configured. Lets the client hide the mic button. */
export async function GET() {
  const user = await getCurrentUser();
  const body: VoiceAvailabilityDto = {
    available: Boolean(user && user.sessionScope !== "invite" && getVoiceProvider()),
  };
  return NextResponse.json(body, { headers: NO_STORE_HEADERS });
}

/** Mints a LiveKit token for a fresh room with the voice agent dispatched into it. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return errorResponse("Unauthorized", 401);
  if (user.sessionScope === "invite") {
    return errorResponse("Voice mode needs a full account session.", 403);
  }

  const provider = getVoiceProvider();
  if (!provider) return errorResponse("Voice mode is not configured.", 503);

  const rateLimit = await consumeRateLimit({
    ...VOICE_SESSION_RATE_LIMIT,
    headers: request.headers,
    userId: user.id,
  });
  if (!rateLimit.allowed) {
    return errorResponse(
      "You started several voice sessions recently. Wait a moment and try again.",
      429,
      rateLimitResponseHeaders(rateLimit),
    );
  }

  const { identity, roomName } = sessionNames(user.id);
  try {
    const session = await provider.createSession({
      identity,
      roomName,
      systemPrompt: buildVoiceSystemPrompt({
        firstName: user.name?.trim().split(/\s+/)[0]?.slice(0, 40) || null,
        preferredLanguage: user.preferredLanguage,
      }),
    });
    const body: VoiceSessionDto = {
      roomName: session.roomName,
      token: session.token,
      url: session.url,
    };
    return NextResponse.json(body, { headers: NO_STORE_HEADERS });
  } catch (error) {
    if (error instanceof VoiceProviderError) {
      return errorResponse(error.message, error.status);
    }
    console.error("[voice] session creation failed", error);
    return errorResponse("Could not start a voice session. Try again.", 500);
  }
}
