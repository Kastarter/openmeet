import { type Browser, type BrowserContext, expect, type Locator, type Page, test } from "@playwright/test";

/**
 * Spaces in real browsers: two signed-in people plus a link guest on the same
 * meeting Space, against the running app and collab server.
 *
 *   scripts/dev-services.sh start        # Postgres + collab server (and the rest)
 *   E2E_BASE_URL=http://localhost:3001 npm run e2e:spaces -w apps/web
 *
 * Needs OPENMEET_DEV_LOGIN=1.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const alex = { email: "alex.spaces@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan.spaces@example.com", name: "Jordan Park" };
const guestName = "Riley Guest";

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(120_000);

interface Meeting {
  id: string;
  slug: string;
}

let browser: Browser;
let alexContext: BrowserContext;
let jordanContext: BrowserContext;
let guestContext: BrowserContext;
let alexPage: Page;
let jordanPage: Page;
let guestPage: Page;
let meeting: Meeting;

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

async function createItem(kind: "doc" | "sheet", title: string) {
  const result = await api<{ item: { id: string } }>(alexPage, spaceApi("/items"), { body: { kind, title }, method: "POST" });
  expect(result.status).toBe(201);
  return result.body.item.id;
}

/** Opens a card full screen from its title bar menu (the link centres it first). */
async function openItem(page: Page, itemId: string) {
  await page.goto(`/m/${meeting.slug}/space?item=${itemId}`);
  const card = page.locator(`[data-item-id="${itemId}"]`);
  await expect(card).toBeVisible();
  await card.hover();
  await card.getByTestId("space-card-menu").click();
  await page.getByTestId("space-card-fullscreen").click();
  await expect(page.getByTestId("space-focus")).toBeVisible();
}

/** The full-screen file. */
function focus(page: Page) {
  return page.getByTestId("space-focus");
}

/** Editor text without collaborators' caret labels. */
async function docText(editor: Locator) {
  return editor.evaluate((element) => {
    const clone = element.cloneNode(true) as HTMLElement;
    clone.querySelectorAll(".collaboration-carets__caret").forEach((caret) => caret.remove());
    return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
  });
}

async function cell(page: Page, address: string) {
  return focus(page).locator(`[data-cell="${address}"]`);
}

test.beforeAll(async ({ playwright }) => {
  browser = await playwright.chromium.launch();
  alexContext = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], viewport: { height: 900, width: 1440 } });
  jordanContext = await browser.newContext({ viewport: { height: 900, width: 1440 } });
  guestContext = await browser.newContext({ viewport: { height: 900, width: 1440 } });
  alexPage = await alexContext.newPage();
  jordanPage = await jordanContext.newPage();
  guestPage = await guestContext.newPage();
  await signIn(alexPage, alex);
  await signIn(jordanPage, jordan);
  const created = await api<{ meeting: Meeting }>(alexPage, "/api/meetings", {
    body: { durationMinutes: 120, participants: [jordan.email], title: "Spaces e2e" },
    method: "POST",
  });
  expect(created.status).toBe(201);
  meeting = created.body.meeting;

  await guestPage.goto(`/login/sign-in?next=${encodeURIComponent(`/m/${meeting.slug}`)}`);
  await guestPage.locator('input[name="name"]').first().fill(guestName);
  await guestPage.getByRole("button", { name: "Join a meeting as guest" }).click();
  await guestPage.waitForURL((url) => url.pathname.startsWith("/m/"));
});

test.afterAll(async () => {
  await browser?.close();
});

test("everyone sees each other's cursors and who is here", async () => {
  await alexPage.goto(`/m/${meeting.slug}/space`);
  await jordanPage.goto(`/m/${meeting.slug}/space`);
  await expect(alexPage.getByTestId("space-canvas")).toBeVisible();
  await expect(jordanPage.getByTestId("space-canvas")).toBeVisible();
  await expect(jordanPage.getByTestId("space-presence-user")).toHaveCount(1);
  // Away from the centred empty-state card.
  await alexPage.mouse.move(200, 300);
  await alexPage.mouse.move(240, 330, { steps: 4 });
  await expect(jordanPage.getByTestId("space-remote-cursor")).toContainText(alex.name);
});

test("two people type in the same paragraph and end with the same text", async () => {
  const itemId = await createItem("doc", "Shared notes");
  await openItem(alexPage, itemId);
  await openItem(jordanPage, itemId);
  const alexEditor = focus(alexPage).getByTestId("space-doc-editor");
  const jordanEditor = focus(jordanPage).getByTestId("space-doc-editor");
  await alexEditor.click();
  await alexPage.keyboard.type("The plan is ready.");
  await expect.poll(() => docText(jordanEditor)).toContain("The plan is ready.");

  await alexEditor.locator("p").first().click();
  await alexPage.keyboard.press("End");
  await jordanEditor.locator("p").first().click();
  await jordanPage.keyboard.press("Home");
  await Promise.all([
    alexPage.keyboard.type(" Alex agrees.", { delay: 20 }),
    jordanPage.keyboard.type("Jordan says: ", { delay: 20 }),
  ]);
  await expect.poll(async () => (await docText(alexEditor)) === (await docText(jordanEditor)), { timeout: 10_000 }).toBe(true);
  const text = await docText(alexEditor);
  expect(text).toContain("Alex agrees.");
  expect(text).toContain("Jordan says:");
});

test("someone who drops off keeps editing and catches up on reconnect", async () => {
  const jordanEditor = focus(jordanPage).getByTestId("space-doc-editor");
  const alexEditor = focus(alexPage).getByTestId("space-doc-editor");
  await jordanPage.evaluate(() => (window as unknown as { __openMeetSpace: { socket: { disconnect: () => void } } }).__openMeetSpace.socket.disconnect());
  await expect(jordanPage.getByTestId("space-connection")).toBeVisible();
  await jordanEditor.locator("p").first().click();
  await jordanPage.keyboard.press("End");
  await jordanPage.keyboard.type(" Written offline.");
  await alexEditor.locator("p").first().click();
  await alexPage.keyboard.press("End");
  await alexPage.keyboard.type(" Written online.");
  await alexPage.waitForTimeout(800);
  expect(await docText(alexEditor)).not.toContain("Written offline.");
  await jordanPage.evaluate(() => (window as unknown as { __openMeetSpace: { socket: { connect: () => void } } }).__openMeetSpace.socket.connect());
  await expect(jordanPage.getByTestId("space-connection")).toHaveCount(0, { timeout: 20_000 });
  await expect.poll(() => docText(alexEditor), { timeout: 15_000 }).toContain("Written offline.");
  await expect.poll(() => docText(jordanEditor), { timeout: 15_000 }).toContain("Written online.");
  expect(await docText(alexEditor)).toBe(await docText(jordanEditor));
});

test("two people edit the same cell and the sheet computes the same values", async () => {
  const itemId = await createItem("sheet", "Budget");
  await openItem(alexPage, itemId);
  await openItem(jordanPage, itemId);
  await (await cell(alexPage, "A1")).click();
  await alexPage.keyboard.type("120");
  await alexPage.keyboard.press("Enter");
  await (await cell(jordanPage, "B1")).click();
  await jordanPage.keyboard.type("=A1*3");
  await jordanPage.keyboard.press("Enter");
  await expect(await cell(alexPage, "B1")).toHaveText("360");

  await (await cell(alexPage, "C3")).click();
  await (await cell(jordanPage, "C3")).click();
  await Promise.all([alexPage.keyboard.type("alex value"), jordanPage.keyboard.type("jordan value")]);
  await Promise.all([alexPage.keyboard.press("Enter"), jordanPage.keyboard.press("Enter")]);
  await expect.poll(async () => (await (await cell(alexPage, "C3")).innerText()) === (await (await cell(jordanPage, "C3")).innerText())).toBe(true);
  expect(["alex value", "jordan value"]).toContain(await (await cell(alexPage, "C3")).innerText());

  // Jordan's selection shows on Alex's grid in Jordan's colour.
  await (await cell(jordanPage, "D5")).click();
  await expect(focus(alexPage).getByTestId("space-sheet-remote-selection")).toContainText(jordan.name);

  const exported = await alexPage.evaluate(
    async ({ path }) => {
      const response = await fetch(path, { body: JSON.stringify({ format: "csv" }), headers: { "Content-Type": "application/json" }, method: "POST" });
      return { status: response.status, text: await response.text() };
    },
    { path: spaceApi(`/items/${itemId}/export`) },
  );
  expect(exported.status).toBe(200);
  expect(exported.text).toContain("120,360");
});

test("comments sync, take replies and resolve", async () => {
  const itemId = await createItem("doc", "Review");
  await openItem(alexPage, itemId);
  await openItem(jordanPage, itemId);
  const alexEditor = focus(alexPage).getByTestId("space-doc-editor");
  await alexEditor.click();
  await alexPage.keyboard.type("Launch on Monday");
  await alexEditor.locator("p").first().dblclick();
  await alexPage.getByTestId("space-doc-comment-bubble").click();
  await alexPage.getByTestId("space-new-comment-input").fill("Is Monday realistic?");
  await alexPage.keyboard.press("Enter");

  await focus(jordanPage).getByTestId("space-doc-editor").locator(".space-comment-mark").first().click();
  await expect(jordanPage.getByTestId("space-comment-body").first()).toHaveText("Is Monday realistic?");
  await jordanPage.keyboard.press("Escape");
  await expect(focus(jordanPage).getByTestId("space-doc-editor").locator(".space-comment-mark")).toHaveCount(1);
  // Threads open as a popover next to the highlighted words.
  await focus(jordanPage).getByTestId("space-doc-editor").locator(".space-comment-mark").first().click();
  await expect(jordanPage.getByTestId("space-comment-popover")).toBeVisible();
  await jordanPage.getByTestId("space-reply-input").fill("Tuesday is safer");
  await jordanPage.keyboard.press("Enter");
  await expect(jordanPage.getByTestId("space-comment-body")).toHaveCount(2);
  await jordanPage.keyboard.press("Escape");
  await focus(alexPage).getByTestId("space-doc-editor").locator(".space-comment-mark").first().click();
  await expect(alexPage.getByTestId("space-comment-body")).toHaveCount(2);
  await alexPage.getByTestId("space-thread-resolve").first().click();
  await expect(focus(jordanPage).getByTestId("space-doc-editor").locator(".space-comment-mark")).toHaveCount(0);
});

test("a guest can comment but cannot edit, and the server refuses guest edits", async () => {
  const itemId = await createItem("doc", "Guest check");
  await openItem(alexPage, itemId);
  const alexEditor = focus(alexPage).getByTestId("space-doc-editor");
  await alexEditor.click();
  await alexPage.keyboard.type("Only members edit this");

  await openItem(guestPage, itemId);
  await expect(guestPage.getByText("You can view and comment")).toBeVisible();
  const guestEditor = focus(guestPage).getByTestId("space-doc-editor");
  await expect.poll(() => docText(guestEditor)).toContain("Only members edit this");

  // Typing does nothing locally.
  await guestEditor.locator("p").first().click();
  await guestPage.keyboard.type(" guest typed this");
  expect(await docText(guestEditor)).not.toContain("guest typed this");

  // A direct Yjs write (bypassing the UI) never reaches anyone else.
  await guestPage.evaluate(() => {
    const client = (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { set: (key: string, value: unknown) => void } } } }).__openMeetSpace;
    client.canvasDoc.getMap("layout").set("guest-write", { h: 200, w: 200, x: 0, y: 0, z: 0 });
  });
  await alexPage.waitForTimeout(1500);
  const leaked = await alexPage.evaluate(() =>
    (window as unknown as { __openMeetSpace: { canvasDoc: { getMap: (name: string) => { has: (key: string) => boolean } } } }).__openMeetSpace.canvasDoc
      .getMap("layout")
      .has("guest-write"),
  );
  expect(leaked).toBe(false);

  // Edit APIs answer 403.
  const create = await api(guestPage, spaceApi("/items"), { body: { kind: "doc" }, method: "POST" });
  expect(create.status).toBe(403);

  // Commenting works.
  await guestEditor.locator("p").first().dblclick();
  await guestPage.getByTestId("space-doc-comment-bubble").click();
  await guestPage.getByTestId("space-new-comment-input").fill("Question from a guest");
  await guestPage.keyboard.press("Enter");
  await focus(alexPage).getByTestId("space-doc-editor").locator(".space-comment-mark").first().click();
  await expect(alexPage.getByTestId("space-comment-body").filter({ hasText: "Question from a guest" })).toBeVisible();
  expect(await docText(alexEditor)).toBe("Only members edit this");
});
