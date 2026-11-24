import { expect, type Page, test } from "@playwright/test";
import {
  baseUrl,
  createFeatureFixture,
  featureViewport,
  loginAs,
  readUserPreferences,
} from "./fixtures";

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
    ],
  },
  permissions: ["camera", "microphone"],
  viewport: featureViewport,
});

test.setTimeout(180_000);

type RoomProbe = { marker: string | null; states: string[] };

/** Joins from the pre-join screen and starts recording the Room's state changes. */
async function joinAndProbe(page: Page, slug: string) {
  await page.goto(`/m/${slug}`);
  await page.getByRole("button", { name: /^(Join now|Ask to join)$/ }).click();
  await page.waitForFunction(() => window.__openMeetLiveKitRoom?.state === "connected", undefined, {
    timeout: 60_000,
  });
  await expect(page.getByTestId("meeting-stage")).toBeVisible();
  // Tag the Room instance and log every state change, so the test can prove
  // the same connection survived minimize and return (no reconnect, no rejoin).
  await page.evaluate(() => {
    const room = window.__openMeetLiveKitRoom as unknown as {
      __qaMarker?: string;
      on: (event: string, listener: (state: string) => void) => void;
    };
    const probe = window as unknown as { __qaStates: string[] };
    probe.__qaStates = [];
    room.__qaMarker = "joined-once";
    room.on("connectionStateChanged", (state) => probe.__qaStates.push(state));
  });
}

async function readProbe(page: Page): Promise<RoomProbe> {
  return page.evaluate(() => ({
    marker:
      (window.__openMeetLiveKitRoom as unknown as { __qaMarker?: string } | undefined)?.__qaMarker ??
      null,
    states: (window as unknown as { __qaStates?: string[] }).__qaStates ?? [],
  }));
}

async function expectSameLiveCall(page: Page) {
  const probe = await readProbe(page);
  expect(probe.marker, "the Room instance must survive minimize").toBe("joined-once");
  expect(probe.states, "the call must never leave the connected state").toEqual([]);
  expect(await page.evaluate(() => window.__openMeetLiveKitRoom?.state)).toBe("connected");
  // Camera and microphone are still published on the same connection.
  expect(
    await page.evaluate(() => {
      const local = window.__openMeetLiveKitRoom?.localParticipant;
      return Boolean(local?.isMicrophoneEnabled && local?.isCameraEnabled);
    }),
  ).toBe(true);
}

async function minimizeFromMoreMenu(page: Page) {
  await page.getByRole("button", { name: /^More/ }).click();
  await page.getByRole("menuitem", { name: "Minimize call" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);
  const widget = page.getByTestId("minimized-call-widget");
  await expect(widget).toBeVisible();
  return widget;
}

async function leaveAsOrganizer(page: Page, slug: string) {
  await page.getByTestId("room-leave-button").click();
  await page.getByRole("menuitem", { name: "Leave meeting" }).click();
  await expect(page).toHaveURL(new RegExp(`/m/${slug}/notes`));
  await expect(page.getByTestId("minimized-call-widget")).toHaveCount(0);
  await page.waitForFunction(() => window.__openMeetLiveKitRoom?.state !== "connected");
}

test("desktop: the LiveKit room minimizes to a draggable card, survives navigation, and returns", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("room");
  const slug = fixture.meetings.upcoming.slug;
  await loginAs(page, fixture, "/");
  await joinAndProbe(page, slug);

  // LiveKit room chrome: title, timer and count, our own tile, the dock.
  await expect(page.getByRole("button", { name: /^Meeting info:/ })).toBeVisible();
  await expect(page.getByText("1 participant", { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByTestId("call-tile")).toHaveCount(1);
  await expect(page.getByRole("toolbar", { name: "Meeting controls" })).toBeVisible();

  const widget = await minimizeFromMoreMenu(page);
  await expect(widget.getByTestId("meeting-stage")).toHaveCount(0);
  const before = await widget.boundingBox();
  if (!before) throw new Error("Minimized card had no bounding box");
  await page.mouse.move(before.x + 80, before.y + 30);
  await page.mouse.down();
  await page.mouse.move(before.x - 120, before.y - 80, { steps: 6 });
  await page.mouse.up();
  const after = await widget.boundingBox();
  expect(Math.abs((after?.x ?? before.x) - before.x)).toBeGreaterThan(20);

  // In-app navigation keeps the one persistent call.
  await page.locator('a[href="/calendar"]').first().click();
  await expect(page).toHaveURL(`${baseUrl}/calendar`);
  await expect(widget).toBeVisible();
  await expectSameLiveCall(page);

  await widget.getByRole("button", { name: /^Return/ }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${slug}`);
  await expect(page.getByTestId("minimized-call-widget")).toHaveCount(0);
  await expect(page.getByTestId("call-tile")).toHaveCount(1);
  await expect(page.locator('[data-testid="call-tile"][data-video="on"]')).toHaveCount(1);
  await expectSameLiveCall(page);

  await leaveAsOrganizer(page, slug);
});

test("phone: the LiveKit room minimizes to a docked call bar and returns", async ({ page }) => {
  await page.setViewportSize({ height: 844, width: 390 });
  const fixture = await createFeatureFixture("room-phone");
  const slug = fixture.meetings.upcoming.slug;
  await loginAs(page, fixture, "/");
  await joinAndProbe(page, slug);

  const widget = await minimizeFromMoreMenu(page);
  // Under 640px the call is a bar docked to an edge that reserves its strip.
  await expect(page.locator("html")).toHaveAttribute("data-mini-call-dock", /^(top|bottom)$/);
  const box = await widget.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThan(300);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
  await expectSameLiveCall(page);

  await widget.getByRole("button", { name: "Return to call" }).first().click();
  await expect(page).toHaveURL(`${baseUrl}/m/${slug}`);
  await expect(page.getByTestId("minimized-call-widget")).toHaveCount(0);
  await expect(page.getByTestId("call-tile")).toHaveCount(1);
  await expectSameLiveCall(page);

  await leaveAsOrganizer(page, slug);
});

test("settings persist Arabic generation preference without changing existing English direction", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("settings");
  await loginAs(page, fixture, "/settings");

  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();

  // Settings save on change. AI notes defaults are on the Meetings tab; the
  // notes language is Appearance > Language.
  await page.getByRole("tab", { name: "Meetings" }).click();
  const notesDefault = page.getByRole("switch", { name: "Take notes by default" });
  await expect(notesDefault).toBeChecked();
  await notesDefault.click();
  await expect(notesDefault).not.toBeChecked();
  await page.getByRole("combobox", { name: "Default template" }).click();
  await page.getByRole("option", { name: /Standup/ }).click();

  await page.getByRole("tab", { name: "Appearance" }).click();
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "العربية" }).click();

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect
    .poll(() => page.locator("html").evaluate((element) => getComputedStyle(element).direction))
    .toBe("ltr");
  await expect
    .poll(async () => (await readUserPreferences(fixture.userId))?.preferredLanguage)
    .toBe("ar");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("tab", { name: "Appearance" }).click();
  await expect(page.getByRole("combobox", { name: "Language" })).toContainText("العربية");
  await page.getByRole("tab", { name: "Meetings" }).click();
  await expect(page.getByRole("switch", { name: "Take notes by default" })).not.toBeChecked();
  await expect(page.getByRole("combobox", { name: "Default template" })).toContainText("Standup");

  const preferences = await readUserPreferences(fixture.userId);
  // Recording is not configurable yet, so its stored default is untouched.
  expect(preferences).toEqual({
    aiNotesDefaultEnabled: false,
    defaultNotesTemplate: "standup",
    preferredLanguage: "ar",
    recordingDefaultEnabled: true,
  });

  await page.goto(`/m/${fixture.meetings.ready.slug}/notes`);

  const generatedNotes = page.locator(".notes-body");
  await expect(generatedNotes).toHaveAttribute("lang", "en");
  await expect(generatedNotes).toHaveAttribute("dir", "auto");
  await expect
    .poll(() => generatedNotes.evaluate((element) => getComputedStyle(element).direction))
    .toBe("ltr");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect
    .poll(() => page.locator("html").evaluate((element) => getComputedStyle(element).direction))
    .toBe("ltr");

  await page.getByRole("button", { exact: true, name: "Edit" }).click();
  const notesEditor = page.getByRole("textbox", { name: "Edit AI notes" });
  await expect(notesEditor).toHaveAttribute("lang", "en");
  await expect(notesEditor).toHaveAttribute("dir", "auto");
  await expect
    .poll(() => notesEditor.evaluate((element) => getComputedStyle(element).direction))
    .toBe("ltr");
});
