#!/usr/bin/env node
/**
 * Provisions the disposable database used by `npm run test:ai-proposals`.
 *
 * The proposal-integrity suite asserts database guarantees — a compare-and-set
 * claim, a frozen payload column, ownership scoping — so it needs a real
 * PostgreSQL, but it must never touch a developer's working database.
 *
 * Usage:
 *   npm run test:ai-proposals:setup
 *   AI_PROPOSAL_TEST_DATABASE_URL="$(npm run -s test:ai-proposals:setup)" npm run test:ai-proposals
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const TEST_DATABASE = "openmeet_ai_test";

function readDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env.local", ".env"]) {
    try {
      const match = readFileSync(new URL(`../${file}`, import.meta.url), "utf8").match(
        /^DATABASE_URL="?([^"\n]+)"?/m,
      );
      if (match) return match[1];
    } catch {
      // Try the next candidate.
    }
  }
  throw new Error("DATABASE_URL is not set and no .env file defines it.");
}

const databaseUrl = readDatabaseUrl();
const parsed = new URL(databaseUrl);
const sourceDatabase = parsed.pathname.replace(/^\//, "");
const testUrl = new URL(databaseUrl);
testUrl.pathname = `/${TEST_DATABASE}`;

const container = process.env.AI_TEST_PG_CONTAINER ?? "openmeet-portal-postgres";

function psql(sql) {
  execFileSync(
    "docker",
    ["exec", container, "psql", "-U", parsed.username, "-d", sourceDatabase, "-c", sql],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
}

psql(`DROP DATABASE IF EXISTS ${TEST_DATABASE};`);
psql(`CREATE DATABASE ${TEST_DATABASE};`);

execFileSync("npx", ["prisma", "migrate", "deploy"], {
  env: { ...process.env, DATABASE_URL: testUrl.toString() },
  stdio: ["ignore", "inherit", "inherit"],
});

// Printed on stdout so it can be captured straight into the env var.
process.stdout.write(testUrl.toString());
