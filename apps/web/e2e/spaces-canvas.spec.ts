import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

import { samplePdf } from "./support/sample-pdf";

/**
 * The Space canvas in real browsers: the toolbar (shapes, stickies, arrows,
 * pen), multi-select, undo, copy and paste, live files inside cards, comment
 * popovers, links that focus a card, and what a guest may do. Two signed-in
 * people plus a link guest on one meeting.
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/spaces-canvas.spec.ts --workers=1
 *
 * Needs OPENMEET_DEV_LOGIN=1 and the collab server.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const alex = { email: "alex.canvas@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan.canvas@example.com", name: "Jordan Park" };

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);

let browser: Browser;
let contexts: BrowserContext[] = [];
let alexPage: Page;
let jordanPage: Page;
let guestPage: Page;
let meeting: { id: string; slug: string };

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function api<T>(page: Page, path: string, init: { body?: unknown; method?: string } = {}) {
  return page.evaluate(
    async ({ body, method, path }) => {
      const response = await fetch(path, {
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        method: method ?? "GET",
      });
      return { body: (await response.json().catch(() => null)) as unknown, status: response.status };
    },
    { body: init.body, method: init.method, path },
  ) as Promise<{ body: T; status: number }>;
}

function spaceApi(path = "") {
  return `/api/meetings/${encodeURIComponent(meeting.id)}/space${path}?slug=${encodeURIComponent(meeting.slug)}`;
}

async function openSpace(page: Page, query = "") {
  await page.goto(`/m/${meeting.slug}/space${query}`);
  await expect(page.getByTestId("space-toolbar")).toBeVisible();
  // Let the canvas document sync before drawing.
  await page.waitForFunction(() => (window as unknown as { __openMeetSpace?: { canvas: { isSynced: boolean } } }).__openMeetSpace?.canvas.isSynced, undefined, { timeout: 20_000 });
}

async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

async function boxOf(page: Page, testId: string) {
  const box = await page.getByTestId(testId).first().boundingBox();
  if (!box) throw new Error(`${testId} has no box`);
  return box;
}

test.beforeAll(async ({ playwright }) => {
  browser = await playwright.chromium.launch();
  const viewport = { height: 900, width: 1440 };
  contexts = await Promise.all([
    browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport }),
    browser.newContext({ viewport }),
    browser.newContext({ viewport }),
  ]);
  [alexPage, jordanPage, guestPage] = await Promise.all(contexts.map((context) => context.newPage()));
  await signIn(alexPage, alex);
  await signIn(jordanPage, jordan);
  const created = await api<{ meeting: { id: string; slug: string } }>(alexPage, "/api/meetings", {
    body: { durationMinutes: 120, participants: [jordan.email], title: "Canvas e2e" },
    method: "POST",
  });
  expect(created.status).toBe(201);
  meeting = created.body.meeting;
  await guestPage.goto(`/login/sign-in?next=${encodeURIComponent(`/m/${meeting.slug}`)}`);
  await guestPage.locator('input[name="name"]').first().fill("Riley Guest");
  await guestPage.getByRole("button", { name: "Join a meeting as guest" }).click();
  await guestPage.waitForURL((url) => url.pathname.startsWith("/m/"));
});

test.afterAll(async () => {
  await browser?.close();
});

test("shapes, stickies and arrows sync live, and arrows follow what they point at", async () => {
  await openSpace(alexPage);
  await openSpace(jordanPage);

  await alexPage.keyboard.press("r");
  await drag(alexPage, { x: 300, y: 250 }, { x: 460, y: 360 });
  await alexPage.getByTestId("space-tool-shape-menu").click();
  await alexPage.getByTestId("space-tool-shape-option-ellipse").click();
  await alexPage.mouse.click(760, 520);
  await alexPage.getByTestId("space-tool-sticky").click();
  await alexPage.mouse.click(1050, 300);
  await expect(alexPage.locator("[data-canvas-editing]")).toBeFocused();
  await alexPage.keyboard.type("Ship the toolbar");
  await alexPage.keyboard.press("Escape");
  await alexPage.keyboard.press("a");
  await drag(alexPage, { x: 380, y: 300 }, { x: 760, y: 520 });

  await expect(jordanPage.getByTestId("space-shape")).toHaveCount(2);
  await expect(jordanPage.getByTestId("space-sticky")).toContainText("Ship the toolbar");
  await expect(jordanPage.getByTestId("space-connector")).toHaveCount(1);
  // Both ends snapped: the arrow is bound to the rectangle and the ellipse.
  await expect
    .poll(() =>
      jordanPage.evaluate(() => {
        const client = (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { toJSON: () => Record<string, Record<string, unknown>> } } } }).__openMeetSpace;
        const all = Object.entries(client.canvasDoc.getMap("elements").toJSON());
        const shapes = all.filter(([, element]) => element.type === "shape").sort(([, a], [, b]) => Number(a.x) - Number(b.x));
        const connector = all.find(([, element]) => element.type === "connector")?.[1] as { end: { bind: string | null }; start: { bind: string | null } } | undefined;
        return connector && shapes.length === 2 ? [connector.start.bind === shapes[0][0], connector.end.bind === shapes[1][0]] : null;
      }),
    )
    .toEqual([true, true]);
  const before = await boxOf(jordanPage, "space-connector");

  // Move the rectangle down: the arrow's start follows on Jordan's screen.
  await alexPage.keyboard.press("v");
  await drag(alexPage, { x: 320, y: 270 }, { x: 320, y: 520 });
  await expect.poll(async () => (await boxOf(jordanPage, "space-connector")).y).not.toBe(before.y);
  await alexPage.screenshot({ path: "test-results/spaces-canvas-shapes-alex.png" });
  await jordanPage.screenshot({ path: "test-results/spaces-canvas-shapes-jordan.png" });

  // Undo is per person: Alex's undo puts the rectangle back for everyone.
  await alexPage.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await boxOf(jordanPage, "space-connector")).y).toBe(before.y);
});

test("box select, copy, paste and delete", async () => {
  await alexPage.keyboard.press("Escape");
  await drag(alexPage, { x: 200, y: 150 }, { x: 1300, y: 760 });
  await expect(alexPage.getByTestId("space-selection-toolbar")).toBeVisible();
  await alexPage.getByTestId("space-color-green").click();
  await expect(jordanPage.locator('[data-testid="space-shape"][data-color="green"]')).toHaveCount(2);

  await alexPage.keyboard.press("ControlOrMeta+c");
  await alexPage.keyboard.press("ControlOrMeta+v");
  await expect(jordanPage.getByTestId("space-shape")).toHaveCount(4);
  await expect(jordanPage.getByTestId("space-connector")).toHaveCount(2);
  await alexPage.keyboard.press("Delete");
  await expect(jordanPage.getByTestId("space-shape")).toHaveCount(2);
  await expect(jordanPage.getByTestId("space-connector")).toHaveCount(1);
});

async function createItem(kind: "doc" | "sheet", title: string, at: { x: number; y: number }) {
  const result = await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { body: { at, kind, title }, method: "POST" });
  expect(result.status).toBe(201);
  return result.body.item.id;
}

async function uploadPdf(page: Page, name: string, at: { x: number; y: number }) {
  const base64 = samplePdf().toString("base64");
  const result = await page.evaluate(
    async ({ at, base64, name, path }) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const form = new FormData();
      form.set("file", new File([bytes], name, { type: "application/pdf" }));
      form.set("x", String(at.x));
      form.set("y", String(at.y));
      const response = await fetch(path, { body: form, method: "POST" });
      return { body: (await response.json()) as { item?: { id: string } }, status: response.status };
    },
    { at, base64, name, path: spaceApi("/files") },
  );
  expect(result.status).toBe(201);
  return result.body.item!.id;
}

function card(page: Page, itemId: string) {
  return page.locator(`[data-item-id="${itemId}"]`);
}

/** Double-click a card's body to work inside it. */
async function enter(page: Page, itemId: string) {
  const box = await card(page, itemId).boundingBox();
  if (!box) throw new Error("card not on screen");
  await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
  await expect(card(page, itemId)).toHaveAttribute("data-entered", "");
}

let sheetId: string;
let docId: string;
let pdfId: string;

test("files are live on the canvas: two people edit a sheet and a doc inside their cards", async () => {
  // Clear the drawing from the first tests out of the way.
  sheetId = await createItem("sheet", "Budget", { x: 1400, y: 0 });
  docId = await createItem("doc", "Notes", { x: 1400, y: 420 });
  pdfId = await uploadPdf(alexPage, "Review.pdf", { x: 1900, y: 0 });
  for (const page of [alexPage, jordanPage]) {
    await openSpace(page, `?item=${sheetId}`);
    await expect(card(page, sheetId)).toBeVisible();
  }
  // The modal is gone: the sheet grid renders right in the card.
  await expect(card(alexPage, sheetId).getByTestId("space-sheet-grid")).toBeVisible();
  await expect(alexPage.getByTestId("space-focus")).toHaveCount(0);

  await enter(alexPage, sheetId);
  await card(alexPage, sheetId).locator('[data-cell="A1"]').click();
  await alexPage.keyboard.type("120");
  await alexPage.keyboard.press("Enter");
  await enter(jordanPage, sheetId);
  await card(jordanPage, sheetId).locator('[data-cell="B1"]').click();
  await jordanPage.keyboard.type("=A1*3");
  await jordanPage.keyboard.press("Enter");
  await expect(card(alexPage, sheetId).locator('[data-cell="B1"]')).toHaveText("360");
  await expect(card(jordanPage, sheetId).locator('[data-cell="A1"]')).toHaveText("120");
  // Jordan's selection shows on Alex's card.
  await expect(card(alexPage, sheetId).getByTestId("space-sheet-remote-selection")).toContainText(jordan.name);
  await alexPage.screenshot({ path: "test-results/spaces-canvas-sheet-alex.png" });
  await jordanPage.screenshot({ path: "test-results/spaces-canvas-sheet-jordan.png" });

  // Escape goes back to the canvas.
  await alexPage.keyboard.press("Escape");
  await alexPage.keyboard.press("Escape");
  await expect(card(alexPage, sheetId)).not.toHaveAttribute("data-entered", "");
  await jordanPage.keyboard.press("Escape");
  await jordanPage.keyboard.press("Escape");

  // A doc, edited in its card, with the other person's caret visible.
  await openSpace(alexPage, `?item=${docId}`);
  await openSpace(jordanPage, `?item=${docId}`);
  await enter(alexPage, docId);
  await card(alexPage, docId).getByTestId("space-doc-editor").click();
  await alexPage.keyboard.type("Agenda for Monday");
  await enter(jordanPage, docId);
  await expect(card(jordanPage, docId).getByTestId("space-doc-editor")).toContainText("Agenda for Monday");
  await card(jordanPage, docId).getByTestId("space-doc-editor").locator("p").first().click();
  await jordanPage.keyboard.press("End");
  await jordanPage.keyboard.type(" and Tuesday");
  await expect(card(alexPage, docId).getByTestId("space-doc-editor")).toContainText("Agenda for Monday and Tuesday");
  await expect(card(alexPage, docId).locator(".collaboration-carets__caret")).toContainText(jordan.name);
  await alexPage.screenshot({ path: "test-results/spaces-canvas-doc-alex.png" });
});

test("a comment pin on a PDF syncs and opens as a popover next to its pin", async () => {
  await alexPage.keyboard.press("Escape");
  await openSpace(alexPage, `?item=${pdfId}`);
  await openSpace(jordanPage, `?item=${pdfId}`);
  const page1 = card(alexPage, pdfId).locator('[data-pdf-page="1"]');
  await expect(page1).toBeVisible();
  const box = (await page1.boundingBox())!;
  await alexPage.keyboard.press("c");
  await alexPage.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.25);
  await expect(alexPage.getByTestId("space-comment-popover")).toBeVisible();
  await alexPage.getByTestId("space-new-comment-input").fill("Is twelve percent right?");
  await alexPage.keyboard.press("Enter");

  const pin = card(jordanPage, pdfId).getByTestId("space-pin");
  await expect(pin).toHaveCount(1);
  await pin.click();
  const popover = jordanPage.getByTestId("space-comment-popover");
  await expect(popover).toContainText("Is twelve percent right?");
  // The popover sits next to the pin, not in a sidebar.
  const pinBox = (await pin.boundingBox())!;
  await expect
    .poll(async () => {
      const popoverBox = (await popover.boundingBox())!;
      return Math.abs(popoverBox.x - (pinBox.x + pinBox.width)) < 40 || Math.abs(popoverBox.x + popoverBox.width - pinBox.x) < 40;
    })
    .toBe(true);
  await jordanPage.screenshot({ path: "test-results/spaces-canvas-pdf-comment.png" });
  await jordanPage.getByTestId("space-reply-input").fill("Yes, checked");
  await jordanPage.keyboard.press("Enter");
  await expect(popover.getByTestId("space-comment-body")).toHaveCount(2);
  await expect(card(alexPage, pdfId).getByTestId("space-card-comments")).toContainText("1");
  await jordanPage.screenshot({ path: "test-results/spaces-canvas-pdf-comment.png" });
  await jordanPage.keyboard.press("Escape");
  await expect(popover).toHaveCount(0);

  // Select text on the PDF and comment on it: the words stay highlighted.
  await enter(alexPage, pdfId);
  const line = card(alexPage, pdfId).locator('[data-pdf-page="1"] [data-pdf-text] span', { hasText: "Hiring stays flat" });
  await line.first().selectText();
  await alexPage.mouse.up();
  await card(alexPage, pdfId).getByTestId("space-pdf-comment-bubble").click();
  await alexPage.getByTestId("space-new-comment-input").fill("Who decided this?");
  await alexPage.keyboard.press("Enter");
  await expect(card(jordanPage, pdfId).getByTestId("space-pdf-highlight").first()).toBeVisible();
  await alexPage.screenshot({ path: "test-results/spaces-canvas-pdf-highlight.png" });
});

test("a link to a card centres it and flashes it", async () => {
  await alexPage.goto(`/m/${meeting.slug}/space?item=${pdfId}`);
  await expect(card(alexPage, pdfId)).toHaveClass(/space-flash/);
  await expect(alexPage).not.toHaveURL(/item=/);
  await expect
    .poll(async () => {
      const box = (await card(alexPage, pdfId).boundingBox())!;
      return Math.abs(box.x + box.width / 2 - 720);
    })
    .toBeLessThan(40);
});

test("a guest can't draw, and the server drops a guest's canvas writes", async () => {
  await openSpace(guestPage);
  await expect(guestPage.getByTestId("space-tool-select")).toBeVisible();
  await expect(guestPage.getByTestId("space-tool-comment")).toBeVisible();
  await expect(guestPage.getByTestId("space-tool-sticky")).toHaveCount(0);
  await expect(guestPage.getByTestId("space-tool-pen")).toHaveCount(0);
  await expect(guestPage.getByTestId("space-shape")).toHaveCount(2);

  // Shortcuts do nothing.
  await guestPage.keyboard.press("r");
  await drag(guestPage, { x: 300, y: 650 }, { x: 420, y: 740 });
  await expect(guestPage.getByTestId("space-shape")).toHaveCount(2);

  // A direct Yjs write never reaches anyone else.
  await guestPage.evaluate(() => {
    const client = (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { set: (key: string, value: unknown) => void } } } }).__openMeetSpace;
    client.canvasDoc.getMap("elements").set("el_guest", { color: "red", h: 100, shape: "rect", text: "", type: "shape", w: 100, x: 0, y: 0, z: 1 });
  });
  await alexPage.waitForTimeout(1500);
  await expect(alexPage.getByTestId("space-shape")).toHaveCount(2);
  await guestPage.screenshot({ path: "test-results/spaces-canvas-guest.png" });
});
