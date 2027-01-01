import { defineConfig } from "@playwright/test";

export default defineConfig({
  // scripts/*.test.mjs belong to node:test. Importing them during browser
  // discovery would also run database fixtures outside their intended job.
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
});
