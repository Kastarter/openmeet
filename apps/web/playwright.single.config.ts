import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

const database = process.env.SINGLE_TEST_DATABASE_URL;
if (!database || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(database).hostname)) {
  throw new Error("Set SINGLE_TEST_DATABASE_URL to a disposable local single-workspace database.");
}

// Config is evaluated again in each Playwright worker. Only the parent creates
// the directory and credentials shared by the portal and its test clients.
if (!process.env.OPENMEET_SINGLE_TEST_RECORDINGS) {
  const directory = mkdtempSync(join(tmpdir(), "openmeet-recordings-"));
  process.env.OPENMEET_SINGLE_TEST_RECORDINGS = directory;
  process.once("exit", () => rmSync(directory, { recursive: true, force: true }));
  for (const key of [
    "OPENMEET_SESSION_SECRET", "BETTER_AUTH_SECRET", "CAPTIONS_FINALIZE_SECRET",
    "AI_JOB_RUNNER_SECRET", "RECORDINGS_INGEST_SECRET",
  ]) process.env[key] = randomBytes(32).toString("hex");
}
const origin = "http://127.0.0.1:3331";
Object.assign(process.env, {
  DATABASE_URL: database, E2E_BASE_URL: origin, BETTER_AUTH_URL: origin, OPENMEET_PORTAL_URL: origin,
  OPENMEET_MULTI_TENANT: "0", OPENMEET_DEV_LOGIN: "1", OPENMEET_EMAIL_OTP: "0",
  JIBRI_RECORDINGS_DIR: process.env.OPENMEET_SINGLE_TEST_RECORDINGS,
  S3_ENDPOINT: "http://127.0.0.1:3332", S3_PUBLIC_ENDPOINT: "http://127.0.0.1:3332",
  S3_BUCKET: "test", S3_REGION: "us-east-1", S3_ACCESS_KEY_ID: "fixture", S3_SECRET_ACCESS_KEY: "fixture",
  RESEND_API_KEY: "", OPENMEET_SMTP_HOST: "", ROCKETCHAT_URL: "", ENTRA_CLIENT_SECRET: "",
});

export default defineConfig({
  ...base,
  testMatch: [
    "**/api/*.spec.ts",
    "**/features/{auth-dashboard,meetings-notes,notes-page,todos-localization}.spec.ts",
    "**/calendar.spec.ts",
    "**/invites.spec.ts",
  ],
  workers: 1,
  expect: { timeout: 12_000 },
  webServer: [
    { command: "node e2e/support/ingest-store.mjs", port: 3332 },
    {
      command: "next dev --hostname 127.0.0.1 --port 3331",
      url: origin + "/api/health",
      timeout: 120_000,
    },
  ],
});
