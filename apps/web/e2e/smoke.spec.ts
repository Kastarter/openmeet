import { expect, type Page, test } from "@playwright/test";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";

// The call flow itself (join, media, minimize, leave) is covered against a
// real LiveKit server by e2e/livekit-call.spec.ts.

const artifactsDir = path.resolve("e2e/artifacts");
const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: { height: 900, width: 1440 },
});

test.beforeAll(async () => {
  await rm(artifactsDir, { force: true, recursive: true });
  await mkdir(artifactsDir, { recursive: true });
});

async function screenshot(page: Page, name: string) {
  await page.screenshot({
    fullPage: true,
    path: path.join(artifactsDir, name),
  });
}

test("keeps the login form stable at desktop widths", async ({ page }) => {
  for (const width of [1280, 1440, 2560]) {
    await page.setViewportSize({ height: 900, width });
    await page.goto("/login");

    const button = page.getByRole("button", { name: "Sign in with your work account" });
    await expect(button).toBeVisible();
    await expect(page.getByRole("heading", { name: "Meet securely. Collaborate effortlessly." })).toBeVisible();

    const geometry = await button.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      // Sign-in is a link now, not a form submit; its action column stands in.
      const formRect = (element.closest("form") ?? element.parentElement)?.getBoundingClientRect();
      const formCenter = formRect
        ? formRect.left + formRect.width / 2
        : window.innerWidth / 2;

      return {
        centerDelta: Math.abs(rect.left + rect.width / 2 - formCenter),
        formWidth: Math.round(formRect?.width ?? 0),
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        width: rect.width,
      };
    });

    expect(geometry.width).toBeGreaterThanOrEqual(300);
    expect(geometry.width).toBeLessThanOrEqual(520);
    expect(geometry.formWidth).toBeGreaterThanOrEqual(300);
    expect(geometry.formWidth).toBeLessThanOrEqual(520);
    expect(geometry.centerDelta).toBeLessThanOrEqual(2);
    expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewportWidth);

    await screenshot(page, `login-centered-${width}.png`);
  }
});

test("unauthenticated meeting route redirects to login", async ({ page }) => {
  await page.goto("/m/e2e-redirect-proof");
  await expect(page).toHaveURL(/\/login\?next=%2Fm%2Fe2e-redirect-proof$/);
  await screenshot(page, "00-unauthenticated-meeting-redirect.png");
});
