// The heavy half of the Spaces mock API, loaded on demand by
// src/mock/domains/spaces.ts: card placement against the live canvas,
// suggestion review, versions, read views and OpenMeet AI runs. It edits the
// live Yjs documents in collab-registry.ts, the way lib/spaces/review.ts and
// lib/spaces/ai.ts edit them through the collab server.

import type * as Y from "yjs";
import { db } from "../db";
import { personById, viewer } from "../people";
import { chunkWords, sleep } from "../http";
import { DEFAULT_CARD_SIZE, nextCardPosition, placeNear, sanitizeRect, type SpaceItemKindName, type SpaceRect } from "@/lib/spaces/shared";
import { elementBounds, sanitizeElement, type BindTarget, type CanvasElement } from "@/lib/spaces/canvas-elements";
import {
  applyDocSuggestions,
  docJson,
  findText,
  openPmDoc,
  planDocSuggestion,
  replaceDocContent,
  resolveSelection,
} from "@/lib/spaces/doc-suggestions";
import {
  newSuggestionId,
  pendingSuggestions,
  resolveSuggestions,
  suggestionUpdate,
  writeSheetSuggestion,
  type SpaceSuggestion,
} from "@/lib/spaces/suggestions";
import { cellAddress, listSheets, sanitizeSheetName, parseCellAddress, type CellStyle } from "@/lib/spaces/sheet-model";
import { broadcastStateless, DEMO_ORIGIN, liveDoc, peekLiveDoc, seedDocument } from "./collab-registry";
import { docState, sheetState } from "./seed-content";
import { blocksToMarkdown, markdownToBlocks, type PmJson } from "./md-json";
import {
  findMeeting,
  itemDto,
  newSpaceId,
  spaceItems,
  spaces,
  type DemoSpaceItem,
  type DemoVersion,
} from "./state";
import { startSpaceRuntime } from "./runtime";

// The API can open a document before the Space page has (a read view, an AI run).
startSpaceRuntime();

const canvasName = (spaceId: string) => `space:${spaceId}`;
const itemName = (itemId: string) => `item:${itemId}`;

/* ------------------------------------------------------------ placement */

function currentRects(spaceId: string) {
  const canvas = peekLiveDoc(canvasName(spaceId));
  const layout = canvas?.getMap<unknown>("layout");
  const cards = spaceItems(spaceId).map((item) => {
    const stored = layout ? sanitizeRect(layout.get(item.id)) : null;
    return { id: item.id, ...(stored ?? { h: item.h, w: item.w, x: item.x, y: item.y, z: item.z }) };
  });
  const rects: SpaceRect[] = cards.map(({ h, w, x, y }) => ({ h, w, x, y }));
  if (canvas) {
    const elements: CanvasElement[] = [];
    canvas.getMap<unknown>("elements").forEach((value, id) => {
      const element = sanitizeElement(id, value);
      if (element) elements.push(element);
    });
    const targets = new Map<string, BindTarget>();
    for (const card of cards) targets.set(card.id, { ...card, shape: "rect" });
    for (const element of elements) if (element.type === "shape") targets.set(element.id, element);
    for (const element of elements) rects.push(elementBounds(element, targets));
  }
  const maxZ = cards.reduce((max, card) => Math.max(max, card.z), 0);
  return { maxZ, rects };
}

export function placeItem(spaceId: string, kind: SpaceItemKindName, at?: { x: number; y: number }, size = DEFAULT_CARD_SIZE[kind]) {
  const { maxZ, rects } = currentRects(spaceId);
  const position = at ? placeNear(rects, size, at) : nextCardPosition(rects, size);
  return { h: size.h, w: size.w, x: position.x, y: position.y, z: maxZ + 1 };
}

/* -------------------------------------------------------------- versions */

type Snapshot =
  | { doc: unknown; kind: "doc" }
  | { kind: "sheet"; sheets: Array<{ cells: Record<string, string>; id: string; name: string; styles: Record<string, CellStyle> }> };

function snapshotOf(kind: "doc" | "sheet", doc: Y.Doc): Snapshot {
  if (kind === "doc") return { doc: docJson(doc), kind: "doc" };
  return {
    kind: "sheet",
    sheets: listSheets(doc).map((sheet) => ({
      cells: Object.fromEntries(sheet.cells.entries()),
      id: sheet.id,
      name: String(sheet.map.get("name") ?? "Sheet"),
      styles: Object.fromEntries(sheet.styles.entries()) as Record<string, CellStyle>,
    })),
  };
}

export async function saveSnapshot(item: DemoSpaceItem, label: string, createdById = viewer.id) {
  if (item.kind === "file") return null;
  const doc = await liveDoc(itemName(item.id));
  const snapshot = snapshotOf(item.kind, doc);
  const version: DemoVersion = {
    createdAt: Date.now(),
    createdById,
    filename: `${item.title.slice(0, 200)}.json`,
    format: "snapshot",
    id: newSpaceId("ver"),
    itemId: item.id,
    label: label.slice(0, 300),
    sizeBytes: JSON.stringify(snapshot).length,
    snapshot,
    spaceId: item.spaceId,
  };
  spaces().versions[version.id] = version;
  db.commit();
  return version;
}

export async function restoreVersion(item: DemoSpaceItem, version: DemoVersion) {
  const snapshot = version.snapshot as Snapshot | undefined;
  if (!snapshot || item.kind === "file" || snapshot.kind !== item.kind) throw new Error("That version is for another kind of card.");
  await saveSnapshot(item, "Before restoring an earlier version");
  const doc = await liveDoc(itemName(item.id));
  if (snapshot.kind === "doc") {
    replaceDocContent(doc, snapshot.doc as never, DEMO_ORIGIN);
  } else {
    const sheets = listSheets(doc);
    doc.transact(() => {
      for (const saved of snapshot.sheets) {
        const sheet = sheets.find((entry) => entry.id === saved.id);
        if (!sheet) continue;
        sheet.map.set("name", sanitizeSheetName(saved.name) || "Sheet");
        for (const key of [...sheet.cells.keys()]) if (!(key in saved.cells)) sheet.cells.delete(key);
        for (const [key, value] of Object.entries(saved.cells)) if (sheet.cells.get(key) !== value) sheet.cells.set(key, String(value));
        for (const key of [...sheet.styles.keys()]) if (!(key in saved.styles)) sheet.styles.delete(key);
        for (const [key, style] of Object.entries(saved.styles)) sheet.styles.set(key, style);
      }
    }, DEMO_ORIGIN);
  }
  touch(item);
  return { restoredFrom: new Date(version.createdAt).toISOString() };
}

function touch(item: DemoSpaceItem) {
  item.updatedAt = Date.now();
  db.commit();
}

/* ------------------------------------------------------------ suggestions */

function clip(value: string, max: number) {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export async function review(item: DemoSpaceItem, action: "accept" | "reject", ids: string[]) {
  if (item.kind === "file") throw new Error("Files have no suggestions.");
  const doc = await liveDoc(itemName(item.id));
  const pending = pendingSuggestions(doc).filter((suggestion) => suggestion.kind === item.kind);
  const chosen = ids.length ? pending.filter((suggestion) => ids.includes(suggestion.id)) : pending;
  if (!chosen.length) return { resolved: [] as string[], stale: [] as string[], versionId: null as string | null };
  const by = { id: viewer.id, name: viewer.name };
  let resolved: string[];
  let versionId: string | null = null;
  if (action === "reject") {
    resolved = chosen.map((suggestion) => suggestion.id);
    doc.transact(() => resolveSuggestions(doc, resolved, "rejected", by), DEMO_ORIGIN);
  } else {
    const label = chosen.length === 1 ? `Before accepting: ${clip(chosen[0].summary || "AI suggestion", 200)}` : `Before accepting ${chosen.length} AI suggestions`;
    versionId = (await saveSnapshot(item, label))?.id ?? null;
    if (item.kind === "doc") {
      resolved = applyDocSuggestions(doc, chosen.flatMap((suggestion) => (suggestion.kind === "doc" ? [suggestion] : [])), DEMO_ORIGIN);
    } else {
      const sheets = listSheets(doc);
      resolved = [];
      doc.transact(() => {
        for (const suggestion of chosen) {
          if (suggestion.kind !== "sheet") continue;
          const sheet = sheets.find((entry) => entry.id === suggestion.sheetId) ?? sheets[0];
          if (!sheet) continue;
          writeSheetSuggestion(sheet, suggestion);
          resolved.push(suggestion.id);
        }
      }, DEMO_ORIGIN);
    }
    doc.transact(() => resolveSuggestions(doc, resolved, "accepted", by), DEMO_ORIGIN);
  }
  touch(item);
  return { resolved, stale: chosen.map((suggestion) => suggestion.id).filter((id) => !resolved.includes(id)), versionId };
}

/* ------------------------------------------------------------- read view */

export async function readView(item: DemoSpaceItem) {
  const doc = await liveDoc(itemName(item.id));
  if (item.kind === "doc") {
    const json = docJson(doc) as PmJson;
    return { markdown: blocksToMarkdown(json.content ?? []) };
  }
  return {
    sheets: listSheets(doc).map((sheet) => {
      let rows = 0;
      let cols = 0;
      for (const key of sheet.cells.keys()) {
        const [row, col] = key.split(",").map(Number);
        rows = Math.max(rows, row + 1);
        cols = Math.max(cols, col + 1);
      }
      const values = Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => sheet.cells.get(`${row},${col}`) ?? ""));
      return { cols, id: sheet.id, name: String(sheet.map.get("name") ?? "Sheet"), rows: values, truncated: false };
    }),
  };
}

/* ----------------------------------------------------------- OpenMeet AI */

export interface AiFocus {
  itemId: string;
  selection?:
    | { from?: string | null; kind: "text"; page?: number | null; text: string; to?: string | null }
    | { kind: "cells"; range: string; sheetId: string }
    | null;
  suggestionId?: string | null;
}

type AiEvent =
  | { text: string; type: "text" }
  | { step: { id: string; kind: "read" | "file" | "search"; label: string; status: "running" | "done" }; type: "step" }
  | { item: ReturnType<typeof itemDto>; type: "item" }
  | { itemId: string; revised: boolean; suggestionId: string; summary: string; type: "suggestion" }
  | { status: "complete" | "failed"; type: "done" };

function aiSignal(spaceId: string, state: "working" | "idle", itemId: string | null, label = "") {
  broadcastStateless(canvasName(spaceId), { itemId, label, state, t: "ai" });
}

async function* say(text: string, signal: AbortSignal | null): AsyncGenerator<AiEvent> {
  for (const word of chunkWords(text)) {
    if (signal?.aborted) return;
    yield { text: word, type: "text" };
    await sleep(18 + Math.random() * 30, signal);
  }
}

async function* step(id: string, kind: "read" | "file" | "search", label: string, ms: number, signal: AbortSignal | null): AsyncGenerator<AiEvent> {
  yield { step: { id, kind, label, status: "running" }, type: "step" };
  await sleep(ms, signal);
  yield { step: { id, kind, label, status: "done" }, type: "step" };
}

/** What a canned "make me a doc" request becomes, picked from the prompt's words. */
function draftFor(prompt: string, meetingTitle: string) {
  const text = prompt.toLowerCase();
  if (/email|announce|customer/.test(text)) {
    return {
      kind: "doc" as const,
      markdown: [
        "## Launch email draft",
        "**Subject:** Dispatch 2.0 is here: a live schedule for your crews",
        "Hi {first name},",
        "On December 8 the job board becomes a live schedule. Drag a job onto a crew and everyone sees it at once, and your customers get an arrival window by text.",
        "- Your crews, colors and skills carry over",
        "- Setup takes three screens instead of five",
        "- Need more time? The job board stays available until January 31",
        "The migration guide in the help center walks through the switch. Reply to this email if you want a call.",
        "The Fieldstone team",
      ].join("\n"),
      title: "Launch email draft",
    };
  }
  if (/risk|blocker|concern/.test(text)) {
    return {
      kind: "doc" as const,
      markdown: [
        "## Launch risks",
        "From the checklist, the brief and today's comments.",
        "1. **Calendar sync fix** (Omar): passed the 200 crew load test at 870 ms p95; merge before the Nov 24 freeze.",
        "2. **Support volume in launch week** (Sam): staffing plan still open, evenings on Thursday and Friday not covered.",
        "3. **Large accounts** (Daniel): Harbor HVAC confirmed January 10; the second account answers Monday.",
        "### Suggested next step",
        "Decide on the evening coverage at the check-in, then close the risk review at the go or no-go on December 3.",
      ].join("\n"),
      title: "Launch risks",
    };
  }
  if (/sheet|table|tracker|budget|schedule|plan/.test(text) && !/doc/.test(text)) {
    return {
      kind: "sheet" as const,
      rows: [
        ["Task", "Owner", "Due", "Status"],
        ["Merge calendar sync fix", "Omar Haddad", "Nov 24", "In review"],
        ["Send onboarding v3 beta invite", "Priya Nair", "Nov 26", "Ready"],
        ["Publish help center articles", "Sam Rivera", "Dec 1", "Draft"],
        ["Final release notes", "Lena Fischer", "Dec 1", "Draft"],
        ["Confirm second large account", "Daniel Brooks", "Nov 25", "Waiting"],
        ["Go or no-go review", "Maya Chen", "Dec 3", "Scheduled"],
      ],
      title: "Launch tracker",
      widths: [240, 130, 80, 110],
    };
  }
  return {
    kind: "doc" as const,
    markdown: [
      `## ${meetingTitle}: summary`,
      "General availability stays on **December 8**. 34 of 41 checklist items are done.",
      "### Decisions",
      "- The job board stays behind a setting until January 31",
      "- No price change at launch",
      "### Open items",
      "- [ ] Merge the calendar sync fix before Nov 24 (Omar)",
      "- [ ] Onboarding v3 to the beta group on Nov 26 (Priya)",
      "- [ ] Help center articles and release notes by Dec 1 (Sam, Lena)",
      "- [ ] Confirm the second large account's switch date (Daniel)",
    ].join("\n"),
    title: "Space summary",
  };
}

/** A canned rewrite of selected doc text, by what the prompt asks for. */
function rewrite(selected: string, prompt: string) {
  const text = selected.replace(/\s+/g, " ").trim();
  const ask = prompt.toLowerCase();
  if (/short|concise|tight|trim|brief/.test(ask)) {
    const first = /^(.+?[.!?])(\s|$)/.exec(text)?.[1] ?? text;
    return { summary: "Shorter version", text: first.replace(/\b(really|very|just|actually|basically)\s+/gi, "") };
  }
  if (/friendl|warm|casual/.test(ask)) return { summary: "Warmer tone", text: `Good news: ${text.charAt(0).toLowerCase()}${text.slice(1)}` };
  if (/bullet|list/.test(ask)) {
    const parts = text.split(/(?<=[.!?])\s+|,\s+/).filter(Boolean).map((part) => `- ${part.replace(/[.]$/, "")}`);
    return { blocks: markdownToBlocks(parts.join("\n")), summary: "As a list", text };
  }
  if (/migration guide|link|help center/.test(ask) || /migration guide/i.test(text)) {
    return {
      summary: "Point to the migration guide",
      text: text.replace(/The migration guide walks through the switch step by step\.?/i, "The migration guide in the help center (live December 1) walks through the switch step by step."),
    };
  }
  return { summary: "Clearer wording", text: text.replace(/\s*,\s*and\s+/g, " and ").replace(/^It is /, "").replace(/\bin order to\b/gi, "to") };
}

async function addSuggestion(item: DemoSpaceItem, suggestion: SpaceSuggestion) {
  const doc = await liveDoc(itemName(item.id));
  // suggestionUpdate writes into the live doc (as the server's /internal/apply would).
  suggestionUpdate(doc, suggestion);
  touch(item);
}

async function* docSuggestions(item: DemoSpaceItem, prompt: string, focus: AiFocus, signal: AbortSignal | null): AsyncGenerator<AiEvent> {
  const doc = await liveDoc(itemName(item.id));
  const pm = openPmDoc(doc);
  const now = new Date().toISOString();
  const selection = focus.selection?.kind === "text" ? focus.selection : null;
  let range = selection?.from && selection.to ? resolveSelection(doc, pm, selection.from, selection.to) : null;
  let nodes: PmJson[];
  let summary: string;
  let markdown: string;
  if (range) {
    const quote = pm.doc.textBetween(range.from, range.to, "\n");
    const result = rewrite(quote, prompt);
    nodes = result.blocks ?? [{ content: [{ text: result.text, type: "text" }], type: "paragraph" }];
    summary = result.summary;
    markdown = result.text;
  } else {
    // No selection: on the release notes, answer Sam's comment; elsewhere add a section.
    const target = findText(pm.doc, "The migration guide walks through the switch step by step.");
    if (target && /link|guide|help|improve|better|clear|polish|review|fix/i.test(prompt)) {
      range = target;
      const result = rewrite(pm.doc.textBetween(target.from, target.to), "migration guide");
      nodes = [{ content: [{ text: result.text, type: "text" }], type: "paragraph" }];
      summary = result.summary;
      markdown = result.text;
    } else {
      markdown = /question|answer/i.test(item.title + prompt)
        ? "### Proposed answers\n1. Email every account; job board users get a second note with the migration guide.\n2. Sam owns the status page in week one, Omar is backup.\n3. Yes, Daniel books a 15 minute call with each before the switch."
        : "### Next steps\n- [ ] Review with the team at the check-in\n- [ ] Owners confirm their dates in #dispatch-launch\n- [ ] Final pass before the go or no-go on December 3";
      nodes = markdownToBlocks(markdown);
      summary = /answers/.test(markdown) ? "Add proposed answers" : "Add next steps";
    }
  }
  const body = planDocSuggestion(pm, range, nodes as never);
  if (!body) {
    yield* say("That part already reads well, so I left it as it is.", signal);
    return;
  }
  const id = focus.suggestionId ?? newSuggestionId();
  await addSuggestion(item, { ...body, createdAt: now, id, kind: "doc", markdown, revision: focus.suggestionId ? 2 : 1, status: "pending", summary });
  yield* say(range ? `Here is a suggestion for that part of **${item.title}**. Review it on the card.` : `I suggested an addition at the end of **${item.title}**.`, signal);
  yield { itemId: item.id, revised: Boolean(focus.suggestionId), suggestionId: id, summary, type: "suggestion" };
}

async function* sheetSuggestions(item: DemoSpaceItem, focus: AiFocus, signal: AbortSignal | null): AsyncGenerator<AiEvent> {
  const doc = await liveDoc(itemName(item.id));
  const sheets = listSheets(doc);
  const selection = focus.selection?.kind === "cells" ? focus.selection : null;
  const sheet = sheets.find((entry) => entry.id === selection?.sheetId) ?? sheets[0];
  if (!sheet) {
    yield* say("This sheet has no tabs yet.", signal);
    return;
  }
  const value = (address: string) => {
    const point = parseCellAddress(address);
    return point ? (sheet.cells.get(`${point.row},${point.col}`) ?? "") : "";
  };
  let cells: Array<{ address: string; before: string; value: string }> = [];
  let summary = "";
  if (sheet.id === "sheet-checklist" && value("E2") !== "Done") {
    cells = [
      { address: "E2", before: value("E2"), value: "Done" },
      { address: "F2", before: value("F2"), value: "1" },
    ];
    summary = "Mark the calendar sync fix done (it passed the load test)";
  } else if (sheet.id === "sheet-staffing" && (!value("D5") || !value("D6"))) {
    cells = [
      { address: "D5", before: value("D5"), value: "Jordan Park" },
      { address: "D6", before: value("D6"), value: "Priya Nair" },
    ];
    summary = "Cover Thursday and Friday evenings";
  } else {
    // Totals under the data: SUM for every numeric column.
    let lastRow = 0;
    let lastCol = 0;
    for (const key of sheet.cells.keys()) {
      const [row, col] = key.split(",").map(Number);
      lastRow = Math.max(lastRow, row);
      lastCol = Math.max(lastCol, col);
    }
    const totalRow = lastRow + 2;
    cells.push({ address: cellAddress(totalRow, 0), before: "", value: "Total" });
    for (let col = 1; col <= lastCol; col += 1) {
      const numeric = [...Array(lastRow).keys()].some((row) => /^-?\d+(\.\d+)?$/.test(sheet.cells.get(`${row + 1},${col}`) ?? ""));
      if (numeric) cells.push({ address: cellAddress(totalRow, col), before: "", value: `=SUM(${cellAddress(1, col)}:${cellAddress(lastRow, col)})` });
    }
    summary = cells.length > 1 ? "Add a totals row" : "Add a totals label";
  }
  const id = focus.suggestionId ?? newSuggestionId();
  await addSuggestion(item, { cells, createdAt: new Date().toISOString(), id, kind: "sheet", revision: 1, sheetId: sheet.id, status: "pending", summary });
  yield* say(`I suggested ${cells.length} cell ${cells.length === 1 ? "change" : "changes"} in **${item.title}**: ${summary.toLowerCase()}.`, signal);
  yield { itemId: item.id, revised: Boolean(focus.suggestionId), suggestionId: id, summary, type: "suggestion" };
}

function spaceOverview(spaceId: string) {
  const items = spaceItems(spaceId);
  const threads = Object.values(spaces().threads).filter((thread) => thread.spaceId === spaceId && !thread.resolvedAt);
  const lines = items.map((item) => `- **${item.title}** (${item.kind === "file" ? "file" : item.kind})`);
  const people = [...new Set(threads.flatMap((thread) => thread.comments.map((comment) => personById(comment.authorId)?.name)).filter(Boolean))];
  return [
    `This Space has ${items.length} ${items.length === 1 ? "card" : "cards"}:`,
    ...lines,
    "",
    threads.length
      ? `There ${threads.length === 1 ? "is 1 open comment thread" : `are ${threads.length} open comment threads`}${people.length ? `, from ${people.join(", ")}` : ""}.`
      : "There are no open comments.",
    "",
    "Ask me to draft a doc or a sheet, or select text in a doc or cells in a sheet and ask me to change them.",
  ].join("\n");
}

export async function* runAi(input: {
  at?: { x: number; y: number };
  focus?: AiFocus | null;
  meetingId: string;
  prompt: string;
  signal: AbortSignal | null;
  spaceId: string;
}): AsyncGenerator<AiEvent> {
  const { signal, spaceId } = input;
  const meeting = findMeeting(input.meetingId);
  const focusItem = input.focus ? spaces().items[input.focus.itemId] : null;
  aiSignal(spaceId, "working", focusItem?.id ?? null, "Reading the Space");
  // "Draft the launch email as a doc", "make a tracker sheet": a new card,
  // whatever card happens to be selected.
  const wantsNewCard =
    /\b(draft|write|create|make|new|start|turn)\b/i.test(input.prompt)
    && /\b(doc|document|sheet|spreadsheet|email|table|tracker|summary|plan|brief|memo)\b/i.test(input.prompt)
    && !input.focus?.selection
    && !input.focus?.suggestionId;
  try {
    if (focusItem && focusItem.spaceId === spaceId && !wantsNewCard) {
      yield* step("read", "read", `Reading ${focusItem.title}`, 650, signal);
      const asksForChange = /rewrite|shorter|short|change|fix|improve|edit|make|add|fill|update|mark|total|list|tone|clear|polish|link|cover|bullet|translate/i.test(input.prompt) || Boolean(input.focus?.selection) || Boolean(input.focus?.suggestionId);
      if (focusItem.kind === "doc" && asksForChange) {
        aiSignal(spaceId, "working", focusItem.id, "Suggesting edits");
        yield* docSuggestions(focusItem, input.prompt, input.focus!, signal);
      } else if (focusItem.kind === "sheet" && asksForChange) {
        aiSignal(spaceId, "working", focusItem.id, "Suggesting edits");
        yield* sheetSuggestions(focusItem, input.focus!, signal);
      } else if (focusItem.kind === "file") {
        yield* say(
          focusItem.title.includes("launch-brief")
            ? "The brief sets general availability for **December 8**. The timeline: code freeze Nov 24, onboarding v3 beta Nov 26, help center Dec 1, go or no-go Dec 3. The main risk is the calendar sync fix slipping past the freeze, which would leave no buffer before the review."
            : focusItem.title.includes("onboarding")
              ? "The onboarding v3 flow has three screens: your business, where you work (with the map defaulting to the address from step 1), and booking a first job. Crew import moved to after the first booked job, because 41% of beta users dropped at that step."
              : `**${focusItem.title}** is a file on this Space. Open it to read it, or ask me to draft a doc from it.`,
          signal,
        );
      } else {
        const doc = await liveDoc(itemName(focusItem.id));
        const summary =
          focusItem.kind === "doc"
            ? blocksToMarkdown(((docJson(doc) as PmJson).content ?? []).slice(0, 6)).slice(0, 600)
            : `${listSheets(doc).length} tab(s): ${listSheets(doc).map((sheet) => String(sheet.map.get("name"))).join(", ")}.`;
        yield* say(`Here is what **${focusItem.title}** says so far:\n\n${summary}\n\nAsk me to change something and I will suggest it on the card.`, signal);
      }
    } else if (wantsNewCard || /doc|draft|write|email|sheet|table|tracker|plan|risk|summar|notes|make|create/i.test(input.prompt)) {
      yield* step("read", "read", "Reading the cards on this Space", 700, signal);
      const draft = draftFor(input.prompt, meeting?.title ?? "This meeting");
      yield* step("file", "file", `Writing ${draft.title}`, 900, signal);
      const kind = draft.kind;
      const size = kind === "doc" ? { h: 440, w: 360 } : { h: 320, w: 560 };
      const layout = placeItem(spaceId, kind, input.at, size);
      const item: DemoSpaceItem = {
        attachmentId: null,
        createdAt: Date.now(),
        createdById: viewer.id,
        id: newSpaceId("si"),
        kind,
        spaceId,
        title: draft.title,
        updatedAt: Date.now(),
        ...layout,
      };
      seedDocument(itemName(item.id), "markdown" in draft ? docState(draft.markdown!) : sheetState(draft.title, draft.rows!, {}, draft.widths));
      spaces().items[item.id] = item;
      db.commit();
      broadcastStateless(canvasName(spaceId), { t: "items" });
      aiSignal(spaceId, "working", item.id, `Writing ${draft.title}`);
      yield* say(
        kind === "doc"
          ? `I added **${draft.title}** to the canvas. It pulls from the launch brief, the checklist and the comments here. Edit it in place, or select a part and ask me to change it.`
          : `I added **${draft.title}** with the open launch tasks, owners and dates. Change any cell, or ask me to fill in more.`,
        signal,
      );
      yield { item: itemDto(item), type: "item" };
    } else {
      yield* step("read", "read", "Reading the cards on this Space", 600, signal);
      yield* say(spaceOverview(spaceId), signal);
    }
    yield { status: "complete", type: "done" };
  } finally {
    aiSignal(spaceId, "idle", null);
  }
}

