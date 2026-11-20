import { expect, test, type Locator } from "@playwright/test";
import {
  baseUrl,
  createFeatureFixture,
  featureViewport,
  loginAs,
} from "./fixtures";

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(120_000);

async function expectVisibleCardsHaveStatus(cards: Locator, status: string) {
  const count = await cards.count();

  expect(count).toBeGreaterThan(0);

  for (let index = 0; index < count; index += 1) {
    await expect(cards.nth(index)).toHaveAttribute("data-notes-status", status);
  }
}

test("meetings tabs expose lifecycle badges and state-dependent actions", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("meetings");
  await loginAs(page, fixture, "/meetings");

  await expect(page.getByRole("heading", { name: "Meetings" })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Past/ })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Upcoming/ })).toBeVisible();

  const readyRow = page.locator("article").filter({
    hasText: fixture.meetings.ready.title,
  });
  await expect(readyRow).toBeVisible();
  await expect(readyRow).toContainText("Recording");
  await expect(readyRow).toContainText("AI notes ready");
  await expect(readyRow).toContainText("2 actions");
  await expect(readyRow.getByText("Open notes")).toBeVisible();

  const failedRow = page.locator("article").filter({
    hasText: fixture.meetings.failed.title,
  });
  await expect(failedRow).toBeVisible();
  await expect(failedRow).toContainText("Failed");
  await expect(failedRow.getByRole("button", { name: "Retry AI notes" })).toBeVisible();

  const generatingRow = page.locator("article").filter({
    hasText: fixture.meetings.generating.title,
  });
  await expect(generatingRow).toBeVisible();
  await expect(generatingRow).toContainText("Generating");
  await expect(generatingRow.getByRole("button", { name: "Generating..." })).toBeDisabled();

  await page.getByRole("tab", { name: /Upcoming/ }).click();
  const upcomingRow = page.locator("article").filter({
    hasText: fixture.meetings.upcoming.title,
  });
  await expect(upcomingRow).toBeVisible();
  await expect(upcomingRow.getByRole("link", { name: "Join" })).toBeVisible();
  await expect(upcomingRow.getByRole("button", { name: "Copy link" })).toBeVisible();
});

test("notes workspace search, status filters, and open action route to notes", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("notes-workspace");
  await loginAs(page, fixture, "/notes");

  await expect(page.getByRole("heading", { name: "Notes", exact: true })).toBeVisible();
  const cards = page.getByTestId("notes-card");
  await expect(cards).toHaveCount(4);

  await page.getByLabel("Search notes").fill(fixture.meetings.ready.title);
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(fixture.meetings.ready.title);
  await expect(cards.first()).toContainText("Title");

  await page.getByLabel("Search notes").fill("payroll exception");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(fixture.meetings.ready.title);
  await expect(cards.first()).toContainText("Transcript");
  await expect(cards.first().locator("mark")).toContainText(/payroll exception/i);

  await page.getByRole("button", { name: "Rough only" }).click();
  await expect(cards).toHaveCount(0);
  await expect(page.getByText("No matches in this filter")).toBeVisible();
  await page.getByRole("button", { name: "All" }).click();
  await expect(cards).toHaveCount(1);

  await page.getByLabel("Search notes").fill("fiduciary launch marker");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(fixture.meetings.ready.title);
  await expect(cards.first()).toContainText("Notes");
  await expect(cards.first().locator("mark")).toContainText(/fiduciary launch marker/i);

  await page.getByLabel("Search notes").fill("rough phoenix marker");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(fixture.meetings.rough.title);
  await expect(cards.first()).toContainText("Notes");
  await expect(cards.first().locator("mark")).toContainText(/rough phoenix marker/i);

  await page.getByLabel("Search notes").fill("");
  await page.getByRole("button", { name: "Ready" }).click();
  await expect(cards).toHaveCount(1);
  await expectVisibleCardsHaveStatus(cards, "ready");
  await expect(cards.first()).toContainText(fixture.meetings.ready.title);

  await page.getByRole("button", { name: "Generating" }).click();
  await expect(cards).toHaveCount(1);
  await expectVisibleCardsHaveStatus(cards, "generating");
  await expect(cards.first()).toContainText(fixture.meetings.generating.title);

  await page.getByRole("button", { name: "Failed" }).click();
  await expect(cards).toHaveCount(1);
  await expectVisibleCardsHaveStatus(cards, "failed");
  await expect(cards.first()).toContainText(fixture.meetings.failed.title);

  await page.getByRole("button", { name: "Rough only" }).click();
  await expect(cards).toHaveCount(1);
  await expectVisibleCardsHaveStatus(cards, "rough");
  await expect(cards.first()).toContainText(fixture.meetings.rough.title);

  await page.getByRole("button", { name: "All" }).click();
  await expect(cards).toHaveCount(4);
  await cards.filter({ hasText: fixture.meetings.ready.title }).getByText("Open").click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.ready.slug}/notes`);
});
