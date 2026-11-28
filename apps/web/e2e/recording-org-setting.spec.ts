import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * The org admin "Allow recording" switch, with browser recording
 * (RECORDING_MODE=browser) and Chrome's fake camera and microphone.
 *
 * Needs a portal with RECORDING_MODE=browser, S3 storage, LiveKit,
 * OPENMEET_DEV_LOGIN=1 and the admin below in OPENMEET_ADMIN_EMAILS:
 *
 *   OPENMEET_ADMIN_EMAILS=riley.admin@example.com RECORDING_MODE=browser ...
 *   E2E_BASE_URL=http://localhost:3260 npx playwright test e2e/recording-org-setting.spec.ts --workers=1
 *
 * The host records; the admin turns recording off, which stops and saves the
 * recording, hides the Record control and makes the API refuse with 403; the
 * saved file still plays; turning it back on restores the control.
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const shotsDir = path.resolve(process.env.RECORDING_E2E_SHOTS ?? "e2e/artifacts/recording-org-setting");
const admin = { email: process.env.RECORDING_E2E_ADMIN ?? "riley.admin@example.com", name: "Riley Admin" };
const host = { email: "alex@example.com", name: "Alex Morgan" };

test.use({ baseURL: baseUrl });
test.describe.configure({ mode: "serial" });
test.setTimeout(300_000);

const mediaArgs = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required",
];

async function signIn(page: Page, user: { email: string; name: string }, next = "/meetings") {
  await page.goto(`/login/sign-in?next=${encodeURIComponent(next)}`);
  await page.locator('input[name="devName"]').first().fill(user.name);
  await page.locator('input[name="devEmail"]').first().fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function shot(page: Page, name: string) {
  await mkdir(shotsDir, { recursive: true });
  await page.screenshot({ path: path.join(shotsDir, `${name}.png`) });
}

/** Whether the host's More menu offers the Record control right now. */
async function recordControlCount(page: Page) {
  await page.getByTestId("meeting-more-options-button").click();
  await expect(page.getByRole("menuitem", { name: "Minimize call" })).toBeVisible();
  const count = await page.getByTestId("room-recording-menu-item").count();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "Minimize call" })).toBeHidden();
  return count;
}

async function savedRecordings(page: Page, slug: string) {
  await page.goto(`/m/${slug}/notes`);
  // A room that never had a call has no Recordings section yet.
  await page
    .locator("#meeting-recordings-heading")
    .first()
    .waitFor({ state: "attached", timeout: 15_000 })
    .catch(() => undefined);
  return page.getByRole("button", { name: /^Play recording \d+ in the player above$/ }).count();
}

async function setAllowRecording(page: Page, allowed: boolean) {
  await page.goto("/admin");
  const toggle = page.getByRole("switch", { name: "Allow recording" });
  await expect(toggle).toBeEnabled();
  if ((await toggle.getAttribute("aria-checked")) !== String(allowed)) await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", String(allowed));
}

test.describe("Org admin Allow recording switch", () => {
  let adminContext: BrowserContext;
  let hostContext: BrowserContext;
  let adminPage: Page;
  let hostPage: Page;
  let slug = "";
  let meetingId = "";

  test.beforeAll(async ({ playwright }) => {
    const browser = await playwright.chromium.launch({ args: mediaArgs });
    const options = { permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } };
    adminContext = await browser.newContext(options);
    hostContext = await browser.newContext(options);
    adminPage = await adminContext.newPage();
    hostPage = await hostContext.newPage();
    await signIn(adminPage, admin, "/admin");
    await signIn(hostPage, host);
    // A rerun may find the switch off.
    await setAllowRecording(adminPage, true);
    await hostPage.goto("/meetings");
    slug = (await hostPage.locator('input[name="personalRoomSlug"]').first().getAttribute("value")) ?? "";
    expect(slug).not.toBe("");
  });

  test.afterAll(async () => {
    // Leave the organization as it was, even when an assertion failed.
    await setAllowRecording(adminPage, true).catch(() => undefined);
    await adminContext?.close();
    await hostContext?.close();
  });

  test("off stops and saves the recording, hides Record and refuses starts; on restores it", async () => {
    const notes = await hostContext.newPage();
    const before = await savedRecordings(notes, slug);

    await hostPage.goto(`/m/${slug}`);
    // The call reads recording state on join; its URL carries the meeting id.
    const stateRequest = hostPage.waitForRequest(/\/api\/meetings\/[^/]+\/recording\?slug=/, { timeout: 60_000 });
    await hostPage.getByRole("button", { name: /Join now|Ask to join/ }).click();
    await hostPage.waitForFunction(() => window.__openMeetLiveKitRoom?.state === "connected", undefined, {
      timeout: 60_000,
    });
    meetingId = decodeURIComponent(new URL((await stateRequest).url()).pathname.split("/")[3] ?? "");
    expect(meetingId).not.toBe("");

    // Record for a few seconds.
    await expect.poll(() => recordControlCount(hostPage), { timeout: 30_000 }).toBe(1);
    await hostPage.getByTestId("meeting-more-options-button").click();
    await hostPage.getByTestId("room-recording-menu-item").click();
    await hostPage.getByRole("button", { name: "Start recording" }).click();
    await expect(hostPage.getByTestId("call-recording-chip")).toBeVisible({ timeout: 20_000 });
    await hostPage.waitForTimeout(10_000);
    await shot(hostPage, "01-host-recording");

    // The admin turns recording off: the recording in progress is stopped and saved.
    await setAllowRecording(adminPage, false);
    await expect(adminPage.getByText("Saved. The recording in progress was stopped and saved.")).toBeVisible();
    await shot(adminPage, "02-admin-recording-off");

    await expect(hostPage.getByTestId("call-recording-chip")).toHaveCount(0, { timeout: 30_000 });
    await expect(hostPage.getByText("Recording was turned off for your organization.", { exact: false })).toBeVisible({
      timeout: 30_000,
    });
    await shot(hostPage, "03-host-told-recording-off");
    await expect
      .poll(() => savedRecordings(notes, slug), { intervals: [3000], timeout: 120_000 })
      .toBe(before + 1);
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
    expect(playback.duration).toBeGreaterThan(3);
    expect(playback.width).toBe(1280);
    await shot(notes, "04-saved-recording-still-plays");

    // No Record control (state is polled every 20 s).
    await expect.poll(() => recordControlCount(hostPage), { intervals: [2000], timeout: 45_000 }).toBe(0);
    await hostPage.getByTestId("meeting-more-options-button").click();
    await expect(hostPage.getByRole("menuitem", { name: "Minimize call" })).toBeVisible();
    await hostPage.waitForTimeout(500); // let the menu finish opening for the screenshot
    await shot(hostPage, "05-host-no-record-control");
    await hostPage.keyboard.press("Escape");

    // The API refuses to start, with a clear message.
    const refusal = await hostPage.evaluate(
      async ({ id, roomSlug }) => {
        const base = `/api/meetings/${encodeURIComponent(id)}/recording`;
        const response = await fetch(base, {
          body: JSON.stringify({ action: "start", contentType: "video/webm", slug: roomSlug }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        const state = await fetch(`${base}?slug=${encodeURIComponent(roomSlug)}`);
        return { body: await response.json(), state: await state.json(), status: response.status };
      },
      { id: meetingId, roomSlug: slug },
    );
    expect(refusal.status).toBe(403);
    expect(refusal.body).toMatchObject({
      error: "recording_disabled",
      message: "Recording is turned off for your organization.",
    });
    expect(refusal.state).toMatchObject({ active: null, canRecord: false, disabledByOrganization: true });

    // Back on: the control returns.
    await setAllowRecording(adminPage, true);
    await shot(adminPage, "06-admin-recording-on");
    await adminPage.setViewportSize({ height: 844, width: 390 });
    expect(await adminPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await shot(adminPage, "06b-admin-phone");
    await expect.poll(() => recordControlCount(hostPage), { intervals: [2000], timeout: 45_000 }).toBe(1);
    await hostPage.getByTestId("meeting-more-options-button").click();
    await expect(hostPage.getByTestId("room-recording-menu-item")).toBeVisible();
    await hostPage.waitForTimeout(500);
    await shot(hostPage, "07-host-record-control-back");
    await hostPage.keyboard.press("Escape");
    await notes.close();
  });
});
