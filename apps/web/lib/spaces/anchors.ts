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

const fraction = z.number().min(0).max(1);

/** Highlighted text on a PDF page: the selection's line boxes as page fractions, plus the words. */
export const regionAnchorSchema = z.object({
  kind: z.literal("region"),
  page: z.number().int().min(1).max(10_000),
  quote: z.string().max(300),
  rects: z.array(z.object({ h: fraction, w: fraction, x: fraction, y: fraction })).min(1).max(40),
});

export const anchorSchema = z.discriminatedUnion("kind", [pointAnchorSchema, textAnchorSchema, cellAnchorSchema, regionAnchorSchema]);

export type SpaceAnchor = z.infer<typeof anchorSchema>;
export type PointAnchor = z.infer<typeof pointAnchorSchema>;
export type TextAnchor = z.infer<typeof textAnchorSchema>;
export type CellAnchor = z.infer<typeof cellAnchorSchema>;
export type RegionAnchor = z.infer<typeof regionAnchorSchema>;

/** Which anchors a card takes: files get pins and text highlights, docs text ranges, sheets cells. */
export function anchorKindsFor(kind: SpaceItemKindName): Array<SpaceAnchor["kind"]> {
  if (kind === "doc") return ["text"];
  if (kind === "sheet") return ["cell"];
  return ["point", "region"];
}

export function anchorMatchesItem(anchor: SpaceAnchor, kind: SpaceItemKindName) {
  return anchorKindsFor(kind).includes(anchor.kind);
}
