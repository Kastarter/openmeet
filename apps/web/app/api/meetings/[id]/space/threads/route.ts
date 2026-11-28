import { z } from "zod";

import {
  enforceRateLimit,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
  RateLimitExceededError,
  rateLimitResponseHeaders,
} from "@/lib/rate-limit";
import { anchorSchema } from "@/lib/spaces/anchors";
import { countOpenThreads, createSpaceThread, listSpaceThreads, SpaceCommentError } from "@/lib/spaces/comments";
import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const createBody = z.object({
  anchor: anchorSchema,
  body: z.string().max(8_000),
  itemId: z.string().trim().min(1).max(64),
  mentions: z.array(z.string().max(64)).max(50).default([]),
});

/** Threads of one card (?itemId=), or open-thread counts per card (?counts=1). */
export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  const url = new URL(request.url);
  if (url.searchParams.get("counts") === "1") {
    return spaceJson({ counts: await countOpenThreads(context.spaceId) });
  }
  const itemId = url.searchParams.get("itemId")?.trim() || undefined;
  if (itemId && itemId.length > 64) return spaceError("Card not found", 404);
  return spaceJson({ threads: await listSpaceThreads(context.spaceId, itemId) });
}

/** Starts a thread at a spot on a card. Guests may comment. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  let body: z.infer<typeof createBody>;
  try {
    body = createBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("That comment could not be read.", 400);
  }
  try {
    await enforceRateLimit({ ...RATE_LIMIT_POLICIES.spaceComments, headers: request.headers, userId: context.user.id });
    const thread = await createSpaceThread(
      { meeting: context.meeting, role: context.role, spaceId: context.spaceId, user: context.user },
      body,
    );
    return spaceJson({ thread }, { status: 201 });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return spaceError(RATE_LIMIT_MESSAGES.spaceComments, 429, rateLimitResponseHeaders(error.result));
    }
    if (error instanceof SpaceCommentError) return spaceError(error.message, error.status);
    throw error;
  }
}
