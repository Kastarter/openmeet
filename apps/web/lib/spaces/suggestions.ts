import * as Y from "yjs";

import { parseCellAddress, type SheetHandle, setCellInput } from "./sheet-model";

/**
 * Edits OpenMeet AI proposes for a doc or a sheet. They are stored in the
 * card's own Yjs document (map "suggestions"), so everyone sees them live and
 * anyone who can edit accepts or rejects them on the card. Nothing changes in
 * the content until someone accepts. Pure: browser, server and tests.
 */

export const SUGGESTIONS_MAP = "suggestions";

export interface DocSuggestion {
  createdAt: string;
  /** Text to replace (exact, as read from the doc); empty appends at the end. */
  find: string;
  id: string;
  kind: "doc";
  replace: string;
  summary: string;
}

export interface SheetSuggestion {
  cells: Array<{ address: string; before: string; value: string }>;
  createdAt: string;
  id: string;
  kind: "sheet";
  sheetId: string;
  summary: string;
}

export type SpaceSuggestion = DocSuggestion | SheetSuggestion;

const MAX_TEXT = 20_000;
const MAX_CELLS = 400;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function sanitizeSuggestion(id: string, value: unknown): SpaceSuggestion | null {
  if (!value || typeof value !== "object" || id.length > 64) return null;
  const record = value as Record<string, unknown>;
  const base = { createdAt: text(record.createdAt, 40), id, summary: text(record.summary, 300) };
  if (record.kind === "doc") {
    return { ...base, find: text(record.find, MAX_TEXT), kind: "doc", replace: text(record.replace, MAX_TEXT) };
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

export function readSuggestions(doc: Y.Doc): SpaceSuggestion[] {
  const list: SpaceSuggestion[] = [];
  doc.getMap<unknown>(SUGGESTIONS_MAP).forEach((value, id) => {
    const suggestion = sanitizeSuggestion(id, value);
    if (suggestion) list.push(suggestion);
  });
  return list.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}

export function newSuggestionId() {
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  return `sg_${[...bytes].map((byte) => byte.toString(36).padStart(2, "0")).join("").slice(0, 16)}`;
}

/** The Yjs update that adds a suggestion to a card's document (relative to its current state). */
export function suggestionUpdate(doc: Y.Doc, suggestion: SpaceSuggestion) {
  const before = Y.encodeStateVector(doc);
  const { id, ...rest } = suggestion;
  doc.getMap<unknown>(SUGGESTIONS_MAP).set(id, rest);
  return Y.encodeStateAsUpdate(doc, before);
}

/** Accepting a sheet suggestion: write every cell, then drop the suggestion. */
export function acceptSheetSuggestion(doc: Y.Doc, sheet: SheetHandle, suggestion: SheetSuggestion) {
  doc.transact(() => {
    for (const cell of suggestion.cells) {
      const point = parseCellAddress(cell.address);
      if (point) setCellInput(sheet, point.row, point.col, cell.value);
    }
    doc.getMap(SUGGESTIONS_MAP).delete(suggestion.id);
  });
}

export function dropSuggestion(doc: Y.Doc, id: string) {
  doc.getMap(SUGGESTIONS_MAP).delete(id);
}
