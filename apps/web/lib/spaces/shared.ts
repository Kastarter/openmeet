/**
 * Spaces: names, kinds and layout rules shared by the browser, the Next server
 * and the collab server (scripts/collab-server.mjs). Pure: no server-only or
 * browser-only imports.
 */

export type SpaceRole = "edit" | "comment";
export type SpaceItemKindName = "file" | "doc" | "sheet";

/** Yjs document holding the canvas layout and canvas presence. */
export function spaceDocName(spaceId: string) {
  return `space:${spaceId}`;
}

/** Yjs document holding one doc's or sheet's content. */
export function itemDocName(itemId: string) {
  return `item:${itemId}`;
}

export type ParsedDocName =
  | { id: string; type: "space" }
  | { id: string; type: "item" };

const DOC_NAME_PATTERN = /^(space|item):([A-Za-z0-9_-]{1,64})$/;

export function parseDocName(name: string): ParsedDocName | null {
  const match = DOC_NAME_PATTERN.exec(name);
  if (!match) return null;
  return { id: match[2], type: match[1] as "space" | "item" };
}

export function fileExtension(name: string | null | undefined) {
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(name ?? "");
  return match ? match[1].toLowerCase() : "";
}

const DOC_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/markdown",
  "text/plain",
]);
const SHEET_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
]);

/**
 * How a meeting file shows up in a Space. Word (.docx), Markdown and text
 * become co-edited docs; .xlsx and .csv become co-edited sheets; everything
 * else (PDF, images, slides, legacy .doc/.xls) is a view-and-comment card.
 */
export function spaceKindForAttachment(contentType: string, filename: string): SpaceItemKindName {
  const extension = fileExtension(filename);
  if (DOC_TYPES.has(contentType) || ["docx", "md", "markdown", "txt"].includes(extension)) {
    return "doc";
  }
  if (SHEET_TYPES.has(contentType) || ["xlsx", "csv"].includes(extension)) {
    return "sheet";
  }
  return "file";
}

export type FilePreviewMode = "image" | "pdf" | "office" | "none";

/** How a view-only file card renders: pdf.js, an <img>, or Office through a PDF conversion. */
export function filePreviewMode(contentType: string, filename: string): FilePreviewMode {
  if (contentType.startsWith("image/")) return "image";
  if (contentType === "application/pdf" || fileExtension(filename) === "pdf") return "pdf";
  if (
    contentType.includes("presentation")
    || contentType.includes("powerpoint")
    || contentType.includes("msword")
    || contentType.includes("ms-excel")
    || ["ppt", "pptx", "doc", "xls"].includes(fileExtension(filename))
  ) {
    return "office";
  }
  return "none";
}

export interface SpaceRect {
  h: number;
  w: number;
  x: number;
  y: number;
}

export const DEFAULT_CARD_SIZE: Record<SpaceItemKindName, { h: number; w: number }> = {
  doc: { h: 400, w: 320 },
  file: { h: 400, w: 300 },
  sheet: { h: 300, w: 440 },
};

export const MIN_CARD_SIZE = { h: 160, w: 200 };
export const MAX_CARD_SIZE = { h: 2400, w: 2400 };
const GAP = 48;
const COLUMNS = 4;

function overlaps(a: SpaceRect, b: SpaceRect) {
  return a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;
}

/**
 * Where a new card goes: the first free slot of a 4-column grid, scanning row
 * by row, so cards added by people, the agent or uploads never stack.
 */
export function nextCardPosition(existing: SpaceRect[], size: { h: number; w: number }) {
  const cellW = 480;
  const cellH = 460;
  for (let index = 0; index < 400; index += 1) {
    const candidate = {
      h: size.h,
      w: size.w,
      x: (index % COLUMNS) * cellW,
      y: Math.floor(index / COLUMNS) * cellH,
    };
    if (!existing.some((rect) => overlaps(candidate, rect))) {
      return { x: candidate.x, y: candidate.y };
    }
  }
  const bottom = existing.reduce((max, rect) => Math.max(max, rect.y + rect.h), 0);
  return { x: 0, y: bottom + GAP };
}

/**
 * The free spot closest to where someone asked (the middle of their view, a
 * drop point): tries tile-sized steps in growing rings around it, so a burst
 * of new cards lays out as a tidy cluster instead of a pile.
 */
export function placeNear(existing: SpaceRect[], size: { h: number; w: number }, at: { x: number; y: number }) {
  const stepX = size.w + 40;
  const stepY = size.h + 40;
  const candidates: Array<{ distance: number; x: number; y: number }> = [];
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      candidates.push({ distance: Math.hypot(dx * stepX, dy * stepY), x: at.x + dx * stepX, y: at.y + dy * stepY });
    }
  }
  candidates.sort((left, right) => left.distance - right.distance);
  for (const candidate of candidates) {
    const rect = { h: size.h, w: size.w, x: candidate.x, y: candidate.y };
    if (!existing.some((other) => overlapsWithin(rect, other, 24))) {
      return { x: Math.round(candidate.x), y: Math.round(candidate.y) };
    }
  }
  return nextCardPosition(existing, size);
}

function overlapsWithin(a: SpaceRect, b: SpaceRect, gap: number) {
  return a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;
}

/** Clamp a layout coming from a client (canvas Yjs doc) before it is stored. */
export function sanitizeRect(value: unknown): (SpaceRect & { z: number }) | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const numbers = ["x", "y", "w", "h"].map((key) => record[key]);
  if (!numbers.every((number) => typeof number === "number" && Number.isFinite(number))) return null;
  const [x, y, w, h] = numbers as number[];
  const z = typeof record.z === "number" && Number.isFinite(record.z) ? Math.round(record.z) : 0;
  const limit = 1_000_000;
  return {
    h: Math.min(MAX_CARD_SIZE.h, Math.max(MIN_CARD_SIZE.h, h)),
    w: Math.min(MAX_CARD_SIZE.w, Math.max(MIN_CARD_SIZE.w, w)),
    x: Math.min(limit, Math.max(-limit, x)),
    y: Math.min(limit, Math.max(-limit, y)),
    z: Math.min(2_000_000_000, Math.max(-2_000_000_000, z)),
  };
}

/** Distinct presence colours that read on light and dark canvases. */
export const PRESENCE_COLORS = [
  "#E5484D",
  "#3E63DD",
  "#30A46C",
  "#F76B15",
  "#8E4EC6",
  "#0090FF",
  "#D6409F",
  "#12A594",
  "#AB6400",
  "#6E56CF",
] as const;

export function presenceColor(userId: string) {
  let hash = 0;
  for (let index = 0; index < userId.length; index += 1) {
    hash = (hash * 31 + userId.charCodeAt(index)) | 0;
  }
  return PRESENCE_COLORS[Math.abs(hash) % PRESENCE_COLORS.length];
}

/** Stateless messages on the canvas document. Anyone in the Space may send them. */
export type SpaceSignal =
  | { t: "items" }
  | { t: "comments"; itemId: string }
  | { t: "summon"; by: string; itemId: string | null; name: string }
  /** OpenMeet AI working on a card (shown as its own cursor), sent by the server only. */
  | { itemId: string | null; label: string; state: "idle" | "working"; t: "ai" };

export function parseSpaceSignal(payload: string): SpaceSignal | null {
  try {
    const value = JSON.parse(payload) as Record<string, unknown>;
    if (value.t === "items") return { t: "items" };
    if (value.t === "comments" && typeof value.itemId === "string" && value.itemId.length <= 64) {
      return { itemId: value.itemId, t: "comments" };
    }
    if (value.t === "ai" && (value.state === "working" || value.state === "idle")) {
      return {
        itemId: typeof value.itemId === "string" ? value.itemId.slice(0, 64) : null,
        label: typeof value.label === "string" ? value.label.slice(0, 120) : "",
        state: value.state,
        t: "ai",
      };
    }
    if (value.t === "summon") {
      return {
        by: typeof value.by === "string" ? value.by.slice(0, 64) : "",
        itemId: typeof value.itemId === "string" ? value.itemId.slice(0, 64) : null,
        name: typeof value.name === "string" ? value.name.slice(0, 120) : "",
        t: "summon",
      };
    }
  } catch {
    // Not JSON: ignored.
  }
  return null;
}

const TEXT_EXTENSIONS = new Set(["txt", "md", "markdown", "csv", "tsv", "json", "log"]);
/**
 * Office files whose words LibreOffice can read. Word and Excel files are left
 * out of filePreviewMode on purpose (they become co-edited doc and sheet
 * cards), so reading them must not go through the preview rule: it made
 * read_meeting_file report a .docx as having no readable text.
 */
const OFFICE_TEXT_EXTENSIONS = new Set(["doc", "docx", "odp", "ods", "odt", "ppt", "pptx", "rtf", "xls", "xlsx"]);
const OFFICE_TEXT_TYPES = /wordprocessingml|spreadsheetml|presentationml|opendocument|msword|ms-excel|ms-powerpoint|application\/rtf/u;

/** Whether OpenMeet AI can read this file's words at all. */
export function attachmentTextKind(attachment: { contentType: string; filename: string }) {
  const mode = filePreviewMode(attachment.contentType, attachment.filename);
  if (mode === "pdf") return "pdf" as const;
  const extension = fileExtension(attachment.filename);
  if (mode === "office" || OFFICE_TEXT_EXTENSIONS.has(extension) || OFFICE_TEXT_TYPES.test(attachment.contentType)) {
    return "office" as const;
  }
  if (TEXT_EXTENSIONS.has(extension) || attachment.contentType.startsWith("text/")) return "text" as const;
  return null;
}
