import { openSpaceRequest, spaceJson } from "@/lib/spaces/http";
import { presenceColor } from "@/lib/spaces/shared";
import { collabPublicUrl, mintCollabToken } from "@/lib/spaces/token";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** A fresh collab token. The browser asks for one on every (re)connect. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  const token = await mintCollabToken({
    color: presenceColor(context.user.id),
    meetingId: context.meeting.id,
    name: context.user.name,
    role: context.role,
    spaceId: context.spaceId,
    userId: context.user.id,
  });
  return spaceJson({ role: context.role, token, url: collabPublicUrl(request.url) });
}
