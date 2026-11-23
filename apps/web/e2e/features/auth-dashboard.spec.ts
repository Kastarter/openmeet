import { expect, test } from "@playwright/test";
import {
  baseUrl,
  createFeatureFixture,
  expectNoSessionCookie,
  expectSessionCookie,
  featureViewport,
  loginAs,
} from "./fixtures";

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(180_000);

test("auth session protects routes and logout clears the session", async ({
  context,
  page,
}) => {
  await page.goto("/settings");
  await expect(page).toHaveURL(`${baseUrl}/login?next=%2Fsettings`);

  const user = {
    userEmail: `auth-${Date.now()}@example.com`,
    userName: "Auth Feature",
  };
  await loginAs(page, user, "/settings");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expectSessionCookie(context);

  // Sign out lives in the account menu and asks for confirmation.
  await page.getByRole("button", { name: /^Account menu for / }).click();
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login(\?|$)/);
  await expectNoSessionCookie(context);

  await page.goto("/");
  await expect(page).toHaveURL(`${baseUrl}/login?next=%2F`);
});

// Home: greeting, the Up next card for the meeting starting soon, and the
// New meeting menu (Start meeting, Join, Schedule).
test("home covers up next, join with a link, start and schedule", async ({ page }) => {
  const fixture = await createFeatureFixture("dashboard");
  await loginAs(page, fixture);

  await expect(page.getByText(/Good (morning|afternoon|evening), Feature/)).toBeVisible();

  const upNext = page
    .locator("[data-slot=card]")
    .filter({ has: page.getByText("Up next", { exact: true }) })
    .last();
  await expect(upNext).toContainText(fixture.meetings.upcoming.title);
  await upNext.getByRole("button", { name: "Join meeting" }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.upcoming.slug}`);
  await page.goto("/");

  const newMeeting = page.getByRole("button", { name: "New meeting" });
  await newMeeting.click();
  await page.getByRole("menuitem", { name: "Join" }).click();
  const joinDialog = page.getByRole("dialog", { name: "Join with a link" });
  await joinDialog.getByLabel("Meeting link or code").fill(`/m/${fixture.meetings.ready.slug}`);
  await joinDialog.getByRole("button", { name: "Join meeting" }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.ready.slug}`);
  await page.goto("/");

  await newMeeting.click();
  await page.getByRole("menuitem", { name: "Start meeting" }).click();
  await expect(page).toHaveURL(/\/m\/[^/?#]+$/);
  await page.goto("/");

  await newMeeting.click();
  await page.getByRole("menuitem", { name: "Schedule" }).click();
  const schedule = page.getByRole("dialog", { name: "Schedule a meeting" });
  await expect(schedule).toBeVisible();
  const scheduledTitle = `Feature Scheduled ${Date.now()}`;
  await schedule.getByLabel("Meeting title").fill(scheduledTitle);
  await schedule.getByLabel("Attendees").fill("future@example.com");
  await schedule.getByLabel("Attendees").press("Enter");
  await schedule.getByRole("button", { name: "Schedule meeting" }).click();

  await expect(page).toHaveURL(/\/meetings\?scheduled=[^&#]+$/);
  await expect(page.getByTestId("schedule-confirmation")).toContainText(scheduledTitle);
  await expect(page.getByTestId("schedule-confirmation")).toContainText("Invitations queued");
});
