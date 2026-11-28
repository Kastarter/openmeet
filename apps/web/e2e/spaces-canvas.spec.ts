import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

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
  await page.waitForFunction(() => (window as unknown as { __openMeetSpace?: { canvas: { isSynced: boolean } } }).__openMeetSpace?.canvas.isSynced);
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
