import { z } from "zod";
import { saveSnapshotVersion } from "@/lib/spaces/review";

import { prisma } from "@/lib/prisma";
import {
  exportContentType,
  exportDoc,
  exportFilename,
  exportSheet,
  loadItemDoc,
  saveFileVersion,
  SpaceExportError,
} from "@/lib/spaces/export";
import { openSpaceRequest, readJsonBody, spaceError, spaceJson } from "@/lib/spaces/http";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

const exportBody = z.object({
  format: z.enum(["docx", "pdf", "md", "xlsx", "csv"]),
  /** Keep a version without downloading it ("Save a version"). Editors only. */
  saveOnly: z.boolean().optional(),
  sheetId: z.string().max(64).optional(),
});

function attachmentDisposition(filename: string) {
  const fallback = filename.replace(/[\r\n"\\]/g, "_").replace(/[^\x20-\x7e]/g, "_").trim() || "export";
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

/** Earlier exports of this card, newest first. */
export async function GET(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  const versions = await prisma.spaceFileVersion.findMany({
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, createdBy: { select: { name: true } }, filename: true, format: true, id: true, label: true, sizeBytes: true },
    take: 40,
    where: { itemId, spaceId: context.spaceId },
  });
  return spaceJson({
    versions: versions.map((version) => ({
      createdAt: version.createdAt.toISOString(),
      createdBy: version.createdBy?.name ?? null,
      filename: version.filename,
      format: version.format,
      id: version.id,
      label: version.label,
      restorable: version.format === "snapshot",
      sizeBytes: version.sizeBytes.toString(),
    })),
  });
}

/** Downloads the doc (docx, pdf, md) or sheet (xlsx, csv) as it is now and keeps a version. */
export async function POST(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;
  let body: z.infer<typeof exportBody>;
  try {
    body = exportBody.parse(await readJsonBody(request));
  } catch {
    return spaceError("Choose an export format.", 400);
  }

  const item = await prisma.spaceItem.findFirst({
    select: { id: true, kind: true, title: true },
    where: { id: itemId, spaceId: context.spaceId },
  });
  if (!item) return spaceError("Card not found", 404);
  const docFormat = body.format === "docx" || body.format === "pdf" || body.format === "md";
  if ((item.kind === "doc") !== docFormat || item.kind === "file") {
    return spaceError("That format is not available for this card.", 400);
  }

  try {
    const doc = await loadItemDoc(context.spaceId, item.id);
    if (body.saveOnly) {
      // "Save a version" must be restorable: it used to store an export file,
      // which Version history lists but cannot restore.
      if (context.role !== "edit") {
        doc.destroy();
        return spaceError("Only editors can save versions.", 403);
      }
      const snapshot = await saveSnapshotVersion({
        createdById: context.user.id,
        doc,
        item: item as { id: string; kind: "doc" | "sheet"; title: string },
        label: `Saved by ${context.user.name}`,
        spaceId: context.spaceId,
      });
      doc.destroy();
      return spaceJson(
        { version: { createdAt: new Date().toISOString(), filename: `${item.title}.json`, id: snapshot.id } },
        { status: 201 },
      );
    }
    const bytes =
      item.kind === "doc"
        ? await exportDoc(doc, item.title, body.format as "docx" | "md" | "pdf")
        : await exportSheet(doc, body.format as "csv" | "xlsx", body.sheetId);
    doc.destroy();
    const filename = exportFilename(item.title, body.format);
    await saveFileVersion({
      bytes,
      createdById: context.user.id,
      filename,
      format: body.format,
      itemId: item.id,
      spaceId: context.spaceId,
    }).catch((error: unknown) => {
      // The download still goes out; the version is best effort.
      console.error("Saving a Space file version failed", { error, itemId });
    });
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Disposition": attachmentDisposition(filename),
        "Content-Type": exportContentType(body.format),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof SpaceExportError) return spaceError(error.message, error.status);
    console.error("Space export failed", { error, itemId });
    return spaceError("Export failed. Try again.", 502);
  }
}
