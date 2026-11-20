import { MessagingError } from "@/lib/messaging/errors";
import {
  canRenderMessagingFileInline,
  safeMessagingDownloadType,
  sanitizeMessagingFilename,
} from "@/lib/messaging/files";
import {
  handleMessagingApi,
  MESSAGING_NO_STORE_HEADERS,
} from "@/lib/messaging/http";
import { downloadMessagingFile } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface FileRouteContext {
  params: Promise<{ fileId: string; messageId: string; roomId: string }>;
}

function normalizedRange(value: string | null) {
  if (!value) return undefined;
  const normalized = value.trim();
  if (
    normalized.length > 100 ||
    !/^bytes=(?:\d+-\d*|-\d+)$/.test(normalized)
  ) {
    throw new MessagingError(
      "Only one valid byte range is supported.",
      416,
      "invalid_range",
    );
  }
  return normalized;
}

function contentDisposition(filename: string, inline: boolean) {
  const safe = sanitizeMessagingFilename(filename);
  const ascii = safe
    .replace(/[^\x20-\x7e]/g, "_")
    .replace(/["\\]/g, "_");
  const encoded = encodeURIComponent(safe).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

export async function GET(request: Request, context: FileRouteContext) {
  return handleMessagingApi(async (user) => {
    const { fileId, messageId, roomId } = await context.params;
    const range = normalizedRange(request.headers.get("range"));
    const file = await downloadMessagingFile(
      user,
      roomId,
      messageId,
      fileId,
      range,
    );
    const upstream = file.response;
    const contentType = safeMessagingDownloadType(
      upstream.headers.get("content-type"),
    );
    const inline = canRenderMessagingFileInline(contentType);
    const headers = new Headers({
      ...MESSAGING_NO_STORE_HEADERS,
      "Content-Disposition": contentDisposition(file.filename, inline),
      "Content-Type": contentType,
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    });
    for (const name of [
      "accept-ranges",
      "content-length",
      "content-range",
      "etag",
      "last-modified",
    ]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, {
      headers,
      status: upstream.status,
      statusText: upstream.statusText,
    });
  });
}
