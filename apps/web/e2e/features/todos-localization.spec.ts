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

test("Arabic action items remain distinct and visible", async ({ page }) => {
  const fixture = await createFeatureFixture("todos-arabic");
  const firstTask = "إرسال ملخص الاجتماع إلى فريق الرياض";
  const secondTask = "مراجعة خطة الإطلاق مع فريق جدة";

  await loginAs(page, fixture, "/todos");
  // The meeting picker is a library Select (combobox + listbox), not <select>.
  await page.getByRole("combobox", { name: "Meeting" }).click();
  await page.getByRole("option", { name: fixture.meetings.ready.title }).click();
  await expect(page.getByLabel("New action item")).toHaveAttribute("dir", "auto");
  await expect(page.getByLabel("Owner")).toHaveAttribute("dir", "auto");

  for (const task of [firstTask, secondTask]) {
    await page.getByLabel("New action item").fill(task);
    await page.getByLabel("Owner").fill("سامي");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await expect(page.getByText(task, { exact: true })).toBeVisible();
    await expect(page.getByText(task, { exact: true })).toHaveAttribute("dir", "auto");
  }

  await expect(page.getByText(firstTask, { exact: true })).toHaveCount(1);
  await expect(page.getByText(secondTask, { exact: true })).toHaveCount(1);
});
