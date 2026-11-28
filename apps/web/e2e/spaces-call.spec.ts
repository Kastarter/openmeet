import { type Browser, type BrowserContext, expect, type Page, test } from "@playwright/test";

/**
 * The call docked on the left of a Space: two people in a real LiveKit call,
 * one opens the Space from the call. The call keeps running in a left panel
 * (resizable, collapsible) with Speaker, Gallery and Collapse views that are
 * remembered per person, and the same views work in the floating minimized
 * call. Also: a link to a card focuses it while the call stays docked.
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/spaces-call.spec.ts --workers=1
 *
 * Needs OPENMEET_DEV_LOGIN=1, LiveKit and the collab server.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const alex = { email: "alex.dock@example.com", name: "Alex Morgan" };
const jordan = { email: "jordan.dock@example.com", name: "Jordan Park" };

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const mediaArgs = ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"];

let browser: Browser;
let contexts: BrowserContext[] = [];
let alexPage: Page;
let jordanPage: Page;
let meeting: { id: string; slug: string };
let docId: string;

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function join(page: Page) {
  await page.goto(`/m/${meeting.slug}`);
  await page.getByRole("button", { name: /Join now/ }).click();
  await page.waitForFunction(() => (window as unknown as { __openMeetLiveKitRoom?: { state: string } }).__openMeetLiveKitRoom?.state === "connected", undefined, {
    timeout: 60_000,
  });
  await expect(page.getByTestId("meeting-stage")).toBeVisible();
}

function stage(page: Page) {
  return page.getByTestId("persistent-call-frame-host").getByTestId("meeting-stage");
}

test.beforeAll(async ({ playwright }) => {
  // Two sign-ins and two LiveKit joins: more than the default 30 s hook budget on a cold dev server.
  test.setTimeout(120_000);
  browser = await playwright.chromium.launch({ args: mediaArgs });
  contexts = await Promise.all(
    [0, 1].map(() => browser.newContext({ permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } })),
  );
  [alexPage, jordanPage] = await Promise.all(contexts.map((context) => context.newPage()));
  await signIn(alexPage, alex);
  await signIn(jordanPage, jordan);
  const created = await alexPage.evaluate(async (participant) => {
    const response = await fetch("/api/meetings", {
      body: JSON.stringify({ durationMinutes: 60, participants: [participant], title: "Dock e2e" }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    return (await response.json()) as { meeting: { id: string; slug: string } };
  }, jordan.email);
  meeting = created.meeting;
  const item = await alexPage.evaluate(async ({ id, slug }) => {
    const response = await fetch(`/api/meetings/${id}/space/items?slug=${slug}`, {
      body: JSON.stringify({ kind: "doc", title: "Plan" }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    return (await response.json()) as { item: { id: string } };
  }, meeting);
  docId = item.item.id;
  await join(alexPage);
  await join(jordanPage);
});

test.afterAll(async () => {
  await browser?.close();
});

test("opening the Space from the call docks the call on the left, still live", async () => {
  await alexPage.getByTestId("room-space-button").click();
  await alexPage.waitForURL(/\/space/);
  const dock = alexPage.getByTestId("space-call-dock");
  await expect(dock).toBeVisible();
  await expect(alexPage.getByTestId("minimized-call-widget")).toHaveCount(0);
  // The call did not reconnect: same room, still connected.
  expect(await alexPage.evaluate(() => (window as unknown as { __openMeetLiveKitRoom?: { state: string } }).__openMeetLiveKitRoom?.state)).toBe("connected");

  // The stage sits inside the dock, left of the canvas.
  const dockBox = (await dock.boundingBox())!;
  const canvasBox = (await alexPage.getByTestId("space-canvas").boundingBox())!;
  expect(dockBox.x).toBeLessThan(canvasBox.x);
  await expect.poll(async () => {
    const host = await alexPage.getByTestId("persistent-call-frame-host").boundingBox();
    const target = await alexPage.getByTestId("space-call-dock-stage").boundingBox();
    return host && target ? Math.abs(host.x - target.x) + Math.abs(host.width - target.width) : 999;
  }).toBeLessThan(4);

  // Speaker view by default: one main tile.
  await expect(stage(alexPage)).toHaveAttribute("data-layout", "speaker");
  await alexPage.screenshot({ path: "test-results/spaces-call-dock-speaker.png" });

  // Gallery: both people as tiles that fit the panel.
  await alexPage.getByTestId("mini-call-view").click();
  await alexPage.getByTestId("mini-call-view-gallery").click();
  await expect(stage(alexPage)).toHaveAttribute("data-layout", "grid");
  await expect(stage(alexPage).getByTestId("call-tile")).toHaveCount(2);
  await alexPage.screenshot({ path: "test-results/spaces-call-dock-gallery.png" });

  // Controls stay reachable: mute from the dock.
  await alexPage.getByTestId("mini-call-mic").click();
  await expect(alexPage.getByTestId("mini-call-mic")).toHaveAttribute("aria-pressed", "true");
  await alexPage.getByTestId("mini-call-mic").click();

  // Resize from the right edge.
  const handle = (await alexPage.getByTestId("space-call-dock-resize").boundingBox())!;
  await alexPage.mouse.move(handle.x + handle.width / 2, handle.y + 200);
  await alexPage.mouse.down();
  await alexPage.mouse.move(handle.x + 120, handle.y + 200, { steps: 6 });
  await alexPage.mouse.up();
  expect((await dock.boundingBox())!.width).toBeGreaterThan(dockBox.width + 80);

  // Collapse view: avatars and controls only, no video.
  await alexPage.getByTestId("mini-call-view").click();
  await alexPage.getByTestId("mini-call-view-collapse").click();
  await expect(alexPage.getByTestId("space-call-dock-stage")).toHaveCount(0);
  await expect(dock.getByTestId("mini-call-avatar")).toHaveCount(2);
  await alexPage.screenshot({ path: "test-results/spaces-call-dock-collapse.png" });

  // Hide the panel to a rail and bring it back.
  await alexPage.getByTestId("space-call-dock-collapse").click();
  await expect(dock).toHaveAttribute("data-collapsed", "");
  await alexPage.getByTestId("space-call-dock-expand").click();
  await expect(dock).not.toHaveAttribute("data-collapsed", "");
});

test("the view is remembered and works in the floating minimized call too", async () => {
  await alexPage.getByTestId("mini-call-view").click();
  await alexPage.getByTestId("mini-call-view-gallery").click();
  // Back to the call, then minimize it to the floating card on another page.
  await alexPage.getByTestId("mini-call-return").click();
  await alexPage.waitForURL((url) => !url.pathname.endsWith("/space"));
  await alexPage.evaluate(() => {
    // Client-side navigation keeps the call; a full page load would end it.
    (window as unknown as { next?: { router?: { push: (href: string) => void } } }).next?.router?.push("/meetings");
  });
  await alexPage.waitForURL(/\/meetings/);
  const widget = alexPage.getByTestId("minimized-call-widget");
  await expect(widget).toBeVisible();
  await expect(widget.getByTestId("mini-call-view")).toContainText("Gallery");
  await expect(stage(alexPage)).toHaveAttribute("data-layout", "grid");
  await alexPage.screenshot({ path: "test-results/spaces-call-floating-gallery.png" });
  await widget.getByTestId("mini-call-view").click();
  await alexPage.getByTestId("mini-call-view-speaker").click();
  await expect(stage(alexPage)).toHaveAttribute("data-layout", "speaker");
});

test("a link to a file opens the Space with that card focused while the call stays docked", async () => {
  await jordanPage.evaluate(
    (href) => (window as unknown as { next?: { router?: { push: (href: string) => void } } }).next?.router?.push(href),
    `/m/${meeting.slug}/space?item=${docId}`,
  );
  await jordanPage.waitForURL(/\/space/);
  await expect(jordanPage.getByTestId("space-call-dock")).toBeVisible();
  const card = jordanPage.locator(`[data-item-id="${docId}"]`);
  await expect(card).toHaveClass(/space-flash/);
  expect(await jordanPage.evaluate(() => (window as unknown as { __openMeetLiveKitRoom?: { state: string } }).__openMeetLiveKitRoom?.state)).toBe("connected");
  await jordanPage.screenshot({ path: "test-results/spaces-call-link-focus.png" });
});
