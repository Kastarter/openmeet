import * as Y from "yjs";

import { sanitizeDocNodes, type DocSuggestionBody } from "./doc-suggestions";
import { type CellStyle, cellKey, parseCellAddress, type SheetHandle, setCellInput } from "./sheet-model";

/**
 * Edits OpenMeet AI proposes for a doc or a sheet. They are stored in the
 * card's own Yjs document (map "suggestions"), so everyone sees them live and
 * anyone who can edit accepts or rejects them on the card. Nothing changes in
 * the content until someone accepts. Accepting and rejecting go through the
 * server, which applies the change, records who did it (`resolvedBy`, kept on
 * the entry) and saves a version first. Pure: browser, server and tests.
 */

export const SUGGESTIONS_MAP = "suggestions";
/** Resolved entries kept per card (newest first), so peers see the outcome. */
const KEEP_RESOLVED = 30;

export type SuggestionStatus = "accepted" | "pending" | "rejected";

interface SuggestionBase {
  createdAt: string;
  id: string;
  resolvedAt?: string;
  resolvedBy?: { id: string; name: string };
  /** 1 when made; +1 each time "Ask to change" revises it in place. */
  revision: number;
  status: SuggestionStatus;
  summary: string;
}

export interface DocSuggestion extends SuggestionBase, DocSuggestionBody {
  kind: "doc";
  /** The replacement as OpenMeet AI wrote it (Markdown), for revisions. */
  markdown: string;
}

export interface SheetSuggestion extends SuggestionBase {
  cells: Array<{ address: string; before: string; value: string }>;
  kind: "sheet";
  sheetId: string;
}

export type SpaceSuggestion = DocSuggestion | SheetSuggestion;

const MAX_TEXT = 20_000;
const MAX_CELLS = 400;
const RELATIVE = /^[A-Za-z0-9+/=]{0,400}$/;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function relative(value: unknown) {
  return typeof value === "string" && RELATIVE.test(value) ? value : "";
}

// Stored values are replaced, never mutated, so a parsed entry can be reused
// until its Yjs value changes (validating the JSON against the schema is not free).
const parsed = new WeakMap<object, { id: string; suggestion: SpaceSuggestion | null }>();

export function sanitizeSuggestion(id: string, value: unknown): SpaceSuggestion | null {
  if (!value || typeof value !== "object" || id.length > 64) return null;
  const hit = parsed.get(value);
  if (hit && hit.id === id) return hit.suggestion;
  const suggestion = parseSuggestion(id, value);
  parsed.set(value, { id, suggestion });
  return suggestion;
}

function parseSuggestion(id: string, value: object): SpaceSuggestion | null {
  const record = value as Record<string, unknown>;
  const status: SuggestionStatus = record.status === "accepted" || record.status === "rejected" ? record.status : "pending";
  const by = record.resolvedBy && typeof record.resolvedBy === "object" ? (record.resolvedBy as Record<string, unknown>) : null;
  const base: SuggestionBase = {
    createdAt: text(record.createdAt, 40),
    id,
    ...(status !== "pending" && by ? { resolvedAt: text(record.resolvedAt, 40), resolvedBy: { id: text(by.id, 64), name: text(by.name, 120) } } : {}),
    revision: Number.isInteger(record.revision) ? Math.max(1, Math.min(999, Number(record.revision))) : 1,
    status,
    summary: text(record.summary, 300),
  };
  if (record.kind === "doc") {
    const mode = record.mode === "inline" || record.mode === "block" || record.mode === "append" ? record.mode : null;
    const content = sanitizeDocNodes(record.content);
    if (!mode || !content) return null;
    const from = relative(record.from);
    const to = relative(record.to);
    if (mode !== "append" && (!from || !to)) return null;
    return {
      ...base,
      content,
      from,
      kind: "doc",
      markdown: text(record.markdown, MAX_TEXT),
      mode,
      quote: text(record.quote, MAX_TEXT),
      scopeFrom: relative(record.scopeFrom),
      scopeTo: relative(record.scopeTo),
      to,
    };
  }
  if (record.kind === "sheet" && Array.isArray(record.cells)) {
    const cells = record.cells
      .slice(0, MAX_CELLS)
      .map((cell) => (cell && typeof cell === "object" ? (cell as Record<string, unknown>) : {}))
      .map((cell) => ({ address: text(cell.address, 12).toUpperCase(), before: text(cell.before, 2000), value: text(cell.value, 2000) }))
      .filter((cell) => parseCellAddress(cell.address));
    if (!cells.length) return null;
    return { ...base, cells, kind: "sheet", sheetId: text(record.sheetId, 64) };
  }
  return null;
}

/** How suggested text is matched against a doc: whitespace-insensitive. */
export function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

/** Every suggestion on the card, oldest first (pending and resolved). */
export function readSuggestions(doc: Y.Doc): SpaceSuggestion[] {
  const list: SpaceSuggestion[] = [];
  doc.getMap<unknown>(SUGGESTIONS_MAP).forEach((value, id) => {
    const suggestion = sanitizeSuggestion(id, value);
    if (suggestion) list.push(suggestion);
  });
  return list.sort((left, right) => left.createdAt.localeCompare(right.createdAt) || left.id.localeCompare(right.id));
}

export function pendingSuggestions(doc: Y.Doc) {
  return readSuggestions(doc).filter((suggestion) => suggestion.status === "pending");
}

export function newSuggestionId() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return `sg_${[...bytes].map((byte) => byte.toString(36).padStart(2, "0")).join("").slice(0, 16)}`;
}

function store(doc: Y.Doc, suggestion: SpaceSuggestion) {
  const { id, ...rest } = suggestion;
  doc.getMap<unknown>(SUGGESTIONS_MAP).set(id, JSON.parse(JSON.stringify(rest)));
}

/** Drops the oldest resolved entries past the keep limit. */
function pruneResolved(doc: Y.Doc) {
  const resolved = readSuggestions(doc)
    .filter((suggestion) => suggestion.status !== "pending")
    .sort((left, right) => (right.resolvedAt ?? "").localeCompare(left.resolvedAt ?? ""));
  for (const suggestion of resolved.slice(KEEP_RESOLVED)) doc.getMap(SUGGESTIONS_MAP).delete(suggestion.id);
}

/**
 * The Yjs update that adds a suggestion to a card's document, or replaces it
 * in place when the id exists (a revision), relative to its current state.
 */
export function suggestionUpdate(doc: Y.Doc, suggestion: SpaceSuggestion) {
  const before = Y.encodeStateVector(doc);
  doc.transact(() => {
    store(doc, suggestion);
    pruneResolved(doc);
  });
  return Y.encodeStateAsUpdate(doc, before);
}

/** Marks suggestions accepted or rejected by someone (in the caller's transaction). */
export function resolveSuggestions(
  doc: Y.Doc,
  ids: string[],
  status: "accepted" | "rejected",
  by: { id: string; name: string },
  at = new Date().toISOString(),
) {
  const map = doc.getMap<unknown>(SUGGESTIONS_MAP);
  for (const id of ids) {
    const suggestion = sanitizeSuggestion(id, map.get(id));
    if (suggestion && suggestion.status === "pending") store(doc, { ...suggestion, resolvedAt: at, resolvedBy: by, status });
  }
  pruneResolved(doc);
}

/**
 * Sheet values as typed for a cell's number format: "$1,200" in a currency
 * cell is 1200 and "15%" in a percent cell is 0.15, so the format (kept on the
 * cell) still applies. Formulas and text pass through.
 */
export function sheetValueForFormat(value: string, style: CellStyle | undefined) {
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("=")) return value;
  const format = style?.format;
  if (format !== "currency" && format !== "percent" && format !== "number") return value;
  const match = /^([-+(]?)\s*[$€£¥]?\s*([0-9][0-9,]*(?:\.[0-9]+)?|\.[0-9]+)\s*(%?)\)?$/.exec(trimmed);
  if (!match) return value;
  let number = Number(match[2].replace(/,/g, ""));
  if (!Number.isFinite(number)) return value;
  if (match[1] === "-" || match[1] === "(") number = -number;
  if (match[3] === "%" || (format === "percent" && /%$/.test(trimmed))) number /= 100;
  return String(Number(number.toPrecision(15)));
}

/** Writes a sheet suggestion's cells. Values only: formatting stays on the cells. */
export function writeSheetSuggestion(sheet: SheetHandle, suggestion: SheetSuggestion) {
  for (const cell of suggestion.cells) {
    const point = parseCellAddress(cell.address);
    if (point) setCellInput(sheet, point.row, point.col, sheetValueForFormat(cell.value, sheet.styles.get(cellKey(point.row, point.col))));
  }
}

/** Accepting a sheet suggestion: write every cell and mark it accepted. */
export function acceptSheetSuggestion(doc: Y.Doc, sheet: SheetHandle, suggestion: SheetSuggestion, by: { id: string; name: string }) {
  doc.transact(() => {
    writeSheetSuggestion(sheet, suggestion);
    resolveSuggestions(doc, [suggestion.id], "accepted", by);
  });
}
