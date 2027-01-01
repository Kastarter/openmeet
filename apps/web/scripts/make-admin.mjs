#!/usr/bin/env node
// Emergency recovery for an existing member. The operator controls this
// database and the promotion is recorded with meta.via = "cli".
//   node scripts/make-admin.mjs person@example.com
//   node scripts/make-admin.mjs person@example.com --team <organization-id>
// Add --restore-legacy only after reviewing a quarantined pre-cloud membership.

import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { assertDatabaseMode, DEFAULT_ORGANIZATION_ID, sharedTeamsEnabled } from "../lib/workspaces/database-mode.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");
for (const file of [".env.local", ".env"]) {
  dotenv.config({ path: path.join(portalDir, file), quiet: true });
}

const cloud = sharedTeamsEnabled();
const email = process.argv[2]?.trim().toLowerCase();
const organizationId = cloud ? process.argv[4]?.trim() : DEFAULT_ORGANIZATION_ID;
const review = cloud && process.argv[5] === "--restore-legacy";
const validArgs = cloud
  ? process.argv.length === (review ? 6 : 5) && process.argv[3] === "--team"
  : process.argv.length === 3;
if (!validArgs || !email?.includes("@") || !organizationId) {
  console.error(`Usage: node scripts/make-admin.mjs <email>${cloud ? " --team <organization-id> [--restore-legacy]" : ""}`);
  process.exit(2);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required.");
  process.exit(2);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query("BEGIN");
  const schema = new URL(process.env.DATABASE_URL).searchParams.get("schema");
  if (schema) await client.query("SELECT set_config('search_path', quote_ident($1), true)", [schema]);
  const installation = await client.query('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1 FOR SHARE');
  assertDatabaseMode(installation.rows[0]?.activatedAt);
  // Take the same organization lock as the admin service before checking
  // eligibility. Never pick the account's first membership.
  await client.query('SELECT id FROM "Organization" WHERE id = $1 FOR UPDATE', [organizationId]);
  const memberships = await client.query(
    `SELECT m.id, m.role, m."userId", m."organizationId"
       FROM "Membership" m JOIN "User" u ON u.id = m."userId"
      WHERE m."organizationId" = $1 AND lower(u.email) = $2
        AND u."deactivatedAt" IS NULL AND (NOT $3::boolean OR u."emailVerified")
        AND m."requiresReview" = $4::boolean
        AND (m."deactivatedAt" IS NULL OR ($4::boolean AND EXISTS (
          SELECT 1 FROM "ExternalIdentity" i WHERE i."userId" = u.id AND i.provider IN ('email-otp', 'microsoft')
        )))
      FOR UPDATE OF m, u`,
    [organizationId, email, cloud, review],
  );
  if (memberships.rowCount !== 1) {
    if (review) throw new Error("Expected a legacy membership awaiting review after a verified sign-in.");
    throw new Error("Expected one active member of this team. Cloud accounts must have a verified email.");
  }
  const membership = memberships.rows[0];
  const changed = membership.role !== "admin";
  if (review) {
    await client.query(
      `UPDATE "Membership" SET "deactivatedAt" = NULL, "requiresReview" = false, "updatedAt" = now() WHERE id = $1`,
      [membership.id],
    );
    await client.query(
      `INSERT INTO "OrgAdminAudit" (id, "organizationId", "actorUserId", "targetUserId", action, meta)
       VALUES ($1, $2, $3, $3, 'member.reactivated', $4::jsonb)`,
      [
        `cli_${randomUUID()}`, membership.organizationId, membership.userId,
        JSON.stringify({ changed: true, reviewedLegacyMembership: true, role: membership.role, via: "cli" }),
      ],
    );
  }
  if (changed) {
    await client.query(
      `UPDATE "Membership" SET role = 'admin', "updatedAt" = now() WHERE id = $1`,
      [membership.id],
    );
  }
  await client.query(
    `INSERT INTO "OrgAdminAudit" (id, "organizationId", "actorUserId", "targetUserId", action, meta)
     VALUES ($1, $2, $3, $3, 'member.promoted', $4::jsonb)`,
    [
      `cli_${randomUUID()}`,
      membership.organizationId,
      membership.userId,
      JSON.stringify({ changed, fromRole: membership.role, toRole: "admin", via: "cli" }),
    ],
  );
  await client.query("COMMIT");
  console.log(`${email} ${changed ? "is now" : "was already"} an admin of ${organizationId}.`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end();
}
