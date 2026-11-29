// Read-only card views for the mobile app (GET .../space/items/[itemId]/content):
// a doc as Markdown and a sheet as displayed values, written without exports
// or file versions. Service-free.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

process.env.DATABASE_URL ??= "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath } });
const Y = await jiti.import("yjs");
const { seedDocFromHtml } = await jiti.import("../lib/spaces/import.ts");
const sheets = await jiti.import("../lib/spaces/sheet-model.ts");
const view = await jiti.import("../lib/spaces/read-view.ts");

test("a doc reads back as Markdown with headings, lists, tasks and tables", () => {
  const doc = new Y.Doc();
  seedDocFromHtml(
    doc,
    "<h2>Launch plan</h2><p>Ship the <strong>beta</strong> on Friday.</p><ul><li><p>Email</p></li><li><p>Docs</p></li></ul>" +
      '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>Draft</p></li></ul>' +
      "<table><tr><th>Owner</th><th>Due</th></tr><tr><td>Maya</td><td>Fri</td></tr></table>",
  );
  const { markdown } = view.docReadView(doc);
  assert.match(markdown, /^## Launch plan$/m);
  assert.match(markdown, /Ship the \*\*beta\*\* on Friday\./);
  assert.match(markdown, /^- Email$/m);
  assert.match(markdown, /\| Owner \| Due \|/);
  assert.match(markdown, /\| Maya \| Fri \|/);
  doc.destroy();
});

test("an empty doc reads as an empty string", () => {
  const doc = new Y.Doc();
  assert.equal(view.docReadView(doc).markdown, "");
});

test("a sheet reads back as computed, formatted values per tab, trimmed to used cells", async () => {
  const doc = new Y.Doc();
  sheets.ensureSheetDoc(doc);
  const [first] = sheets.listSheets(doc);
  sheets.setCellInput(first, 0, 0, "Item");
  sheets.setCellInput(first, 0, 1, "Cost");
  sheets.setCellInput(first, 1, 0, "Venue");
  sheets.setCellInput(first, 1, 1, "40");
  sheets.setCellInput(first, 2, 1, "=B2*2");
  const second = sheets.addSheet(doc, { name: "Notes" });
  sheets.setCellInput(second, 0, 0, "ok");
  const result = await view.sheetReadView(doc);
  assert.equal(result.length, 2);
  assert.deepEqual(result[0].rows, [
    ["Item", "Cost"],
    ["Venue", "40"],
    ["", "80"],
  ]);
  assert.equal(result[0].cols, 2);
  assert.equal(result[0].truncated, false);
  assert.equal(result[1].name, "Notes");
  assert.deepEqual(result[1].rows, [["ok"]]);
});

test("the content route keeps Space access and never writes versions", async () => {
  const route = await readFile(path.join(portalRoot, "app/api/meetings/[id]/space/items/[itemId]/content/route.ts"), "utf8");
  assert.match(route, /openSpaceRequest\(request, id\)/);
  assert.doesNotMatch(route, /saveFileVersion|saveSnapshotVersion|edit: true/);
  const list = await readFile(path.join(portalRoot, "app/api/spaces/route.ts"), "utf8");
  assert.match(list, /visibleMeetingWhereForUser\(user\)/);
  assert.match(list, /user\.sessionScope !== "full" \|\| user\.guest/);
});

test("a card made from a file that nobody opened yet reads as the file, imported in memory", async () => {
  const { seedDocFromFile } = await jiti.import("../lib/spaces/import.ts");
  const doc = new Y.Doc();
  assert.ok(Y.encodeStateVector(doc).byteLength <= 1, "a never-saved doc has an empty state vector");
  await seedDocFromFile(doc, {
    bytes: new TextEncoder().encode("# Checklist\n\n- [x] Sync fix\n- [ ] Rollback plan\n"),
    contentType: "text/markdown",
    filename: "Checklist.md",
  });
  assert.ok(Y.encodeStateVector(doc).byteLength > 1, "a seeded doc is no longer empty, so it is never seeded twice");
  const { markdown } = view.docReadView(doc);
  assert.match(markdown, /^# Checklist$/m);
  assert.match(markdown, /Rollback plan/);
  doc.destroy();

  const route = await readFile(path.join(portalRoot, "app/api/meetings/[id]/space/items/[itemId]/content/route.ts"), "utf8");
  assert.match(route, /item\.attachment && Y\.encodeStateVector\(doc\)\.byteLength <= 1\) await seedItemDocument\(doc, item\.id\)/);
  const collab = await readFile(path.join(portalRoot, "lib/spaces/collab-server.ts"), "utf8");
  assert.match(collab, /from "\.\/attachment-seed"/);
});
