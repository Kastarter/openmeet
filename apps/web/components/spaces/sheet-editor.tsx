"use client";

import { Button, DropdownMenu, Skeleton, Tooltip, cn, toast } from "@openmeet/ui";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  MessageSquarePlus,
  PaintBucket,
  Pin,
  Plus,
  Redo2,
  Rows3,
  Sparkles,
  Strikethrough,
  Type,
  Underline,
  Undo2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import * as Y from "yjs";

import type { CellAnchor } from "@/lib/spaces/anchors";
import {
  addSheet,
  type CellFormat,
  type CellStyle,
  cellAddress,
  cellKey,
  clampInt,
  columnName,
  DEFAULT_COL_WIDTH,
  editSheetStructure,
  type SheetAxis,
  listSheets,
  MAX_COL_WIDTH,
  mergeCellStyle,
  MIN_COL_WIDTH,
  parseCellAddress,
  parseDelimited,
  removeSheet,
  sanitizeSheetName,
  setCellInput,
  SHEET_LIMITS,
  type SheetHandle,
  sheetSize,
  shiftFormula,
  toTsv,
  uniqueSheetName,
} from "@/lib/spaces/sheet-model";
import type { SheetSuggestion } from "@/lib/spaces/suggestions";

import { useAwarenessStates, useItemDoc, useYjsVersion, type PresenceUser } from "./collab";
import { downloadExport, ExportMenu } from "./export-menu";
import type { BodyProps } from "./card-body";
import {
  askAi,
  askAiToRevise,
  shareSelection,
  SuggestionBar,
  useResolutionNotices,
  useSuggestionReview,
  useSuggestions,
} from "./suggestion-bar";
import { useSheetEngine } from "./thumbnails";

/**
 * The Space spreadsheet: a virtualized grid we render ourselves on top of the
 * shared Yjs sheet document (lib/spaces/sheet-model.ts) and HyperFormula
 * (lib/spaces/sheet-engine.ts). Multi-sheet tabs, formulas, basic formatting,
 * column resize, range copy/paste (TSV, formulas re-based), a frozen header
 * row, collaborators' selections in their colour, and cell comments.
 */

const ROW_HEIGHT = 28;
const HEADER_HEIGHT = 28;
const ROW_HEADER_WIDTH = 48;
const OVERSCAN = 4;
const CLIPBOARD_TYPE = "web application/x-openmeet-sheet";
const CLIPBOARD_FALLBACK = "text/x-openmeet-sheet";

interface CellPoint {
  col: number;
  row: number;
}

interface Selection {
  active: CellPoint;
  anchor: CellPoint;
}

interface SheetPresence {
  sheetSel?: { col: number; c1: number; c2: number; r1: number; r2: number; row: number; sheetId: string } | null;
  user?: PresenceUser;
}

function rangeOf(selection: Selection) {
  return {
    c1: Math.min(selection.active.col, selection.anchor.col),
    c2: Math.max(selection.active.col, selection.anchor.col),
    r1: Math.min(selection.active.row, selection.anchor.row),
    r2: Math.max(selection.active.row, selection.anchor.row),
  };
}

const TEXT_COLORS = ["", "#111827", "#D92D33", "#E5484D", "#F76B15", "#AB6400", "#30A46C", "#0090FF", "#3E63DD", "#8E4EC6"];
const FILL_COLORS = ["", "#FDE8E8", "#FFEDD5", "#FEF9C3", "#DCFCE7", "#DBEAFE", "#EDE9FE", "#FCE7F3", "#F3F4F6", "#E5E7EB"];

export function SheetEditor(props: BodyProps & { docName: string }) {
  const entry = useItemDoc(props.docName);
  if (!entry || !entry.synced) {
    return (
      <div className="w-full space-y-2 p-6">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  return <SheetEditorInner {...props} doc={entry.doc} key={props.docName} provider={entry.provider} />;
}

function useColumnLayout(sheet: SheetHandle, cols: number) {
  useYjsVersion(sheet.widths);
  const widths: number[] = [];
  const offsets: number[] = [0];
  for (let col = 0; col < cols; col += 1) {
    const width = clampInt(Number(sheet.widths.get(String(col)) ?? DEFAULT_COL_WIDTH), MIN_COL_WIDTH, MAX_COL_WIDTH);
    widths.push(width);
    offsets.push(offsets[col] + width);
  }
  return { offsets, total: offsets[cols], widths };
}

function findCol(offsets: number[], x: number) {
  let low = 0;
  let high = offsets.length - 2;
  while (low < high) {
    const middle = Math.floor((low + high + 1) / 2);
    if (offsets[middle] <= x) low = middle;
    else high = middle - 1;
  }
  return Math.max(0, low);
}

function SheetEditorInner({
  canEdit,
  comments,
  doc,
  entered,
  headerSlot,
  item,
  me,
  provider,
  setThreadLabeler,
  target,
  variant,
}: BodyProps & { doc: Y.Doc; provider: HocuspocusProvider }) {
  const engine = useSheetEngine(doc);
  // Undo and redo are per person: only this tab's own edits (remote updates
  // and accepted AI suggestions come from other origins).
  const undoManagerRef = useRef<Y.UndoManager | null>(null);
  useEffect(() => {
    const manager = new Y.UndoManager([doc.getMap("sheets"), doc.getArray("sheetOrder")], { captureTimeout: 500 });
    undoManagerRef.current = manager;
    return () => {
      undoManagerRef.current = null;
      manager.destroy();
    };
  }, [doc]);
  const orderVersion = useYjsVersion(doc.getArray("sheetOrder"));
  const sheetsVersion = useYjsVersion(doc.getMap("sheets"));
  const sheets = useMemo(
    () => listSheets(doc),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [doc, orderVersion, sheetsVersion],
  );
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null);
  const sheet = sheets.find((entry) => entry.id === activeSheetId) ?? sheets[0] ?? null;
  const allSuggestions = useSuggestions(doc);
  useResolutionNotices(allSuggestions, me.id);
  const suggestions = allSuggestions.filter(
    (suggestion): suggestion is SheetSuggestion => suggestion.kind === "sheet" && suggestion.status === "pending",
  );
  const { busy, review } = useSuggestionReview(target, item.id);
  const suggestedCells = useMemo(() => {
    const map = new Map<string, string>();
    const first = suggestions[0];
    if (!first || first.sheetId !== sheet?.id) return map;
    for (const cell of first.cells) {
      const point = parseCellAddress(cell.address);
      if (point) map.set(cellKey(point.row, point.col), cell.value);
    }
    return map;
  }, [sheet?.id, suggestions]);

  // Follow a cell comment to its tab.
  const activeThread = comments.threads.find((thread) => thread.id === comments.activeThreadId);
  const threadSheetId = activeThread?.anchor.kind === "cell" ? activeThread.anchor.sheetId : null;
  const [lastThread, setLastThread] = useState<string | null>(null);
  const currentThread = activeThread?.id ?? null;
  if (lastThread !== currentThread) {
    setLastThread(currentThread);
    if (threadSheetId) setActiveSheetId(threadSheetId);
  }

  useEffect(() => {
    const names = new Map(sheets.map((entry) => [entry.id, String(entry.map.get("name") ?? "Sheet")]));
    setThreadLabeler?.((thread) =>
      thread.anchor.kind === "cell"
        ? `${cellAddress(thread.anchor.row, thread.anchor.col)}${names.size > 1 ? ` · ${names.get(thread.anchor.sheetId) ?? ""}` : ""}`
        : undefined,
    );
    return () => setThreadLabeler?.(null);
  }, [setThreadLabeler, sheets]);

  const exportMenu = headerSlot
    ? createPortal(
        <ExportMenu
          formats={[
            { format: "xlsx", label: "Excel (.xlsx)" },
            { format: "csv", label: "CSV, this tab" },
          ]}
          onExport={(format) => downloadExport(target, item.id, format, sheet ? { sheetId: sheet.id } : {})}
        />,
        headerSlot,
      )
    : null;

  if (!sheet) {
    return (
      <div className="flex w-full items-center justify-center p-10 text-sm text-muted-foreground">
        {exportMenu}
        This sheet has no tabs.
      </div>
    );
  }

  return (
    <div className="flex size-full min-w-0 flex-col" data-testid="space-sheet">
      {exportMenu}
      <SheetGrid
        canEdit={canEdit}
        chrome={variant === "full" || entered}
        comments={comments}
        doc={doc}
        engine={engine}
        itemId={item.id}
        key={sheet.id}
        provider={provider}
        sheet={sheet}
        suggestedCells={suggestedCells}
        undoManagerRef={undoManagerRef}
      />
      <SuggestionBar
        busy={busy}
        canEdit={canEdit}
        kind="sheet"
        onAsk={(suggestion) => askAiToRevise(item.id, { id: suggestion.id, summary: suggestion.summary })}
        onReview={(action, ids) => void review(action, ids)}
        suggestions={suggestions}
      />
      <SheetTabs
        activeId={sheet.id}
        canEdit={canEdit}
        doc={doc}
        onSelect={setActiveSheetId}
        sheets={sheets}
      />
    </div>
  );
}

function SheetTabs({
  activeId,
  canEdit,
  doc,
  onSelect,
  sheets,
}: {
  activeId: string;
  canEdit: boolean;
  doc: Y.Doc;
  onSelect: (id: string) => void;
  sheets: SheetHandle[];
}) {
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const commitRename = (sheet: SheetHandle) => {
    const name = sanitizeSheetName(draft);
    setRenaming(null);
    if (!name || name === sheet.map.get("name")) return;
    const others = sheets.filter((entry) => entry.id !== sheet.id).map((entry) => String(entry.map.get("name")).toLowerCase());
    if (others.includes(name.toLowerCase())) {
      toast.error("Another tab already has that name.");
      return;
    }
    sheet.map.set("name", name);
  };
  return (
    <div className="flex h-10 shrink-0 items-center gap-1 overflow-x-auto border-t border-border bg-surface-1 px-2 dark:bg-black/20" role="tablist">
      {sheets.map((sheet) => {
        const name = String(sheet.map.get("name") ?? "Sheet");
        const active = sheet.id === activeId;
        if (renaming === sheet.id) {
          return (
            <input
              aria-label="Tab name"
              autoFocus
              className="h-7 w-32 rounded-md border border-ring bg-background px-2 text-xs outline-none"
              data-space-keep-escape=""
              key={sheet.id}
              maxLength={60}
              onBlur={() => commitRename(sheet)}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") commitRename(sheet);
                if (event.key === "Escape") {
                  event.preventDefault();
                  setRenaming(null);
                }
              }}
              value={draft}
            />
          );
        }
        const tab = (
          <button
            aria-selected={active}
            className={cn(
              "h-7 shrink-0 rounded-md px-3 text-xs font-medium transition-colors",
              active ? "bg-dialog text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
            data-testid="space-sheet-tab"
            key={sheet.id}
            onClick={() => onSelect(sheet.id)}
            onDoubleClick={() => {
              if (!canEdit) return;
              setDraft(name);
              setRenaming(sheet.id);
            }}
            role="tab"
            type="button"
          >
            {name}
          </button>
        );
        if (!canEdit || !active) return tab;
        return (
          <DropdownMenu.Simple key={sheet.id} trigger={tab}>
            <DropdownMenu.Popup align="start" className="min-w-40 bg-dialog" side="top">
              <DropdownMenu.Items>
                <DropdownMenu.Item
                  onClick={() => {
                    setDraft(name);
                    setRenaming(sheet.id);
                  }}
                >
                  Rename
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  disabled={sheets.length <= 1}
                  onClick={() => {
                    const index = sheets.findIndex((entry) => entry.id === sheet.id);
                    removeSheet(doc, sheet.id);
                    const next = sheets[index + 1] ?? sheets[index - 1];
                    if (next) onSelect(next.id);
                  }}
                  variant="destructive"
                >
                  Delete tab
                </DropdownMenu.Item>
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
        );
      })}
      {canEdit && sheets.length < SHEET_LIMITS.sheets ? (
        <Tooltip
          content="Add tab"
          position="top"
          trigger={
            <button
              aria-label="Add tab"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              data-testid="space-sheet-add-tab"
              onClick={() => {
                const created = addSheet(doc, { name: uniqueSheetName(doc, `Sheet ${sheets.length + 1}`) });
                onSelect(created.id);
              }}
              type="button"
            >
              <Plus className="size-4" />
            </button>
          }
        />
      ) : null}
    </div>
  );
}

function ColorMenu({
  colors,
  icon,
  label,
  onPick,
}: {
  colors: string[];
  icon: React.ReactNode;
  label: string;
  onPick: (color: string) => void;
}) {
  return (
    <DropdownMenu.Simple
      trigger={
        <button
          aria-label={label}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-foreground hover:bg-accent hover:text-foreground"
          type="button"
        >
          {icon}
        </button>
      }
    >
      <DropdownMenu.Popup align="start" className="bg-dialog p-2">
        <div className="grid grid-cols-5 gap-1.5">
          {colors.map((color) => (
            <DropdownMenu.Item
              aria-label={color ? color : "None"}
              className="size-7 rounded-md border border-border p-0"
              key={color || "none"}
              onClick={() => onPick(color)}
            >
              <span
                className={cn("block size-full rounded-[5px]", !color && "bg-[linear-gradient(135deg,transparent_45%,var(--destructive)_45%,var(--destructive)_55%,transparent_55%)]")}
                style={color ? { backgroundColor: color } : undefined}
              />
            </DropdownMenu.Item>
          ))}
        </div>
      </DropdownMenu.Popup>
    </DropdownMenu.Simple>
  );
}

function FormatButton({
  active,
  children,
  label,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip
      content={label}
      position="bottom"
      trigger={
        <button
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-foreground hover:bg-accent hover:text-foreground",
            active && "bg-soft-primary text-soft-primary-foreground hover:bg-soft-primary",
          )}
          onClick={onClick}
          onMouseDown={(event) => event.preventDefault()}
          type="button"
        >
          {children}
        </button>
      }
    />
  );
}

function SheetGrid({
  canEdit,
  chrome,
  comments,
  doc,
  engine,
  itemId,
  provider,
  sheet,
  suggestedCells,
  undoManagerRef,
}: {
  undoManagerRef: RefObject<Y.UndoManager | null>;
  /** Cells OpenMeet AI suggests changing (cell key -> new value). */
  suggestedCells: Map<string, string>;
  canEdit: boolean;
  /** Formatting and formula bars: in full screen, or once you are inside the card. */
  chrome: boolean;
  comments: BodyProps["comments"];
  itemId: string;
  doc: Y.Doc;
  engine: ReturnType<typeof useSheetEngine>;
  provider: HocuspocusProvider;
  sheet: SheetHandle;
}) {
  useYjsVersion(sheet.cells);
  useYjsVersion(sheet.styles);
  useYjsVersion(sheet.map);
  const { cols, frozen, rows } = sheetSize(sheet);
  const layout = useColumnLayout(sheet, cols);
  const scrollRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLTextAreaElement>(null);
  const [viewport, setViewport] = useState({ height: 600, left: 0, top: 0, width: 900 });
  const [selection, setSelection] = useState<Selection>({ active: { col: 0, row: 0 }, anchor: { col: 0, row: 0 } });
  const [editing, setEditing] = useState<{ value: string; via: "cell" | "bar" } | null>(null);
  const draggingRef = useRef(false);
  // Column where a run of Tabs started: Enter goes back to it on the next row.
  const tabStartRef = useRef<number | null>(null);
  // Typing a formula, a click on a cell inserts its reference (a drag, a range);
  // another click replaces the reference just inserted.
  const cellInputRef = useRef<HTMLInputElement>(null);
  const formulaInputRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<{ anchor: CellPoint; end: number; start: number } | null>(null);
  const pickingRef = useRef(false);
  const pendingCaretRef = useRef<number | null>(null);
  const [pickRange, setPickRange] = useState<{ c1: number; c2: number; r1: number; r2: number } | null>(null);
  const range = rangeOf(selection);
  const activeKey = cellKey(selection.active.row, selection.active.col);
  const activeRaw = sheet.cells.get(activeKey) ?? "";
  const activeStyle = (sheet.styles.get(activeKey) ?? {}) as CellStyle;

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const update = () =>
      setViewport({ height: element.clientHeight, left: element.scrollLeft, top: element.scrollTop, width: element.clientWidth });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  // OpenMeet AI's prompt box shows a selected range of cells.
  const multiCell = range.r1 !== range.r2 || range.c1 !== range.c2;
  const rangeLabel = multiCell ? `${cellAddress(range.r1, range.c1)}:${cellAddress(range.r2, range.c2)}` : null;
  useEffect(() => {
    shareSelection(itemId, rangeLabel ? { kind: "cells", label: `${rangeLabel} selected`, range: rangeLabel, sheetId: sheet.id } : null);
  }, [itemId, rangeLabel, sheet.id]);

  // Share my selection so others see it in my colour, only while I am in the
  // sheet: a card that is merely on screen has no cursor.
  useEffect(() => {
    provider.setAwarenessField(
      "sheetSel",
      chrome ? { col: selection.active.col, row: selection.active.row, sheetId: sheet.id, ...range } : null,
    );
  }, [chrome, provider, range.c1, range.c2, range.r1, range.r2, selection.active.col, selection.active.row, sheet.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => provider.setAwarenessField("sheetSel", null), [provider]);
  const remote = useAwarenessStates<SheetPresence>(provider);

  // Comments on cells.
  const commentCells = useMemo(() => {
    const map = new Map<string, { active: boolean; id: string; resolved: boolean }>();
    for (const thread of comments.visibleThreads) {
      if (thread.anchor.kind !== "cell" || thread.anchor.sheetId !== sheet.id) continue;
      map.set(cellKey(thread.anchor.row, thread.anchor.col), {
        active: thread.id === comments.activeThreadId,
        id: thread.id,
        resolved: Boolean(thread.resolvedAt),
      });
    }
    return map;
  }, [comments.activeThreadId, comments.visibleThreads, sheet.id]);

  // A remote reply may rebuild the anchor object. Only a change of selected
  // thread should move the local cursor away from a cell being edited.
  const activeThread = comments.threads.find((thread) => thread.id === comments.activeThreadId);
  const [focusedThread, setFocusedThread] = useState<string | null>(null);
  const threadId = activeThread?.id ?? null;
  if (focusedThread !== threadId) {
    setFocusedThread(threadId);
    const anchor = activeThread?.anchor;
    if (anchor?.kind === "cell" && anchor.sheetId === sheet.id) {
      const point = { col: anchor.col, row: anchor.row };
      setSelection({ active: point, anchor: point });
    }
  }

  const frozenHeight = frozen ? ROW_HEIGHT : 0;
  const bodyTop = HEADER_HEIGHT + frozenHeight;

  const ensureVisible = useCallback(
    (point: CellPoint) => {
      const element = scrollRef.current;
      if (!element) return;
      const x = ROW_HEADER_WIDTH + layout.offsets[point.col];
      const width = layout.widths[point.col] ?? DEFAULT_COL_WIDTH;
      if (x < element.scrollLeft + ROW_HEADER_WIDTH) element.scrollLeft = x - ROW_HEADER_WIDTH;
      else if (x + width > element.scrollLeft + element.clientWidth) element.scrollLeft = x + width - element.clientWidth;
      if (frozen && point.row === 0) return;
      const y = HEADER_HEIGHT + point.row * ROW_HEIGHT;
      if (y < element.scrollTop + bodyTop) element.scrollTop = Math.max(0, y - bodyTop);
      else if (y + ROW_HEIGHT > element.scrollTop + element.clientHeight) element.scrollTop = y + ROW_HEIGHT - element.clientHeight;
    },
    [bodyTop, frozen, layout.offsets, layout.widths],
  );

  const moveTo = useCallback(
    (point: CellPoint, extend = false) => {
      const next = { col: clampInt(point.col, 0, cols - 1), row: clampInt(point.row, 0, rows - 1) };
      setSelection((current) => ({ active: next, anchor: extend ? current.anchor : next }));
      ensureVisible(next);
    },
    [cols, ensureVisible, rows],
  );

  const focusGrid = () => focusRef.current?.focus({ preventScroll: true });

  const growTo = useCallback(
    (row: number, col: number) => {
      if (row >= rows) sheet.map.set("rows", Math.min(SHEET_LIMITS.rows, row + 20));
      if (col >= cols) sheet.map.set("cols", Math.min(SHEET_LIMITS.cols, col + 1));
    },
    [cols, rows, sheet.map],
  );

  const commitEdit = useCallback(
    (move: "down" | "right" | "none" | "up" | "left" = "down") => {
      if (!editing) return;
      if (canEdit) {
        doc.transact(() => setCellInput(sheet, selection.active.row, selection.active.col, editing.value));
      }
      setEditing(null);
      pickRef.current = null;
      setPickRange(null);
      const { col, row } = selection.active;
      const tabStart = tabStartRef.current;
      if (move === "right" || move === "left") tabStartRef.current = tabStart ?? col;
      else if (move !== "none") tabStartRef.current = null;
      if (move === "down") moveTo({ col: tabStart ?? col, row: row + 1 });
      if (move === "up") moveTo({ col, row: row - 1 });
      if (move === "right") moveTo({ col: col + 1, row });
      if (move === "left") moveTo({ col: col - 1, row });
      focusGrid();
    },
    [canEdit, doc, editing, moveTo, selection.active, sheet],
  );

  const applyStyle = (patch: Partial<CellStyle>) => {
    if (!canEdit) return;
    doc.transact(() => {
      for (let row = range.r1; row <= range.r2; row += 1) {
        for (let col = range.c1; col <= range.c2; col += 1) mergeCellStyle(sheet, row, col, patch);
      }
    });
  };
  const toggleStyle = (name: "bold" | "italic" | "underline" | "strike") => applyStyle({ [name]: !activeStyle[name] });

  const clearRange = () => {
    if (!canEdit) return;
    doc.transact(() => {
      for (let row = range.r1; row <= range.r2; row += 1) {
        for (let col = range.c1; col <= range.c2; col += 1) setCellInput(sheet, row, col, "");
      }
    });
  };

  const startComment = (at: CellPoint = selection.active) => {
    const anchor: CellAnchor = { col: at.col, kind: "cell", row: at.row, sheetId: sheet.id };
    const existing = commentCells.get(cellKey(at.row, at.col));
    if (existing) {
      comments.setActiveThreadId(existing.id);
      return;
    }
    comments.setActiveThreadId(null);
    comments.setDraft({ anchor, label: cellAddress(anchor.row, anchor.col) });
  };

  // ---- Rows and columns -----------------------------------------------------
  const rowCount = range.r2 - range.r1 + 1;
  const colCount = range.c2 - range.c1 + 1;
  const wholeColumns = range.r1 === 0 && range.r2 === rows - 1;
  const wholeRows = range.c1 === 0 && range.c2 === cols - 1;
  const changeStructure = (axis: SheetAxis, at: number, count: number) => {
    if (!canEdit) return;
    undoManagerRef.current?.stopCapturing();
    const applied = editSheetStructure(doc, sheet, { at, axis, count });
    undoManagerRef.current?.stopCapturing();
    if (!applied) return;
    // Keep the selection on the same rows or columns it was on.
    const shift = (index: number) => (applied.count > 0 ? (index >= at ? index + applied.count : index) : Math.min(index, at));
    setSelection((current) => {
      const move = (point: CellPoint) =>
        axis === "row" ? { ...point, row: clampInt(shift(point.row), 0, Math.max(0, rows + applied.count - 1)) } : { ...point, col: clampInt(shift(point.col), 0, Math.max(0, cols + applied.count - 1)) };
      return applied.count > 0 || (axis === "row" ? !wholeColumns : !wholeRows)
        ? { active: move(current.active), anchor: move(current.anchor) }
        : current;
    });
    focusGrid();
  };
  const plural = (count: number, one: string, many: string) => (count === 1 ? one : `${count} ${many}`);

  const undo = (redo = false) => {
    const undoManager = undoManagerRef.current;
    if (!canEdit || !undoManager) return;
    if (redo) undoManager.redo();
    else undoManager.undo();
  };

  // ---- Clipboard ----------------------------------------------------------
  const handleCopy = (event: React.ClipboardEvent, cut = false) => {
    if (editing) return;
    event.preventDefault();
    const raw: string[][] = [];
    const shown: string[][] = [];
    for (let row = range.r1; row <= range.r2; row += 1) {
      const rawLine: string[] = [];
      const shownLine: string[] = [];
      for (let col = range.c1; col <= range.c2; col += 1) {
        const input = sheet.cells.get(cellKey(row, col)) ?? "";
        rawLine.push(input);
        shownLine.push(input && engine ? engine.value(sheet.id, row, col).display : input);
      }
      raw.push(rawLine);
      shown.push(shownLine);
    }
    event.clipboardData.setData("text/plain", toTsv(shown));
    const payload = JSON.stringify({ col: range.c1, raw, row: range.r1 });
    try {
      event.clipboardData.setData(CLIPBOARD_TYPE, payload);
    } catch {
      // Older browsers reject custom "web " types.
    }
    event.clipboardData.setData(CLIPBOARD_FALLBACK, payload);
    if (cut) clearRange();
  };

  const handlePaste = (event: React.ClipboardEvent) => {
    if (editing || !canEdit) return;
    event.preventDefault();
    let grid: string[][] = [];
    let source: { col: number; row: number } | null = null;
    const custom = event.clipboardData.getData(CLIPBOARD_TYPE) || event.clipboardData.getData(CLIPBOARD_FALLBACK);
    if (custom) {
      try {
        const parsed = JSON.parse(custom) as { col: number; raw: string[][]; row: number };
        grid = parsed.raw;
        source = { col: parsed.col, row: parsed.row };
      } catch {
        grid = [];
      }
    }
    if (!grid.length) {
      const text = event.clipboardData.getData("text/plain");
      if (!text) return;
      grid = parseDelimited(text.replace(/\n$/, ""), text.includes("\t") ? "\t" : ",");
    }
    const height = grid.length;
    const width = Math.max(...grid.map((line) => line.length));
    // A single copied cell fills the whole selected range.
    const fill = height === 1 && width === 1 && (range.r2 > range.r1 || range.c2 > range.c1);
    const r2 = fill ? range.r2 : Math.min(SHEET_LIMITS.rows - 1, range.r1 + height - 1);
    const c2 = fill ? range.c2 : Math.min(SHEET_LIMITS.cols - 1, range.c1 + width - 1);
    doc.transact(() => {
      growTo(r2, c2);
      for (let row = range.r1; row <= r2; row += 1) {
        for (let col = range.c1; col <= c2; col += 1) {
          const sourceRow = fill ? 0 : row - range.r1;
          const sourceCol = fill ? 0 : col - range.c1;
          let value = grid[sourceRow]?.[sourceCol] ?? "";
          if (source && value.startsWith("=")) {
            value = shiftFormula(value, row - (source.row + sourceRow), col - (source.col + sourceCol));
          }
          setCellInput(sheet, row, col, value);
        }
      }
    });
    setSelection({ active: { col: range.c1, row: range.r1 }, anchor: { col: c2, row: r2 } });
  };

  // ---- Keyboard -------------------------------------------------------------
  /** Last column (in a row) or last row and column with something in them. */
  const lastUsed = (inRow: number | null) => {
    let lastRow = 0;
    let lastCol = 0;
    sheet.cells.forEach((value, key) => {
      const [cellRow, cellCol] = key.split(",").map(Number);
      if (!value || (inRow !== null && cellRow !== inRow)) return;
      lastRow = Math.max(lastRow, cellRow);
      lastCol = Math.max(lastCol, cellCol);
    });
    return { col: lastCol, row: lastRow };
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    const { col, row } = selection.active;
    // Moving around ends a run of Tabs; typing into the next cell does not.
    if (/^(Arrow|Home|End|Page|Escape)/.test(event.key)) tabStartRef.current = null;
    if (event.key === "Home") {
      event.preventDefault();
      moveTo(mod ? { col: 0, row: 0 } : { col: 0, row }, event.shiftKey);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      moveTo(mod ? lastUsed(null) : { col: lastUsed(row).col, row }, event.shiftKey);
      return;
    }
    if (mod && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === "b") {
        event.preventDefault();
        toggleStyle("bold");
      } else if (key === "i") {
        event.preventDefault();
        toggleStyle("italic");
      } else if (key === "u") {
        event.preventDefault();
        toggleStyle("underline");
      } else if (key === "a") {
        event.preventDefault();
        setSelection({ active: { col: 0, row: 0 }, anchor: { col: cols - 1, row: rows - 1 } });
      } else if (key === "z") {
        event.preventDefault();
        undo(event.shiftKey);
      } else if (key === "y") {
        event.preventDefault();
        undo(true);
      }
      return;
    }
    if (mod && event.altKey && event.code === "KeyM") {
      event.preventDefault();
      startComment();
      return;
    }
    const moves: Record<string, CellPoint> = {
      ArrowDown: { col, row: row + 1 },
      ArrowLeft: { col: col - 1, row },
      ArrowRight: { col: col + 1, row },
      ArrowUp: { col, row: row - 1 },
    };
    if (moves[event.key]) {
      event.preventDefault();
      moveTo(moves[event.key], event.shiftKey);
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      tabStartRef.current = tabStartRef.current ?? col;
      moveTo({ col: col + (event.shiftKey ? -1 : 1), row });
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (canEdit && !event.shiftKey && tabStartRef.current === null) setEditing({ value: activeRaw, via: "cell" });
      else {
        const start = tabStartRef.current;
        tabStartRef.current = null;
        moveTo({ col: start ?? col, row: row + (event.shiftKey ? -1 : 1) });
      }
      return;
    }
    if (event.key === "F2" && canEdit) {
      event.preventDefault();
      setEditing({ value: activeRaw, via: "cell" });
      return;
    }
    if ((event.key === "Delete" || event.key === "Backspace") && canEdit) {
      event.preventDefault();
      clearRange();
      return;
    }
    if (event.key === "Escape") {
      if (range.r1 !== range.r2 || range.c1 !== range.c2) {
        event.preventDefault();
        setSelection({ active: selection.active, anchor: selection.active });
      }
      return;
    }
    if (canEdit && event.key.length === 1 && !event.altKey) {
      event.preventDefault();
      setEditing({ value: event.key, via: "cell" });
    }
  };

  // ---- Pointer --------------------------------------------------------------
  const pointFromEvent = (event: { clientX: number; clientY: number }): CellPoint | null => {
    const element = scrollRef.current;
    if (!element) return null;
    const box = element.getBoundingClientRect();
    // On the canvas the grid is scaled with the zoom; work in its own pixels.
    const scale = element.offsetWidth ? box.width / element.offsetWidth : 1;
    const x = (event.clientX - box.left) / scale - ROW_HEADER_WIDTH + element.scrollLeft;
    const localY = (event.clientY - box.top) / scale;
    if (x < 0 || localY < HEADER_HEIGHT) return null;
    const row = frozen && localY < bodyTop ? 0 : Math.floor((localY - bodyTop + element.scrollTop + frozenHeight) / ROW_HEIGHT);
    return { col: clampInt(findCol(layout.offsets, x), 0, cols - 1), row: clampInt(row, 0, rows - 1) };
  };

  const referenceText = (from: CellPoint, to: CellPoint) => {
    const r1 = Math.min(from.row, to.row);
    const r2 = Math.max(from.row, to.row);
    const c1 = Math.min(from.col, to.col);
    const c2 = Math.max(from.col, to.col);
    setPickRange({ c1, c2, r1, r2 });
    return r1 === r2 && c1 === c2 ? cellAddress(r1, c1) : `${cellAddress(r1, c1)}:${cellAddress(r2, c2)}`;
  };
  const placePickedReference = (to: CellPoint) => {
    const pick = pickRef.current;
    if (!pick) return;
    const text = referenceText(pick.anchor, to);
    const { end, start } = pick;
    pick.end = start + text.length;
    pendingCaretRef.current = pick.end;
    setEditing((current) => (current ? { ...current, value: current.value.slice(0, start) + text + current.value.slice(end) } : current));
  };
  // The caret goes after the reference in the same commit, before the next key.
  useLayoutEffect(() => {
    const caret = pendingCaretRef.current;
    if (caret === null) return;
    pendingCaretRef.current = null;
    const input = editing?.via === "bar" ? formulaInputRef.current : cellInputRef.current;
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(caret, caret);
  }, [editing]);
  /** True when the formula being typed is waiting for a reference at the caret. */
  const wantsReference = () => {
    if (!editing || !canEdit || !editing.value.startsWith("=")) return false;
    const input = editing.via === "bar" ? formulaInputRef.current : cellInputRef.current;
    const caret = input?.selectionStart ?? editing.value.length;
    if (pickRef.current) return caret === pickRef.current.end;
    return /[=(,+\-*/^&<>:;]\s*$/.test(editing.value.slice(0, caret));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest("[data-col-resize], input")) return;
    const point = pointFromEvent(event);
    if (!point) return;
    if (editing && wantsReference()) {
      event.preventDefault();
      const input = editing.via === "bar" ? formulaInputRef.current : cellInputRef.current;
      const caret = input?.selectionStart ?? editing.value.length;
      const start = pickRef.current?.start ?? caret;
      pickRef.current = { anchor: point, end: pickRef.current?.end ?? caret, start };
      placePickedReference(point);
      // Keep the caret in the formula (the mousedown would blur it and commit).
      pickingRef.current = true;
      draggingRef.current = true;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      return;
    }
    if (editing) commitEdit("none");
    tabStartRef.current = null;
    event.preventDefault();
    const thread = commentCells.get(cellKey(point.row, point.col));
    if (thread && !event.shiftKey) comments.setActiveThreadId(thread.id);
    setSelection((current) => ({ active: point, anchor: event.shiftKey ? current.anchor : point }));
    draggingRef.current = true;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    focusGrid();
  };
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const point = pointFromEvent(event);
    if (!point) return;
    if (pickingRef.current) placePickedReference(point);
    else setSelection((current) => ({ active: point, anchor: current.anchor }));
  };
  const handlePointerUp = () => {
    draggingRef.current = false;
    pickingRef.current = false;
  };

  /** Click a column or row header to select all of it (shift extends). */
  const selectHeader = (axis: SheetAxis, index: number, event: ReactPointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (editing) commitEdit("none");
    setSelection((current) => {
      if (axis === "col") {
        const from = event.shiftKey ? current.anchor.col : index;
        return { active: { col: index, row: 0 }, anchor: { col: from, row: rows - 1 } };
      }
      const from = event.shiftKey ? current.anchor.row : index;
      return { active: { col: 0, row: index }, anchor: { col: cols - 1, row: from } };
    });
    focusGrid();
  };

  // The canvas comment tool clicked a cell of this card.
  const commentAtRef = useRef<(clientX: number, clientY: number) => void>(() => undefined);
  useEffect(() => {
    commentAtRef.current = (clientX, clientY) => {
      const point = pointFromEvent({ clientX, clientY });
      if (!point) return;
      setSelection({ active: point, anchor: point });
      startComment(point);
    };
  });
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ clientX: number; clientY: number; itemId: string }>).detail;
      if (detail.itemId === itemId) commentAtRef.current(detail.clientX, detail.clientY);
    };
    window.addEventListener("space:comment-at", handler);
    return () => window.removeEventListener("space:comment-at", handler);
  }, [itemId]);

  // Column resize.
  const startResize = (col: number, event: ReactPointerEvent) => {
    if (!canEdit) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startWidth = layout.widths[col];
    const grid = scrollRef.current;
    const scale = grid?.offsetWidth ? grid.getBoundingClientRect().width / grid.offsetWidth : 1;
    const move = (moveEvent: PointerEvent) => {
      const width = clampInt(startWidth + (moveEvent.clientX - startX) / scale, MIN_COL_WIDTH, MAX_COL_WIDTH);
      sheet.widths.set(String(col), width);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // ---- Visible window -------------------------------------------------------
  // The scroller holds the cells at their content positions; headers and the
  // frozen row are overlays placed from the scroll offsets.
  const firstCol = Math.max(0, findCol(layout.offsets, viewport.left) - 1);
  const lastCol = Math.min(cols - 1, findCol(layout.offsets, viewport.left + viewport.width) + 1);
  const firstRow = Math.max(0, Math.floor(viewport.top / ROW_HEIGHT) - OVERSCAN);
  const lastRow = Math.min(rows - 1, Math.ceil((viewport.top + viewport.height) / ROW_HEIGHT) + OVERSCAN);
  const visibleCols: number[] = [];
  for (let col = firstCol; col <= lastCol; col += 1) visibleCols.push(col);
  const bodyRows: number[] = [];
  for (let row = firstRow; row <= lastRow; row += 1) bodyRows.push(row);

  const cellBox = (row: number, col: number) => ({
    height: ROW_HEIGHT,
    left: ROW_HEADER_WIDTH + layout.offsets[col],
    top: HEADER_HEIGHT + row * ROW_HEIGHT,
    width: layout.widths[col],
  });

  const renderCell = (row: number, col: number, frozenRow: boolean) => {
    const key = cellKey(row, col);
    const raw = sheet.cells.get(key) ?? "";
    const style = sheet.styles.get(key) as CellStyle | undefined;
    const computed = raw && engine ? engine.value(sheet.id, row, col, style) : null;
    const display = computed ? computed.display : raw.startsWith("=") ? "" : raw;
    const numeric = typeof computed?.value === "number";
    const box = cellBox(row, col);
    const comment = commentCells.get(key);
    const suggested = frozenRow ? undefined : suggestedCells.get(key);
    const selectedInFrozen = chrome && frozenRow && range.r1 === 0 && col >= range.c1 && col <= range.c2;
    return (
      <div
        className={cn(
          "absolute truncate border-b border-r border-border-subtle px-2 text-[13px] leading-[27px] text-foreground tabular-nums",
          frozenRow && "bg-dialog font-medium",
          selectedInFrozen && "bg-[color-mix(in_srgb,var(--primary)_10%,var(--dialog))]",
          computed?.error && "text-destructive",
          suggested !== undefined && "z-[1] outline-2 -outline-offset-2 outline-dashed outline-[#6E56CF]",
        )}
        data-suggested={suggested !== undefined ? "" : undefined}
        title={suggested !== undefined ? `OpenMeet AI suggests: ${suggested}` : undefined}
        data-cell={frozenRow ? undefined : cellAddress(row, col)}
        key={key}
        style={{
          backgroundColor: style?.bg,
          color: style?.color && !computed?.error ? style.color : undefined,
          fontStyle: style?.italic ? "italic" : undefined,
          fontWeight: style?.bold ? 650 : undefined,
          height: box.height,
          left: frozenRow ? box.left - viewport.left : box.left,
          textAlign: style?.align ?? (numeric ? "right" : "left"),
          textDecoration: [style?.underline ? "underline" : "", style?.strike ? "line-through" : ""].filter(Boolean).join(" ") || undefined,
          top: frozenRow ? 0 : box.top,
          width: box.width,
        }}
      >
        {suggested !== undefined && !display ? <span className="italic text-[#6E56CF]">{suggested}</span> : display}
        {comment ? (
          <span
            aria-label="Has comments"
            className={cn(
              "absolute right-0 top-0 size-0 border-l-[7px] border-t-[7px] border-l-transparent",
              comment.resolved ? "border-t-muted-foreground/50" : "border-t-[#f5b400]",
            )}
            data-testid="space-sheet-comment-marker"
            data-thread-id={comment.id}
          />
        ) : null}
      </div>
    );
  };

  const selectionBox = (() => {
    const top = cellBox(range.r1, range.c1);
    const bottom = cellBox(range.r2, range.c2);
    return { height: bottom.top + bottom.height - top.top, left: top.left, top: top.top, width: bottom.left + bottom.width - top.left };
  })();

  const remoteSelections = [...remote.entries()]
    .filter(([, state]) => state.user && state.sheetSel && state.sheetSel.sheetId === sheet.id)
    .map(([clientId, state]) => {
      const selected = state.sheetSel!;
      const top = cellBox(Math.min(selected.r1, rows - 1), Math.min(selected.c1, cols - 1));
      const bottom = cellBox(Math.min(selected.r2, rows - 1), Math.min(selected.c2, cols - 1));
      return {
        box: { height: bottom.top + bottom.height - top.top, left: top.left, top: top.top, width: bottom.left + bottom.width - top.left },
        clientId,
        user: state.user!,
      };
    });

  const totalWidth = ROW_HEADER_WIDTH + layout.total;
  const totalHeight = HEADER_HEIGHT + rows * ROW_HEIGHT;
  const editBox = cellBox(selection.active.row, selection.active.col);

  const formats: Array<{ format: CellFormat; label: string }> = [
    { format: "general", label: "Automatic" },
    { format: "number", label: "Number 1,000.00" },
    { format: "percent", label: "Percent 10%" },
    { format: "currency", label: "Currency $1,000.00" },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Toolbar */}
      {!chrome ? null : canEdit ? (
        <div className="flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-dialog px-2 py-1 [scrollbar-width:none]" role="toolbar">
          <FormatButton label="Undo" onClick={() => undo()}>
            <Undo2 className="size-4" />
          </FormatButton>
          <FormatButton label="Redo" onClick={() => undo(true)}>
            <Redo2 className="size-4" />
          </FormatButton>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <FormatButton active={activeStyle.bold} label="Bold" onClick={() => toggleStyle("bold")}>
            <Bold className="size-4" />
          </FormatButton>
          <FormatButton active={activeStyle.italic} label="Italic" onClick={() => toggleStyle("italic")}>
            <Italic className="size-4" />
          </FormatButton>
          <FormatButton active={activeStyle.underline} label="Underline" onClick={() => toggleStyle("underline")}>
            <Underline className="size-4" />
          </FormatButton>
          <FormatButton active={activeStyle.strike} label="Strikethrough" onClick={() => toggleStyle("strike")}>
            <Strikethrough className="size-4" />
          </FormatButton>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <ColorMenu colors={TEXT_COLORS} icon={<Type className="size-4" style={{ color: activeStyle.color }} />} label="Text colour" onPick={(color) => applyStyle({ color })} />
          <ColorMenu colors={FILL_COLORS} icon={<PaintBucket className="size-4" />} label="Fill colour" onPick={(bg) => applyStyle({ bg })} />
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <FormatButton active={activeStyle.align === "left"} label="Align left" onClick={() => applyStyle({ align: "left" })}>
            <AlignLeft className="size-4" />
          </FormatButton>
          <FormatButton active={activeStyle.align === "center"} label="Align centre" onClick={() => applyStyle({ align: "center" })}>
            <AlignCenter className="size-4" />
          </FormatButton>
          <FormatButton active={activeStyle.align === "right"} label="Align right" onClick={() => applyStyle({ align: "right" })}>
            <AlignRight className="size-4" />
          </FormatButton>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <DropdownMenu.Simple
            trigger={
              <button className="h-8 shrink-0 rounded-md px-2 text-xs font-medium text-secondary-foreground hover:bg-accent hover:text-foreground" type="button">
                {formats.find((entry) => entry.format === (activeStyle.format ?? "general"))?.label.split(" ")[0] ?? "Automatic"}
              </button>
            }
          >
            <DropdownMenu.Popup align="start" className="min-w-48 bg-dialog">
              <DropdownMenu.Items>
                {formats.map((entry) => (
                  <DropdownMenu.Item key={entry.format} onClick={() => applyStyle({ format: entry.format })}>
                    {entry.label}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
          <FormatButton active={frozen === 1} label={frozen ? "Unfreeze first row" : "Freeze first row"} onClick={() => sheet.map.set("frozen", frozen ? 0 : 1)}>
            <Pin className="size-4" />
          </FormatButton>
          <DropdownMenu.Simple
            trigger={
              <button
                aria-label="Rows and columns"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-secondary-foreground hover:bg-accent hover:text-foreground"
                data-testid="space-sheet-structure"
                type="button"
              >
                <Rows3 className="size-4" />
              </button>
            }
          >
            <DropdownMenu.Popup align="start" className="min-w-56 bg-dialog">
              <DropdownMenu.Items>
                {!wholeColumns ? (
                  <>
                    <DropdownMenu.Item onClick={() => changeStructure("row", range.r1, rowCount)}>
                      {`Insert ${plural(rowCount, "row", "rows")} above`}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item onClick={() => changeStructure("row", range.r2 + 1, rowCount)}>
                      {`Insert ${plural(rowCount, "row", "rows")} below`}
                    </DropdownMenu.Item>
                  </>
                ) : null}
                {!wholeRows ? (
                  <>
                    <DropdownMenu.Item onClick={() => changeStructure("col", range.c1, colCount)}>
                      {`Insert ${plural(colCount, "column", "columns")} left`}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item onClick={() => changeStructure("col", range.c2 + 1, colCount)}>
                      {`Insert ${plural(colCount, "column", "columns")} right`}
                    </DropdownMenu.Item>
                  </>
                ) : null}
                <DropdownMenu.Separator />
                {!wholeColumns || wholeRows ? (
                  <DropdownMenu.Item disabled={rowCount >= rows} onClick={() => changeStructure("row", range.r1, -rowCount)} variant="destructive">
                    {`Delete ${plural(rowCount, "row", "rows")} ${rowCount === 1 ? range.r1 + 1 : `${range.r1 + 1}–${range.r2 + 1}`}`}
                  </DropdownMenu.Item>
                ) : null}
                {!wholeRows || wholeColumns ? (
                  <DropdownMenu.Item disabled={colCount >= cols} onClick={() => changeStructure("col", range.c1, -colCount)} variant="destructive">
                    {`Delete ${plural(colCount, "column", "columns")} ${colCount === 1 ? columnName(range.c1) : `${columnName(range.c1)}–${columnName(range.c2)}`}`}
                  </DropdownMenu.Item>
                ) : null}
              </DropdownMenu.Items>
            </DropdownMenu.Popup>
          </DropdownMenu.Simple>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
          <FormatButton label="Comment on cell" onClick={() => startComment()}>
            <MessageSquarePlus className="size-4" />
          </FormatButton>
        </div>
      ) : (
        <div className="flex shrink-0 items-center gap-2 border-b border-border bg-dialog px-3 py-1.5 text-xs text-muted-foreground">
          <span className="flex-1">View only. Select a cell to comment on it.</span>
          <Button onClick={() => startComment()} size="xs" startIcon={<MessageSquarePlus className="size-3.5" />} variant="secondary" appearance="outline">
            Comment
          </Button>
        </div>
      )}

      {/* Formula bar */}
      <div className={cn("h-9 shrink-0 items-center border-b border-border bg-dialog text-sm", chrome ? "flex" : "hidden")}>
        <span className="w-16 shrink-0 border-r border-border px-2 text-center font-mono text-xs text-muted-foreground" data-testid="space-sheet-address">
          {cellAddress(selection.active.row, selection.active.col)}
        </span>
        <span className="px-2 text-xs italic text-muted-foreground">fx</span>
        <input
          aria-label="Cell contents"
          className="h-full min-w-0 flex-1 bg-transparent px-1 font-mono text-[13px] text-foreground outline-none read-only:text-muted-foreground"
          data-space-keep-escape=""
          data-testid="space-sheet-formula"
          onChange={(event) => {
            pickRef.current = null;
            setPickRange(null);
            setEditing({ value: event.target.value, via: "bar" });
          }}
          onFocus={() => {
            if (canEdit && !editing) setEditing({ value: activeRaw, via: "bar" });
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commitEdit("down");
            } else if (event.key === "Escape") {
              event.preventDefault();
              setEditing(null);
              pickRef.current = null;
              setPickRange(null);
              focusGrid();
            } else if (event.key === "Tab") {
              event.preventDefault();
              commitEdit("right");
            }
          }}
          readOnly={!canEdit}
          ref={formulaInputRef}
          value={editing ? editing.value : activeRaw}
        />
      </div>

      {/* Grid */}
      <div className="relative min-h-0 flex-1 overflow-hidden bg-dialog">
        <div
          className="absolute inset-0 select-none overflow-auto outline-none"
          data-canvas-scroll=""
          data-testid="space-sheet-grid"
          onDoubleClick={(event) => {
            if (!canEdit || editing || !pointFromEvent(event)) return;
            setEditing({ value: activeRaw, via: "cell" });
          }}
          onMouseDown={(event) => {
            if (pickingRef.current) event.preventDefault();
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          ref={scrollRef}
        >
          <textarea
            aria-label={`Sheet, cell ${cellAddress(selection.active.row, selection.active.col)}`}
            className="pointer-events-none fixed left-0 top-0 size-px resize-none opacity-0"
            data-space-keep-escape=""
            data-testid="space-sheet-focus"
            onChange={() => undefined}
            onCopy={(event) => handleCopy(event)}
            onCut={(event) => handleCopy(event, true)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            ref={focusRef}
            value=""
          />
          <div className="relative" style={{ height: totalHeight + 8, width: totalWidth }}>
            {bodyRows.map((row) => visibleCols.map((col) => renderCell(row, col, false)))}

            {remoteSelections.map(({ box, clientId, user }) => (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-[5] border-2"
                data-testid="space-sheet-remote-selection"
                key={clientId}
                style={{ ...box, backgroundColor: `${user.color}14`, borderColor: user.color }}
              >
                <span
                  className="absolute -top-[18px] left-[-2px] whitespace-nowrap rounded-t px-1 text-[10px] font-semibold leading-4 text-white"
                  style={{ backgroundColor: user.color }}
                >
                  {user.name}
                </span>
              </div>
            ))}

            {chrome ? (
              <div aria-hidden="true" className="pointer-events-none absolute z-[6] border-2 border-primary bg-primary/[0.06]" style={selectionBox} />
            ) : null}
            {editing && pickRange ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-[7] border-2 border-dashed border-[#0090FF] bg-[#0090FF]/[0.06]"
                data-testid="space-sheet-picked-reference"
                style={(() => {
                  const top = cellBox(pickRange.r1, pickRange.c1);
                  const bottom = cellBox(pickRange.r2, pickRange.c2);
                  return { height: bottom.top + bottom.height - top.top, left: top.left, top: top.top, width: bottom.left + bottom.width - top.left };
                })()}
              />
            ) : null}
            {rangeLabel && chrome && canEdit && !editing ? (
              <button
                className="absolute z-[12] inline-flex h-7 items-center gap-1 rounded-full border border-border bg-dialog px-2.5 text-xs font-medium text-foreground shadow-md hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                data-testid="space-sheet-ask-ai"
                onClick={() => askAi(itemId, { kind: "cells", label: `${rangeLabel} selected`, range: rangeLabel, sheetId: sheet.id })}
                onPointerDown={(event) => event.stopPropagation()}
                style={{ left: selectionBox.left + selectionBox.width - 8, top: selectionBox.top + selectionBox.height + 4 }}
                type="button"
              >
                <Sparkles className="size-3.5 text-primary" />
                Ask AI
              </button>
            ) : null}

            {editing && editing.via === "cell" ? (
              <input
                aria-label={`Edit ${cellAddress(selection.active.row, selection.active.col)}`}
                autoFocus
                className="absolute z-[11] border-2 border-primary bg-dialog px-[7px] text-[13px] text-foreground shadow-lg outline-none"
                data-space-keep-escape=""
                data-testid="space-sheet-cell-input"
                onBlur={() => {
                  // A click on a cell while typing a formula picks a reference; keep editing.
                  if (!pickingRef.current) commitEdit("none");
                }}
                onChange={(event) => {
                  pickRef.current = null;
                  setPickRange(null);
                  setEditing({ value: event.target.value, via: "cell" });
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitEdit(event.shiftKey ? "up" : "down");
                  } else if (event.key === "Tab") {
                    event.preventDefault();
                    commitEdit(event.shiftKey ? "left" : "right");
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    setEditing(null);
                    pickRef.current = null;
                    setPickRange(null);
                    focusGrid();
                  }
                }}
                onPointerDown={(event) => event.stopPropagation()}
                ref={cellInputRef}
                style={{
                  ...editBox,
                  top: frozen && selection.active.row === 0 ? viewport.top + HEADER_HEIGHT : editBox.top,
                  width: Math.max(editBox.width, Math.min(480, editing.value.length * 8 + 24)),
                }}
                value={editing.value}
              />
            ) : null}
          </div>
          {canEdit && rows < SHEET_LIMITS.rows ? (
            <div className="sticky left-0 flex h-12 items-center px-3" style={{ width: Math.min(totalWidth, viewport.width || totalWidth) }}>
              <Button appearance="ghost" onClick={() => sheet.map.set("rows", Math.min(SHEET_LIMITS.rows, rows + 100))} size="xs" variant="secondary">
                Add 100 rows
              </Button>
            </div>
          ) : null}
        </div>

        {/* Frozen first row */}
        {frozen ? (
          <div
            className="pointer-events-none absolute right-0 z-[8] overflow-hidden shadow-[0_1px_0_var(--border-prominent)]"
            style={{ height: ROW_HEIGHT, left: 0, top: HEADER_HEIGHT }}
          >
            <div className="relative h-full" style={{ width: viewport.width }}>
              {visibleCols.map((col) => renderCell(0, col, true))}
              {chrome && range.r1 === 0 ? (
                <div
                  aria-hidden="true"
                  className="absolute top-0 z-[2] border-2 border-primary"
                  style={{
                    height: ROW_HEIGHT * (range.r2 === 0 ? 1 : 2),
                    left: selectionBox.left - viewport.left,
                    width: selectionBox.width,
                    ...(range.r2 > 0 ? { borderBottom: "none" } : {}),
                  }}
                />
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Column headers */}
        <div className="absolute left-0 right-0 top-0 z-[9] overflow-hidden" style={{ height: HEADER_HEIGHT }}>
          {visibleCols.map((col) => {
            const selected = chrome && col >= range.c1 && col <= range.c2;
            return (
              <div
                className={cn(
                  "absolute top-0 flex items-center justify-center border-b border-r border-border bg-surface-2 text-[11px] font-medium text-muted-foreground dark:bg-[#1c1c1c]",
                  selected && "bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-2))] text-foreground dark:bg-[color-mix(in_srgb,var(--primary)_22%,#1c1c1c)]",
                )}
                data-col-header={columnName(col)}
                key={col}
                onPointerDown={(event) => chrome && selectHeader("col", col, event)}
                style={{ height: HEADER_HEIGHT, left: ROW_HEADER_WIDTH + layout.offsets[col] - viewport.left, width: layout.widths[col] }}
              >
                {columnName(col)}
                {canEdit ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 top-0 z-[1] h-full w-2 cursor-col-resize hover:bg-primary/40"
                    data-col-resize=""
                    data-testid={`space-sheet-resize-${columnName(col)}`}
                    onPointerDown={(event) => startResize(col, event)}
                  />
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Row headers */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-[7] overflow-hidden" style={{ top: HEADER_HEIGHT, width: ROW_HEADER_WIDTH }}>
          {bodyRows.map((row) => {
            const selected = chrome && row >= range.r1 && row <= range.r2;
            return (
              <div
                className={cn(
                  "absolute left-0 border-b border-r border-border bg-surface-2 text-center text-[11px] leading-[27px] text-muted-foreground dark:bg-[#1c1c1c]",
                  selected && "bg-[color-mix(in_srgb,var(--primary)_14%,var(--surface-2))] text-foreground dark:bg-[color-mix(in_srgb,var(--primary)_22%,#1c1c1c)]",
                  chrome && "pointer-events-auto",
                )}
                data-row-header={row + 1}
                key={row}
                onPointerDown={(event) => chrome && selectHeader("row", row, event)}
                style={{ height: ROW_HEIGHT, top: row * ROW_HEIGHT - viewport.top, width: ROW_HEADER_WIDTH }}
              >
                {row + 1}
              </div>
            );
          })}
          {frozen ? (
            <div
              className={cn(
                "absolute left-0 top-0 z-[1] border-b border-r border-border bg-surface-2 text-center text-[11px] leading-[27px] text-muted-foreground shadow-[0_1px_0_var(--border-prominent)] dark:bg-[#1c1c1c]",
                chrome && range.r1 === 0 && "text-foreground",
              )}
              style={{ height: ROW_HEIGHT, width: ROW_HEADER_WIDTH }}
            >
              1
            </div>
          ) : null}
        </div>

        {/* Corner */}
        <div className="absolute left-0 top-0 z-[10] border-b border-r border-border bg-surface-2 dark:bg-[#1c1c1c]" style={{ height: HEADER_HEIGHT, width: ROW_HEADER_WIDTH }} />
      </div>
    </div>
  );
}
