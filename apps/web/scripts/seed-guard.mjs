import { assertDatabaseMode, sharedTeamsEnabled } from "../lib/workspaces/database-mode.mjs";

/** These tools write fixed identities directly, including during cleanup. */
export function assertSingleWorkspaceSeed() {
  if (sharedTeamsEnabled()) throw new Error("Demo and stress seeding are disabled on shared installations.");
}

export async function checkSeedDatabase(db) {
  const schema = new URL(process.env.DATABASE_URL).searchParams.get("schema");
  if (schema) await db.query("SELECT set_config('search_path', quote_ident($1), false)", [schema]);
  const { rows } = await db.query('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1');
  assertDatabaseMode(rows[0]?.activatedAt, "0");
}
