#!/usr/bin/env node
// Make an existing OpenMeet user an organization admin.
//
//   docker compose exec worker node scripts/make-admin.mjs you@example.com
//
// For a self-hosted server without Microsoft Entra ID (OPENMEET_ADMIN_EMAILS
// only promotes verified Microsoft identities). The person must have signed
// in once, so they have a user and a membership. The change is written to the
// organization's admin audit log as member.promoted with the person as both
// actor and target and meta.via = "cli".

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");
dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });
dotenv.config({ path: path.join(portalDir, ".env.local"), override: false, quiet: true });

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes("@")) {
  console.error("Usage: node scripts/make-admin.mjs <email>");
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
  const users = await client.query(
    `SELECT id, "deactivatedAt" FROM "User" WHERE lower(email) = $1`,
    [email],
  );
  if (users.rowCount !== 1) {
    throw new Error(`No user with email ${email}. Sign in once first, then run this again.`);
  }
  const user = users.rows[0];
  if (user.deactivatedAt) {
    throw new Error(`${email} is deactivated. Reactivate them first.`);
  }
  const memberships = await client.query(
    `SELECT m.id, m.role, m."organizationId"
       FROM "Membership" m
      WHERE m."userId" = $1
      ORDER BY m."createdAt" ASC
      LIMIT 1`,
    [user.id],
  );
  if (memberships.rowCount !== 1) {
    throw new Error(`${email} has no organization membership. Sign in once first.`);
  }
  const membership = memberships.rows[0];
  // Same lock as lib/org-admin for role and lifecycle writes.
  await client.query(`SELECT id FROM "Organization" WHERE id = $1 FOR UPDATE`, [
    membership.organizationId,
  ]);
  const changed = membership.role !== "admin";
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
      `cli_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`,
      membership.organizationId,
      user.id,
      JSON.stringify({ changed, fromRole: membership.role, toRole: "admin", via: "cli" }),
    ],
  );
  await client.query("COMMIT");
  console.log(changed ? `${email} is now an admin.` : `${email} was already an admin.`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end();
}
