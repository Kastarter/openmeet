import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

/**
 * Spaces: who may do what, the shared sheet model and formula engine, card
 * placement, comment anchors, collab tokens and the guest scope. Service-free.
 */

process.env.COLLAB_TOKEN_SECRET ??= "spaces-contract-secret-0123456789abcdef-xyz";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});

const policy = await jiti.import("../lib/spaces/policy.ts");
const shared = await jiti.import("../lib/spaces/shared.ts");
const sheets = await jiti.import("../lib/spaces/sheet-model.ts");
const anchors = await jiti.import("../lib/spaces/anchors.ts");
const tokens = await jiti.import("../lib/spaces/token.ts");
const scope = await jiti.import("../lib/session-scope.ts");
const Y = await jiti.import("yjs");

const base = { callAccess: false, guest: false, invitee: false, organizer: false, scopeMatches: true, sessionScope: "full" };

test("organizer and invitees with a workspace session edit", () => {
  assert.equal(policy.decideSpaceRole({ ...base, organizer: true }), "edit");
  assert.equal(policy.decideSpaceRole({ ...base, invitee: true }), "edit");
});

test("a workspace member with the link edits only while they could join the call", () => {
  assert.equal(policy.decideSpaceRole({ ...base, callAccess: true }), "edit");
  assert.equal(policy.decideSpaceRole(base), null);
});

test("guests view and comment, never edit", () => {
  const guest = { ...base, guest: true, sessionScope: "invite" };
  assert.equal(policy.decideSpaceRole({ ...guest, callAccess: true }), "comment");
  assert.equal(policy.decideSpaceRole({ ...guest, callAccess: false }), null);
  // An emailed invitee on an invite-scoped session is a guest too, bound to its meeting.
  assert.equal(policy.decideSpaceRole({ ...base, invitee: true, sessionScope: "invite" }), "comment");
  // A scoped session for another meeting gets nothing, even with call access.
  assert.equal(policy.decideSpaceRole({ ...guest, callAccess: true, scopeMatches: false }), null);
  // Being organizer-looking never upgrades a guest session.
  assert.equal(policy.decideSpaceRole({ ...guest, callAccess: true, organizer: true }), "comment");
});

test("guests resolve only their own threads; editors resolve any", () => {
  assert.equal(policy.canResolveThread("edit", "u1", "u2"), true);
  assert.equal(policy.canResolveThread("comment", "u1", "u1"), true);
  assert.equal(policy.canResolveThread("comment", "u1", "u2"), false);
  assert.equal(policy.canEditSpace("comment"), false);
  assert.equal(policy.canCommentInSpace("comment"), true);
});

test("document names are strict", () => {
  assert.deepEqual(shared.parseDocName("space:abc_123"), { id: "abc_123", type: "space" });
  assert.deepEqual(shared.parseDocName(shared.itemDocName("x1")), { id: "x1", type: "item" });
  for (const bad of ["space:", "item:a/b", "other:1", "space:abc:def", `item:${"a".repeat(65)}`]) {
    assert.equal(shared.parseDocName(bad), null, bad);
  }
});

test("meeting files map to card kinds", () => {
  const kind = shared.spaceKindForAttachment;
  assert.equal(kind("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "a.docx"), "doc");
  assert.equal(kind("text/markdown", "notes.md"), "doc");
  assert.equal(kind("text/csv", "data.csv"), "sheet");
  assert.equal(kind("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "b.xlsx"), "sheet");
  assert.equal(kind("application/pdf", "c.pdf"), "file");
  assert.equal(kind("image/png", "d.png"), "file");
  assert.equal(kind("application/vnd.openxmlformats-officedocument.presentationml.presentation", "e.pptx"), "file");
  assert.equal(shared.filePreviewMode("application/vnd.ms-powerpoint", "e.ppt"), "office");
});

test("new cards never overlap existing ones", () => {
  const placed = [];
  for (let index = 0; index < 12; index += 1) {
    const size = shared.DEFAULT_CARD_SIZE[index % 2 ? "sheet" : "doc"];
    const position = index % 3 === 0 ? shared.placeNear(placed, size, { x: 100, y: 100 }) : shared.nextCardPosition(placed, size);
    const rect = { ...size, ...position };
    for (const other of placed) {
      const overlap = rect.x < other.x + other.w && other.x < rect.x + rect.w && rect.y < other.y + other.h && other.y < rect.y + rect.h;
      assert.equal(overlap, false, `card ${index} overlaps`);
    }
    placed.push(rect);
  }
});

test("layouts from the canvas document are clamped", () => {
  assert.equal(shared.sanitizeRect({ h: 10, w: 10, x: "1", y: 0 }), null);
  const rect = shared.sanitizeRect({ h: 10, w: 99_999, x: 5e9, y: -1, z: 3.6 });
  assert.equal(rect.h, shared.MIN_CARD_SIZE.h);
  assert.equal(rect.w, shared.MAX_CARD_SIZE.w);
  assert.equal(rect.x, 1_000_000);
  assert.equal(rect.z, 4);
});

test("stateless signals are parsed defensively", () => {
  assert.deepEqual(shared.parseSpaceSignal('{"t":"items"}'), { t: "items" });
  assert.equal(shared.parseSpaceSignal("not json"), null);
  assert.equal(shared.parseSpaceSignal('{"t":"comments"}'), null);
  const summon = shared.parseSpaceSignal(JSON.stringify({ by: "x".repeat(200), itemId: null, name: "Maya", t: "summon" }));
  assert.equal(summon.by.length, 64);
});

test("comment anchors are validated per card kind", () => {
  assert.equal(anchors.anchorSchema.safeParse({ kind: "point", page: 1, x: 0.5, y: 2 }).success, false);
  assert.equal(anchors.anchorSchema.safeParse({ kind: "cell", col: 1, row: 2, sheetId: "s1" }).success, true);
  assert.equal(anchors.anchorSchema.safeParse({ from: "AA==", kind: "text", quote: "hi", to: "AQ==" }).success, true);
  assert.equal(anchors.anchorSchema.safeParse({ from: "<script>", kind: "text", quote: "", to: "AQ==" }).success, false);
  assert.equal(anchors.anchorMatchesItem({ kind: "point", page: 1, x: 0, y: 0 }, "file"), true);
  assert.equal(anchors.anchorMatchesItem({ kind: "point", page: 1, x: 0, y: 0 }, "doc"), false);
  const region = { kind: "region", page: 2, quote: "net revenue", rects: [{ h: 0.02, w: 0.3, x: 0.1, y: 0.4 }] };
  assert.equal(anchors.anchorSchema.safeParse(region).success, true);
  assert.equal(anchors.anchorSchema.safeParse({ ...region, rects: [] }).success, false);
  assert.equal(anchors.anchorSchema.safeParse({ ...region, rects: [{ h: 2, w: 0.1, x: 0, y: 0 }] }).success, false);
  assert.equal(anchors.anchorMatchesItem(region, "file"), true);
  assert.equal(anchors.anchorMatchesItem(region, "sheet"), false);
});

test("column names and cell addresses round trip", () => {
  assert.equal(sheets.columnName(0), "A");
  assert.equal(sheets.columnName(25), "Z");
  assert.equal(sheets.columnName(26), "AA");
  assert.equal(sheets.columnName(701), "ZZ");
  for (const address of ["A1", "Z9", "AA10", "AZ300"]) {
    const point = sheets.parseCellAddress(address);
    assert.equal(sheets.cellAddress(point.row, point.col), address);
  }
});

test("pasted formulas shift relative references only", () => {
  assert.equal(sheets.shiftFormula("=A1+$B$2+C$3+$D4", 2, 1), "=B3+$B$2+D$3+$D6");
  assert.equal(sheets.shiftFormula("=SUM(B2:B3)", 3, 0), "=SUM(B5:B6)");
  assert.equal(sheets.shiftFormula('="A1"&A1', 1, 0), '="A1"&A2');
  assert.equal(sheets.shiftFormula("='Q1 plan'!A1", 1, 1), "='Q1 plan'!B2");
  assert.equal(sheets.shiftFormula("=LOG10(A1)", 1, 0), "=LOG10(A2)");
  assert.equal(sheets.shiftFormula("=A1", -1, 0), "=#REF!");
});

test("inserting and deleting rows and columns rewrites references", () => {
  const rows = (at, count) => ({ at, axis: "row", count });
  const cols = (at, count) => ({ at, axis: "col", count });
  const local = { local: true, sheetName: "Budget" };
  assert.equal(sheets.shiftFormulaForEdit("=A1+A3+$A$3", rows(1, 2), local), "=A1+A5+$A$5");
  assert.equal(sheets.shiftFormulaForEdit("=SUM(B2:B4)", rows(2, 1), local), "=SUM(B2:B5)");
  assert.equal(sheets.shiftFormulaForEdit("=SUM(B2:B4)", rows(1, -1), local), "=SUM(B2:B3)");
  assert.equal(sheets.shiftFormulaForEdit("=SUM(B2:B4)", rows(1, -3), local), "=SUM(#REF!)");
  assert.equal(sheets.shiftFormulaForEdit("=B3*2", rows(2, -1), local), "=#REF!*2");
  assert.equal(sheets.shiftFormulaForEdit('=C1&"B1"', cols(1, 1), local), '=D1&"B1"');
  assert.equal(sheets.shiftFormulaForEdit("=Other!A2+A2", rows(0, 1), local), "=Other!A2+A3");
  const remote = { local: false, sheetName: "Q1 plan" };
  assert.equal(sheets.shiftFormulaForEdit("='Q1 plan'!A2+A2", rows(0, 1), remote), "='Q1 plan'!A3+A2");
  assert.equal(sheets.shiftFormulaForEdit("=LOG10(A1)", cols(0, 1), local), "=LOG10(B1)");
});

test("a row or column edit moves cells, styles and widths and fixes formulas on every tab", () => {
  const doc = new Y.Doc();
  const sheet = sheets.addSheet(doc, { name: "Budget", rows: 10, cols: 5 });
  const other = sheets.addSheet(doc, { name: "Summary" });
  sheets.setCellInput(sheet, 0, 0, "1");
  sheets.setCellInput(sheet, 1, 0, "2");
  sheets.setCellInput(sheet, 2, 0, "=SUM(A1:A2)");
  sheets.mergeCellStyle(sheet, 1, 0, { bold: true });
  sheets.setCellInput(other, 0, 0, "=Budget!A3");
  sheets.editSheetStructure(doc, sheet, { at: 1, axis: "row", count: 1 });
  assert.equal(sheet.cells.get("1,0"), undefined);
  assert.equal(sheet.cells.get("2,0"), "2");
  assert.equal(sheet.cells.get("3,0"), "=SUM(A1:A3)");
  assert.deepEqual(sheet.styles.get("2,0"), { bold: true });
  assert.equal(other.cells.get("0,0"), "=Budget!A4");
  assert.equal(sheet.map.get("rows"), 11);
  sheet.widths.set("1", 200);
  sheets.setCellInput(sheet, 0, 2, "=A1");
  sheets.editSheetStructure(doc, sheet, { at: 0, axis: "col", count: -1 });
  assert.equal(sheet.cells.get("0,1"), "=#REF!");
  assert.equal(sheet.widths.get("0"), 200);
  assert.equal(sheet.map.get("cols"), 4);
  // Never below one row or column.
  sheets.editSheetStructure(doc, sheet, { at: 0, axis: "col", count: -50 });
  assert.equal(sheet.map.get("cols"), 1);
});

test("clipboard TSV round trips quoted cells", () => {
  const rows = [["a", 'say "hi"', "line\nbreak"], ["1", "", "=A1"]];
  assert.deepEqual(sheets.parseDelimited(sheets.toTsv(rows), "\t"), rows);
  assert.deepEqual(sheets.parseDelimited("x,y\n1,2"), [["x", "y"], ["1", "2"]]);
});

test("cell input becomes typed engine input", () => {
  assert.equal(sheets.engineInput("12.5"), 12.5);
  assert.equal(sheets.engineInput("50%"), 0.5);
  assert.equal(sheets.engineInput("=A1"), "=A1");
  assert.equal(sheets.engineInput("TRUE"), true);
  assert.equal(sheets.engineInput("hello"), "hello");
  assert.equal(sheets.formatCellValue(0.25, "percent"), "25%");
  assert.equal(sheets.formatCellValue(1234.5, "currency"), "$1,234.50");
});

test("two peers editing a sheet converge and compute the same values", async () => {
  const { SheetEngine, loadHyperFormula } = await jiti.import("../lib/spaces/sheet-engine.ts");
  const left = new Y.Doc();
  const right = new Y.Doc();
  left.on("update", (update) => Y.applyUpdate(right, update));
  right.on("update", (update) => Y.applyUpdate(left, update));
  sheets.ensureSheetDoc(left);
  const [leftSheet] = sheets.listSheets(left);
  const [rightSheet] = sheets.listSheets(right);
  sheets.setCellInput(leftSheet, 0, 0, "40");
  sheets.setCellInput(rightSheet, 0, 1, "=A1*2+1");
  sheets.mergeCellStyle(rightSheet, 0, 0, { bold: true });
  sheets.setCellInput(leftSheet, 0, 0, "41");
  const engine = new SheetEngine(await loadHyperFormula(), right);
  assert.equal(engine.value(rightSheet.id, 0, 1).display, "83");
  sheets.setCellInput(leftSheet, 0, 0, "1");
  assert.equal(engine.value(rightSheet.id, 0, 1).display, "3");
  assert.deepEqual(rightSheet.styles.get("0,0"), { bold: true });
  sheets.setCellInput(leftSheet, 1, 0, "=1/0");
  assert.equal(engine.value(rightSheet.id, 1, 0).error, true);
  // A renamed tab keeps cross-sheet formulas working after the rebuild.
  const second = sheets.addSheet(left, { name: "Plan" });
  sheets.setCellInput(second, 0, 0, "=Sheet 1!A1".replace("Sheet 1", "'Sheet 1'"));
  assert.equal(engine.value(second.id, 0, 0).display, "1");
  engine.destroy();
});

test("collab tokens carry the role and reject tampering", async () => {
  const token = await tokens.mintCollabToken({
    color: "#3E63DD",
    meetingId: "m1",
    name: "Maya",
    role: "comment",
    spaceId: "s1",
    userId: "u1",
  });
  const claims = await tokens.verifyCollabToken(token);
  assert.equal(claims.role, "comment");
  assert.equal(claims.spaceId, "s1");
  const [header, payload, signature] = token.split(".");
  const forged = JSON.parse(Buffer.from(payload, "base64url").toString());
  forged.role = "edit";
  await assert.rejects(tokens.verifyCollabToken(`${header}.${Buffer.from(JSON.stringify(forged)).toString("base64url")}.${signature}`));
  const internal = await tokens.mintInternalSignalToken("s1");
  await assert.rejects(tokens.verifyCollabToken(internal), "an internal token is not a browser token");
  assert.deepEqual(await tokens.verifyInternalSignalToken(internal), { spaceId: "s1" });
  const expired = await tokens.mintCollabToken({ color: "#000", meetingId: "m", name: "x", role: "edit", spaceId: "s", userId: "u" }, -10);
  await assert.rejects(tokens.verifyCollabToken(expired));
});

test("guests may open only their own meeting's Space", () => {
  assert.equal(scope.scopedPageAllowed("/m/own/space", "", "own"), true);
  assert.equal(scope.scopedPageAllowed("/m/other/space", "", "own"), false);
  assert.equal(scope.scopedApiAllowed("/api/meetings/abc/space/threads/t1/comments", { guest: true }), true);
  assert.equal(scope.scopedApiAllowed("/api/meetings/abc/space/../../messaging", { guest: true }), false);
});

test("reviewing an AI suggestion closes the answers and scrolls the card to it", async () => {
  const { readFile } = await import("node:fs/promises");
  const box = await readFile(new URL("../components/spaces/space-ai.tsx", import.meta.url), "utf8");
  assert.match(box, /setOpen\(false\);\s*onShowItem\(entry\.itemId, entry\.suggestionId\);/u);
  const shell = await readFile(new URL("../components/spaces/space-shell.tsx", import.meta.url), "utf8");
  assert.match(shell, /if \(suggestionId\) revealSuggestion\(itemId, suggestionId\);/u);
  // Only the card's own scroller moves; scrollIntoView could shift the clipped canvas.
  assert.doesNotMatch(shell.slice(shell.indexOf("function revealSuggestion"), shell.indexOf("function revealSuggestion") + 1500), /scrollIntoView/u);
});

test("Word and Excel files are readable by OpenMeet AI but still open as co-edited cards", async () => {
  const { attachmentTextKind } = shared;
  const docx = {
    contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    filename: "Launch Review Agenda.docx",
  };
  const xlsx = {
    contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    filename: "Regions.xlsx",
  };
  // read_meeting_file used to say a .docx had "no readable text".
  assert.equal(attachmentTextKind(docx), "office");
  assert.equal(attachmentTextKind(xlsx), "office");
  assert.equal(attachmentTextKind({ contentType: "application/octet-stream", filename: "notes.docx" }), "office");
  assert.equal(attachmentTextKind({ contentType: "image/png", filename: "shot.png" }), null);
  // Display is unchanged: they still become doc and sheet cards.
  assert.equal(shared.filePreviewMode(docx.contentType, docx.filename), "none");
});

test("Save a version stores a restorable snapshot", async () => {
  const { readFile } = await import("node:fs/promises");
  const route = await readFile(new URL("../app/api/meetings/[id]/space/items/[itemId]/export/route.ts", import.meta.url), "utf8");
  // It used to store an export file that Version history could not restore.
  assert.match(route, /if \(body\.saveOnly\) \{[\s\S]*?saveSnapshotVersion\(\{/u);
});

test("a new comment box takes focus after the card under the click", async () => {
  const { readFile } = await import("node:fs/promises");
  const popover = await readFile(new URL("../components/spaces/comment-popover.tsx", import.meta.url), "utf8");
  assert.match(popover, /if \(input && document\.activeElement !== input\) input\.focus\(\{ preventScroll: true \}\);/u);
});

test("spreadsheets are read cell by cell, not through a clipped PDF", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../lib/spaces/file-text.ts", import.meta.url), "utf8");
  // Through LibreOffice's PDF a header wider than its column read "Contract v".
  assert.match(source, /SPREADSHEET_EXTENSIONS\.has\(fileExtension\(attachment\.filename\)\)[\s\S]*?XLSX\.utils\.sheet_to_csv/u);
});
