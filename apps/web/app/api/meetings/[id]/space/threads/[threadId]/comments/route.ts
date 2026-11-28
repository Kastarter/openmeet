import { z } from "zod";

import {
  enforceRateLimit,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
  RateLimitExceededError,
  rateLimitResponseHeaders,
} from "@/lib/rate-limit";
import { replyToSpaceThread, SpaceCommentError } from "@/lib/spaces/comments";
import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

const replyBody = z.object({
  body: z.string().max(8_000),
  mentions: z.array(z.string().max(64)).max(50).default([]),
});

/** Replies to a thread. Guests may reply. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id, threadId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  let body: z.infer<typeof replyBody>;
  try {
    body = replyBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("That reply could not be read.", 400);
  }
  try {
    await enforceRateLimit({ ...RATE_LIMIT_POLICIES.spaceComments, headers: request.headers, userId: context.user.id });
    const thread = await replyToSpaceThread(
      { meeting: context.meeting, role: context.role, spaceId: context.spaceId, user: context.user },
      { ...body, threadId },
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
