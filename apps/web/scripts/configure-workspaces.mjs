import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { assertDatabaseMode, sharedTeamsEnabled } from "../lib/workspaces/database-mode.mjs";

// Use the same environment precedence as prisma.config.ts. The deployment
// role runs DDL here, never in a request handler or web startup hook.
for (const file of [".env.local", ".env"]) {
  dotenv.config({ path: fileURLToPath(new URL("../" + file, import.meta.url)), quiet: true });
}
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const shared = sharedTeamsEnabled();
const db = new pg.Client({ connectionString });
await db.connect();
try {
  const schema = new URL(connectionString).searchParams.get("schema");
  if (schema) await db.query("SELECT set_config('search_path', quote_ident($1), false)", [schema]);
  if (shared) {
    const sql = await readFile(new URL("../prisma/enable-team-workspaces.sql", import.meta.url), "utf8");
    await db.query(sql);
  }
  const { rows } = await db.query('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1');
  assertDatabaseMode(rows[0]?.activatedAt);
  console.log(shared ? "Shared teams enabled." : "Single workspace enabled.");
} finally {
  await db.end();
}
