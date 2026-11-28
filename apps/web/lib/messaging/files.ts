export const MESSAGING_MAX_UPLOAD_BYTES = 25 * 1_024 * 1_024;
export const MESSAGING_UPLOAD_RATE_LIMIT = 10;

export const MESSAGING_UPLOAD_ACCEPT = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/markdown",
  "application/json",
  "text/csv",
  "application/csv",
  "application/zip",
  "application/x-zip-compressed",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  // Chrome/Firefox MediaRecorder produce Opus-in-WebM for voice messages;
  // Safari produces audio/mp4. Both must round-trip through the upload seam.
  "audio/webm",
  "audio/ogg",
].join(",");

const ALLOWED_UPLOAD_TYPES = new Set(
  MESSAGING_UPLOAD_ACCEPT.split(","),
);

const SAFE_INLINE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  // PDFs and plain text are shown by the browser's own sandboxed viewers;
  // nosniff keeps text from being reinterpreted as markup.
  "application/pdf",
  "text/plain",
]);

/**
 * Browsers often send an empty or generic type for text files. These
 * extensions map to an allowed type; anything else keeps what was declared.
 */
const UPLOAD_TYPE_BY_EXTENSION: Readonly<Record<string, string>> = {
  csv: "text/csv",
  json: "application/json",
  log: "text/plain",
  markdown: "text/markdown",
  md: "text/markdown",
  txt: "text/plain",
  wav: "audio/wav",
};

/**
 * Source files the viewer highlights. Browsers type them inconsistently
 * (".ts" is video/mp2t, ".py" text/x-python, ".js" text/javascript, often
 * none), so they are always stored as plain text; the viewer picks the
 * language from the extension.
 */
const CODE_UPLOAD_EXTENSIONS = new Set([
  "c", "cpp", "cs", "css", "go", "h", "java", "js", "jsx", "kt", "mjs", "php", "py",
  "rb", "rs", "sh", "sql", "swift", "ts", "tsx", "xml", "yaml", "yml",
]);

/** File picker `accept` entries for the source files above. */
export const MESSAGING_CODE_UPLOAD_ACCEPT = [...CODE_UPLOAD_EXTENSIONS].map((extension) => `.${extension}`).join(",");

export function inferMessagingUploadType(
  declared: string | null | undefined,
  filename: string | null | undefined,
) {
  const normalized = normalizeMessagingMimeType(declared);
  const extension = /\.([a-z0-9]{1,8})$/iu.exec(filename ?? "")?.[1]?.toLocaleLowerCase("en");
  if (extension && CODE_UPLOAD_EXTENSIONS.has(extension)) return "text/plain";
  if (normalized && normalized !== "application/octet-stream") return normalized;
  return (extension && UPLOAD_TYPE_BY_EXTENSION[extension]) || normalized;
}

export type MessagingFileKind = "audio" | "document" | "image" | "video";

export function normalizeMessagingMimeType(value: string | null | undefined) {
  return value?.split(";", 1)[0]?.trim().toLocaleLowerCase("en") ?? "";
}

export function isAllowedMessagingUploadType(value: string | null | undefined) {
  return ALLOWED_UPLOAD_TYPES.has(normalizeMessagingMimeType(value));
}

export function safeMessagingDownloadType(value: string | null | undefined) {
  const normalized = normalizeMessagingMimeType(value);
  return ALLOWED_UPLOAD_TYPES.has(normalized)
    ? normalized
    : "application/octet-stream";
}

export function canRenderMessagingFileInline(value: string | null | undefined) {
  return SAFE_INLINE_TYPES.has(normalizeMessagingMimeType(value));
}

export function messagingFileKind(value: string | null | undefined): MessagingFileKind {
  const normalized = normalizeMessagingMimeType(value);
  if (normalized.startsWith("image/")) return "image";
  if (normalized.startsWith("audio/")) return "audio";
  if (normalized.startsWith("video/")) return "video";
  return "document";
}

export function sniffMessagingImageType(bytes: Uint8Array) {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function sanitizeMessagingFilename(value: string) {
  const normalized = value
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/]/g, "_")
    .trim();
  return (normalized || "file").slice(0, 180);
}

export function buildMessagingFileProxyUrl(
  roomId: string,
  messageId: string,
  fileId: string,
  filename?: string,
) {
  const path = `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages/${encodeURIComponent(messageId)}/files/${encodeURIComponent(fileId)}`;
  return filename
    ? `${path}?name=${encodeURIComponent(sanitizeMessagingFilename(filename))}`
    : path;
}

export function messagingFileProxyReference(value: string | null | undefined) {
  if (!value) return null;
  try {
    const parsed = new URL(value, "https://portal.invalid");
    const match = parsed.pathname.match(/\/api\/messaging\/rooms\/[^/]+\/messages\/[^/]+\/files\/([^/]+)$/);
    return match
      ? {
          fileId: decodeURIComponent(match[1]),
          name: parsed.searchParams.get("name")
            ? sanitizeMessagingFilename(parsed.searchParams.get("name")!)
            : null,
        }
      : null;
  } catch {
    return null;
  }
}

export function messagingFileProxyId(value: string | null | undefined) {
  return messagingFileProxyReference(value)?.fileId ?? null;
}

export function rocketChatFileReference(value: string | null | undefined) {
  if (!value) return null;
  try {
    const parsed = new URL(value, "https://rocketchat.invalid");
    const match = parsed.pathname.match(/\/file-upload\/([^/]+)\/([^/]+(?:\/[^/]+)*)$/);
    if (!match) return null;
    return {
      fileId: decodeURIComponent(match[1]),
      name: sanitizeMessagingFilename(decodeURIComponent(match[2])),
    };
  } catch {
    return null;
  }
}

export function rewriteRocketChatFileUrl(
  value: string | null | undefined,
  roomId: string,
  messageId: string,
) {
  const reference = rocketChatFileReference(value);
  return reference
    ? buildMessagingFileProxyUrl(
        roomId,
        messageId,
        reference.fileId,
        reference.name,
      )
    : value ?? null;
}

export function formatMessagingFileSize(value: number | null) {
  if (value == null || value < 0 || !Number.isFinite(value)) return null;
  if (value < 1_024) return `${Math.round(value)} B`;
  if (value < 1_024 * 1_024) return `${(value / 1_024).toFixed(1)} KB`;
  return `${(value / (1_024 * 1_024)).toFixed(1)} MB`;
}
