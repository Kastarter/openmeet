import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import pg from "pg";
import { assertDatabaseMode } from "../lib/workspaces/database-mode.mjs";

const migrations = new URL("../prisma/migrations/", import.meta.url);
const upgrade = "20261231230000_team_workspaces";
const migration = (id) => readFile(new URL(`${id}/migration.sql`, migrations), "utf8");
const legacy = "openmeet-default-organization";

test("the workspace migration rolls back ambiguous upgrades and preserves team ownership", async () => {
  const connectionString = process.env.TEAM_TEST_DATABASE_URL;
  assert.ok(connectionString, "Set TEAM_TEST_DATABASE_URL to a disposable, migrated database.");
  const db = new pg.Client({ connectionString });
  const schema = "team_upgrade_" + randomUUID().replaceAll("-", "");
  await db.connect();
  try {
    // Rebuild the pre-upgrade schema on a private search path. public supplies pg_trgm.
    await db.query(`CREATE SCHEMA "${schema}"`);
    await db.query(`SET search_path TO "${schema}", public`);
    for (const id of (await readdir(migrations)).sort()) {
      if (/^\d+_/.test(id) && id < upgrade) await db.query(await migration(id));
    }
    await db.query(`
      INSERT INTO "Organization" (id, name, slug) VALUES ('studio', 'Studio', 'studio');
      INSERT INTO "User" (id, email, name, "personalRoomSlug", "personalRoomPasscode",
                           "personalRoomWaitingRoom", "personalRoomRequirePasscode")
        VALUES ('solo', 'solo@example.test', 'Solo', 'solo-room', '123456', false, true),
               ('dual', 'dual@example.test', 'Dual', 'dual-room', NULL, true, false);
      INSERT INTO "Membership" (id, "organizationId", "userId")
        VALUES ('one', 'studio', 'solo'), ('two', 'studio', 'dual'), ('three', '${legacy}', 'dual');
      INSERT INTO "Meeting" (id, slug, title, "organizerId")
        VALUES ('m1', 'solo-room', 'Solo room', 'solo'), ('m2', 'dual-room', 'Dual room', 'dual');
      INSERT INTO "Notification" (id, "userId", type, title, body, href)
        VALUES ('notice', 'solo', 'meeting', 'Title', 'Body', '/meetings'),
               ('ambiguous', 'dual', 'meeting', 'Title', 'Body', '/meetings');
      INSERT INTO "MessagingIdentity" (id, "userId", "rcUserId", "rcUsername")
        VALUES ('chat', 'solo', 'rc-solo', 'solo');
      INSERT INTO "MessagingRoomList" (id, "userId", name) VALUES ('list', 'solo', 'Saved');
      INSERT INTO "MessagingRoomPreference" (id, "userId", "roomId") VALUES ('pref', 'solo', 'room');
      INSERT INTO "SearchDocument" (id, kind, "sourceId", "organizationId", "ownerId", title, body)
        VALUES ('doc', 'meeting', 'm1', '${legacy}', 'solo', 'Solo room', 'Description');
      INSERT INTO "SearchProjectionOutbox" (id, kind, "sourceId", operation, payload)
        VALUES ('outbox', 'meeting', 'm1', 'upsert', '{"organizationId":"${legacy}"}');
      INSERT INTO "AiConversation" (id, "userId", "organizationId", title, "rcRoomName")
        VALUES ('thread', 'solo', 'studio', 'Private', 'rc-thread');
      INSERT INTO "AiConversationTurn" (id, "conversationId", "userId", role, content)
        VALUES ('turn', 'thread', 'solo', 'user', 'Private message');
      INSERT INTO "Session" (id, "expiresAt", token, "userId")
        VALUES ('session', now() + interval '1 day', 'legacy-session', 'solo');
      INSERT INTO "AgentOAuthClient" (id, "clientId", name, "createdById", "redirectUris")
        VALUES ('client', 'test-client', 'Test', 'solo', ARRAY['https://app.example.test/callback']);
      INSERT INTO "AgentGrant" (id, "agentClientId", "organizationId", "delegatedUserId", scopes)
        VALUES ('grant', 'client', 'studio', 'solo', ARRAY['meetings:read']);
    `);

    const sql = await migration(upgrade);
    const rows = async (query, params) => (await db.query(query, params)).rows;
    async function expectRollback(message) {
      await assert.rejects(db.query(sql), message);
      await db.query("ROLLBACK");
      assert.deepEqual(await rows(`
        SELECT column_name FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = 'Meeting' AND column_name = 'organizationId'
      `, [schema]), []);
      assert.deepEqual(await rows('SELECT id FROM "Meeting" ORDER BY id'), [{ id: "m1" }, { id: "m2" }]);
    }

    await expectRollback(/Ambiguous account ownership/);
    await db.query(`DELETE FROM "Notification" WHERE id = 'ambiguous'`);
    await expectRollback(/Ambiguous meeting ownership/);
    await db.query(`
      INSERT INTO "CalendarEvent" (id, "organizationId", "ownerId", title, "startsAt", "endsAt", "meetingId")
        VALUES ('event', 'studio', 'dual', 'Meeting', now(), now() + interval '1 hour', 'm2')
    `);
    await db.query(sql);
    await db.query(await migration("20261231233000_review_legacy_memberships"));

    for (const table of ["Notification", "MessagingIdentity", "MessagingRoomList", "MessagingRoomPreference",
                         "SearchDocument", "AgentOAuthClient", "AiConversationTurn"]) {
      assert.deepEqual(await rows(`SELECT "organizationId" FROM "${table}"`), [{ organizationId: "studio" }], table);
    }
    assert.deepEqual(await rows(`SELECT payload->>'organizationId' AS team FROM "SearchProjectionOutbox"`), [{ team: "studio" }]);
    assert.deepEqual(await rows('SELECT "organizationId", "isPersonalRoom" FROM "Meeting"'), [
      { organizationId: "studio", isPersonalRoom: true }, { organizationId: "studio", isPersonalRoom: true },
    ]);
    const rooms = await rows(`SELECT "personalRoomSlug" AS slug, "personalRoomPasscode" AS code,
      "personalRoomWaitingRoom" AS waiting, "personalRoomRequirePasscode" AS locked
      FROM "Membership" ORDER BY id`);
    assert.deepEqual(rooms[0], { slug: "solo-room", code: "123456", waiting: false, locked: true });
    assert.match(rooms[1].slug, /^personal-room-/);
    assert.equal(rooms[2].slug, "dual-room");
    assert.deepEqual(await rows('SELECT "workspaceProvider", "activeOrganizationId" FROM "Session"'),
      [{ workspaceProvider: null, activeOrganizationId: null }]);
    assert.deepEqual(await rows('SELECT "cloudConsent" FROM "AgentGrant"'), [{ cloudConsent: false }]);

    const activationTime = async () =>
      (await rows('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1'))[0].activatedAt;
    assertDatabaseMode(await activationTime(), "0");
    assert.throws(() => assertDatabaseMode(null, "1"), /db:deploy/);
    // A rolling single-team deployment still accepts the old client's writes.
    await db.query(`
      INSERT INTO "Meeting" (id, slug, title, "organizerId") VALUES ('old', 'old', 'Old client', 'solo');
      INSERT INTO "AiConversationTurn" (id, "conversationId", "userId", role, content)
        VALUES ('old', 'thread', 'solo', 'user', 'Old client');
      INSERT INTO "MessagingRoomPreference" (id, "userId", "roomId")
        VALUES ('old', 'solo', 'room') ON CONFLICT ("userId", "roomId") DO NOTHING;
      INSERT INTO "User" (id, email, name) VALUES ('late', 'late@example.test', 'Late');
      INSERT INTO "Membership" (id, "organizationId", "userId") VALUES ('late', '${legacy}', 'late');
      UPDATE "User" SET "personalRoomSlug" = 'late-room' WHERE id = 'late';
    `);
    for (const table of ["Meeting", "AiConversationTurn"]) {
      assert.deepEqual(await rows(`SELECT "organizationId" FROM "${table}" WHERE id = 'old'`),
        [{ organizationId: "studio" }]);
    }
    assert.deepEqual(await rows(`SELECT "personalRoomSlug" FROM "Membership" WHERE id = 'late'`),
      [{ personalRoomSlug: "late-room" }]);
    const activate = await readFile(new URL("../prisma/enable-team-workspaces.sql", import.meta.url), "utf8");
    await db.query(`
      UPDATE "User" SET "emailVerified" = true WHERE id IN ('dual', 'late');
      INSERT INTO "ExternalIdentity" (id, "userId", provider, tid, oid)
        VALUES ('external', 'dual', 'microsoft', 'tenant', 'oid'),
               ('local', 'late', 'dev', 'dev', 'local');
    `);
    assert.deepEqual(await rows('SELECT id FROM "Membership" WHERE "requiresReview"'), []);
    await db.query(activate);
    const time = await activationTime();
    assertDatabaseMode(time, "1");
    assert.throws(() => assertDatabaseMode(time, "0"), /Shared teams are active/);
    await db.query(activate);
    assert.deepEqual(await activationTime(), time, "subsequent deployments keep the first activation");

    assert.deepEqual(await rows(`
      SELECT id FROM "Membership" WHERE "requiresReview" AND "deactivatedAt" IS NOT NULL ORDER BY id
    `), [{ id: "late" }, { id: "one" }]);
    assert.deepEqual(await rows('SELECT id FROM "Membership" WHERE "deactivatedAt" IS NULL ORDER BY id'),
      [{ id: "three" }, { id: "two" }]);
    await assert.rejects(db.query(`UPDATE "Membership" SET "deactivatedAt" = NULL WHERE id = 'one'`),
      { code: "23514", constraint: "Membership_review_suspends_access" });
    await db.query(`UPDATE "Membership" SET "deactivatedAt" = NULL, "requiresReview" = false WHERE id = 'one'`);
    await db.query(activate);
    assert.deepEqual(await rows(`SELECT "requiresReview" FROM "Membership" WHERE id = 'one'`),
      [{ requiresReview: false }], "the next deployment keeps the admin review");

    // Defensive database constraints also apply outside the TypeScript API.
    await assert.rejects(db.query(`UPDATE "CalendarEvent" SET "organizationId" = '${legacy}'`), { code: "23503" });
    await assert.rejects(db.query(`UPDATE "AiConversationTurn" SET "userId" = 'dual'`), { code: "23503" });
    await assert.rejects(db.query(`
      INSERT INTO "Meeting" (id, slug, title, "organizerId") VALUES ('m3', 'missing', 'Unscoped', 'solo')
    `), { code: "23502", column: "organizationId" });
  } finally {
    await db.query("ROLLBACK");
    await db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await db.end();
  }
});
