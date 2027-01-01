import { openSpaceRequest, spaceConnectionToken, spaceError, spaceJson } from "@/lib/spaces/http";
import { collabPublicUrl } from "@/lib/spaces/token";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/** A fresh collab token. The browser asks for one on every (re)connect. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  const token = await spaceConnectionToken(context);
  if (!token) return spaceError("Sign in again to open this Space.", 401);
  return spaceJson({ role: context.role, token, url: collabPublicUrl(request.url) });
}
