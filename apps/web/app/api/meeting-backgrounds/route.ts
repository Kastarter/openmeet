import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import {
  generateMeetingBackground,
  MeetingBackgroundGenerationError,
  normalizeMeetingBackgroundPrompt,
} from "@/lib/meeting-backgrounds";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  RateLimitExceededError,
  rateLimitResponseHeaders,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";
import {
  deleteMeetingAttachmentObject,
  uploadMeetingAttachmentObject,
} from "@/lib/storage";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

function errorResponse(message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error: message },
    {
      headers: {
        ...NO_STORE_HEADERS,
        ...headers,
      },
      status,
    },
  );
}

function serializeBackground(background: {
  createdAt: Date;
  id: string;
  prompt: string;
  provider: string;
}) {
  return {
    createdAt: background.createdAt.toISOString(),
    id: background.id,
    imageUrl: `/api/meeting-backgrounds/${background.id}/image`,
    prompt: background.prompt,
    provider: background.provider,
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.sessionScope !== "full") {
    return errorResponse("Unauthorized", 401);
  }

  const backgrounds = await prisma.meetingBackground.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      id: true,
      prompt: true,
      provider: true,
    },
    take: 48,
    where: { userId: user.id },
  });

  return NextResponse.json(
    { backgrounds: backgrounds.map(serializeBackground) },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.sessionScope !== "full") {
    return errorResponse("Unauthorized", 401);
  }

  let payload: { prompt?: unknown };
  try {
    payload = (await request.json()) as { prompt?: unknown };
  } catch {
    return errorResponse("Background generation requires a JSON prompt.", 400);
  }

  let prompt: string;
  try {
    prompt = normalizeMeetingBackgroundPrompt(payload.prompt);
  } catch (error) {
    if (error instanceof MeetingBackgroundGenerationError) {
      return errorResponse(error.publicMessage, error.status);
    }
    throw error;
  }

  try {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.meetingBackgroundGeneration,
      headers: request.headers,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return errorResponse(RATE_LIMIT_MESSAGES.meetingBackgroundGeneration, 429, {
        ...rateLimitResponseHeaders(error.result),
      });
    }
    throw error;
  }

  let generated;
  try {
    generated = await generateMeetingBackground(prompt);
  } catch (error) {
    if (error instanceof MeetingBackgroundGenerationError) {
      console.error("Meeting background generation failed", {
        error: error.message,
        userId: user.id,
      });
      return errorResponse(error.publicMessage, error.status);
    }
    throw error;
  }

  const objectKey = `meeting-backgrounds/${user.id}/${randomUUID()}.${generated.fileExtension}`;
  let stored = false;
  try {
    await uploadMeetingAttachmentObject({
      contentLength: generated.data.byteLength,
      contentType: generated.contentType,
      data: generated.data,
      objectKey,
    });
    stored = true;

    const background = await prisma.meetingBackground.create({
      data: {
        contentType: generated.contentType,
        prompt,
        provider: generated.provider,
        revisedPrompt: generated.revisedPrompt,
        sizeBytes: BigInt(generated.data.byteLength),
        storageKey: objectKey,
        userId: user.id,
      },
      select: {
        createdAt: true,
        id: true,
        prompt: true,
        provider: true,
      },
    });

    return NextResponse.json(
      { background: serializeBackground(background) },
      { headers: NO_STORE_HEADERS, status: 201 },
    );
  } catch (error) {
    if (stored) {
      try {
        await deleteMeetingAttachmentObject(objectKey);
      } catch (cleanupError) {
        console.error("Meeting background storage cleanup failed", {
          cleanupError,
          userId: user.id,
        });
      }
    }

    console.error("Meeting background persistence failed", { error, userId: user.id });
    return errorResponse("Generated background storage is temporarily unavailable.", 502);
  }
}
