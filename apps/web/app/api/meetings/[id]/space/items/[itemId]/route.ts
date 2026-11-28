import { z } from "zod";

import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";
import { getSpaceItem, removeSpaceItem, renameSpaceItem } from "@/lib/spaces/service";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

const patchBody = z.object({ title: z.string().trim().min(1).max(255) });

export async function GET(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  const item = await getSpaceItem(context.spaceId, itemId);
  if (!item) return spaceError("Card not found", 404);
  return spaceJson({ item });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;
  let body: z.infer<typeof patchBody>;
  try {
    body = patchBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("Give the card a name.", 400);
  }
  if (!(await renameSpaceItem(context.spaceId, itemId, body.title))) return spaceError("Card not found", 404);
  return spaceJson({ item: await getSpaceItem(context.spaceId, itemId) });
}

/** Removes the card from the canvas. The meeting file itself stays in Files. */
export async function DELETE(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;
  if (!(await removeSpaceItem(context.spaceId, itemId))) return spaceError("Card not found", 404);
  return new Response(null, { status: 204 });
}
