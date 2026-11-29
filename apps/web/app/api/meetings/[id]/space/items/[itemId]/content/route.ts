import * as Y from "yjs";

import { seedItemDocument } from "@/lib/spaces/attachment-seed";
import { loadItemDoc } from "@/lib/spaces/export";
import { openSpaceRequest, spaceError, spaceJson } from "@/lib/spaces/http";
import { docReadView, sheetReadView } from "@/lib/spaces/read-view";
import { getSpaceItem } from "@/lib/spaces/service";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

/**
 * A card's current content for read-only clients (the mobile app): a doc as
 * Markdown, a sheet as rows of displayed values, a file as its metadata and
 * the authenticated file path. Same access as every Space route (`?slug=`,
 * 404 without a role). Writes nothing.
 */
export async function GET(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  const item = await getSpaceItem(context.spaceId, itemId);
  if (!item) return spaceError("Card not found", 404);
  const base = { id: item.id, kind: item.kind, title: item.title, updatedAt: item.updatedAt };

  if (item.kind === "file") {
    const slug = encodeURIComponent(context.meeting.slug);
    return spaceJson({
      ...base,
      attachment: item.attachment,
      fileUrl: `/api/meetings/${encodeURIComponent(context.meeting.id)}/space/items/${encodeURIComponent(item.id)}/file?slug=${slug}`,
    });
  }

  try {
    const doc = await loadItemDoc(context.spaceId, item.id);
    try {
      // Never opened on the web: the file it was made from is not imported
      // yet. Import it in memory (nothing is saved) so it doesn't read as empty.
      if (item.attachment && Y.encodeStateVector(doc).byteLength <= 1) await seedItemDocument(doc, item.id);
      return item.kind === "doc"
        ? spaceJson({ ...base, ...docReadView(doc) })
        : spaceJson({ ...base, sheets: await sheetReadView(doc) });
    } finally {
      doc.destroy();
    }
  } catch (error) {
    console.error("Space read view failed", { error, itemId: item.id });
    return spaceError("Could not open this card. Try again.", 502);
  }
}
