import { MessagingError } from "@/lib/messaging/errors";
import { convertMessagingFile } from "@/lib/messaging/file-conversion";
import { prisma } from "@/lib/prisma";
import { openSpaceRequest, spaceError } from "@/lib/spaces/http";
import { fileExtension, filePreviewMode } from "@/lib/spaces/shared";
import { openMeetingAttachmentObject } from "@/lib/storage";

export const runtime = "nodejs";

const HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
} as const;

const INLINE_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

function contentDisposition(kind: "attachment" | "inline", filename: string) {
  const fallback = filename.replace(/[\r\n"\\]/g, "_").replace(/[^\x20-\x7e]/g, "_").trim() || "file";
  const encoded = encodeURIComponent(filename).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${kind}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

/**
 * The file behind a card, for everyone who can see the Space (guests too,
 * which the meeting Files routes do not allow). PDFs and images render
 * inline; ?format=pdf converts slides and legacy Office files for preview;
 * ?download=1 forces a download.
 */
export async function GET(request: Request, { params }: RouteContext) {
  const { id, itemId } = await params;
  const context = await openSpaceRequest(request, id);
  if (context instanceof Response) return context;

  const item = await prisma.spaceItem.findFirst({
    select: { attachment: { select: { contentType: true, filename: true, id: true, sizeBytes: true, storageKey: true } } },
    where: { attachment: { meetingId: context.meeting.id }, id: itemId, spaceId: context.spaceId },
  });
  const attachment = item?.attachment;
  if (!attachment) return spaceError("File not found", 404);

  const url = new URL(request.url);
  if (url.searchParams.get("format") === "pdf") {
    if (filePreviewMode(attachment.contentType, attachment.filename) !== "office") {
      return spaceError("Preview is not available for this file.", 415);
    }
    try {
      const output = await convertMessagingFile({
        bytes: async () => {
          const object = await openMeetingAttachmentObject(attachment.storageKey);
          return new Uint8Array(await new Response(object.body as BodyInit).arrayBuffer());
        },
        extension: fileExtension(attachment.filename),
        fileId: `meeting-attachment:${attachment.id}`,
        format: "pdf",
      });
      return new Response(new Uint8Array(output), {
        headers: {
          ...HEADERS,
          "Content-Disposition": "inline",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Content-Type": "application/pdf",
        },
      });
    } catch (error) {
      if (error instanceof MessagingError) return spaceError(error.message, error.status);
      console.error("Space file preview failed", { error, itemId });
      return spaceError("Preview is not available for this file.", 502);
    }
  }

  try {
    const object = await openMeetingAttachmentObject(attachment.storageKey);
    const inline = INLINE_TYPES.has(attachment.contentType) && url.searchParams.get("download") !== "1";
    const headers = new Headers(HEADERS);
    headers.set("Content-Disposition", contentDisposition(inline ? "inline" : "attachment", attachment.filename));
    headers.set("Content-Length", String(object.contentLength ?? attachment.sizeBytes));
    headers.set("Content-Type", inline ? attachment.contentType : "application/octet-stream");
    if (inline) headers.set("Content-Security-Policy", "default-src 'none'; img-src 'self'; sandbox");
    return new Response(object.body as BodyInit, { headers });
  } catch (error) {
    console.error("Space file download failed", { error, itemId });
    return spaceError("File is temporarily unavailable.", 502);
  }
}
