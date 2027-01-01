import { databaseSchema, selectDatabaseSchema } from "../lib/postgres-schema.mjs";
import { assertDatabaseMode, sharedTeamsEnabled } from "../lib/workspaces/database-mode.mjs";

/** These tools write fixed identities directly, including during cleanup. */
export function assertSingleWorkspaceSeed() {
  if (sharedTeamsEnabled()) throw new Error("Demo and stress seeding are disabled on shared installations.");
}

export async function checkSeedDatabase(db) {
  await selectDatabaseSchema(db, databaseSchema(process.env.DATABASE_URL));
  const { rows } = await db.query('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1');
  assertDatabaseMode(rows[0]?.activatedAt, "0");
}
