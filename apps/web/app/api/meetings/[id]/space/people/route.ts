import { listMentionablePeople } from "@/lib/spaces/comments";
import { openSpaceRequest, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** People who can be @mentioned in this Space's comments. */
export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  return spaceJson({ people: await listMentionablePeople(context.meeting.id) });
}
