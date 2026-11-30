// Smoke test for the built demo (apps/site/dist/demo). Build first:
//
//   node apps/site/build.mjs
//   npx playwright test -c apps/site/demo/playwright.config.ts
//
// Locally it runs in Google Chrome; set DEMO_BROWSER_CHANNEL= (empty) to use
// Playwright's Chromium, as CI does.

import path from "node:path";
import { defineConfig } from "@playwright/test";

const port = Number(process.env.DEMO_PORT ?? 4859);
const channel = process.env.DEMO_BROWSER_CHANNEL ?? (process.env.CI ? undefined : "chrome");

export default defineConfig({
  outputDir: path.join(import.meta.dirname, "test-results"),
  reporter: process.env.CI ? "list" : [["list"]],
  retries: 0,
  testDir: path.join(import.meta.dirname, "e2e"),
  timeout: 90_000,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    channel: channel || undefined,
    viewport: { height: 900, width: 1440 },
  },
  webServer: {
    command: `node ${path.join(import.meta.dirname, "scripts/serve.mjs")} ${port}`,
    reuseExistingServer: false,
    url: `http://127.0.0.1:${port}/demo/`,
  },
  workers: 1,
});
