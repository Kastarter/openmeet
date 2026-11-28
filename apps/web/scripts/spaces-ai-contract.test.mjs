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
