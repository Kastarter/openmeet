import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const migrationUrl = new URL(
  "../prisma/migrations/20260711190000_action_item_identity_integrity/migration.sql",
  import.meta.url,
);
const inviteMigrationUrl = new URL(
  "../prisma/migrations/20260711230000_meeting_invite_identity_language/migration.sql",
  import.meta.url,
);
const outboxMigrationUrl = new URL(
  "../prisma/migrations/20260711240000_meeting_email_outbox/migration.sql",
  import.meta.url,
);
const rateLimitMigrationUrl = new URL(
  "../prisma/migrations/20260711270000_add_rate_limit_counters/migration.sql",
  import.meta.url,
);
const auditMigrationUrls = [
  "20260711180000_add_meeting_cancellation_timezone",
  "20260711190000_action_item_identity_integrity",
  "20260711203000_add_transcript_epochs_ai_generation_jobs",
  "20260711210000_add_ai_generation_lease_owner",
  "20260711220000_add_ai_generation_context_digest",
  "20260711230000_meeting_invite_identity_language",
  "20260711240000_meeting_email_outbox",
  "20260711250000_meeting_email_outbox_skipped_status",
  "20260711260000_add_meeting_ended_at",
  "20260711270000_add_rate_limit_counters",
  "20260713200000_phase3_messaging_identity",
].map((migration) =>
  new URL(`../prisma/migrations/${migration}/migration.sql`, import.meta.url),
);

function legacyAsciiCanonical(value) {
  return value
    .replaceAll("&", " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function unicodeCanonical(value) {
  return value
    .normalize("NFKC")
    .replaceAll("&", " and ")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function legacyFullSourceCanonical(value) {
  return value
    .normalize("NFKC")
    .replaceAll("&", " and ")
    .toLocaleLowerCase("und")
    .replace(/\s+/gu, " ")
    .trim();
}

test("Unicode recovery is limited to values the legacy ASCII key rejected", async () => {
  assert.equal(legacyAsciiCanonical("إرسال الملخص"), "");
  assert.equal(unicodeCanonical("إرسال الملخص"), "إرسال الملخص");
  assert.notEqual(legacyAsciiCanonical("Send الملخص"), "");

  const sql = await readFile(migrationUrl, "utf8");
  assert.match(sql, /AND "legacyNormalizedText" = ''/);
});

test("compatibility normalization precedes full-width ampersand replacement", async () => {
  assert.equal(unicodeCanonical("Ａ＆Ｂ"), "a and b");

  const sql = await readFile(migrationUrl, "utf8");
  assert.match(
    sql,
    /lower\(\s*replace\(normalize\([^,\n]+, NFKC\), '&', ' and '\)\s*(?:COLLATE "und-x-icu")?\s*\)/,
  );
  assert.match(sql, /SET\s+"userEditedAt" = item\."updatedAt"/);
  assert.match(sql, /sha256\(convert_to\(source\."canonicalSourceText", 'UTF8'\)\)/);
  assert.match(sql, /PARTITION BY "meetingId", "sourceHash"/);
});

test("migration keeps combining-mark distinctions until runtime reconciliation", async () => {
  // PostgreSQL's alphanumeric-only compatibility key drops both combining
  // marks, so the migration must notice the fuller values differ before it
  // assigns a key or resolves collisions.
  assert.equal(unicodeCanonical("إرسالُ الملخص"), unicodeCanonical("إرسالِ الملخص"));
  assert.notEqual(
    legacyFullSourceCanonical("إرسالُ الملخص"),
    legacyFullSourceCanonical("إرسالِ الملخص"),
  );

  const sql = await readFile(migrationUrl, "utf8");
  assert.match(sql, /COUNT\(DISTINCT "fullValue"\) > 1 AS ambiguous/);
  assert.match(sql, /encode\(convert_to\(canonical_base\."fullValue", 'UTF8'\), 'hex'\)/);
  assert.match(sql, /ai:legacy-full:v1:/);
});

test("action-item migration sanitizes legacy sources and archives every collision loser", async () => {
  const sql = await readFile(migrationUrl, "utf8");

  assert.match(sql, /CREATE TABLE "ActionItemMergeArchive"/);
  assert.match(sql, /LEFT\(BTRIM\(regexp_replace\([\s\S]+?\)\), 500\) AS text/);
  assert.ok(
    [...sql.matchAll(/\)\), 120\), ''\) AS (?:owner|due)/g)].length >= 2,
    "owner and due metadata must use the runtime 120-code-point cap",
  );
  assert.match(sql, /COLLATE "und-x-icu"/);
  assert.equal(
    [...sql.matchAll(/INSERT INTO "ActionItemMergeArchive"/g)].length,
    2,
  );
  assert.ok(
    sql.indexOf('INSERT INTO "ActionItemMergeArchive"') <
      sql.indexOf('DELETE FROM "ActionItem"'),
    "collision metadata must be archived before the first destructive merge",
  );
});

test("every production-audit migration is explicitly atomic", async () => {
  for (const migrationUrl of auditMigrationUrls) {
    const sql = await readFile(migrationUrl, "utf8");

    assert.match(sql, /^(?:--[^\n]*\n)*\s*BEGIN;/);
    assert.match(sql, /COMMIT;\s*$/);
  }
});

test("invite canonicalization is atomic and uses one ICU-backed identity", async () => {
  const sql = await readFile(inviteMigrationUrl, "utf8");
  const unicodeEdgeTrim = /\^\[\[:space:\]\]\+\|\[\[:space:\]\]\+\$/g;
  const canonicalEmail = /LOWER\(\s*regexp_replace\(\s*email COLLATE "und-x-icu",\s*'\^\[\[:space:\]\]\+\|\[\[:space:\]\]\+\$',\s*'',\s*'g'\s*\)\s*\)/g;

  assert.match(sql, /^BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  assert.match(sql, /DO \$preflight\$/);
  assert.match(sql, /LOCK TABLE "MeetingInvite" IN SHARE ROW EXCLUSIVE MODE/);
  assert.match(sql, /RAISE EXCEPTION USING/);
  assert.match(sql, /COLLATE "und-x-icu"/);
  assert.ok(
    sql.indexOf("DO $preflight$") < sql.indexOf('UPDATE "MeetingInvite"'),
    "the empty-email preflight must run before any invite mutation",
  );
  assert.equal(
    [...sql.matchAll(canonicalEmail)].length,
    5,
    "preflight, both rankings, final update, and CHECK must share the email expression",
  );
  assert.ok(
    [...sql.matchAll(unicodeEdgeTrim)].length >= 8,
    "every invite canonicalization phase must use Unicode edge trimming",
  );
  assert.doesNotMatch(sql, /BTRIM\((?:email|name|invite\.name)\)/i);
  assert.match(
    sql,
    /ADD CONSTRAINT "MeetingInvite_email_canonical_check"[\s\S]+?\) IS TRUE\s*\n\);/,
  );
});

test("email outbox payload checks reject missing and malformed recipient data", async () => {
  const sql = await readFile(outboxMigrationUrl, "utf8");

  assert.match(sql, /payload -> 'version' = '1'::jsonb/);
  assert.match(sql, /jsonb_array_length\(payload -> 'recipientEmails'\) = 1/);
  assert.match(
    sql,
    /jsonb_typeof\(payload -> 'recipientEmails' -> 0\) = 'string'/,
  );
  assert.match(sql, /END IS TRUE/);
});

test("rate-limit counters are durable, indexed, and bounded", async () => {
  const sql = await readFile(rateLimitMigrationUrl, "utf8");

  assert.match(sql, /PRIMARY KEY \("scope", "keyHash"\)/);
  assert.match(sql, /CREATE INDEX "RateLimitCounter_expiresAt_idx"/);
  assert.match(sql, /CHECK \("count" > 0\)/);
  assert.match(sql, /CHECK \("expiresAt" > "windowStart"\)/);
});
