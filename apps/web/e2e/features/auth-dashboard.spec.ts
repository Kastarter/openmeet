import { expect, test } from "@playwright/test";
import {
  baseUrl,
  createFeatureFixture,
  expectNoSessionCookie,
  expectSessionCookie,
  featureViewport,
  formatDateTimeLocal,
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

  await page.getByRole("button", { name: "Sign out" }).last().click();
  await expect(page).toHaveURL(`${baseUrl}/login`);
  await expectNoSessionCookie(context);

  await page.goto("/");
  await expect(page).toHaveURL(`${baseUrl}/login?next=%2F`);
});

test("dashboard launcher covers next-up, join, start, schedule, and copy feedback", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("dashboard");
  await loginAs(page, fixture);

  await expect(
    page.getByRole("heading", {
      name: /Good (morning|afternoon|evening), Feature/,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("dashboard-launcher-rail")).toBeVisible();
  await expect(page.getByTestId("kpi-upcoming")).toHaveAttribute("data-value", "1");
  await expect(page.getByTestId("kpi-past")).toHaveAttribute("data-value", "4");
  await expect(page.getByTestId("kpi-participants")).toHaveAttribute("data-value", "2");

  const nextUp = page.getByTestId("dashboard-next-up");
  await expect(nextUp).toContainText("Next up");
  await expect(nextUp).toContainText(fixture.meetings.upcoming.title);
  await expect(nextUp.getByRole("button", { name: "Copy link" })).toBeVisible();

  await nextUp.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Meeting link copied")).toBeVisible();
  await expect(page.getByText("Meeting link copied")).toBeHidden({
    timeout: 5_000,
  });

  await nextUp.getByText("Join meeting").click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.upcoming.slug}`);
  await page.getByRole("button", { name: "Leave" }).last().click();
  await expect(page).toHaveURL(
    `${baseUrl}/m/${fixture.meetings.upcoming.slug}/notes`,
  );
  await page.goto("/");

  await page.getByRole("button", { name: "Join with a link" }).click();
  await expect(page.getByRole("heading", { name: "Join with a link" })).toBeVisible();
  await page.getByLabel("Meeting link or code").fill(`/m/${fixture.meetings.ready.slug}`);
  await page.getByRole("button", { name: "Join meeting" }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.ready.slug}`);
  await page.getByRole("button", { name: "Leave" }).last().click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.ready.slug}/notes`);
  await page.goto("/");

  await page.getByRole("button", { name: "Start now" }).first().click();
  await expect(page).toHaveURL(/\/m\/[^/?#]+$/);
  await page.getByRole("button", { name: "Leave" }).last().click();
  await expect(page).toHaveURL(/\/m\/[^/?#]+\/notes$/);
  await page.goto("/");

  await page.getByRole("button", { name: /Schedule/ }).first().click();
  await expect(page.getByRole("heading", { name: "Schedule a meeting" })).toBeVisible();
  await page.getByRole("button", { name: "Schedule meeting" }).click();

  const emptyTitleValidity = await page
    .getByLabel("Meeting title")
    .evaluate((element: HTMLInputElement) => ({
      message: element.validationMessage,
      valid: element.validity.valid,
    }));
  expect(emptyTitleValidity.valid).toBe(false);
  expect(emptyTitleValidity.message.length).toBeGreaterThan(0);

  await page.getByLabel("Meeting title").fill(`Feature Scheduled ${Date.now()}`);
  await page.getByLabel("Date & time").fill(formatDateTimeLocal(new Date(Date.now() - 3_600_000)));
  await page.getByLabel("Duration").fill("25");
  await page.getByLabel("Invitees").fill("future@example.com");
  await page.getByRole("button", { name: "Schedule meeting" }).click();

  const pastTimeValidity = await page
    .getByLabel("Date & time")
    .evaluate((element: HTMLInputElement) => ({
      message: element.validationMessage,
      rangeUnderflow: element.validity.rangeUnderflow,
      valid: element.validity.valid,
    }));
  expect(pastTimeValidity.valid).toBe(false);
  expect(pastTimeValidity.rangeUnderflow).toBe(true);
  expect(pastTimeValidity.message.length).toBeGreaterThan(0);

  const scheduledTitle = `Feature Scheduled ${Date.now()}`;
  await page.getByLabel("Meeting title").fill(scheduledTitle);
  await page
    .getByLabel("Date & time")
    .fill(formatDateTimeLocal(new Date(Date.now() + 2 * 60 * 60_000)));
  await page.getByLabel("Invitees").fill("future@example.com");
  await page.getByRole("button", { name: "Schedule meeting" }).click();

  await expect(page).toHaveURL(/\/meetings\?scheduled=[^&#]+$/);
  await expect(page.getByTestId("schedule-confirmation")).toContainText(scheduledTitle);
  await expect(page.getByTestId("schedule-confirmation")).toContainText("Invitations queued");
});
