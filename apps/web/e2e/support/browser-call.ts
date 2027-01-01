import { randomUUID } from "node:crypto";
import { expect, type Browser, type Page } from "@playwright/test";

export const host = { name: "Alex Morgan" };
export const guest = { name: "Jordan Park" };

export const mediaArgs = [
  "--use-fake-ui-for-media-stream",
  "--use-fake-device-for-media-stream",
  "--autoplay-policy=no-user-gesture-required",
  "--auto-select-desktop-capture-source=Entire screen",
  "--enable-usermedia-screen-capturing",
  "--auto-accept-this-tab-capture",
];

async function signIn(page: Page, name: string) {
  await page.goto("/login/sign-in?next=%2Fmeetings");
  await page.locator('input[name="devName"]:visible').first().fill(name);
  await page.locator('input[name="devEmail"]:visible').first().fill(`call-${randomUUID()}@example.test`);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL("**/meetings");
}

/** Each run owns its accounts and personal room. A previous participant's
 * admission or custom lobby settings must not influence another run. */
export async function createCall(browser: Browser) {
  const options = { permissions: ["camera", "microphone"], viewport: { height: 900, width: 1440 } };
  const hostContext = await browser.newContext(options);
  const guestContext = await browser.newContext(options);
  try {
    const hostPage = await hostContext.newPage();
    const guestPage = await guestContext.newPage();
    await signIn(hostPage, host.name);
    await signIn(guestPage, guest.name);
    const slug = await hostPage.locator('input[name="personalRoomSlug"]').first().inputValue();
    expect(slug).not.toBe("");
    return { guestContext, guestPage, hostContext, hostPage, slug };
  } catch (error) {
    await Promise.all([guestContext.close(), hostContext.close()]);
    throw error;
  }
}

export async function joinMeeting(page: Page, slug: string, organizer?: Page) {
  await page.goto(`/m/${slug}`);
  if (organizer) {
    await page.getByRole("button", { name: "Ask to join" }).click();
    await organizer.getByRole("button", { name: /participants are waiting to be admitted/ }).click({ timeout: 30_000 });
    await organizer.getByRole("button", { name: "Admit", exact: true }).click();
    await organizer.getByRole("button", { name: /^Participants \(/ }).click();
  } else {
    await page.getByRole("button", { name: "Join now" }).click();
  }
  await page.waitForFunction(() => window.__openMeetLiveKitRoom?.state === "connected", undefined, {
    timeout: 60_000,
  });
  await expect(page.getByTestId("meeting-stage")).toBeVisible();
}
