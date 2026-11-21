import { MessagingError } from "@/lib/messaging/errors";
import { convertMessagingFile } from "@/lib/messaging/file-conversion";
import {
  messagingFileExtension,
  messagingPreviewConversion,
  messagingPreviewKind,
} from "@/lib/messaging/file-preview-kind";
import { normalizeMessagingMimeType } from "@/lib/messaging/files";
import {
  handleMessagingApi,
  MESSAGING_NO_STORE_HEADERS,
} from "@/lib/messaging/http";
import { downloadMessagingFile } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface PreviewRouteContext {
  params: Promise<{ fileId: string; messageId: string; roomId: string }>;
}

/**
 * Converted preview of an Office file (PDF, or CSV for spreadsheets). It goes
 * through the same membership and file-to-message binding as the download
 * proxy on every request, before any cached conversion is served.
 */
export async function GET(request: Request, context: PreviewRouteContext) {
  return handleMessagingApi(async (user) => {
    const { fileId, messageId, roomId } = await context.params;
    const format = new URL(request.url).searchParams.get("format");
    if (format !== "pdf" && format !== "csv") {
      throw new MessagingError("Choose a preview format.", 400, "invalid_format");
    }
    const file = await downloadMessagingFile(user, roomId, messageId, fileId);
    const upstream = file.response;
    const kind = messagingPreviewKind(
      normalizeMessagingMimeType(upstream.headers.get("content-type")),
      file.filename,
    );
    if (messagingPreviewConversion(kind) !== format) {
      await upstream.body?.cancel().catch(() => undefined);
      throw new MessagingError(
        "Preview is not available for this file.",
        415,
        "preview_unsupported",
      );
    }
    let consumed = false;
    const output = await convertMessagingFile({
      bytes: async () => {
        consumed = true;
        return new Uint8Array(await upstream.arrayBuffer());
      },
      extension: messagingFileExtension(file.filename),
      fileId,
      format,
    }).finally(() => {
      if (!consumed) void upstream.body?.cancel().catch(() => undefined);
    });
    return new Response(new Uint8Array(output), {
      headers: {
        ...MESSAGING_NO_STORE_HEADERS,
        "Content-Disposition": "inline",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Content-Type": format === "pdf" ? "application/pdf" : "text/csv; charset=utf-8",
        "Cross-Origin-Resource-Policy": "same-origin",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
