import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

import { makeTextPdf } from "./support/pdf-fixture";
import { startLlmStub } from "./support/llm-stub";

/**
 * OpenMeet AI review flow on the Space canvas, against the e2e model stub, in
 * dark mode: the AI reads a whole multi-page PDF (and long ones through
 * read_pdf), a selection becomes a formatted suggestion shown in place, two
 * people see suggestions and their resolution live, "Ask to change…"
 * revises the same suggestion, Accept all applies the rest, an accept keeps a
 * version that restores, and a guest gets no AI and no review.
 *
 *   start the app with LLM_PROVIDER=openai-compatible LLM_OPENAI_BASE_URL=http://127.0.0.1:<LLM_STUB_PORT>/v1 LLM_OPENAI_MODEL=stub
 *   E2E_BASE_URL=http://localhost:3001 LLM_STUB_PORT=8799 npx playwright test e2e/spaces-ai-review.spec.ts --workers=1
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const stubPort = Number(process.env.LLM_STUB_PORT ?? 8799);
const shots = process.env.SPACES_SHOTS_DIR ?? "test-results";
const alex = { email: "alex.review@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan.review@example.com", name: "Jordan Park" };

test.use({ actionTimeout: 15_000, baseURL: baseUrl, colorScheme: "dark" });
test.describe.configure({ mode: "serial" });
test.setTimeout(150_000);

let browser: Browser;
let contexts: BrowserContext[] = [];
let alexPage: Page;
let jordanPage: Page;
let guestPage: Page;
let stub: Awaited<ReturnType<typeof startLlmStub>>;
let meeting: { id: string; slug: string };
let orderDocId = "";

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function api<T>(page: Page, path: string, body: unknown) {
  return page.evaluate(
    async ({ body, path }) => {
      const response = await fetch(path, { body: JSON.stringify(body), headers: { "Content-Type": "application/json" }, method: "POST" });
      return { body: (await response.json().catch(() => null)) as unknown, status: response.status };
    },
    { body, path },
  ) as Promise<{ body: T; status: number }>;
}

function spaceApi(path = "") {
  return `/api/meetings/${encodeURIComponent(meeting.id)}/space${path}?slug=${encodeURIComponent(meeting.slug)}`;
}

async function uploadPdf(page: Page, name: string, pages: string[]) {
  const bytes = Array.from(makeTextPdf(pages));
  return page.evaluate(
    async ({ bytes, name, path }) => {
      const form = new FormData();
      form.append("file", new File([new Uint8Array(bytes)], name, { type: "application/pdf" }));
      const response = await fetch(path, { body: form, method: "POST" });
      return (await response.json()) as { item: { id: string } };
    },
    { bytes, name, path: spaceApi("/files") },
  );
}

function card(page: Page, itemId: string) {
  return page.locator(`[data-item-id="${itemId}"]`);
}

async function openSpace(page: Page, query = "") {
  await page.goto(`/m/${meeting.slug}/space${query}`);
  await expect(page.getByTestId("space-toolbar")).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __openMeetSpace?: { canvas: { isSynced: boolean } } }).__openMeetSpace?.canvas.isSynced, undefined, {
    timeout: 20_000,
  });
}

async function enter(page: Page, itemId: string) {
  const box = (await card(page, itemId).boundingBox())!;
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await expect(card(page, itemId)).toHaveAttribute("data-entered", "");
}

async function selectCard(page: Page, itemId: string) {
  // The title bar: never the doc toolbar of an entered card.
  await card(page, itemId).getByTestId("space-card-title").click();
}

async function ask(page: Page, prompt: string) {
  const field = page.getByTestId("space-ai").locator("textarea, input").first();
  await field.click();
  await field.fill(prompt);
  await page.keyboard.press("Enter");
}

async function typeDoc(page: Page, itemId: string, lines: string[]) {
  await enter(page, itemId);
  await card(page, itemId).getByTestId("space-doc-editor").click();
  for (const [index, line] of lines.entries()) {
    if (index) await page.keyboard.press("Enter");
    await page.keyboard.type(line);
  }
}

test.beforeAll(async ({ playwright }) => {
  stub = await startLlmStub(stubPort);
  browser = await playwright.chromium.launch();
  const viewport = { height: 900, width: 1440 };
  contexts = await Promise.all([0, 1, 2].map(() => browser.newContext({ colorScheme: "dark", viewport })));
  // OpenMeet's own theme setting (it does not follow the OS by default).
  await Promise.all(contexts.map((context) => context.addInitScript(() => localStorage.setItem("openmeet-theme", "dark"))));
  [alexPage, jordanPage, guestPage] = await Promise.all(contexts.map((context) => context.newPage()));
  await signIn(alexPage, alex);
  await signIn(jordanPage, jordan);
  const created = await api<{ meeting: { id: string; slug: string } }>(alexPage, "/api/meetings", {
    durationMinutes: 60,
    participants: [jordan.email],
    title: "AI review e2e",
  });
  meeting = created.body.meeting;
  await guestPage.goto(`/login/sign-in?next=${encodeURIComponent(`/m/${meeting.slug}`)}`);
  await guestPage.locator('input[name="name"]').first().fill("Riley Guest");
  await guestPage.getByRole("button", { name: "Join a meeting as guest" }).click();
  await guestPage.waitForURL((url) => url.pathname.startsWith("/m/"));
});

test.afterAll(async () => {
  await browser?.close();
  await stub?.close();
});

test("the AI answers about page 3 of a multi-page PDF with no selection, and reads long PDFs by page", async () => {
  const brief = await uploadPdf(alexPage, "Venue brief.pdf", [
    "Venue brief\nPrepared for the launch team",
    "Schedule\nDoors open at 18:00",
    "Capacity\nThe hall seats 240 guests at round tables",
    "Contacts\nAsk for Sam at the front desk",
  ]);
  await openSpace(alexPage, `?item=${brief.item.id}`);
  await selectCard(alexPage, brief.item.id);
  await expect(alexPage.getByTestId("space-ai-context")).toContainText("Venue brief");
  await ask(alexPage, "What does page 3 say?");
  await expect(alexPage.getByTestId("space-ai-answer").last()).toContainText("The hall seats 240 guests", { timeout: 30_000 });
  const request = stub.requests.findLast((entry) => JSON.stringify(entry).includes("What does page 3 say?"));
  expect(JSON.stringify(request)).toContain("[Page 3]");
  expect(JSON.stringify(request)).not.toContain("Selected text");
  await alexPage.screenshot({ path: `${shots}/spaces-ai-pdf-page3.png` });

  // A long PDF: the first pages go with the request, the rest through read_pdf.
  // About 2,000 characters a page, in lines that fit on the page.
  const filler = Array.from({ length: 30 }, () => "Filler text about the venue logistics and catering arrangements.").join("\n");
  const long = await uploadPdf(
    alexPage,
    "Long handbook.pdf",
    Array.from({ length: 40 }, (_, index) => (index === 33 ? `Page thirty-four\nThe parking code is 4471 ${filler}` : `Section ${index + 1}\n${filler}`)),
  );
  await openSpace(alexPage, `?item=${long.item.id}`);
  await selectCard(alexPage, long.item.id);
  await ask(alexPage, "What is on page 34?");
  await expect(alexPage.getByTestId("space-ai-answer").last()).toContainText("The parking code is 4471", { timeout: 30_000 });
  await expect(alexPage.getByTestId("space-ai-panel")).toContainText("Read page 34 of Long handbook");
  const longRequest = stub.requests.findLast((entry) => JSON.stringify(entry).includes("What is on page 34?") && !JSON.stringify(entry).includes('"role":"tool"'));
  expect(JSON.stringify(longRequest)).toContain("call read_pdf");
  expect(JSON.stringify(longRequest)).not.toContain("[Page 34]");
});

test("a selection plus 'make this bold and a bulleted list' gives a formatted suggestion; Ask to change revises it in place", async () => {
  const docId = (await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { at: { x: 0, y: 700 }, kind: "doc", title: "Party plan" })).body.item.id;
  await openSpace(alexPage, `?item=${docId}`);
  await openSpace(jordanPage, `?item=${docId}`);
  await typeDoc(alexPage, docId, ["Plan", "Book the venue and order the food"]);
  // Select the second line only.
  await alexPage.keyboard.press("Home");
  await alexPage.keyboard.press("Shift+End");
  await card(alexPage, docId).getByTestId("space-doc-ask-ai").click();
  await expect(alexPage.getByTestId("space-ai-context")).toContainText("Party plan · 1 line selected");
  await alexPage.keyboard.type("make this bold and a bulleted list");
  await alexPage.keyboard.press("Enter");
  await expect(alexPage.getByTestId("space-ai-suggested")).toContainText("Bold bulleted list");

  // Shown in place on both screens: the old line struck, the new list with bold items.
  for (const page of [alexPage, jordanPage]) {
    const suggestion = card(page, docId).getByTestId("space-suggestion");
    await expect(suggestion).toHaveCount(1);
    await expect(suggestion.locator(".space-suggest-ins ul li strong")).toHaveText(["Book the venue", "Order the food"]);
    await expect(card(page, docId).locator(".space-suggest-del")).toContainText("Book the venue and order the food");
  }
  const firstId = await card(jordanPage, docId).getByTestId("space-suggestion").getAttribute("data-suggestion-id");
  await alexPage.keyboard.press("Escape");
  await jordanPage.screenshot({ path: `${shots}/spaces-ai-formatted-suggestion.png` });

  // Jordan asks to change it: the box opens attached to that suggestion.
  await card(jordanPage, docId).getByTestId("space-suggestion-ask").click();
  await expect(jordanPage.getByTestId("space-ai-context")).toContainText("Changing “Bold bulleted list”");
  await jordanPage.keyboard.type("use a numbered list instead");
  await jordanPage.keyboard.press("Enter");
  await expect(jordanPage.getByTestId("space-ai-suggested")).toContainText("Revised: Numbered list");
  const revisedRequest = stub.requests.findLast((entry) => JSON.stringify(entry).includes("use a numbered list instead"));
  expect(JSON.stringify(revisedRequest)).toContain(`You are revising suggestion ${firstId}`);
  for (const page of [alexPage, jordanPage]) {
    const suggestion = card(page, docId).getByTestId("space-suggestion");
    await expect(suggestion.locator(".space-suggest-ins ol li strong")).toHaveText(["Book the venue", "Order the food"]);
    await expect(suggestion).toHaveCount(1);
    await expect(suggestion).toHaveAttribute("data-suggestion-id", firstId!);
    await expect(suggestion).toHaveAttribute("data-revision", "2");
  }
  await jordanPage.screenshot({ path: `${shots}/spaces-ai-revised-suggestion.png` });

  // Alex accepts; Jordan sees the doc change and who accepted.
  await card(alexPage, docId).getByTestId("space-suggestion-accept").click();
  for (const page of [alexPage, jordanPage]) {
    await expect(card(page, docId).getByTestId("space-suggestion")).toHaveCount(0);
    await expect(card(page, docId).locator('[data-testid="space-doc-editor"] ol li strong')).toHaveText(["Book the venue", "Order the food"]);
    await expect(card(page, docId).locator('[data-testid="space-doc-editor"] p').first()).toHaveText("Plan");
  }
  await expect(jordanPage.getByText("Alex Morgan accepted “Numbered list”")).toBeVisible();
  await jordanPage.screenshot({ path: `${shots}/spaces-ai-accepted-jordan.png` });

  // The accept kept a version, which restores the doc.
  await card(alexPage, docId).getByTestId("space-card-menu").click();
  await alexPage.getByTestId("space-card-history").click();
  const history = alexPage.getByTestId("space-version-history");
  await expect(history.getByTestId("space-version").first()).toContainText("Before accepting: Numbered list");
  await expect(history.getByTestId("space-version").first()).toContainText("Alex Morgan");
  await alexPage.screenshot({ path: `${shots}/spaces-ai-version-history.png` });
  await history.getByTestId("space-version-restore").first().click();
  await expect(card(jordanPage, docId).getByTestId("space-doc-editor")).toContainText("Book the venue and order the food");
  await expect(card(jordanPage, docId).locator('[data-testid="space-doc-editor"] ol')).toHaveCount(0);
  await alexPage.keyboard.press("Escape");
});

test("several changes: a reject syncs live, then Accept all applies the rest with their formatting", async () => {
  const docId = (await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { at: { x: 700, y: 700 }, kind: "doc", title: "Order" })).body.item.id;
  await openSpace(alexPage, `?item=${docId}`);
  await openSpace(jordanPage, `?item=${docId}`);
  await typeDoc(alexPage, docId, ["Alpha is first", "Beta is second", "Gamma is third"]);
  await alexPage.keyboard.press("Escape");
  await selectCard(alexPage, docId);
  await ask(alexPage, "tidy this up");
  await expect(alexPage.getByTestId("space-ai-suggested")).toHaveCount(3);
  await expect(card(jordanPage, docId).getByTestId("space-suggestion")).toHaveCount(3);
  await expect(card(jordanPage, docId).getByTestId("space-suggestion-bar")).toContainText("OpenMeet AI suggests 3 changes");
  await jordanPage.screenshot({ path: `${shots}/spaces-ai-three-suggestions.png` });

  // Jordan rejects the middle one; it disappears for Alex too.
  await card(jordanPage, docId).locator('[data-testid="space-suggestion"]', { hasText: "Reword beta" }).getByTestId("space-suggestion-reject").click();
  await expect(card(alexPage, docId).getByTestId("space-suggestion")).toHaveCount(2);
  await expect(alexPage.getByText("Jordan Park rejected “Reword beta”")).toBeVisible();

  // A guest sees the suggestions live, with nothing to press.
  orderDocId = docId;
  await openSpace(guestPage, `?item=${docId}`);
  await expect(card(guestPage, docId).getByTestId("space-suggestion")).toHaveCount(2);
  await expect(card(guestPage, docId).locator(".space-suggest-ins strong")).toHaveText("first");
  await expect(card(guestPage, docId).getByTestId("space-suggestion-accept")).toHaveCount(0);
  await expect(card(guestPage, docId).getByTestId("space-suggestion-ask")).toHaveCount(0);
  await expect(card(guestPage, docId).getByTestId("space-suggestion-accept-all")).toHaveCount(0);
  await guestPage.screenshot({ path: `${shots}/spaces-ai-guest.png` });

  // The answer panel sits over the card foot; close it like a person would.
  await alexPage.getByRole("button", { name: "Close answers" }).click();
  await card(alexPage, docId).getByTestId("space-suggestion-accept-all").click();
  for (const page of [alexPage, jordanPage]) {
    const editor = card(page, docId).getByTestId("space-doc-editor");
    await expect(card(page, docId).getByTestId("space-suggestion")).toHaveCount(0);
    await expect(editor.locator("p")).toHaveText(["Alpha comes first", "Beta is second", "Gamma comes third"]);
    await expect(editor.locator("strong")).toHaveText("first");
    await expect(editor.locator('a[href="https://example.com/third"]')).toHaveText("third");
  }
  await jordanPage.screenshot({ path: `${shots}/spaces-ai-accept-all.png` });
  await expect(card(guestPage, docId).getByTestId("space-suggestion")).toHaveCount(0);
  await expect(card(guestPage, docId).getByTestId("space-doc-editor").locator("strong")).toHaveText("first");
});

test("guests see no AI box and cannot review", async () => {
  await openSpace(guestPage);
  await expect(guestPage.getByTestId("space-ai")).toHaveCount(0);
  expect((await api(guestPage, spaceApi("/ai"), { prompt: "hello" })).status).toBe(403);
  expect((await api(guestPage, spaceApi(`/items/${orderDocId}/suggestions`), { action: "accept" })).status).toBe(403);
});
