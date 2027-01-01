import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createJiti } from "jiti";
import pg from "pg";
import { databasePoolOptions, databaseSchema } from "../lib/postgres-schema.mjs";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const testUrl = process.env.TEAM_TEST_DATABASE_URL;
assert.ok(testUrl, "Set TEAM_TEST_DATABASE_URL to a disposable local database.");
const execute = promisify(execFile);
const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("..", import.meta.url)), "server-only": serverOnlyEmptyPath },
});

test("Prisma, raw SQL and worker connections select only the configured schema", async (t) => {
  const db = new pg.Client({ connectionString: testUrl });
  const schema = "team_scope_" + randomUUID().replaceAll("-", "");
  const url = new URL(testUrl);
  url.searchParams.set("schema", schema);
  await db.connect();
  await db.query(`CREATE SCHEMA "${schema}"`);
  t.after(async () => {
    await db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await db.end();
  });
  await db.query(`
    CREATE TABLE "${schema}"."WorkspaceInstallation" (id integer PRIMARY KEY, "activatedAt" timestamptz);
    INSERT INTO "${schema}"."WorkspaceInstallation" (id) VALUES (17)
  `);
  process.env.DATABASE_URL = url.href;
  const { prisma } = await jiti.import("../lib/prisma.ts");
  const pool = new pg.Pool({ ...databasePoolOptions(url.href), max: 3 });
  try {
    assert.equal((await prisma.workspaceInstallation.findFirstOrThrow()).id, 17);
    assert.deepEqual(await prisma.$queryRaw`SELECT id FROM "WorkspaceInstallation"`, [{ id: 17 }]);
    const results = await Promise.all(Array.from({ length: 5 }, () => pool.query(`
      SELECT current_schema() AS schema, id, to_regclass('"User"') IS NULL AS isolated
      FROM "WorkspaceInstallation"
    `)));
    for (const result of results) assert.deepEqual(result.rows, [{ id: 17, schema, isolated: true }]);
  } finally {
    await pool.end();
    await prisma.$disconnect();
  }
  url.searchParams.set("schema", schema + ",public");
  const unavailable = new pg.Pool(databasePoolOptions(url.href));
  try {
    await assert.rejects(unavailable.query("SELECT 1"), /schema is unavailable/);
  } finally {
    await unavailable.end();
  }
  url.searchParams.append("schema", "public");
  assert.throws(() => databaseSchema(url.href), /one nonempty schema/);
});

test("helper processes stop before serving an activated deployment in single mode", async () => {
  for (const script of ["worker", "collab-server", "meeting-agent", "backfill-search"]) {
    const path = fileURLToPath(new URL(`./${script}.mjs`, import.meta.url));
    await assert.rejects(execute(process.execPath, [path, "--once"], {
      env: {
        PATH: process.env.PATH, HOME: process.env.HOME,
        DATABASE_URL: testUrl, OPENMEET_MULTI_TENANT: "0", NODE_ENV: "production",
      },
      timeout: 20_000,
    }), /Shared teams are active/, script);
  }
});
