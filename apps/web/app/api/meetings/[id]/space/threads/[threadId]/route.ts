import { z } from "zod";

import { SpaceCommentError, setSpaceThreadResolved } from "@/lib/spaces/comments";
import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; threadId: string }>;
}

const patchBody = z.object({ resolved: z.boolean() });

/** Resolve or reopen a thread (editors, or the guest who started it). */
export async function PATCH(request: Request, { params }: RouteContext) {
  const { id, threadId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  let body: z.infer<typeof patchBody>;
  try {
    body = patchBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("Say whether the thread is resolved.", 400);
  }
  try {
    const thread = await setSpaceThreadResolved(
      { meeting: context.meeting, role: context.role, spaceId: context.spaceId, user: context.user },
      threadId,
      body.resolved,
    );
    return spaceJson({ thread });
  } catch (error) {
    if (error instanceof SpaceCommentError) return spaceError(error.message, error.status);
    throw error;
  }
}
