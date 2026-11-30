// First content of the demo's Yjs documents: canvas elements for each Space,
// and the docs and sheets the seeded cards start with. Like the collab
// server's onLoadDocument, it also imports a card's meeting file (CSV, text,
// Markdown) the first time it is opened, and gives every sheet one tab.

import * as Y from "yjs";
import { db } from "../db";
import { people } from "../people";
import { HOUR, MINUTE } from "../story";
import { cellKey, ensureSheetDoc, mergeCellStyle, parseDelimited, sheetHandle, sheetOrder, sheetsMap, type CellStyle } from "@/lib/spaces/sheet-model";
import { encodeRelative, findText, openPmDoc, replaceDocContent } from "@/lib/spaces/doc-suggestions";
import { attachmentBlob } from "./files";
import { markdownToDoc } from "./md-json";
import { spaces, spaceIdFor, type DemoSpaceItem } from "./state";
import { MEETINGS } from "../story";

/* ------------------------------------------------------------- sheets */

interface SheetSpec {
  cells: Array<Array<string | number | null>>;
  cols?: number;
  id: string;
  name: string;
  styles?: Record<string, CellStyle>;
  widths?: number[];
}

function writeSheet(doc: Y.Doc, spec: SheetSpec) {
  const map = new Y.Map<unknown>();
  doc.transact(() => {
    map.set("name", spec.name);
    map.set("rows", 100);
    map.set("cols", spec.cols ?? 26);
    map.set("frozen", 1);
    map.set("cells", new Y.Map<string>());
    map.set("styles", new Y.Map<CellStyle>());
    map.set("widths", new Y.Map<number>());
    sheetsMap(doc).set(spec.id, map);
    sheetOrder(doc).push([spec.id]);
    const sheet = sheetHandle(spec.id, map);
    spec.cells.forEach((row, r) =>
      row.forEach((value, c) => {
        if (value !== null && value !== "") sheet.cells.set(cellKey(r, c), String(value));
      }),
    );
    // Header row in bold.
    spec.cells[0]?.forEach((_value, c) => mergeCellStyle(sheet, 0, c, { bold: true }));
    for (const [key, style] of Object.entries(spec.styles ?? {})) {
      const [r, c] = key.split(",").map(Number);
      mergeCellStyle(sheet, r, c, style);
    }
    spec.widths?.forEach((width, c) => sheet.widths.set(String(c), width));
  });
}

// The sheet editor's own fill and text swatches (components/spaces/sheet-editor.tsx).
const DONE: CellStyle = { bg: "#DCFCE7", color: "#30A46C" };
const WIP: CellStyle = { bg: "#FEF9C3", color: "#AB6400" };
const RISK: CellStyle = { bg: "#FDE8E8", color: "#D92D33" };

const SHEETS: Record<string, SheetSpec[]> = {
  "launch-checklist": [
    {
      cells: [
        ["Area", "Item", "Owner", "Due", "Status", "Done"],
        ["Engineering", "Calendar sync fix for 50+ crews", "Omar Haddad", "Nov 24", "In review", 0],
        ["Engineering", "200 crew load test in CI", "Alex Morgan", "Nov 24", "Done", 1],
        ["Engineering", "Android drag and drop", "Jordan Park", "Nov 25", "In progress", 0],
        ["Design", "Onboarding v3 beta", "Priya Nair", "Nov 26", "Ready", 0],
        ["Support", "Help center articles (6)", "Sam Rivera", "Dec 1", "Draft", 0],
        ["Marketing", "Release notes and launch email", "Lena Fischer", "Dec 1", "Draft", 0],
        ["Sales", "Switch dates for two large accounts", "Daniel Brooks", "Nov 25", "Waiting", 0],
        [null, null, null, null, null, null],
        ["Done", null, null, null, "=COUNTIF(E2:E8,\"Done\")&\" of \"&COUNTA(B2:B8)", "=AVERAGE(F2:F8)"],
      ],
      id: "sheet-checklist",
      name: "Checklist",
      styles: {
        "1,4": WIP,
        "2,4": DONE,
        "3,4": WIP,
        "4,4": WIP,
        "5,4": WIP,
        "6,4": WIP,
        "7,4": RISK,
        "9,0": { bold: true },
        "9,4": { bold: true },
        "9,5": { bold: true, format: "percent" },
        "1,5": { format: "percent" },
        "2,5": { format: "percent" },
        "3,5": { format: "percent" },
        "4,5": { format: "percent" },
        "5,5": { format: "percent" },
        "6,5": { format: "percent" },
        "7,5": { format: "percent" },
      },
      widths: [96, 224, 112, 64, 96, 72],
    },
    {
      cells: [
        ["Risk", "Impact", "Owner", "Mitigation"],
        ["Sync fix slips past Nov 24", "No buffer before Dec 3 review", "Omar Haddad", "Fix in review, staging 900 ms p95"],
        ["Support volume in launch week", "Slow replies to migrating customers", "Sam Rivera", "Staffing plan for week one"],
        ["Large accounts not ready", "Two accounts stay on the job board", "Daniel Brooks", "Fixed switch date"],
      ],
      id: "sheet-risks",
      name: "Risks",
      widths: [220, 230, 120, 240],
    },
  ],
  "launch-staffing": [
    {
      cells: [
        ["Day", "Morning", "Afternoon", "Evening", "Tickets expected"],
        ["Mon Dec 8", "Sam Rivera", "Daniel Brooks", "Omar Haddad", 180],
        ["Tue Dec 9", "Sam Rivera", "Priya Nair", "Alex Morgan", 140],
        ["Wed Dec 10", "Jordan Park", "Sam Rivera", "Lena Fischer", 110],
        ["Thu Dec 11", "Sam Rivera", "Daniel Brooks", "", 90],
        ["Fri Dec 12", "Alex Morgan", "Sam Rivera", "", 80],
        [null, null, null, null, null],
        ["Total", null, null, null, "=SUM(E2:E6)"],
      ],
      id: "sheet-staffing",
      name: "Week one",
      styles: { "4,3": WIP, "5,3": WIP, "7,0": { bold: true }, "7,4": { bold: true } },
      widths: [110, 120, 120, 120, 130],
    },
  ],
};

/* --------------------------------------------------------------- docs */

const DOCS: Record<string, string> = {
  "check-in-agenda": [
    "## Launch check-in",
    "Ten minutes, standing. What is left before December 8.",
    "- [x] Calendar sync fix status (Omar)",
    "- [ ] Onboarding v3 beta invite (Priya)",
    "- [ ] Support staffing for week one (Sam)",
    "- [ ] Launch email timing (Lena)",
    "### Notes",
    "Add anything we should decide today.",
  ].join("\n"),
  "harbor-checklist": [
    "## Harbor HVAC migration",
    "64 crews across three regions, moving on the weekend of **January 10**.",
    "- [x] Confirm the switch weekend",
    "- [x] Check that crew colors carry over",
    "- [ ] Send the migration checklist (Sam, Nov 28)",
    "- [ ] Train the three regional dispatchers",
    "- [ ] Turn off the job board for Harbor on January 12",
    "### Contacts",
    "Dispatch lead: Rosa Alvarez. IT: Ken Moore.",
  ].join("\n"),
  "open-questions": [
    "## Open questions",
    "1. Do we email every account on launch day, or only those who used the job board this month?",
    "2. Who owns the status page during the first week?",
    "3. Do the two large accounts need a call before the switch date?",
    "> Add answers inline. We close these at the go or no-go review on December 3.",
  ].join("\n"),
  "release-notes": [
    "## Dispatch 2.0",
    "The job board is now a **live schedule**. Drag a job onto a crew and everyone sees it at once: dispatchers, crews on the phone app, and the customer.",
    "### What's new",
    "- Drag and drop scheduling on web, iOS and Android",
    "- Arrival windows sent to customers by text message, in English, Arabic and Spanish",
    "- Calendar sync that stays fast with more than 200 crews",
    "- A shorter setup: three screens instead of five",
    "### Moving from the job board",
    "Your crews, colors and skills carry over. The job board stays available behind a setting until January 31 if you need more time. The migration guide walks through the switch step by step.",
    "### Pricing",
    "Nothing changes. Dispatch 2.0 is included in every plan.",
  ].join("\n"),
  "sprint-notes": [
    "## Sprint notes",
    "- Drag and drop is done on web and iOS. Android lands Monday.",
    "- Arrival window text reads well in English and Arabic; Spanish is with the translator.",
    "- Nobody has load tested more than 120 crews on one schedule.",
    "### Next",
    "- [ ] 200 crew load test in CI (Alex)",
    "- [ ] Migration guide outline (Sam)",
  ].join("\n"),
};

/* ------------------------------------------------------------- canvas */

type ElementSeed = Record<string, unknown> & { id: string };

function canvasElements(spaceId: string): ElementSeed[] {
  const by = (key: keyof typeof people) => people[key].id;
  if (spaceId === spaceIdFor(MEETINGS.goNoGo.id)) {
    return [
      { color: "gray", createdBy: by("maya"), fontSize: 30, h: 48, id: "el_title", text: "Dispatch 2.0 go or no-go", type: "text", w: 520, x: 0, y: 8, z: 1 },
      { color: "yellow", createdBy: by("omar"), h: 180, id: "el_sticky_sync", text: "Sync fix merged before the Nov 24 freeze?", type: "sticky", w: 180, x: 916, y: 580, z: 2 },
      { color: "pink", createdBy: by("sam"), h: 180, id: "el_sticky_staffing", text: "Staffing plan for launch week", type: "sticky", w: 180, x: 1116, y: 580, z: 3 },
      { color: "green", createdBy: by("maya"), h: 180, id: "el_sticky_jobboard", text: "Job board stays behind a setting until Jan 31", type: "sticky", w: 180, x: 1116, y: 780, z: 4 },
      { color: "blue", createdBy: by("daniel"), h: 180, id: "el_sticky_accounts", text: "Harbor HVAC confirmed Jan 10. Other account answers Monday.", type: "sticky", w: 180, x: 916, y: 780, z: 5 },
      { color: "green", createdBy: by("maya"), h: 96, id: "el_decision", shape: "rect", text: "GA stays on December 8", type: "shape", w: 220, x: 1352, y: 822, z: 6 },
      {
        arrow: true,
        color: "gray",
        createdBy: by("omar"),
        end: { bind: "si_checklist", x: 668, y: 496 },
        id: "el_arrow_sync",
        start: { bind: "el_sticky_sync", x: 1006, y: 580 },
        type: "connector",
        z: 7,
      },
      {
        arrow: true,
        color: "green",
        createdBy: by("maya"),
        end: { bind: "el_decision", x: 1352, y: 870 },
        id: "el_arrow_decision",
        start: { bind: "el_sticky_jobboard", x: 1296, y: 870 },
        type: "connector",
        z: 8,
      },
    ];
  }
  if (spaceId === spaceIdFor(MEETINGS.checkIn.id)) {
    return [
      { color: "gray", createdBy: by("maya"), fontSize: 26, h: 44, id: "el_checkin_title", text: "Launch check-in", type: "text", w: 360, x: 0, y: 24, z: 1 },
      { color: "yellow", createdBy: by("sam"), h: 170, id: "el_checkin_sticky", text: "Need one more person on Thursday and Friday evenings", type: "sticky", w: 170, x: 500, y: 500, z: 2 },
      {
        arrow: true,
        color: "gray",
        createdBy: by("sam"),
        end: { bind: "si_staffing", x: 520, y: 436 },
        id: "el_checkin_arrow",
        start: { bind: "el_checkin_sticky", x: 585, y: 500 },
        type: "connector",
        z: 3,
      },
    ];
  }
  return [];
}

/* -------------------------------------------------------------- seeding */

function itemById(id: string): DemoSpaceItem | undefined {
  return spaces().items[id];
}

async function importAttachment(doc: Y.Doc, item: DemoSpaceItem) {
  if (!item.attachmentId) return;
  const attachment = spaces().attachments[item.attachmentId];
  const blob = attachment ? await attachmentBlob(attachment) : null;
  if (!attachment || !blob) return;
  const text = await blob.text();
  if (item.kind === "sheet") {
    const rows = parseDelimited(text.replace(/^﻿/, ""));
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    // A ratio formula (=C2/D2) reads best as a percentage.
    const styles: Record<string, CellStyle> = {};
    rows.forEach((row, r) =>
      row.forEach((value, c) => {
        if (value.startsWith("=") && /\/[A-Z]/.test(value)) styles[`${r},${c}`] = { format: "percent" };
      }),
    );
    writeSheet(doc, {
      cells: rows,
      cols: Math.max(26, width),
      id: `sheet-${item.id}`.slice(0, 60),
      name: attachment.filename.replace(/\.[^.]+$/, "").slice(0, 60) || "Sheet 1",
      styles,
    });
  } else if (item.kind === "doc") {
    const markdown = /\.(md|markdown)$/i.test(attachment.filename) ? text : text.split(/\n{2,}/).join("\n\n");
    replaceDocContent(doc, markdownToDoc(markdown.slice(0, 50_000)) as never);
  }
}

/** Sam's comment on the release notes, anchored to text, like a real doc comment. */
function addReleaseNotesThread(doc: Y.Doc, item: DemoSpaceItem) {
  const slice = spaces();
  if (slice.threads.th_release) return;
  const pm = openPmDoc(doc);
  const range = findText(pm.doc, "migration guide");
  if (!range) return;
  const now = db.seededAt;
  slice.threads.th_release = {
    anchor: {
      from: encodeRelative(range.from, pm.fragment, pm.mapping),
      kind: "text",
      quote: "migration guide",
      to: encodeRelative(range.to, pm.fragment, pm.mapping),
    },
    comments: [
      {
        authorId: people.sam.id,
        body: "Can we link the migration guide here? It goes live with the help center on December 1.",
        createdAt: now - 2 * HOUR,
        id: "cm_release_1",
        mentions: [],
      },
      {
        authorId: people.lena.id,
        body: "Yes, I'll add the link once the article has its final URL.",
        createdAt: now - 90 * MINUTE,
        id: "cm_release_2",
        mentions: [],
      },
    ],
    createdAt: now - 2 * HOUR,
    createdById: people.sam.id,
    id: "th_release",
    itemId: item.id,
    resolvedAt: null,
    resolvedById: null,
    spaceId: item.spaceId,
  };
  db.commit();
}

/** The registry's seeder: content for a document nobody has opened yet. */
export async function seedFromStore(name: string, doc: Y.Doc) {
  if (name.startsWith("space:")) {
    const spaceId = name.slice("space:".length);
    const elements = canvasElements(spaceId);
    if (!elements.length) return;
    const map = doc.getMap<unknown>("elements");
    doc.transact(() => {
      for (const { id, ...rest } of elements) map.set(id, rest);
    });
    return;
  }
  if (!name.startsWith("item:")) return;
  const item = itemById(name.slice("item:".length));
  if (!item) return;
  if (item.seed && DOCS[item.seed] && item.kind === "doc") {
    replaceDocContent(doc, markdownToDoc(DOCS[item.seed]) as never);
    if (item.seed === "release-notes") addReleaseNotesThread(doc, item);
  } else if (item.seed && SHEETS[item.seed] && item.kind === "sheet") {
    for (const spec of SHEETS[item.seed]) writeSheet(doc, spec);
  } else if (item.attachmentId) {
    try {
      await importAttachment(doc, item);
    } catch (error) {
      console.warn("[demo] import failed; starting empty", error);
    }
  }
  if (item.kind === "sheet") ensureSheetDoc(doc);
}

/** Content for a doc OpenMeet AI drafts on the canvas. */
export function docState(markdown: string) {
  const doc = new Y.Doc();
  replaceDocContent(doc, markdownToDoc(markdown) as never);
  const update = Y.encodeStateAsUpdate(doc);
  doc.destroy();
  return update;
}

/** Content for a sheet OpenMeet AI drafts on the canvas. */
export function sheetState(name: string, rows: Array<Array<string | number | null>>, styles: Record<string, CellStyle> = {}, widths?: number[]) {
  const doc = new Y.Doc();
  writeSheet(doc, { cells: rows, id: `sheet-${Math.random().toString(36).slice(2, 10)}`, name, styles, widths });
  const update = Y.encodeStateAsUpdate(doc);
  doc.destroy();
  return update;
}
