import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

/**
 * Space canvas: elements read from the shared document defensively,
 * connectors attach to box outlines, copies re-bind inside the copy, and two
 * peers converge on the same elements. Service-free.
 */

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});

const canvas = await jiti.import("../lib/spaces/canvas-elements.ts");
const Y = await jiti.import("yjs");
const suggestions = await jiti.import("../lib/spaces/suggestions.ts");
const sheets = await jiti.import("../lib/spaces/sheet-model.ts");
const shared = await jiti.import("../lib/spaces/shared.ts");

test("AI suggestions travel as a Yjs update, are sanitized, and accepting a sheet one writes the cells", () => {
  const server = new Y.Doc();
  sheets.ensureSheetDoc(server);
  const client = new Y.Doc();
  Y.applyUpdate(client, Y.encodeStateAsUpdate(server));
  const update = suggestions.suggestionUpdate(server, {
    cells: [{ address: "c2", before: "", value: "=A2+B2" }, { address: "bad", before: "", value: "x" }],
    createdAt: "2026-11-27T10:00:00.000Z",
    id: "sg_one",
    kind: "sheet",
    sheetId: sheets.listSheets(server)[0].id,
    summary: "Add a total",
  });
  Y.applyUpdate(client, update);
  const [suggestion] = suggestions.readSuggestions(client);
  assert.equal(suggestion.kind, "sheet");
  assert.deepEqual(suggestion.cells.map((cell) => cell.address), ["C2"]);
  const sheet = sheets.listSheets(client)[0];
  assert.equal(suggestion.status, "pending");
  suggestions.acceptSheetSuggestion(client, sheet, suggestion, { id: "u1", name: "Jordan Park" });
  assert.equal(sheet.cells.get(sheets.cellKey(1, 2)), "=A2+B2");
  assert.equal(suggestions.pendingSuggestions(client).length, 0);
  assert.equal(suggestions.readSuggestions(client)[0].resolvedBy.name, "Jordan Park");
  assert.equal(suggestions.sanitizeSuggestion("x", { kind: "script" }), null);
  assert.equal(suggestions.normalizeText("  We  ship\n on Monday "), "We ship on Monday");
});

test("only the server's ai signal is accepted, clamped", () => {
  const signal = shared.parseSpaceSignal(JSON.stringify({ itemId: "a".repeat(80), label: "x".repeat(200), state: "working", t: "ai" }));
  assert.equal(signal.itemId.length, 64);
  assert.equal(signal.label.length, 120);
  assert.equal(shared.parseSpaceSignal(JSON.stringify({ state: "dancing", t: "ai" })), null);
});

test("stored elements are sanitized and junk is dropped", () => {
  assert.equal(canvas.sanitizeElement("a", null), null);
  assert.equal(canvas.sanitizeElement("a", { type: "script" }), null);
  assert.equal(canvas.sanitizeElement("x".repeat(65), { type: "sticky" }), null);
  const shape = canvas.sanitizeElement("s1", { color: "nope", h: -5, shape: "hexagon", text: 42, type: "shape", w: 1e12, x: "1", y: 3 });
  assert.equal(shape.type, "shape");
  assert.equal(shape.shape, "rect");
  assert.equal(shape.color, "blue");
  assert.equal(shape.text, "");
  assert.equal(shape.x, 0);
  assert.equal(shape.h, canvas.MIN_ELEMENT_SIZE);
  assert.equal(shape.w, 4000);
  const sticky = canvas.sanitizeElement("s2", { text: "x".repeat(5000), type: "sticky" });
  assert.equal(sticky.text.length, 4000);
  assert.equal(canvas.sanitizeElement("p", { points: [1], type: "path" }), null);
  const path = canvas.sanitizeElement("p", { points: [1, 2, 3], type: "path" });
  assert.deepEqual(path.points, [1, 2]);
  const connector = canvas.sanitizeElement("c", { end: { bind: 5, x: 10, y: 10 }, start: { bind: "card", x: 0, y: 0 }, type: "connector" });
  assert.equal(connector.start.bind, "card");
  assert.equal(connector.end.bind, null);
  assert.equal(connector.arrow, true);
});

test("connector ends sit on the outline of what they are attached to", () => {
  const box = { h: 100, id: "b", shape: "rect", w: 200, x: 0, y: 0, z: 1 };
  const right = canvas.outlinePoint(box, { x: 500, y: 50 }, 0);
  assert.deepEqual(right, { x: 200, y: 50 });
  const ellipse = { ...box, shape: "ellipse" };
  const down = canvas.outlinePoint(ellipse, { x: 100, y: 500 }, 0);
  assert.equal(Math.round(down.y), 100);
  const diamond = { ...box, shape: "diamond" };
  const corner = canvas.outlinePoint(diamond, { x: 1000, y: 50 }, 0);
  assert.equal(Math.round(corner.x), 200);

  const targets = new Map([["b", box], ["c", { ...box, id: "c", x: 400 }]]);
  const points = canvas.connectorPoints(
    { arrow: true, color: "gray", end: { bind: "c", x: 0, y: 0 }, id: "k", start: { bind: "b", x: 0, y: 0 }, type: "connector", z: 2 },
    targets,
  );
  assert.ok(points.start.x > 200 && points.start.x < 210);
  assert.ok(points.end.x < 400 && points.end.x > 390);
  assert.equal(canvas.bindTargetAt({ x: 450, y: 50 }, targets.values())?.id, "c");
  assert.equal(canvas.bindTargetAt({ x: 450, y: 50 }, targets.values(), "c"), null);
});

test("copies get new ids and connectors re-bind to the copied boxes", () => {
  const shape = { color: "blue", h: 10, id: "a", shape: "rect", text: "", type: "shape", w: 10, x: 0, y: 0, z: 1 };
  const outside = { bind: "card-1", x: 5, y: 5 };
  const connector = { arrow: true, color: "gray", end: outside, id: "k", start: { bind: "a", x: 0, y: 0 }, type: "connector", z: 2 };
  const [copyShape, copyConnector] = canvas.duplicateElements([shape, connector], { x: 24, y: 24 }, 10);
  assert.notEqual(copyShape.id, "a");
  assert.equal(copyShape.x, 24);
  assert.equal(copyShape.z, 11);
  assert.equal(copyConnector.start.bind, copyShape.id);
  // Not part of the copy: becomes a free end.
  assert.equal(copyConnector.end.bind, null);
});

test("pen strokes become a box with relative points", () => {
  const path = canvas.pathFromPoints([{ x: 10, y: 10 }, { x: 30, y: 50 }], 4);
  assert.equal(path.x, 6);
  assert.equal(path.y, 6);
  assert.deepEqual(path.points, [4, 4, 24, 44]);
  assert.match(canvas.smoothPath(path.points), /^M4\.0 4\.0/);
});

test("two peers drawing at once converge on the same elements", () => {
  const left = new Y.Doc();
  const right = new Y.Doc();
  left.on("update", (update) => Y.applyUpdate(right, update));
  right.on("update", (update) => Y.applyUpdate(left, update));
  left.getMap("elements").set("one", { color: "red", h: 50, text: "a", type: "sticky", w: 50, x: 0, y: 0, z: 1 });
  right.getMap("elements").set("two", { color: "blue", h: 50, shape: "ellipse", text: "", type: "shape", w: 50, x: 100, y: 0, z: 2 });
  const read = (doc) => [...doc.getMap("elements").keys()].sort();
  assert.deepEqual(read(left), ["one", "two"]);
  assert.deepEqual(read(right), ["one", "two"]);

  // Undo only takes back your own change.
  const undo = new Y.UndoManager([left.getMap("elements")]);
  left.getMap("elements").set("three", { h: 10, text: "", type: "sticky", w: 10, x: 0, y: 0, z: 3 });
  undo.undo();
  assert.deepEqual(read(right), ["one", "two"]);
});
