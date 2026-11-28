import "server-only";

import { getSchema } from "@tiptap/core";
import { generateJSON } from "@tiptap/html/server";
import { prosemirrorJSONToYXmlFragment } from "@tiptap/y-tiptap";
import { Marked } from "marked";
import * as XLSX from "xlsx";
import type * as Y from "yjs";

import { SPACE_DOC_FIELD, spaceDocExtensions } from "./doc-schema";
import { fileExtension } from "./shared";
import {
  addSheet,
  cellKey,
  clampInt,
  DEFAULT_SHEET_COLS,
  DEFAULT_SHEET_ROWS,
  MAX_COL_WIDTH,
  MIN_COL_WIDTH,
  parseDelimited,
  SHEET_LIMITS,
} from "./sheet-model";

/**
 * Seeds a new Yjs document from the meeting file a card was made from. Runs
 * once, in the collab server, when the document has no stored state yet, so
 * two people opening the file at once never import it twice.
 */

const MAX_IMPORT_CELLS = 200_000;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

export function markdownToSafeHtml(markdown: string) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      html: ({ text }) => escapeHtml(text),
      image: ({ text }) => escapeHtml(text ?? ""),
    },
  });
  return marked.parse(markdown, { async: false }) as string;
}

export function textToHtml(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export async function docxToHtml(bytes: Uint8Array) {
  const mammoth = await import("mammoth");
  const result = await mammoth.convertToHtml(
    { buffer: Buffer.from(bytes) },
    // Images are not part of the doc schema; skip decoding them at all.
    { convertImage: mammoth.images.imgElement(async () => ({ src: "" })) },
  );
  return result.value;
}

export function htmlToDocJson(html: string) {
  return generateJSON(html, spaceDocExtensions());
}

export function seedDocFromHtml(doc: Y.Doc, html: string) {
  const extensions = spaceDocExtensions();
  const json = generateJSON(html || "<p></p>", extensions);
  const fragment = doc.getXmlFragment(SPACE_DOC_FIELD);
  if (fragment.length > 0) return;
  prosemirrorJSONToYXmlFragment(getSchema(extensions), json, fragment);
}

export async function seedDocFromFile(
  doc: Y.Doc,
  file: { bytes: Uint8Array; contentType: string; filename: string },
) {
  const extension = fileExtension(file.filename);
  let html: string;
  if (extension === "docx" || file.contentType.includes("wordprocessingml")) {
    html = await docxToHtml(file.bytes);
  } else if (extension === "md" || extension === "markdown" || file.contentType === "text/markdown") {
    html = markdownToSafeHtml(new TextDecoder().decode(file.bytes));
  } else {
    html = textToHtml(new TextDecoder().decode(file.bytes));
  }
  seedDocFromHtml(doc, html);
}

function sheetCellInput(cell: XLSX.CellObject | undefined): string {
  if (!cell) return "";
  if (cell.f) return `=${cell.f}`;
  if (cell.t === "d" && cell.v instanceof Date) return cell.v.toISOString().slice(0, 10);
  if (cell.v === undefined || cell.v === null) return "";
  if (typeof cell.v === "boolean") return cell.v ? "TRUE" : "FALSE";
  return String(cell.v);
}

export function seedSheetFromCsv(doc: Y.Doc, text: string, name: string) {
  const rows = parseDelimited(text.replace(/^﻿/, ""), text.includes("\t") && !text.includes(",") ? "\t" : ",");
  const height = Math.min(rows.length, SHEET_LIMITS.rows);
  const width = Math.min(rows.reduce((max, row) => Math.max(max, row.length), 0), SHEET_LIMITS.cols);
  doc.transact(() => {
    const sheet = addSheet(doc, {
      cols: Math.max(DEFAULT_SHEET_COLS, width),
      name,
      rows: Math.max(DEFAULT_SHEET_ROWS, height + 20),
    });
    let count = 0;
    for (let row = 0; row < height && count < MAX_IMPORT_CELLS; row += 1) {
      for (let col = 0; col < width; col += 1) {
        const value = rows[row][col];
        if (value) {
          sheet.cells.set(cellKey(row, col), value.slice(0, SHEET_LIMITS.cellChars));
          count += 1;
        }
      }
    }
  });
}

export function seedSheetFromXlsx(doc: Y.Doc, bytes: Uint8Array) {
  const workbook = XLSX.read(bytes, { cellDates: true, cellFormula: true, cellStyles: false, dense: false, type: "array" });
  let total = 0;
  doc.transact(() => {
    for (const name of workbook.SheetNames.slice(0, SHEET_LIMITS.sheets)) {
      const worksheet = workbook.Sheets[name];
      const range = worksheet["!ref"] ? XLSX.utils.decode_range(worksheet["!ref"]) : null;
      const lastRow = range ? Math.min(range.e.r, SHEET_LIMITS.rows - 1) : 0;
      const lastCol = range ? Math.min(range.e.c, SHEET_LIMITS.cols - 1) : 0;
      const sheet = addSheet(doc, {
        cols: Math.max(DEFAULT_SHEET_COLS, lastCol + 1),
        name,
        rows: Math.max(DEFAULT_SHEET_ROWS, lastRow + 21),
      });
      if (range) {
        for (let row = range.s.r; row <= lastRow && total < MAX_IMPORT_CELLS; row += 1) {
          for (let col = range.s.c; col <= lastCol; col += 1) {
            const input = sheetCellInput(worksheet[XLSX.utils.encode_cell({ c: col, r: row })]);
            if (input) {
              sheet.cells.set(cellKey(row, col), input.slice(0, SHEET_LIMITS.cellChars));
              total += 1;
            }
          }
        }
      }
      const columns = worksheet["!cols"] ?? [];
      columns.slice(0, SHEET_LIMITS.cols).forEach((column, index) => {
        const width = column?.wpx ?? (column?.wch ? column.wch * 7 + 10 : undefined);
        if (width) sheet.widths.set(String(index), clampInt(width, MIN_COL_WIDTH, MAX_COL_WIDTH));
      });
    }
  });
}

export function seedSheetFromFile(
  doc: Y.Doc,
  file: { bytes: Uint8Array; contentType: string; filename: string },
) {
  const extension = fileExtension(file.filename);
  if (extension === "csv" || file.contentType === "text/csv") {
    const name = file.filename.replace(/\.[A-Za-z0-9]{1,8}$/, "") || "Sheet 1";
    seedSheetFromCsv(doc, new TextDecoder().decode(file.bytes), name);
    return;
  }
  seedSheetFromXlsx(doc, file.bytes);
}
