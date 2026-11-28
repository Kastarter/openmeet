import * as Y from "yjs";

/**
 * Shared state of a Space sheet, as Yjs types. Used by the browser grid, the
 * collab server's importers and the exporters.
 *
 *   sheetOrder: Y.Array<string>        tab order (sheet ids)
 *   sheets:     Y.Map<Y.Map>           sheet id -> sheet
 *     name      string
 *     rows      number                 row count shown
 *     cols      number                 column count shown
 *     frozen    number                 frozen rows at the top (0 or 1)
 *     cells     Y.Map<string>          "row,col" -> raw input ("12", "=A1*2", "text")
 *     styles    Y.Map<CellStyle>       "row,col" -> formatting
 *     widths    Y.Map<number>          column index -> width in px
 *
 * Values and formatting live in separate maps so a person typing in a cell
 * and another bolding it both win. Each cell is last-writer-wins.
 */

export const SHEET_LIMITS = {
  cellChars: 32_000,
  cols: 200,
  rows: 20_000,
  sheets: 50,
} as const;

export const DEFAULT_SHEET_ROWS = 100;
export const DEFAULT_SHEET_COLS = 26;
export const DEFAULT_COL_WIDTH = 112;
export const MIN_COL_WIDTH = 40;
export const MAX_COL_WIDTH = 800;

export type CellAlign = "left" | "center" | "right";
export type CellFormat = "general" | "number" | "percent" | "currency";

export interface CellStyle {
  align?: CellAlign;
  bg?: string;
  bold?: boolean;
  color?: string;
  format?: CellFormat;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
}

export interface SheetHandle {
  cells: Y.Map<string>;
  id: string;
  map: Y.Map<unknown>;
  styles: Y.Map<CellStyle>;
  widths: Y.Map<number>;
}

export function cellKey(row: number, col: number) {
  return `${row},${col}`;
}

export function parseCellKey(key: string): { col: number; row: number } | null {
  const match = /^(\d+),(\d+)$/.exec(key);
  if (!match) return null;
  return { col: Number(match[2]), row: Number(match[1]) };
}

/** 0 -> A, 25 -> Z, 26 -> AA. */
export function columnName(col: number) {
  let name = "";
  let value = col + 1;
  while (value > 0) {
    const remainder = (value - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

export function cellAddress(row: number, col: number) {
  return `${columnName(col)}${row + 1}`;
}

/** "B3" -> {row: 2, col: 1}. */
export function parseCellAddress(address: string): { col: number; row: number } | null {
  const match = /^([A-Za-z]{1,3})(\d{1,6})$/.exec(address.trim());
  if (!match) return null;
  let col = 0;
  for (const letter of match[1].toUpperCase()) col = col * 26 + (letter.charCodeAt(0) - 64);
  return { col: col - 1, row: Number(match[2]) - 1 };
}

export function sheetOrder(doc: Y.Doc) {
  return doc.getArray<string>("sheetOrder");
}

export function sheetsMap(doc: Y.Doc) {
  return doc.getMap<Y.Map<unknown>>("sheets");
}

export function sheetHandle(id: string, map: Y.Map<unknown>): SheetHandle {
  return {
    cells: map.get("cells") as Y.Map<string>,
    id,
    map,
    styles: map.get("styles") as Y.Map<CellStyle>,
    widths: map.get("widths") as Y.Map<number>,
  };
}

/** Sheets in tab order, skipping ids whose sheet is missing. */
export function listSheets(doc: Y.Doc): SheetHandle[] {
  const sheets = sheetsMap(doc);
  const seen = new Set<string>();
  const result: SheetHandle[] = [];
  for (const id of sheetOrder(doc).toArray()) {
    if (seen.has(id)) continue;
    seen.add(id);
    const map = sheets.get(id);
    if (map instanceof Y.Map && map.get("cells") instanceof Y.Map) result.push(sheetHandle(id, map));
  }
  return result;
}

function randomId() {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function uniqueSheetName(doc: Y.Doc, base: string) {
  const names = new Set(listSheets(doc).map((sheet) => String(sheet.map.get("name")).toLowerCase()));
  const clean = sanitizeSheetName(base) || "Sheet";
  if (!names.has(clean.toLowerCase())) return clean;
  for (let index = 2; index < 1000; index += 1) {
    const candidate = `${clean} ${index}`;
    if (!names.has(candidate.toLowerCase())) return candidate;
  }
  return `${clean} ${randomId().slice(0, 4)}`;
}

/** Sheet names are used in formulas ('Q1 plan'!A1), so keep them simple. */
export function sanitizeSheetName(value: string) {
  return value.replace(/[\\/?*[\]:'"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

export function addSheet(
  doc: Y.Doc,
  options: { cols?: number; frozen?: number; name?: string; rows?: number } = {},
): SheetHandle {
  const id = randomId();
  const map = new Y.Map<unknown>();
  doc.transact(() => {
    map.set("name", uniqueSheetName(doc, options.name ?? `Sheet ${listSheets(doc).length + 1}`));
    map.set("rows", clampInt(options.rows ?? DEFAULT_SHEET_ROWS, 1, SHEET_LIMITS.rows));
    map.set("cols", clampInt(options.cols ?? DEFAULT_SHEET_COLS, 1, SHEET_LIMITS.cols));
    map.set("frozen", clampInt(options.frozen ?? 1, 0, 1));
    map.set("cells", new Y.Map<string>());
    map.set("styles", new Y.Map<CellStyle>());
    map.set("widths", new Y.Map<number>());
    sheetsMap(doc).set(id, map);
    sheetOrder(doc).push([id]);
  });
  return sheetHandle(id, map);
}

export function removeSheet(doc: Y.Doc, id: string) {
  doc.transact(() => {
    const order = sheetOrder(doc);
    for (let index = order.length - 1; index >= 0; index -= 1) {
      if (order.get(index) === id) order.delete(index, 1);
    }
    sheetsMap(doc).delete(id);
  });
}

/** Makes sure a sheet document has at least one tab. Run by the collab server only. */
export function ensureSheetDoc(doc: Y.Doc) {
  if (listSheets(doc).length === 0) addSheet(doc, { name: "Sheet 1" });
}

export function clampInt(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sheetSize(sheet: SheetHandle) {
  return {
    cols: clampInt(Number(sheet.map.get("cols") ?? DEFAULT_SHEET_COLS), 1, SHEET_LIMITS.cols),
    frozen: clampInt(Number(sheet.map.get("frozen") ?? 1), 0, 1),
    rows: clampInt(Number(sheet.map.get("rows") ?? DEFAULT_SHEET_ROWS), 1, SHEET_LIMITS.rows),
  };
}

export function setCellInput(sheet: SheetHandle, row: number, col: number, input: string) {
  const key = cellKey(row, col);
  const value = input.slice(0, SHEET_LIMITS.cellChars);
  if (value === "") sheet.cells.delete(key);
  else if (sheet.cells.get(key) !== value) sheet.cells.set(key, value);
}

export function mergeCellStyle(sheet: SheetHandle, row: number, col: number, patch: Partial<CellStyle>) {
  const key = cellKey(row, col);
  const next: CellStyle = { ...(sheet.styles.get(key) ?? {}) };
  for (const [name, value] of Object.entries(patch) as Array<[keyof CellStyle, CellStyle[keyof CellStyle]]>) {
    if (value === undefined || value === false || value === "" || (name === "format" && value === "general")) {
      delete next[name];
    } else {
      (next as Record<string, unknown>)[name] = value;
    }
  }
  if (Object.keys(next).length === 0) sheet.styles.delete(key);
  else sheet.styles.set(key, next);
}

/** Input as a typed value for the formula engine: numbers stay numbers, "=..." stays a formula. */
export function engineInput(raw: string): string | number | boolean | null {
  if (raw === "") return null;
  if (raw.startsWith("=")) return raw;
  const trimmed = raw.trim();
  if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(trimmed)) return Number(trimmed);
  const percent = /^([-+]?(\d+\.?\d*|\.\d+))%$/.exec(trimmed);
  if (percent) return Number(percent[1]) / 100;
  if (/^true$/i.test(trimmed)) return true;
  if (/^false$/i.test(trimmed)) return false;
  return raw;
}

const numberFormatters = {
  currency: new Intl.NumberFormat("en", { currency: "USD", style: "currency" }),
  number: new Intl.NumberFormat("en", { maximumFractionDigits: 2, minimumFractionDigits: 2 }),
  percent: new Intl.NumberFormat("en", { maximumFractionDigits: 2, style: "percent" }),
};

export function formatCellValue(value: unknown, format: CellFormat | undefined) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") {
    if (format && format !== "general") return numberFormatters[format].format(value);
    if (Number.isInteger(value)) return String(value);
    return String(Number(value.toPrecision(12)));
  }
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return String(value);
}

/** Tab-separated text for the clipboard (what spreadsheets paste). */
export function toTsv(rows: string[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => (/[\t\n"]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell))
        .join("\t"),
    )
    .join("\n");
}

/** Parses clipboard text from spreadsheets (TSV with quoted cells) or CSV. */
export function parseDelimited(text: string, delimiter = text.includes("\t") ? "\t" : ","): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/\r\n?/g, "\n");
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"') {
        if (source[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += character;
      }
      continue;
    }
    if (character === '"' && cell === "") quoted = true;
    else if (character === delimiter) {
      row.push(cell);
      cell = "";
    } else if (character === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/**
 * Shifts relative references in a formula when it is pasted somewhere else
 * (=A1+$B$2 copied one row down becomes =A2+$B$2). Text in quotes and sheet
 * names are left alone.
 */
export function shiftFormula(formula: string, rowOffset: number, colOffset: number) {
  if (!formula.startsWith("=") || (rowOffset === 0 && colOffset === 0)) return formula;
  let result = "";
  let index = 0;
  const pattern = /(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})(?![A-Za-z0-9_(])/y;
  while (index < formula.length) {
    const character = formula[index];
    if (character === '"' || character === "'") {
      const end = formula.indexOf(character, index + 1);
      const stop = end === -1 ? formula.length : end + 1;
      result += formula.slice(index, stop);
      index = stop;
      continue;
    }
    const previous = formula[index - 1] ?? "";
    pattern.lastIndex = index;
    const match = /[A-Za-z0-9_.]/.test(previous) ? null : pattern.exec(formula);
    if (match) {
      const [whole, colAbs, letters, rowAbs, digits] = match;
      let col = 0;
      for (const letter of letters.toUpperCase()) col = col * 26 + (letter.charCodeAt(0) - 64);
      col -= 1;
      let row = Number(digits) - 1;
      if (!colAbs) col += colOffset;
      if (!rowAbs) row += rowOffset;
      if (col < 0 || row < 0) result += "#REF!";
      else result += `${colAbs}${columnName(col)}${rowAbs}${row + 1}`;
      index += whole.length;
      continue;
    }
    result += character;
    index += 1;
  }
  return result;
}

// ---- Inserting and deleting rows and columns ---------------------------------

export type SheetAxis = "row" | "col";

/** `count` rows or columns inserted before index `at` (positive) or deleted from `at` on (negative). */
export interface SheetStructureEdit {
  at: number;
  axis: SheetAxis;
  count: number;
}

const REFERENCE =
  /(?:('(?:[^']|'')+'|[A-Za-z0-9_.]+)!)?(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})(?::(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7}))?(?![A-Za-z0-9_(!])/y;

function columnIndex(letters: string) {
  let col = 0;
  for (const letter of letters.toUpperCase()) col = col * 26 + (letter.charCodeAt(0) - 64);
  return col - 1;
}

/** New index of a single row/column after an edit, or null when it was deleted. */
function shiftIndex(index: number, edit: SheetStructureEdit) {
  if (edit.count > 0) return index >= edit.at ? index + edit.count : index;
  const removed = -edit.count;
  if (index < edit.at) return index;
  if (index < edit.at + removed) return null;
  return index - removed;
}

/** New [lo, hi] of a range along the edited axis, or null when all of it was deleted. */
function shiftSpan(lo: number, hi: number, edit: SheetStructureEdit): [number, number] | null {
  if (edit.count > 0) return [lo >= edit.at ? lo + edit.count : lo, hi >= edit.at ? hi + edit.count : hi];
  const removed = -edit.count;
  const end = edit.at + removed;
  const nextLo = lo < edit.at ? lo : lo >= end ? lo - removed : edit.at;
  const nextHi = hi < edit.at ? hi : hi >= end ? hi - removed : edit.at - 1;
  return nextHi < nextLo ? null : [nextLo, nextHi];
}

/**
 * Rewrites the references in a formula after rows or columns of `sheetName`
 * were inserted or deleted. Unqualified references count when the formula
 * lives on that sheet (`local`); 'Other sheet'!A1 references only when they
 * name it. Absolute ($) references move too, as in every spreadsheet; a
 * reference to a deleted cell becomes #REF!. Text in quotes is left alone.
 */
export function shiftFormulaForEdit(formula: string, edit: SheetStructureEdit, scope: { local: boolean; sheetName: string }) {
  if (!formula.startsWith("=") || edit.count === 0) return formula;
  const wanted = scope.sheetName.toLowerCase();
  let result = "";
  let index = 0;
  while (index < formula.length) {
    const character = formula[index];
    if (character === '"') {
      const end = formula.indexOf('"', index + 1);
      const stop = end === -1 ? formula.length : end + 1;
      result += formula.slice(index, stop);
      index = stop;
      continue;
    }
    const previous = formula[index - 1] ?? "";
    REFERENCE.lastIndex = index;
    const match = /[A-Za-z0-9_.$]/.test(previous) ? null : REFERENCE.exec(formula);
    if (!match) {
      result += character;
      index += 1;
      continue;
    }
    const [whole, prefix, c1Abs, c1Letters, r1Abs, r1Digits, c2Abs, c2Letters, r2Abs, r2Digits] = match;
    index += whole.length;
    const named = prefix ? prefix.replace(/^'|'$/g, "").replace(/''/g, "'").toLowerCase() : null;
    if (named === null ? !scope.local : named !== wanted) {
      result += whole;
      continue;
    }
    const sheetPart = prefix ? `${prefix}!` : "";
    let a = { col: columnIndex(c1Letters), row: Number(r1Digits) - 1 };
    if (c2Letters === undefined) {
      const moved = shiftIndex(edit.axis === "row" ? a.row : a.col, edit);
      if (moved === null) {
        result += `${sheetPart}#REF!`;
        continue;
      }
      a = edit.axis === "row" ? { ...a, row: moved } : { ...a, col: moved };
      result += `${sheetPart}${c1Abs}${columnName(a.col)}${r1Abs}${a.row + 1}`;
      continue;
    }
    let b = { col: columnIndex(c2Letters), row: Number(r2Digits) - 1 };
    const key = edit.axis;
    const aIsLo = a[key] <= b[key];
    const span = shiftSpan(Math.min(a[key], b[key]), Math.max(a[key], b[key]), edit);
    if (!span) {
      result += `${sheetPart}#REF!`;
      continue;
    }
    a = { ...a, [key]: aIsLo ? span[0] : span[1] };
    b = { ...b, [key]: aIsLo ? span[1] : span[0] };
    result += `${sheetPart}${c1Abs}${columnName(a.col)}${r1Abs}${a.row + 1}:${c2Abs}${columnName(b.col)}${r2Abs}${b.row + 1}`;
  }
  return result;
}

/**
 * Inserts (count > 0) or deletes (count < 0) whole rows or columns of a sheet:
 * moves values, styles and column widths, resizes the sheet, and rewrites
 * formulas on every tab that point at it, in one transaction so it syncs and
 * undoes as one change. Returns the edit applied (clamped to the sheet).
 */
export function editSheetStructure(doc: Y.Doc, sheet: SheetHandle, edit: SheetStructureEdit): SheetStructureEdit | null {
  const { cols, rows } = sheetSize(sheet);
  const limit = edit.axis === "row" ? SHEET_LIMITS.rows : SHEET_LIMITS.cols;
  const size = edit.axis === "row" ? rows : cols;
  if (edit.at < 0 || edit.at > size) return null;
  const count = edit.count > 0 ? Math.min(edit.count, limit - size) : -Math.min(-edit.count, size - edit.at, size - 1);
  if (count === 0) return null;
  const applied: SheetStructureEdit = { ...edit, count };
  const sheetName = String(sheet.map.get("name") ?? "");
  doc.transact(() => {
    const move = <T>(map: Y.Map<T>) => {
      const moved: Array<[string, T]> = [];
      const touched: string[] = [];
      map.forEach((value, key) => {
        const point = parseCellKey(key);
        if (!point) return;
        const index = applied.axis === "row" ? point.row : point.col;
        const next = shiftIndex(index, applied);
        if (next === index) return;
        touched.push(key);
        if (next !== null) moved.push([applied.axis === "row" ? cellKey(next, point.col) : cellKey(point.row, next), value]);
      });
      for (const key of touched) map.delete(key);
      for (const [key, value] of moved) map.set(key, value);
    };
    move(sheet.cells);
    move(sheet.styles);
    if (applied.axis === "col") {
      const widths: Array<[number, number]> = [];
      sheet.widths.forEach((value, key) => widths.push([Number(key), value]));
      for (const [col] of widths) sheet.widths.delete(String(col));
      for (const [col, value] of widths) {
        const next = shiftIndex(col, applied);
        if (next !== null && next < SHEET_LIMITS.cols) sheet.widths.set(String(next), value);
      }
    }
    sheet.map.set(applied.axis === "row" ? "rows" : "cols", clampInt(size + count, 1, limit));
    for (const other of listSheets(doc)) {
      const local = other.id === sheet.id;
      other.cells.forEach((value, key) => {
        if (!value.startsWith("=")) return;
        const next = shiftFormulaForEdit(value, applied, { local, sheetName });
        if (next !== value) other.cells.set(key, next);
      });
    }
  });
  return applied;
}
