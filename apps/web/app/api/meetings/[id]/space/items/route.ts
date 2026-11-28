import { z } from "zod";

import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";
import {
  addAttachmentToSpace,
  createNativeSpaceItem,
  listAttachableFiles,
  listSpaceItems,
  SpaceLimitError,
} from "@/lib/spaces/service";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const position = z.object({ x: z.number().finite().min(-1e6).max(1e6), y: z.number().finite().min(-1e6).max(1e6) });

const createBody = z.union([
  z.object({
    at: position.optional(),
    kind: z.enum(["doc", "sheet"]),
    title: z.string().trim().min(1).max(255).optional(),
  }),
  z.object({
    at: position.optional(),
    attachmentId: z.string().trim().min(1).max(200),
  }),
]);

/** Cards on the canvas, plus (for editors) meeting files that are not on it yet. */
export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  const [items, attachable] = await Promise.all([
    listSpaceItems(context.spaceId),
    context.role === "edit" ? listAttachableFiles(context.meeting.id, context.spaceId) : Promise.resolve([]),
  ]);
  return spaceJson({ attachable, items });
}

/** Adds a new doc or sheet, or puts an existing meeting file on the canvas. Editors only. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const context = await openSpaceRequest(request, id, { edit: true });
  if (context instanceof Response) return context;

  let body: z.infer<typeof createBody>;
  try {
    body = createBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("Choose a doc, a sheet or a meeting file to add.", 400);
  }

  try {
    if ("kind" in body) {
      const item = await createNativeSpaceItem({
        at: body.at,
        createdById: context.user.id,
        kind: body.kind,
        spaceId: context.spaceId,
        title: body.title ?? (body.kind === "doc" ? "Untitled doc" : "Untitled sheet"),
      });
      return spaceJson({ item }, { status: 201 });
    }
    const result = await addAttachmentToSpace(context.meeting.id, body.attachmentId, {
      at: body.at,
      createdById: context.user.id,
    });
    return spaceJson({ item: result.item }, { status: result.created ? 201 : 200 });
  } catch (error) {
    if (error instanceof SpaceLimitError) return spaceError(error.message, 409);
    if (error instanceof Error && error.message === "Attachment not found for this meeting.") {
      return spaceError("File not found", 404);
    }
    throw error;
  }
}
