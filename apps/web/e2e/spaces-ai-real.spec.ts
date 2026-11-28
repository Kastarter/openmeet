import { expect, type Page, test } from "@playwright/test";

import { makeTextPdf } from "./support/pdf-fixture";

/**
 * One check of the Space AI against the real configured model (not the
 * stub): it answers from page 3 of a PDF without a selection, and turns a
 * selected line into a bold bulleted list suggestion that applies. Skipped
 * unless SPACES_AI_REAL=1; start the app with its normal LLM settings.
 *
 *   SPACES_AI_REAL=1 E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/spaces-ai-real.spec.ts
 */

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3001";
const shots = process.env.SPACES_SHOTS_DIR ?? "test-results";

test.skip(process.env.SPACES_AI_REAL !== "1", "Set SPACES_AI_REAL=1 to call the real model.");
test.use({ actionTimeout: 15_000, baseURL: baseUrl, colorScheme: "dark" });
test.setTimeout(240_000);

async function post<T>(page: Page, path: string, body: unknown) {
  return page.evaluate(
    async ({ body, path }) => {
      const response = await fetch(path, { body: JSON.stringify(body), headers: { "Content-Type": "application/json" }, method: "POST" });
      return (await response.json()) as unknown;
    },
    { body, path },
  ) as Promise<T>;
}

test("the real model reads page 3 of a PDF and makes a formatted suggestion", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("openmeet-theme", "dark"));
  await page.goto(`/login/sign-in?next=${encodeURIComponent("/meetings")}`);
  await page.locator('input[name="devName"]').first().fill("Alex Morgan");
  await page.locator('input[name="devEmail"]').first().fill("alex.real@example.com");
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
  const { meeting } = await post<{ meeting: { id: string; slug: string } }>(page, "/api/meetings", { durationMinutes: 60, title: "Real AI check" });
  const api = (path: string) => `/api/meetings/${meeting.id}/space${path}?slug=${encodeURIComponent(meeting.slug)}`;

  const bytes = Array.from(
    makeTextPdf([
      "Venue brief\nPrepared for the launch team",
      "Schedule\nDoors open at 18:00",
      "Capacity\nThe hall seats 240 guests at round tables",
      "Contacts\nAsk for Sam at the front desk",
    ]),
  );
  const pdf = await page.evaluate(
    async ({ bytes, path }) => {
      const form = new FormData();
      form.append("file", new File([new Uint8Array(bytes)], "Venue brief.pdf", { type: "application/pdf" }));
      return ((await (await fetch(path, { body: form, method: "POST" })).json()) as { item: { id: string } }).item.id;
    },
    { bytes, path: api("/files") },
  );
  const doc = (await post<{ item: { id: string } }>(page, api("/items"), { at: { x: 700, y: 0 }, kind: "doc", title: "Party plan" })).item.id;

  const card = (id: string) => page.locator(`[data-item-id="${id}"]`);
  const box = page.getByTestId("space-ai").locator("textarea, input").first();

  await page.goto(`/m/${meeting.slug}/space?item=${pdf}`);
  await card(pdf).getByTestId("space-card-title").click();
  await box.fill("How many guests does the hall seat, according to page 3?");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("space-ai-answer").last()).toContainText("240", { timeout: 120_000 });
  await page.screenshot({ path: `${shots}/spaces-ai-real-pdf.png` });

  await page.goto(`/m/${meeting.slug}/space?item=${doc}`);
  const shape = (await card(doc).boundingBox())!;
  await page.mouse.dblclick(shape.x + shape.width / 2, shape.y + shape.height / 2);
  await card(doc).getByTestId("space-doc-editor").click();
  await page.keyboard.type("Book the venue and order the food");
  await page.keyboard.press("Home");
  await page.keyboard.press("Shift+End");
  await card(doc).getByTestId("space-doc-ask-ai").click();
  await page.keyboard.type("make this bold and a bulleted list");
  await page.keyboard.press("Enter");
  const suggestion = card(doc).getByTestId("space-suggestion");
  await expect(suggestion.locator(".space-suggest-ins li strong").first()).toBeVisible({ timeout: 120_000 });
  await page.getByRole("button", { name: "Close answers" }).click();
  await page.screenshot({ path: `${shots}/spaces-ai-real-suggestion.png` });
  await suggestion.getByTestId("space-suggestion-accept").first().click();
  await expect(card(doc).locator('[data-testid="space-doc-editor"] ul li strong').first()).toBeVisible();
  await page.screenshot({ path: `${shots}/spaces-ai-real-accepted.png` });
});
