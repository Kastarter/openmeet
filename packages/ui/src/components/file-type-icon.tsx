import {
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Folder,
  Presentation,
  type LucideIcon,
} from "lucide-react";

import { cn } from "../lib/utils";

export type FileExtension = string;
export type SimpleFileType =
  | "empty"
  | "folder"
  | "image"
  | "video"
  | "play"
  | "audio"
  | "pdf"
  | "document"
  | "spreadsheet"
  | "code";
export type FileTypeIconVariant = "default" | "accent" | "solid";

type Kind = "image" | "video" | "audio" | "pdf" | "document" | "spreadsheet" | "slides" | "code" | "archive" | "folder" | "other";

const KIND_BY_EXT: Record<string, Kind> = {};
const groups: [Kind, string[]][] = [
  ["image", ["img", "jpg", "jpeg", "png", "gif", "svg", "webp", "tiff", "eps", "heic", "bmp", "fig", "ai", "psd", "indd"]],
  ["video", ["mp4", "mpeg", "avi", "mkv", "mov", "webm", "aep"]],
  ["audio", ["mp3", "wav", "ogg", "m4a", "flac", "aac"]],
  ["pdf", ["pdf"]],
  ["document", ["doc", "docx", "txt", "md", "rtf", "odt"]],
  ["spreadsheet", ["xls", "xlsx", "csv", "ods"]],
  ["slides", ["ppt", "pptx", "key", "odp"]],
  ["code", ["html", "css", "js", "ts", "tsx", "jsx", "json", "xml", "sql", "java", "rss", "py", "sh"]],
  ["archive", ["zip", "rar", "7z", "tar", "gz", "exe", "dmg"]],
];
for (const [kind, exts] of groups) for (const ext of exts) KIND_BY_EXT[ext] = kind;

const KIND_FROM_SIMPLE: Record<SimpleFileType, Kind> = {
  empty: "other",
  folder: "folder",
  image: "image",
  video: "video",
  play: "video",
  audio: "audio",
  pdf: "pdf",
  document: "document",
  spreadsheet: "spreadsheet",
  code: "code",
};

// Icon plus a tint (accent) and solid fill for each kind.
const LOOK: Record<Kind, { Icon: LucideIcon; text: string; tint: string; solid: string }> = {
  image: { Icon: FileImage, text: "text-primary", tint: "bg-primary/10", solid: "bg-primary" },
  video: { Icon: FileVideo, text: "text-blue-500", tint: "bg-blue-500/10", solid: "bg-blue-500" },
  audio: { Icon: FileAudio, text: "text-pink-600", tint: "bg-pink-600/10", solid: "bg-pink-600" },
  pdf: { Icon: FileText, text: "text-destructive", tint: "bg-destructive/10", solid: "bg-destructive" },
  document: { Icon: FileText, text: "text-blue-600", tint: "bg-blue-600/10", solid: "bg-blue-600" },
  spreadsheet: { Icon: FileSpreadsheet, text: "text-success", tint: "bg-success/10", solid: "bg-success" },
  slides: { Icon: Presentation, text: "text-orange-500", tint: "bg-orange-500/10", solid: "bg-orange-500" },
  code: { Icon: FileCode, text: "text-indigo-600", tint: "bg-indigo-600/10", solid: "bg-indigo-600" },
  archive: { Icon: FileArchive, text: "text-muted-foreground", tint: "bg-muted", solid: "bg-gray-700" },
  folder: { Icon: Folder, text: "text-primary", tint: "bg-primary/10", solid: "bg-primary" },
  other: { Icon: File, text: "text-muted-foreground", tint: "bg-muted", solid: "bg-gray-500" },
};

const BOX = { xs: "size-4 rounded", sm: "size-8 rounded-md", md: "size-10 rounded-lg", lg: "size-12 rounded-lg" } as const;
const GLYPH = { xs: "size-3", sm: "size-4", md: "size-5", lg: "size-6" } as const;

export interface FileTypeIconProps {
  /** File extension, with or without the dot, e.g. "pdf" or ".mp4". */
  extension?: FileExtension;
  /** Used when there is no extension. */
  fileType?: SimpleFileType;
  variant?: FileTypeIconVariant;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

/** A tinted tile with a file icon picked from the extension or file type. */
export function FileTypeIcon({ extension, fileType, variant = "default", size = "md", className }: FileTypeIconProps) {
  const ext = extension?.toLowerCase().replace(/^\./, "") || undefined;
  const kind: Kind = ext ? (KIND_BY_EXT[ext] ?? "other") : fileType ? KIND_FROM_SIMPLE[fileType] : "other";
  const look = LOOK[kind];
  const name = ext ?? fileType;

  return (
    <div
      role="img"
      aria-label={name ? `${name} file type icon` : "file type icon"}
      data-slot="file-type-icon"
      data-kind={kind}
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        BOX[size],
        variant === "solid" ? cn(look.solid, "text-white") : variant === "accent" ? cn(look.tint, look.text) : cn("border border-border bg-background", look.text),
        className,
      )}
    >
      <look.Icon aria-hidden="true" strokeWidth={1.75} className={GLYPH[size]} />
    </div>
  );
}
