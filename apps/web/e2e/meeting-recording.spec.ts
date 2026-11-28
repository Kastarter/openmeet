import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Browser call recording (RECORDING_MODE=browser, the hosted-LiveKit path)
 * with Chrome's fake camera and microphone.
 *
 * Needs a portal running with RECORDING_MODE=browser (or a hosted LiveKit;
 * RECORDING_E2E_MODE=egress runs the first test against an Egress server),
 * S3 storage, OPENMEET_DEV_LOGIN=1 and LiveKit:
 *
 *   E2E_BASE_URL=http://localhost:3005 npx playwright test e2e/meeting-recording.spec.ts --workers=1
 *
 * The host starts recording, a participant who joins afterwards sees the
 * indicator, the host stops, and the saved file plays on the notes page.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
/** "browser" (default) or "egress": which recorder the server under test uses. */
const recorder = process.env.RECORDING_E2E_MODE === "egress" ? "egress" : "browser";
const shotsDir = path.resolve(process.env.RECORDING_E2E_SHOTS ?? "e2e/artifacts/recording");
const host = { email: "alex@example.com", name: "Alex Morgan" };
const guest = { email: "jordan@example.com", name: "Jordan Park" };

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(240_000);

const mediaArgs = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required",
  "--auto-select-desktop-capture-source=Entire screen",
  "--enable-usermedia-screen-capturing",
  "--auto-accept-this-tab-capture",
];

async function signIn(page: Page, user: { email: string; name: string }) {
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function joinMeeting(page: Page, slug: string) {
  await page.goto(`/m/${slug}`);
  await page.getByRole("button", { name: /Join now|Ask to join/ }).click();
  await page.waitForFunction(() => window.__openMeetLiveKitRoom?.state === "connected", undefined, {
    timeout: 60_000,
  });
  await expect(page.getByTestId("meeting-stage")).toBeVisible();
}

/** Recordings listed on the meeting's notes page. */
async function savedRecordings(page: Page, slug: string) {
  await page.goto(`/m/${slug}/notes`);
  await page.locator("#meeting-recordings-heading").first().waitFor({ state: "attached" });
  return page.getByRole("button", { name: /^Play recording \d+ in the player above$/ }).count();
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

test.describe("Browser call recording", () => {
  let hostContext: BrowserContext;
  let guestContext: BrowserContext;
  let hostPage: Page;
  let guestPage: Page;
  let slug = "";

  test.beforeAll(async ({ playwright }) => {
    const browser = await playwright.chromium.launch({ args: mediaArgs });
    const options = { permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } };
    hostContext = await browser.newContext(options);
    guestContext = await browser.newContext(options);
    hostPage = await hostContext.newPage();
    guestPage = await guestContext.newPage();
    await signIn(hostPage, host);
    await signIn(guestPage, guest);
    await hostPage.goto("/meetings");
    slug = (await hostPage.locator('input[name="personalRoomSlug"]').first().getAttribute("value")) ?? "";
    expect(slug).not.toBe("");
  });

  test.afterAll(async () => {
    await hostContext?.close();
    await guestContext?.close();
  });

  test("host records, a late joiner sees the indicator, the file plays back", async () => {
    const before = await savedRecordings(hostPage, slug);
    await joinMeeting(hostPage, slug);

    // Only hosts get the control; the guest checks this below.
    await hostPage.getByTestId("meeting-more-options-button").click();
    await hostPage.getByTestId("room-recording-menu-item").click();
    await expect(hostPage.getByTestId("recording-keep-tab-open")).toHaveCount(recorder === "browser" ? 1 : 0);
    await shot(hostPage, "01-start-dialog");
    await hostPage.getByRole("button", { name: "Start recording" }).click();

    await expect(hostPage.getByTestId("call-recording-chip")).toBeVisible({ timeout: 20_000 });
    await expect(hostPage.getByTestId("header-recording-indicator")).toHaveAttribute(
      "data-recording-state",
      "recording",
    );

    // Joins after recording started: sees it at once (server state).
    await joinMeeting(guestPage, slug);
    await expect(guestPage.getByTestId("call-recording-chip")).toBeVisible({ timeout: 20_000 });
    await expect(guestPage.getByTestId("header-recording-indicator")).toContainText("Recording");
    await guestPage.getByTestId("meeting-more-options-button").click();
    await expect(guestPage.getByRole("menuitem", { name: "Minimize call" })).toBeVisible();
    await expect(guestPage.getByTestId("room-recording-menu-item")).toHaveCount(0);
    await guestPage.keyboard.press("Escape");
    await expect(guestPage.getByRole("menuitem", { name: "Minimize call" })).toBeHidden();
    await shot(guestPage, "02-guest-sees-recording");

    // Tracks that appear mid-recording (the guest's camera above, a screen
    // share here) join the composite; the recorder reconciles on its own.
    await hostPage.waitForTimeout(4_000);
    await hostPage.getByRole("button", { name: "Share screen" }).click();
    await hostPage.getByRole("button", { exact: true, name: "Share" }).click();
    const sharing = await hostPage
      .waitForFunction(() => window.__openMeetLiveKitRoom?.localParticipant.isScreenShareEnabled === true, undefined, {
        timeout: 15_000,
      })
      .then(() => true)
      .catch(() => false);
    if (sharing) {
      await hostPage.waitForTimeout(6_000);
      await shot(hostPage, "03a-host-recording-screen-share");
      await hostPage.getByRole("button", { name: "Stop sharing screen" }).click();
    }
    await hostPage.waitForTimeout(6_000);
    expect(await hostPage.evaluate(() => window.__openMeetLiveKitRoom?.state)).toBe("connected");
    await shot(hostPage, "03-host-recording");

    await hostPage.getByTestId("meeting-more-options-button").click();
    await hostPage.getByTestId("room-recording-menu-item").click();
    await hostPage.getByRole("button", { name: "Stop recording" }).click();

    await expect(hostPage.getByTestId("call-recording-chip")).toHaveCount(0, { timeout: 60_000 });
    await expect(guestPage.getByTestId("call-recording-chip")).toHaveCount(0, { timeout: 30_000 });

    // The saved recording plays on the notes page (newest first).
    await expect
      .poll(() => savedRecordings(hostPage, slug), { intervals: [3000], timeout: 120_000 })
      .toBe(before + 1);

    const video = hostPage.locator('video[src*="/api/recordings/"]').first();
    const src = await video.getAttribute("src");
    expect(src).toBeTruthy();

    const head = await hostPage.evaluate(async (url) => {
      const response = await fetch(url!, { headers: { Range: "bytes=0-1023" } });
      return {
        contentType: response.headers.get("content-type"),
        status: response.status,
        total: Number(response.headers.get("content-range")?.split("/")[1] ?? 0),
      };
    }, src);
    expect(head.status).toBe(206);
    expect(head.contentType).toMatch(/^video\/(mp4|webm)$/);
    expect(head.total).toBeGreaterThan(50_000);

    const playback = await video.evaluate(async (element: HTMLVideoElement) => {
      element.muted = true;
      if (element.readyState < 1) {
        await new Promise((resolve, reject) => {
          element.addEventListener("loadedmetadata", resolve, { once: true });
          element.addEventListener("error", () => reject(new Error("video error")), { once: true });
          element.load();
        });
      }
      await element.play().catch(() => undefined);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      return {
        currentTime: element.currentTime,
        duration: element.duration,
        height: element.videoHeight,
        width: element.videoWidth,
      };
    });
    expect(playback.width).toBe(1280);
    expect(playback.height).toBe(720);
    expect(playback.duration).toBeGreaterThan(10);
    expect(playback.currentTime).toBeGreaterThan(0.5);
    await shot(hostPage, "04-notes-playback");
  });

  test("closing the host's tab mid-recording still saves what was uploaded", async () => {
    test.skip(recorder !== "browser", "Egress records on the server; the host's tab does not matter.");
    const notes = await hostContext.newPage();
    const before = await savedRecordings(notes, slug);

    await joinMeeting(hostPage, slug);
    await hostPage.getByTestId("meeting-more-options-button").click();
    await hostPage.getByTestId("room-recording-menu-item").click();
    await hostPage.getByRole("button", { name: "Start recording" }).click();
    await expect(hostPage.getByTestId("call-recording-chip")).toBeVisible({ timeout: 20_000 });
    await expect(guestPage.getByTestId("call-recording-chip")).toBeVisible({ timeout: 30_000 });
    await hostPage.waitForTimeout(12_000);

    // Leaving asks to confirm (beforeunload); accept, as a host closing the tab would.
    hostPage.on("dialog", (dialog) => void dialog.accept());
    await hostPage.goto("about:blank");

    // The page-hide beacon stops it; people still in the call see that.
    await expect(guestPage.getByTestId("call-recording-chip")).toHaveCount(0, { timeout: 60_000 });
    await expect
      .poll(() => savedRecordings(notes, slug), { intervals: [3000], timeout: 120_000 })
      .toBe(before + 1);

    // Newest first: the player opens on the recording just saved.
    const playback = await notes
      .locator("video[src*='/api/recordings/']")
      .first()
      .evaluate(async (video: HTMLVideoElement) => {
        video.muted = true;
        await new Promise((resolve, reject) => {
          video.addEventListener("loadedmetadata", resolve, { once: true });
          video.addEventListener("error", () => reject(new Error("video error")), { once: true });
          video.load();
        });
        return { duration: video.duration, width: video.videoWidth };
      });
    expect(playback.duration).toBeGreaterThan(5);
    expect(playback.width).toBe(1280);
    await notes.close();
  });
});
