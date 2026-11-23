import { expect, test } from "@playwright/test";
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

// Meetings: Upcoming is the default tab; ended meetings and their notes state
// are under Past. Each row is a .portal-connect-meeting-row; notes actions that
// depend on state live in the row's More menu.
test("meetings tabs expose lifecycle badges and state-dependent actions", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("meetings");
  await loginAs(page, fixture, "/meetings");

  await expect(page.getByRole("heading", { name: "Meetings" })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Upcoming/ })).toBeVisible();
  await expect(page.getByRole("tab", { name: /Past/ })).toBeVisible();

  const row = (title: string) =>
    page.locator(".portal-connect-meeting-row").filter({ hasText: title });
  const moreMenu = async (title: string) => {
    await page.getByRole("button", { name: `More options for ${title}` }).click();
    return page.getByRole("menu");
  };

  const upcomingRow = row(fixture.meetings.upcoming.title);
  await expect(upcomingRow).toBeVisible();
  // Link-rendered Buttons keep the button role.
  await expect(upcomingRow.getByRole("button", { name: "Join" })).toHaveAttribute(
    "href",
    `/m/${fixture.meetings.upcoming.slug}`,
  );
  let menu = await moreMenu(fixture.meetings.upcoming.title);
  await expect(menu.getByRole("menuitem", { name: "Copy link" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("tab", { name: /Past/ }).click();

  const readyRow = row(fixture.meetings.ready.title);
  await expect(readyRow).toBeVisible();
  await expect(readyRow).toContainText("AI notes ready");
  await expect(readyRow).toContainText("2 actions");
  await expect(readyRow).toContainText("Recording ready");
  await expect(readyRow.getByRole("button", { name: "Summary" })).toBeVisible();
  menu = await moreMenu(fixture.meetings.ready.title);
  await expect(menu.getByRole("menuitem", { name: "Open notes" })).toBeVisible();
  await page.keyboard.press("Escape");

  const failedRow = row(fixture.meetings.failed.title);
  await expect(failedRow).toBeVisible();
  await expect(failedRow).toContainText("Failed");
  menu = await moreMenu(fixture.meetings.failed.title);
  await expect(menu.getByRole("menuitem", { name: "Retry AI notes" })).toBeVisible();
  await page.keyboard.press("Escape");

  const generatingRow = row(fixture.meetings.generating.title);
  await expect(generatingRow).toBeVisible();
  await expect(generatingRow).toContainText("Generating");
  menu = await moreMenu(fixture.meetings.generating.title);
  await expect(menu.getByRole("menuitem", { name: "Generating notes" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.keyboard.press("Escape");
});

// Notes: one list of meeting rows (data-notes-status) with server search over
// titles, transcripts and notes; a row opens that meeting's notes.
test("notes workspace search and rows route to notes", async ({ page }) => {
  const fixture = await createFeatureFixture("notes-workspace");
  await loginAs(page, fixture, "/notes");

  await expect(page.getByRole("heading", { name: "Notes", exact: true })).toBeVisible();
  const rows = page.locator("[data-notes-status]");
  const rowFor = (title: string) => rows.filter({ hasText: title });

  await expect(rowFor(fixture.meetings.ready.title)).toHaveAttribute("data-notes-status", "ready");
  await expect(rowFor(fixture.meetings.failed.title)).toHaveAttribute("data-notes-status", "failed");
  await expect(rowFor(fixture.meetings.generating.title)).toHaveAttribute(
    "data-notes-status",
    "generating",
  );
  await expect(rowFor(fixture.meetings.rough.title)).toHaveAttribute("data-notes-status", "rough");

  const search = page.getByLabel("Search notes");
  for (const [query, title] of [
    [fixture.meetings.ready.title, fixture.meetings.ready.title],
    ["payroll exception", fixture.meetings.ready.title],
    ["fiduciary launch marker", fixture.meetings.ready.title],
    ["rough phoenix marker", fixture.meetings.rough.title],
  ] as const) {
    await search.fill(query);
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(title);
  }

  await search.fill("");
  await rowFor(fixture.meetings.ready.title).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${fixture.meetings.ready.slug}/notes`);
});
