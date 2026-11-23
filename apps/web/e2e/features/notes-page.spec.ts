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
  await expect(page.getByText("Summary ready", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Notes template")).toBeVisible();

  // Download .md is a link-rendered Button, so it keeps the button role.
  const downloadLink = page.getByRole("button", { name: "Download .md" }).first();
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

  // Summary, Transcript and Tasks are tabs on the left; the transcript card
  // collapses from its header button.
  await page.getByRole("tab", { name: "Transcript" }).click();
  const transcriptPanel = page.getByRole("tabpanel", { name: "Transcript" });
  await expect(transcriptPanel.getByText("Review customer migration risks.")).toBeVisible();
  const transcriptToggle = transcriptPanel.getByRole("button", { name: /^Transcript/ });
  await expect(transcriptToggle).toHaveAttribute("aria-expanded", "true");
  await transcriptToggle.click();
  await expect(transcriptToggle).toHaveAttribute("aria-expanded", "false");
  await expect(transcriptPanel.getByText("Review customer migration risks.")).toBeHidden();

  await page.getByRole("tab", { name: "Tasks" }).click();
  const tasksPanel = page.getByRole("tabpanel", { name: "Tasks" });
  const firstActionText = tasksPanel.getByText("Send migration follow-up to pilot customers.", {
    exact: true,
  });
  await expect(firstActionText).toBeVisible();
  const firstActionToggle = tasksPanel.getByRole("checkbox", { name: "Toggle action item 2" });
  await firstActionToggle.click();
  await expect(firstActionToggle).toBeChecked();
  await expect
    .poll(async () => firstActionText.evaluate((element) => getComputedStyle(element).textDecorationLine))
    .toContain("line-through");

  await page.getByRole("tab", { name: "Summary" }).click();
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
  await expect(page.getByRole("button", { name: "Download .md first" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(
    page.getByRole("heading", { name: "Regenerate in Standup format?" }),
  ).toBeHidden();
});
