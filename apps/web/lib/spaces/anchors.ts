import { z } from "zod";

import type { SpaceItemKindName } from "./shared";

/**
 * Where a comment thread is pinned on a card:
 * - point: a spot on a PDF page or image, as fractions of the page (0..1);
 * - text:  a range in a doc, as base64 Yjs relative positions, so the anchor
 *          follows the text while people (or the agent) edit around it;
 * - cell:  a cell of a sheet tab.
 */
export const pointAnchorSchema = z.object({
  kind: z.literal("point"),
  page: z.number().int().min(1).max(10_000),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});

export const textAnchorSchema = z.object({
  from: z.string().min(1).max(512).regex(/^[A-Za-z0-9+/=]+$/),
  kind: z.literal("text"),
  quote: z.string().max(300),
  to: z.string().min(1).max(512).regex(/^[A-Za-z0-9+/=]+$/),
});

export const cellAnchorSchema = z.object({
  col: z.number().int().min(0).max(1_000),
  kind: z.literal("cell"),
  row: z.number().int().min(0).max(100_000),
  sheetId: z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/),
});

export const anchorSchema = z.discriminatedUnion("kind", [pointAnchorSchema, textAnchorSchema, cellAnchorSchema]);

export type SpaceAnchor = z.infer<typeof anchorSchema>;
export type PointAnchor = z.infer<typeof pointAnchorSchema>;
export type TextAnchor = z.infer<typeof textAnchorSchema>;
export type CellAnchor = z.infer<typeof cellAnchorSchema>;

/** Which anchor a card takes: files get pins, docs text ranges, sheets cells. */
export function anchorKindFor(kind: SpaceItemKindName): SpaceAnchor["kind"] {
  if (kind === "doc") return "text";
  if (kind === "sheet") return "cell";
  return "point";
}

export function anchorMatchesItem(anchor: SpaceAnchor, kind: SpaceItemKindName) {
  return anchor.kind === anchorKindFor(kind);
}
