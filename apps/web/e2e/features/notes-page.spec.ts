import { expect, test } from "@playwright/test";
import {
  baseUrl,
  createFeatureFixture,
  featureViewport,
  loginAs,
  selectNotesTemplate,
} from "./fixtures";

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(150_000);

test("notes page supports template confirmation, editing, actions, transcript, export, and pipeline state", async ({
  page,
}) => {
  const fixture = await createFeatureFixture("notes-page");
  const notesPath = `/m/${fixture.meetings.ready.slug}/notes`;
  await loginAs(page, fixture, notesPath);

  await expect(
    page.getByRole("heading", { name: fixture.meetings.ready.title }),
  ).toBeVisible();
  await expect(page.getByText("AI notes ready")).toBeVisible();
  await expect(page.getByLabel("Notes template")).toBeVisible();

  const downloadLink = page.getByRole("link", { name: "Download .md" }).first();
  await expect(downloadLink).toBeVisible();
  const href = await downloadLink.getAttribute("href");
  expect(href, "Download .md link should have an export href").toBeTruthy();
  const exportResponse = await page
    .context()
    .request.get(new URL(href ?? "", baseUrl).toString());
  expect(exportResponse.status()).toBe(200);
  expect(exportResponse.headers()["content-disposition"]).toContain("attachment");
  expect(exportResponse.headers()["content-type"]).toContain("text/markdown");
  const exportMarkdown = await exportResponse.text();
  expect(exportMarkdown).toContain(fixture.meetings.ready.title);

  await expect(page.getByTestId("notes-pipeline")).toContainText("Recording uploaded");
  await expect(page.getByTestId("notes-pipeline")).toContainText("Transcribed");
  await expect(page.getByTestId("notes-pipeline")).toContainText("Notes generated");

  const transcriptCard = page.getByTestId("notes-transcript-card");
  await expect(transcriptCard).toContainText("Transcript");
  await expect(transcriptCard.getByText("Review customer migration risks.")).toBeVisible();
  await transcriptCard.getByRole("button", { name: "Collapse" }).click();
  await expect(transcriptCard.getByRole("button", { name: "Expand" })).toBeVisible();
  await expect(transcriptCard.getByText("Review customer migration risks.")).toBeHidden();

  const firstActionItem = page.getByText("Send migration follow-up to pilot customers.");
  await expect(firstActionItem).toBeVisible();
  const firstActionRow = page
    .locator(".portal-notes-action-item-row")
    .filter({ hasText: "Send migration follow-up to pilot customers." });
  const firstActionText = firstActionRow
    .locator("bdi")
    .filter({ hasText: "Send migration follow-up to pilot customers." })
    .locator("..");
  const firstActionToggle = firstActionRow.getByRole("checkbox");
  await firstActionToggle.click();
  await expect(firstActionToggle).toBeChecked();
  await expect
    .poll(async () => firstActionText.evaluate((element) => getComputedStyle(element).textDecorationLine))
    .toContain("line-through");

  await page.getByRole("button", { exact: true, name: "Edit" }).click();
  const editor = page.getByLabel("Edit AI notes");
  const editedText =
    "# Launch Readiness\n\nManual feature edit saved by the feature e2e suite.";
  await editor.fill(editedText);
  await expect(page.getByText(`Edited by ${fixture.userName}`)).toBeVisible({
    timeout: 15_000,
  });

  await selectNotesTemplate(page, "standup", "Standup");
  await expect(
    page.getByRole("heading", { name: "Regenerate in Standup format?" }),
  ).toBeVisible();
  await expect(page.getByText(/Your manual edits will be lost/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Download .md first" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(
    page.getByRole("heading", { name: "Regenerate in Standup format?" }),
  ).toBeHidden();
});
