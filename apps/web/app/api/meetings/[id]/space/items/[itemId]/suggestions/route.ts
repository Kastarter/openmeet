import { z } from "zod";

import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";
import { reviewSuggestions, SpaceReviewError } from "@/lib/spaces/review";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

const body = z.object({
  action: z.enum(["accept", "reject"]),
  /** Empty or missing: every pending suggestion on the card (Accept all, Reject all). */
  ids: z.array(z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/)).max(50).optional(),
});

/**
 * Accepts or rejects OpenMeet AI suggestions on a doc or sheet card. Editors
 * only; who resolved them is recorded on the suggestion, and an accept keeps
 * the content from before it as a version.
 */
export async function POST(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;
  if (context.user.guest) return spaceError("Guests can view and comment, but not edit.", 403);
  let input: z.infer<typeof body>;
  try {
    input = body.parse(await readJsonBody(request));
  } catch {
    return spaceError("Choose accept or reject.", 400);
  }
  try {
    const result = await reviewSuggestions({
      action: input.action,
      ids: input.ids ?? [],
      itemId,
      spaceId: context.spaceId,
      user: { id: context.user.id, name: context.user.name },
    });
    return spaceJson(result);
  } catch (error) {
    if (error instanceof SpaceReviewError) return spaceError(error.message, error.status);
    console.error("Space suggestion review failed", { error, itemId });
    return spaceError("That didn't go through. Try again.", 502);
  }
}
