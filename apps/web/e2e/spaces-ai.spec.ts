import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

import { startLlmStub } from "./support/llm-stub";

/**
 * OpenMeet AI on the Space canvas, against the e2e model stub: the prompt box
 * knows the focused card and its selection, edits land as suggestions that
 * another person accepts, a sheet edit is suggested cell by cell, a new sheet
 * card is created, and a guest gets no AI.
 *
 *   start the app with LLM_PROVIDER=openai-compatible LLM_OPENAI_BASE_URL=http://127.0.0.1:8799/v1 LLM_OPENAI_MODEL=stub
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/spaces-ai.spec.ts --workers=1
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const stubPort = Number(process.env.LLM_STUB_PORT ?? 8799);
const alex = { email: "alex.ai@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan.ai@example.com", name: "Jordan Park" };

test.use({ actionTimeout: 15_000, baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);

let browser: Browser;
let contexts: BrowserContext[] = [];
let alexPage: Page;
let jordanPage: Page;
let guestPage: Page;
let stub: Awaited<ReturnType<typeof startLlmStub>>;
let meeting: { id: string; slug: string };
let docId: string;
let sheetId: string;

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

/** An item's stored layout from the Space bootstrap response. */
function findItem(payload: unknown, itemId: string): { h: number; w: number; x: number; y: number } {
  const items = (payload as { items?: Array<{ id: string }> }).items ?? (payload as { data?: { items?: Array<{ id: string }> } }).data?.items ?? [];
  const item = items.find((entry) => entry.id === itemId) as unknown as { h: number; w: number; x: number; y: number } | undefined;
  if (!item) throw new Error(`item ${itemId} not in the Space`);
  return item;
}

function card(page: Page, itemId: string) {
  return page.locator(`[data-item-id="${itemId}"]`);
}

async function openSpace(page: Page, query = "") {
  await page.goto(`/m/${meeting.slug}/space${query}`);
  await expect(page.getByTestId("space-toolbar")).toBeVisible();
  await page.waitForFunction(() => (window as unknown as { __openMeetSpace?: { canvas: { isSynced: boolean } } }).__openMeetSpace?.canvas.isSynced, undefined, { timeout: 20_000 });
}

async function enter(page: Page, itemId: string) {
  const box = (await card(page, itemId).boundingBox())!;
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await expect(card(page, itemId)).toHaveAttribute("data-entered", "");
}

test.beforeAll(async ({ playwright }) => {
  stub = await startLlmStub(stubPort);
  browser = await playwright.chromium.launch();
  const viewport = { height: 900, width: 1440 };
  contexts = await Promise.all([0, 1, 2].map(() => browser.newContext({ viewport })));
  [alexPage, jordanPage, guestPage] = await Promise.all(contexts.map((context) => context.newPage()));
  await signIn(alexPage, alex);
  await signIn(jordanPage, jordan);
  const created = await api<{ meeting: { id: string; slug: string } }>(alexPage, "/api/meetings", {
    durationMinutes: 60,
    participants: [jordan.email],
    title: "AI e2e",
  });
  meeting = created.body.meeting;
  docId = (await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { at: { x: 0, y: 0 }, kind: "doc", title: "Launch note" })).body.item.id;
  sheetId = (await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { at: { x: 600, y: 0 }, kind: "sheet", title: "Numbers" })).body.item.id;
  await guestPage.goto(`/login/sign-in?next=${encodeURIComponent(`/m/${meeting.slug}`)}`);
  await guestPage.locator('input[name="name"]').first().fill("Riley Guest");
  await guestPage.getByRole("button", { name: "Join a meeting as guest" }).click();
  await guestPage.waitForURL((url) => url.pathname.startsWith("/m/"));
});

test.afterAll(async () => {
  await browser?.close();
  await stub?.close();
});

test("Ask AI on selected text: the edit lands as a suggestion someone else accepts", async () => {
  await openSpace(alexPage, `?item=${docId}`);
  await openSpace(jordanPage, `?item=${docId}`);
  await enter(alexPage, docId);
  const editor = card(alexPage, docId).getByTestId("space-doc-editor");
  await editor.click();
  await alexPage.keyboard.type("We are planning to ship the new canvas on Monday if everything goes well.");
  await alexPage.keyboard.press("ControlOrMeta+a");
  await expect(card(alexPage, docId).getByTestId("space-doc-ask-ai")).toBeVisible();
  await card(alexPage, docId).getByTestId("space-doc-ask-ai").click();
  await expect(alexPage.getByTestId("space-ai").locator("textarea, input").first()).toBeFocused();

  // The prompt box shows where you are.
  await expect(alexPage.getByTestId("space-ai-context")).toContainText("Launch note · 1 line selected");
  await alexPage.keyboard.type("make this shorter");
  await alexPage.keyboard.press("Enter");
  await expect(alexPage.getByTestId("space-ai-panel")).toContainText("Done. Review it on the card.");
  await expect(alexPage.getByTestId("space-ai-suggested")).toContainText("Shorter text");

  // The context reached the model, with the selection.
  const request = stub.requests.find((entry) => JSON.stringify(entry).includes("make this shorter"));
  expect(JSON.stringify(request)).toContain("Selected text");
  expect(JSON.stringify(request)).toContain("ship the new canvas on Monday");

  // Everyone sees the suggestion on the card; Jordan accepts it.
  await expect(card(jordanPage, docId).getByTestId("space-suggestion")).toContainText("Shorter text");
  await alexPage.screenshot({ path: "test-results/spaces-ai-suggestion-alex.png" });
  await card(jordanPage, docId).getByTestId("space-suggestion-accept").click();
  await expect(card(alexPage, docId).getByTestId("space-doc-editor")).toHaveText("We ship on Monday.");
  await expect(card(alexPage, docId).getByTestId("space-suggestion")).toHaveCount(0);
});

test("a sheet change is suggested cell by cell, and a new sheet card is created", async () => {
  await alexPage.keyboard.press("Escape");
  await openSpace(alexPage, `?item=${sheetId}`);
  await enter(alexPage, sheetId);
  await card(alexPage, sheetId).locator('[data-cell="A2"]').click();
  await alexPage.keyboard.type("3");
  await alexPage.keyboard.press("Tab");
  await alexPage.keyboard.type("4");
  await alexPage.keyboard.press("Enter");
  // Select A1:B2: the Ask AI button sits next to the range.
  await card(alexPage, sheetId).locator('[data-cell="A1"]').click();
  await card(alexPage, sheetId).locator('[data-cell="B2"]').click({ modifiers: ["Shift"] });
  await card(alexPage, sheetId).getByTestId("space-sheet-ask-ai").click();
  await expect(alexPage.getByTestId("space-ai").locator("textarea, input").first()).toBeFocused();
  await expect(alexPage.getByTestId("space-ai-context")).toContainText("Numbers · A1:B2 selected");
  await alexPage.keyboard.type("add a total column");
  await alexPage.keyboard.press("Enter");
  await expect(card(alexPage, sheetId).getByTestId("space-suggestion-bar")).toContainText("Add a total column");
  await expect(card(alexPage, sheetId).locator('[data-cell="C2"][data-suggested]')).toBeVisible();
  await card(alexPage, sheetId).getByTestId("space-suggestion-accept").click();
  await expect(card(alexPage, sheetId).locator('[data-cell="C2"]')).toHaveText("7");

  // "Ask AI to create…" from the Add menu. A big sticky note covers the middle
  // of the canvas first: the new card must land clear of it, not on top.
  await alexPage.keyboard.press("Escape");
  await alexPage.keyboard.press("Escape");
  const sticky = { h: 3000, w: 3000, x: -1200, y: -1200 };
  await alexPage.evaluate((rect) => {
    const space = (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { set: (id: string, value: unknown) => void } } } }).__openMeetSpace;
    space.canvasDoc.getMap("elements").set("e2e-cover", { ...rect, color: "yellow", text: "Covers the middle", type: "sticky", z: 1 });
  }, sticky);
  await alexPage.waitForTimeout(1_000);
  await alexPage.getByTestId("space-add").click();
  await alexPage.getByTestId("space-add-ai").click();
  await expect(alexPage.getByTestId("space-ai").locator("textarea, input").first()).toBeFocused();
  await alexPage.getByTestId("space-ai-context").getByRole("button", { name: "Remove context" }).click().catch(() => undefined);
  await alexPage.keyboard.type("budget sheet for the launch party");
  await alexPage.keyboard.press("Enter");
  await expect(alexPage.getByTestId("space-ai-created")).toContainText("Event budget");
  const created = alexPage.locator('[data-testid="space-card"]', { hasText: "Event budget" });
  await expect(created).toBeVisible();
  await expect(created.locator('[data-cell="B4"]')).toHaveText("2000");
  await expect(jordanPage.locator('[data-testid="space-card"]', { hasText: "Event budget" })).toBeVisible();
  await alexPage.screenshot({ path: "test-results/spaces-ai-created.png" });
  const createdId = await created.getAttribute("data-item-id");
  await alexPage.evaluate(() => {
    const space = (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { delete: (id: string) => void } } } }).__openMeetSpace;
    space.canvasDoc.getMap("elements").delete("e2e-cover");
  });
  const listed = await alexPage.evaluate(async (path) => (await fetch(path)).json(), spaceApi());
  const placed = findItem(listed, createdId!);
  const clear =
    placed.x >= sticky.x + sticky.w || placed.x + placed.w <= sticky.x || placed.y >= sticky.y + sticky.h || placed.y + placed.h <= sticky.y;
  expect(clear, `card at ${JSON.stringify(placed)} overlaps the sticky`).toBe(true);
});

test("guests get no OpenMeet AI, and the API refuses them", async () => {
  await openSpace(guestPage);
  await expect(guestPage.getByTestId("space-ai")).toHaveCount(0);
  const result = await api(guestPage, spaceApi("/ai"), { prompt: "hello" });
  expect(result.status).toBe(403);
});
