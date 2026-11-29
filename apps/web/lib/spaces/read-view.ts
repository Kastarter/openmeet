import "server-only";

import type * as Y from "yjs";

import { docToHtml, htmlToMarkdown } from "./export";
import { loadHyperFormula, SheetEngine } from "./sheet-engine";
import { listSheets, parseCellKey } from "./sheet-model";

/**
 * Read-only views of a doc or sheet card for clients that do not run Yjs (the
 * mobile app): a doc as Markdown, a sheet as rows of the values people see.
 * Unlike an export this writes nothing (no file version, no storage).
 */

/** Rows and columns returned per sheet tab; the rest is reported as truncated. */
export const READ_VIEW_MAX_ROWS = 500;
export const READ_VIEW_MAX_COLS = 52;

export interface SheetReadView {
  cols: number;
  id: string;
  name: string;
  rows: string[][];
  truncated: boolean;
}

export function docReadView(doc: Y.Doc) {
  const markdown = htmlToMarkdown(docToHtml(doc));
  return { markdown: markdown.trim() ? markdown : "" };
}

export async function sheetReadView(doc: Y.Doc): Promise<SheetReadView[]> {
  const engine = new SheetEngine(await loadHyperFormula(), doc);
  try {
    return listSheets(doc).map((sheet) => {
      let maxRow = -1;
      let maxCol = -1;
      sheet.cells.forEach((raw, key) => {
        const cell = parseCellKey(key);
        if (!cell || raw === undefined || raw === "") return;
        maxRow = Math.max(maxRow, cell.row);
        maxCol = Math.max(maxCol, cell.col);
      });
      const rowCount = Math.min(maxRow + 1, READ_VIEW_MAX_ROWS);
      const colCount = Math.min(maxCol + 1, READ_VIEW_MAX_COLS);
      const rows: string[][] = [];
      for (let row = 0; row < rowCount; row += 1) {
        const values: string[] = [];
        for (let col = 0; col < colCount; col += 1) {
          values.push(engine.value(sheet.id, row, col).display ?? "");
        }
        rows.push(values);
      }
      return {
        cols: colCount,
        id: sheet.id,
        name: String(sheet.map.get("name") ?? "Sheet"),
        rows,
        truncated: maxRow + 1 > READ_VIEW_MAX_ROWS || maxCol + 1 > READ_VIEW_MAX_COLS,
      };
    });
  } finally {
    engine.destroy();
  }
}
