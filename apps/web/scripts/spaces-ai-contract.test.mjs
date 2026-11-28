import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

/**
 * OpenMeet AI in a Space: PDF text by page and the read_pdf range, and the
 * route and prompt wiring. Service-free.
 */

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});

const pdfText = await jiti.import("../lib/spaces/pdf-text.ts");
const pages = await jiti.import("../lib/spaces/file-pages.ts");
const { makeTextPdf } = await jiti.import("../e2e/support/pdf-fixture.ts");

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("a multi-page PDF is read page by page", async () => {
  const bytes = makeTextPdf(["Cover page", "Agenda\nBudget review", "Page three: the venue holds 240 guests", "Appendix"]);
  const result = await pdfText.extractPdfPages(bytes);
  assert.equal(result.pageCount, 4);
  assert.equal(result.pages.length, 4);
  assert.match(result.pages[2], /venue holds 240 guests/);
  assert.match(result.pages[1], /Agenda\s+Budget review/);
  const capped = await pdfText.extractPdfPages(bytes, 2);
  assert.equal(capped.pageCount, 4);
  assert.equal(capped.pages.length, 2);
});

test("pages are numbered and cut on a page boundary within the budget", () => {
  const file = { pageCount: 5, pages: ["a".repeat(100), "b".repeat(100), "c".repeat(100), "", "e"], truncated: false };
  const all = pages.formatFilePages(file, { budget: 10_000 });
  assert.equal(all.first, 1);
  assert.equal(all.last, 5);
  assert.match(all.text, /\[Page 3\]\nccc/);
  assert.match(all.text, /\[Page 4\]\n\(no text on this page\)/);
  const cut = pages.formatFilePages(file, { budget: 250 });
  assert.equal(cut.last, 2);
  assert.doesNotMatch(cut.text, /\[Page 3\]/);
  const one = pages.formatFilePages(file, { budget: 60, from: 2, to: 2 });
  assert.equal(one.first, 2);
  assert.match(one.text, /\[page cut\]$/);
});

test("read_pdf ranges are clamped to the file and to 20 pages", () => {
  const file = { pageCount: 60, pages: Array.from({ length: 60 }, (_, index) => `p${index + 1}`), truncated: false };
  assert.deepEqual(pages.clampPageRange(file, 3, 3), { from: 3, to: 3 });
  assert.deepEqual(pages.clampPageRange(file, 5, 100), { from: 5, to: 24 });
  assert.deepEqual(pages.clampPageRange(file, 90, 95), { from: 60, to: 60 });
  assert.deepEqual(pages.clampPageRange(file, "x", undefined), { from: 1, to: 1 });
  assert.deepEqual(pages.clampPageRange(file, 7, 2), { from: 7, to: 7 });
});

test("the Space AI reads files by page and offers read_pdf", () => {
  const ai = read("lib/spaces/ai.ts");
  assert.match(ai, /name: "read_pdf"/);
  assert.match(ai, /loadAttachmentPages/);
  assert.match(ai, /which the person is pointing at/);
  const text = read("lib/spaces/file-text.ts");
  assert.match(text, /meetingAttachmentText/);
  assert.match(text, /storageKey/);
  const route = read("app/api/meetings/[id]/space/ai/route.ts");
  assert.match(route, /page: z\.number\(\)\.int\(\)/);
  assert.match(route, /context\.user\.guest\) return spaceError\("Guests can't use OpenMeet AI\.", 403\)/);
});

const Y = await jiti.import("yjs");
const importer = await jiti.import("../lib/spaces/import.ts");
const { generateHTML } = await jiti.import("@tiptap/html/server");
const docSchema = await jiti.import("../lib/spaces/doc-schema.ts");
const ds = await jiti.import("../lib/spaces/doc-suggestions.ts");
const suggestions = await jiti.import("../lib/spaces/suggestions.ts");
const sheetModel = await jiti.import("../lib/spaces/sheet-model.ts");

function docFrom(html) {
  const doc = new Y.Doc();
  importer.seedDocFromHtml(doc, html);
  return doc;
}

function nodesFrom(markdown) {
  return ds.sanitizeDocNodes(importer.htmlToDocJson(importer.markdownToSafeHtml(markdown)).content);
}

function plan(doc, find, markdown) {
  const pm = ds.openPmDoc(doc);
  const range = find === null ? null : ds.findText(pm.doc, find);
  if (find !== null) assert.ok(range, `"${find}" is in the doc`);
  return ds.planDocSuggestion(pm, range, nodesFrom(markdown));
}

function store(doc, body, id = "sg_test") {
  const suggestion = { ...body, createdAt: new Date().toISOString(), id, kind: "doc", markdown: "", revision: 1, status: "pending", summary: "Test" };
  Y.applyUpdate(doc, suggestions.suggestionUpdate(doc, suggestion));
  return suggestions.readSuggestions(doc).find((entry) => entry.id === id);
}

const html = (doc) => generateHTML(ds.docJson(doc), docSchema.spaceDocExtensions());

test("a selection made bold and a bulleted list becomes formatted blocks over the exact range", () => {
  const doc = docFrom("<h2>Plan</h2><p>Book the venue and order the food</p><p>Keep <strong>this</strong> as is</p>");
  const body = plan(doc, "Book the venue and order the food", "- **Book the venue**\n- **Order the food**");
  assert.equal(body.mode, "block");
  assert.equal(body.content[0].type, "bulletList");
  const stored = store(doc, body);
  assert.ok(stored, "the suggestion survives sanitizing");
  assert.deepEqual(ds.applyDocSuggestions(doc, [stored]), ["sg_test"]);
  assert.equal(
    html(doc),
    "<h2>Plan</h2><ul><li><p><strong>Book the venue</strong></p></li><li><p><strong>Order the food</strong></p></li></ul><p>Keep <strong>this</strong> as is</p>",
  );
});

test("an inline rewrite is narrowed to the words that change, so formatting around them survives", () => {
  const doc = docFrom('<p>Call <strong>Alex</strong> about <a href="https://example.com/venue">the venue</a> today.</p>');
  const body = plan(doc, "Call Alex about the venue today.", "Call **Alex** regarding [the venue](https://example.com/venue) today.");
  assert.equal(body.mode, "inline");
  assert.equal(body.quote, "about");
  ds.applyDocSuggestions(doc, [store(doc, body)]);
  assert.match(html(doc), /^<p>Call <strong>Alex<\/strong> regarding <a [^>]*href="https:\/\/example\.com\/venue"[^>]*>the venue<\/a> today\.<\/p>$/);
});

test("making text bold keeps the block and adds the mark; a heading stays a heading", () => {
  const doc = docFrom("<h1>Launch day</h1><p>We ship on Monday.</p>");
  const bold = plan(doc, "We ship on Monday.", "We ship on **Monday**.");
  assert.equal(bold.mode, "inline");
  assert.equal(bold.quote, "Monday");
  const heading = plan(doc, "Launch day", "Launch week");
  ds.applyDocSuggestions(doc, [store(doc, bold, "sg_a"), store(doc, heading, "sg_b")]);
  assert.equal(html(doc), "<h1>Launch week</h1><p>We ship on <strong>Monday</strong>.</p>");
  assert.equal(plan(doc, "We ship on Monday.", "We ship on **Monday**."), null, "nothing left to change");
});

test("Accept all applies several suggestions in one go", () => {
  const doc = docFrom("<p>Alpha is first</p><p>Beta is second</p><p>Gamma is third</p>");
  const one = store(doc, plan(doc, "Alpha is first", "Alpha comes **first**"), "sg_1");
  const two = store(doc, plan(doc, "Gamma is third", "Gamma comes [third](https://example.com/third)"), "sg_3");
  assert.deepEqual(ds.applyDocSuggestions(doc, [one, two]), ["sg_1", "sg_3"]);
  assert.match(html(doc), /^<p>Alpha comes <strong>first<\/strong><\/p><p>Beta is second<\/p><p>Gamma comes <a [^>]*href="https:\/\/example\.com\/third"[^>]*>third<\/a><\/p>$/);
});

test("anchors follow other people's edits, and a deleted range is reported stale", () => {
  const server = docFrom("<p>Alpha beta gamma.</p><p>Second line.</p>");
  const stored = store(server, plan(server, "beta", "BETA"));
  const peer = new Y.Doc();
  Y.applyUpdate(peer, Y.encodeStateAsUpdate(server));
  // Someone else adds a paragraph at the top meanwhile.
  peer.transact(() => {
    const paragraph = new Y.XmlElement("paragraph");
    paragraph.insert(0, [new Y.XmlText("New first line")]);
    peer.getXmlFragment("default").insert(0, [paragraph]);
  });
  Y.applyUpdate(server, Y.encodeStateAsUpdate(peer));
  assert.deepEqual(ds.applyDocSuggestions(server, [stored]), ["sg_test"]);
  assert.equal(html(server), "<p>New first line</p><p>Alpha BETA gamma.</p><p>Second line.</p>");
  // The peer gets the accepted change too and both converge.
  Y.applyUpdate(peer, Y.encodeStateAsUpdate(server));
  assert.equal(html(peer), html(server));

  const gone = docFrom("<p>Remove me entirely.</p><p>Stay.</p>");
  const doomed = store(gone, plan(gone, "Remove me", "Keep me"));
  gone.transact(() => gone.getXmlFragment("default").delete(0, 1));
  assert.deepEqual(ds.applyDocSuggestions(gone, [doomed]), []);
});

test("appending adds blocks at the end; unsafe links are dropped from stored suggestions", () => {
  const doc = docFrom("<p>Intro</p>");
  const body = plan(doc, null, "## Next steps\n\n1. Ship");
  assert.equal(body.mode, "append");
  ds.applyDocSuggestions(doc, [store(doc, body)]);
  assert.equal(html(doc), "<p>Intro</p><h2>Next steps</h2><ol><li><p>Ship</p></li></ol>");
  const cleaned = ds.sanitizeDocNodes([
    { content: [{ marks: [{ attrs: { href: "javascript:alert(1)" }, type: "link" }], text: "x", type: "text" }], type: "paragraph" },
  ]);
  assert.equal(cleaned[0].content[0].marks, undefined);
  assert.equal(ds.sanitizeDocNodes([{ type: "script" }]), null);
  assert.equal(suggestions.sanitizeSuggestion("x", { content: [{ type: "paragraph" }], from: "", kind: "doc", mode: "inline", to: "" }), null);
});

test("resolving keeps who did it; revisions replace the entry in place", () => {
  const doc = docFrom("<p>One two three.</p>");
  const stored = store(doc, plan(doc, "two", "2"));
  Y.applyUpdate(doc, suggestions.suggestionUpdate(doc, { ...stored, markdown: "TWO", revision: 2 }));
  assert.equal(suggestions.readSuggestions(doc).length, 1);
  assert.equal(suggestions.readSuggestions(doc)[0].revision, 2);
  suggestions.resolveSuggestions(doc, ["sg_test"], "accepted", { id: "u1", name: "Jordan Park" });
  const [resolved] = suggestions.readSuggestions(doc);
  assert.equal(resolved.status, "accepted");
  assert.equal(resolved.resolvedBy.name, "Jordan Park");
  assert.equal(suggestions.pendingSuggestions(doc).length, 0);
});

test("sheet suggestions keep cell formats and formulas", () => {
  const doc = new Y.Doc();
  sheetModel.ensureSheetDoc(doc);
  const sheet = sheetModel.listSheets(doc)[0];
  sheet.styles.set(sheetModel.cellKey(1, 1), { bold: true, format: "currency" });
  assert.equal(suggestions.sheetValueForFormat("$1,200.50", { format: "currency" }), "1200.5");
  assert.equal(suggestions.sheetValueForFormat("15%", { format: "percent" }), "0.15");
  assert.equal(suggestions.sheetValueForFormat("(30)", { format: "number" }), "-30");
  assert.equal(suggestions.sheetValueForFormat("=SUM(B2:B3)", { format: "currency" }), "=SUM(B2:B3)");
  assert.equal(suggestions.sheetValueForFormat("$1,200", undefined), "$1,200");
  const suggestion = {
    cells: [
      { address: "B2", before: "", value: "1200" },
      { address: "B4", before: "", value: "=B2*2" },
    ],
    createdAt: "2026-11-28T10:00:00.000Z",
    id: "sg_sheet",
    kind: "sheet",
    revision: 1,
    sheetId: sheet.id,
    status: "pending",
    summary: "Fill",
  };
  Y.applyUpdate(doc, suggestions.suggestionUpdate(doc, suggestion));
  suggestions.acceptSheetSuggestion(doc, sheet, suggestions.readSuggestions(doc)[0], { id: "u1", name: "Alex" });
  assert.equal(sheet.cells.get(sheetModel.cellKey(1, 1)), "1200");
  assert.equal(sheet.cells.get(sheetModel.cellKey(3, 1)), "=B2*2");
  assert.deepEqual(sheet.styles.get(sheetModel.cellKey(1, 1)), { bold: true, format: "currency" });
  assert.equal(suggestions.readSuggestions(doc)[0].status, "accepted");
});
