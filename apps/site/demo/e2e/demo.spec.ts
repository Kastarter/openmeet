// Smoke test for the built demo (apps/site/dist/demo): the main things a
// visitor does, with no console errors and no request that is not a static
// file of the site. See playwright.config.ts for how to run it.

import { expect, test, type Page } from "@playwright/test";

interface Watch {
  errors: string[];
  external: string[];
}

function watch(page: Page, origin: string): Watch {
  const result: Watch = { errors: [], external: [] };
  page.on("console", (message) => {
    if (message.type() === "error") result.errors.push(message.text());
  });
  page.on("pageerror", (error) => result.errors.push(`pageerror: ${error.message}`));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol === "data:" || url.protocol === "blob:") return;
    // Only the site's own static files: never /api, never another host.
    if (url.origin !== origin || url.pathname.startsWith("/api/")) result.external.push(request.url());
  });
  return result;
}

async function open(page: Page, route: string) {
  await page.evaluate((hash) => {
    window.location.hash = hash;
  }, route);
}

async function demoDebug(page: Page) {
  return page.evaluate(() => (window as unknown as { __demoDebug: () => { blocked: string[]; unhandled: string[] } }).__demoDebug());
}

test("a visitor can chat, open a Space, read notes and join and leave the call", async ({ baseURL, page }) => {
  const seen = watch(page, new URL(baseURL ?? "http://127.0.0.1").origin);
  await page.goto("/demo/#/");
  await expect(page.locator("#root")).not.toBeEmpty();

  // Chat: send a message in #dispatch-launch; it appears at once.
  await open(page, "/chat?room=room-dispatch-launch");
  const composer = page.getByRole("combobox", { name: "Write a message" }).filter({ visible: true }).first();
  await expect(composer).toBeVisible();
  const text = `Smoke test ${Date.now()}`;
  await composer.click();
  await composer.fill(text);
  await composer.press("Enter");
  await expect(page.getByText(text).filter({ visible: true })).toBeVisible();

  // Thread: Omar's calendar sync update has replies.
  await page.getByRole("button", { name: /\d+ thread repl/i }).filter({ visible: true }).first().click();
  await expect(page.getByText("Passed at 870 ms p95").filter({ visible: true }).first()).toBeVisible();

  // Spaces: the list opens the go or no-go prep's canvas.
  await page.getByRole("button", { name: "Spaces" }).or(page.getByRole("link", { name: "Spaces" })).filter({ visible: true }).first().click();
  await page.getByRole("link", { name: /Dispatch 2\.0 go or no-go prep/ }).filter({ visible: true }).first().click();
  await expect(page.getByText("Launch checklist").filter({ visible: true }).first()).toBeVisible();

  // Meeting notes for the go or no-go prep.
  await open(page, "/m/dispatch-go-no-go/notes");
  await expect(page.getByText("General availability stays on December 8.").filter({ visible: true }).first()).toBeVisible();

  // The simulated call: pre-join, join, people in the call, leave.
  await open(page, "/m/launch-check-in");
  await page.getByRole("button", { name: /^(join|join now|join meeting)/i }).filter({ visible: true }).first().click();
  await expect(page.getByText("Omar Haddad").filter({ visible: true }).first()).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(3000);
  // The organizer's Leave opens a menu: Leave meeting or End meeting for all.
  await page.getByRole("button", { name: "Leave meeting" }).filter({ visible: true }).first().click();
  await page.getByRole("menuitem", { name: "Leave meeting" }).click();
  // Leaving lands on the meeting's notes, which are written from the call.
  await expect(page).toHaveURL(/notes/, { timeout: 15_000 });

  const debug = await demoDebug(page);
  expect(debug.blocked, "requests the demo refused").toEqual([]);
  expect(debug.unhandled, "API calls with no mock handler").toEqual([]);
  expect(seen.external, "non-static requests").toEqual([]);
  expect(seen.errors, "console errors").toEqual([]);
});
