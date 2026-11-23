import { expect, test } from "@playwright/test";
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

test("room shows waiting stage, timer, minimized draggable call, return, and leave", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("room");
  await loginAs(page, fixture, `/m/${fixture.meetings.upcoming.slug}`);

  await expect(page.getByRole("main", { name: "OpenMeet room" })).toBeVisible();
  await expect(page.getByText("Waiting for others")).toBeVisible();
  await expect(page.getByText(/Live · 00:0[0-9]/).first()).toBeVisible();

  await page.getByRole("button", { name: "Minimize" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);

  const widget = page.getByTestId("minimized-call-widget");
  await expect(widget).toBeVisible();
  const before = await widget.boundingBox();
  expect(before, "minimized widget should have a layout box").toBeTruthy();

  if (!before) {
    throw new Error("Minimized widget had no bounding box");
  }

  await page.mouse.move(before.x + 80, before.y + 40);
  await page.mouse.down();
  await page.mouse.move(before.x - 120, before.y - 80, { steps: 5 });
  await page.mouse.up();

  const after = await widget.boundingBox();
  expect(after, "minimized widget should remain visible after drag").toBeTruthy();
  expect(Math.abs((after?.x ?? before.x) - before.x)).toBeGreaterThan(20);

  await widget.getByRole("button", { name: "Return" }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.upcoming.slug}`);

  await page.getByTestId("room-leave-button").click();
  await expect(page).toHaveURL(
    `${baseUrl}/m/${fixture.meetings.upcoming.slug}/notes`,
  );
  await expect(page.getByTestId("minimized-call-widget")).toHaveCount(0);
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
