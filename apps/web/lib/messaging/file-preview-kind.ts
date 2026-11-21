import { normalizeMessagingMimeType } from "@/lib/messaging/files";

/**
 * How the in-app viewer shows a shared file. Shared by the client viewer and
 * the server preview route, so both agree on which files are converted.
 */
export type MessagingPreviewKind =
  | "audio"
  | "code"
  | "csv"
  | "image"
  | "json"
  | "markdown"
  | "none"
  | "office"
  | "pdf"
  | "spreadsheet"
  | "text"
  | "video";

const CODE_EXTENSIONS: Readonly<Record<string, string>> = {
  c: "c",
  cpp: "cpp",
  cs: "csharp",
  css: "css",
  go: "go",
  java: "java",
  js: "javascript",
  jsx: "javascript",
  kt: "kotlin",
  mjs: "javascript",
  php: "php",
  py: "python",
  rb: "ruby",
  rs: "rust",
  sh: "bash",
  sql: "sql",
  swift: "swift",
  ts: "typescript",
  tsx: "typescript",
  xml: "xml",
  yaml: "yaml",
  yml: "yaml",
};

const OFFICE_EXTENSIONS = new Set([
  "doc",
  "docx",
  "odp",
  "ods",
  "odt",
  "ppt",
  "pptx",
  "rtf",
]);

const SPREADSHEET_EXTENSIONS = new Set(["xls", "xlsx"]);

export function messagingFileExtension(name: string | null | undefined) {
  const match = /\.([a-z0-9]{1,8})$/iu.exec(name ?? "");
  return match ? match[1].toLocaleLowerCase("en") : "";
}

/** highlight.js language for a code file, or null. */
export function messagingCodeLanguage(name: string | null | undefined) {
  return CODE_EXTENSIONS[messagingFileExtension(name)] ?? null;
}

export function messagingPreviewKind(
  type: string | null | undefined,
  name: string | null | undefined,
): MessagingPreviewKind {
  const mime = normalizeMessagingMimeType(type);
  const extension = messagingFileExtension(name);
  // SVG and HTML are never previewed: both can carry script.
  if (mime === "image/svg+xml" || mime === "text/html" || extension === "svg" || extension === "html" || extension === "htm") {
    return "none";
  }
  if (["image/png", "image/jpeg", "image/gif", "image/webp"].includes(mime)) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime === "application/pdf" || extension === "pdf") return "pdf";
  if (mime === "text/csv" || mime === "application/csv" || extension === "csv") return "csv";
  if (SPREADSHEET_EXTENSIONS.has(extension) || mime.includes("spreadsheetml") || mime === "application/vnd.ms-excel") {
    return "spreadsheet";
  }
  if (
    OFFICE_EXTENSIONS.has(extension) ||
    mime === "application/msword" ||
    mime.includes("wordprocessingml") ||
    mime.includes("presentationml") ||
    mime === "application/vnd.ms-powerpoint"
  ) {
    return "office";
  }
  if (mime === "text/markdown" || extension === "md" || extension === "markdown") return "markdown";
  if (mime === "application/json" || extension === "json") return "json";
  if (messagingCodeLanguage(name)) return "code";
  if (mime === "text/plain" || extension === "txt" || extension === "log") return "text";
  return "none";
}

/** Kinds the server converts with LibreOffice before the viewer can show them. */
export function messagingPreviewConversion(kind: MessagingPreviewKind) {
  if (kind === "office") return "pdf" as const;
  if (kind === "spreadsheet") return "csv" as const;
  return null;
}

export function messagingFilePreviewUrl(proxyUrl: string, format: "csv" | "pdf") {
  const [path, query] = proxyUrl.split("?", 2);
  const params = new URLSearchParams(query ?? "");
  params.set("format", format);
  return `${path}/preview?${params.toString()}`;
}
