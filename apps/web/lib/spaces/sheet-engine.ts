import type { HyperFormula as HyperFormulaType, RawCellContent } from "hyperformula";
import type * as Y from "yjs";

import {
  type CellStyle,
  engineInput,
  formatCellValue,
  listSheets,
  parseCellKey,
  type SheetHandle,
  sheetOrder,
  sheetsMap,
} from "./sheet-model";

/**
 * Formula evaluation for a Space sheet: HyperFormula (GPL-3.0, compatible
 * with AGPL) fed from the Yjs sheet document. Every peer computes values
 * locally from the same inputs, so results never travel over the wire and
 * cannot disagree. Cell edits apply incrementally; adding, removing or
 * renaming tabs rebuilds the engine.
 *
 * Works in the browser (grid, thumbnails) and on the server (XLSX/CSV export).
 */

type HyperFormulaModule = typeof import("hyperformula");

let modulePromise: Promise<HyperFormulaModule> | null = null;

export function loadHyperFormula() {
  modulePromise ??= import("hyperformula");
  return modulePromise;
}

export interface EngineValue {
  /** Text shown in the cell, formatted. */
  display: string;
  error: boolean;
  /** Raw computed value (number, string, boolean) or null. */
  value: unknown;
}

export class SheetEngine {
  private hf: HyperFormulaType | null = null;
  private ids = new Map<string, number>();
  private listeners = new Set<() => void>();
  private disposed = false;
  private readonly handler: (events: Array<Y.YEvent<Y.AbstractType<unknown>>>) => void;
  private readonly orderHandler: () => void;
  version = 0;

  constructor(
    private readonly module: HyperFormulaModule,
    private readonly doc: Y.Doc,
  ) {
    this.rebuild();
    this.handler = (events) => this.apply(events);
    this.orderHandler = () => {
      this.rebuild();
      this.emit();
    };
    sheetsMap(doc).observeDeep(this.handler);
    sheetOrder(doc).observe(this.orderHandler);
  }

  private createEngine() {
    return this.module.HyperFormula.buildEmpty({
      licenseKey: "gpl-v3",
      maxColumns: 400,
      maxRows: 40_000,
      useArrayArithmetic: true,
    });
  }

  private rebuild() {
    this.hf?.destroy();
    const hf = this.createEngine();
    this.ids.clear();
    const sheets = listSheets(this.doc);
    hf.suspendEvaluation();
    for (const sheet of sheets) {
      const name = String(sheet.map.get("name") ?? "Sheet");
      let added: string;
      try {
        added = hf.addSheet(name);
      } catch {
        added = hf.addSheet();
      }
      const hfId = hf.getSheetId(added);
      if (hfId === undefined) continue;
      this.ids.set(sheet.id, hfId);
      const content: RawCellContent[][] = [];
      sheet.cells.forEach((raw, key) => {
        const cell = parseCellKey(key);
        if (!cell) return;
        (content[cell.row] ??= [])[cell.col] = engineInput(raw);
      });
      for (let row = 0; row < content.length; row += 1) content[row] ??= [];
      if (content.length) hf.setSheetContent(hfId, content);
    }
    hf.resumeEvaluation();
    this.hf = hf;
    this.version += 1;
  }

  private apply(events: Array<Y.YEvent<Y.AbstractType<unknown>>>) {
    const hf = this.hf;
    if (!hf || this.disposed) return;
    let structural = false;
    const writes: Array<{ col: number; row: number; sheet: number; value: RawCellContent }> = [];
    for (const event of events) {
      const path = event.path;
      if (path.length === 2 && path[1] === "cells") {
        const sheetId = String(path[0]);
        const hfId = this.ids.get(sheetId);
        const sheet = sheetsMap(this.doc).get(sheetId);
        if (hfId === undefined || !sheet) {
          structural = true;
          continue;
        }
        const cells = sheet.get("cells") as Y.Map<string>;
        event.changes.keys.forEach((_change, key) => {
          const cell = parseCellKey(key);
          if (!cell) return;
          const raw = cells.get(key);
          writes.push({ col: cell.col, row: cell.row, sheet: hfId, value: raw === undefined ? null : engineInput(raw) });
        });
      } else if (path.length === 2) {
        // styles or widths: no effect on values.
      } else if (path.length === 1) {
        // name, rows, cols, frozen on a sheet; only a rename matters.
        if ((event.changes.keys as Map<string, unknown>).has("name")) structural = true;
      } else {
        structural = true;
      }
    }
    if (structural) {
      this.rebuild();
    } else if (writes.length) {
      try {
        hf.batch(() => {
          for (const write of writes) {
            hf.setCellContents({ col: write.col, row: write.row, sheet: write.sheet }, write.value);
          }
        });
      } catch {
        this.rebuild();
      }
      this.version += 1;
    } else {
      return;
    }
    this.emit();
  }

  private emit() {
    for (const listener of this.listeners) listener();
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  value(sheetId: string, row: number, col: number, style?: CellStyle): EngineValue {
    const hfId = this.ids.get(sheetId);
    if (!this.hf || hfId === undefined) return { display: "", error: false, value: null };
    let value: unknown;
    try {
      value = this.hf.getCellValue({ col, row, sheet: hfId });
    } catch {
      return { display: "#ERROR!", error: true, value: null };
    }
    if (value instanceof this.module.DetailedCellError) {
      return { display: value.value, error: true, value: null };
    }
    return { display: formatCellValue(value, style?.format), error: false, value };
  }

  /** Computed values of a whole sheet, for export. */
  values(sheet: SheetHandle, rows: number, cols: number) {
    const result: unknown[][] = [];
    for (let row = 0; row < rows; row += 1) {
      const line: unknown[] = [];
      for (let col = 0; col < cols; col += 1) {
        const computed = this.value(sheet.id, row, col);
        line.push(computed.error ? computed.display : computed.value);
      }
      result.push(line);
    }
    return result;
  }

  destroy() {
    this.disposed = true;
    sheetsMap(this.doc).unobserveDeep(this.handler);
    sheetOrder(this.doc).unobserve(this.orderHandler);
    this.hf?.destroy();
    this.hf = null;
    this.listeners.clear();
  }
}

const engines = new WeakMap<Y.Doc, { engine: SheetEngine; refs: number }>();

/** One engine per sheet document, shared by the grid and the card thumbnail. */
export async function acquireSheetEngine(doc: Y.Doc) {
  const hyperFormula = await loadHyperFormula();
  let entry = engines.get(doc);
  if (!entry) {
    entry = { engine: new SheetEngine(hyperFormula, doc), refs: 0 };
    engines.set(doc, entry);
  }
  entry.refs += 1;
  return entry.engine;
}

export function releaseSheetEngine(doc: Y.Doc) {
  const entry = engines.get(doc);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    entry.engine.destroy();
    engines.delete(doc);
  }
}
