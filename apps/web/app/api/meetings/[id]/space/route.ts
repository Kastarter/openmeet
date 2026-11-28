import { openSpaceRequest, spaceJson } from "@/lib/spaces/http";
import { listSpaceItems } from "@/lib/spaces/service";
import { presenceColor, spaceDocName } from "@/lib/spaces/shared";
import { collabPublicUrl, mintCollabToken } from "@/lib/spaces/token";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** Opens the meeting's Space (creating it on first open): cards, role and a collab token. */
export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  const color = presenceColor(context.user.id);
  const [items, token] = await Promise.all([
    listSpaceItems(context.spaceId),
    mintCollabToken({
      color,
      meetingId: context.meeting.id,
      name: context.user.name,
      role: context.role,
      spaceId: context.spaceId,
      userId: context.user.id,
    }),
  ]);

  return spaceJson({
    collab: { docName: spaceDocName(context.spaceId), token, url: collabPublicUrl(request.url) },
    items,
    me: { color, guest: context.role !== "edit", id: context.user.id, image: context.user.image, name: context.user.name },
    meeting: context.meeting,
    role: context.role,
    space: { id: context.spaceId },
  });
}
