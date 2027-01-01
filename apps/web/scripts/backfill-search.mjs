#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { databaseSchema, selectDatabaseSchema } from "../lib/postgres-schema.mjs";
import { assertDatabaseMode } from "../lib/workspaces/database-mode.mjs";

const { Client } = pg;
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");

dotenv.config({ path: path.join(portalDir, ".env.local"), quiet: true });
dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to backfill global search.");
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query("BEGIN");
  await selectDatabaseSchema(client, databaseSchema(process.env.DATABASE_URL), true);
  const { rows } = await client.query('SELECT "activatedAt" FROM "WorkspaceInstallation" WHERE id = 1 FOR SHARE');
  assertDatabaseMode(rows[0]?.activatedAt);
  const result = await client.query(`
    WITH meeting_sources AS (
      SELECT
        'meeting'::"SearchDocumentKind" AS kind,
        meeting.id AS "sourceId",
        meeting."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        meeting.title,
        concat_ws(E'\\n', organizer.name, meeting."scheduledAt"::text, meeting."durationMinutes" || ' minutes') AS body,
        coalesce(meeting."scheduledAt", meeting."createdAt") AS "updatedAt"
      FROM "Meeting" meeting
      JOIN "User" organizer ON organizer.id = meeting."organizerId"
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id AND invite.status = 'invited'
      ) invites ON true
    ), rough_note_sources AS (
      SELECT
        'note'::"SearchDocumentKind" AS kind,
        note.id AS "sourceId",
        meeting."organizationId",
        note."userId" AS "ownerId",
        ARRAY[]::text[] AS "allowedUserEmails",
        meeting.title || ' — Rough notes' AS title,
        note."contentMd" AS body,
        note."updatedAt"
      FROM "MeetingNote" note
      JOIN "Meeting" meeting ON meeting.id = note."meetingId"
    ), enhanced_note_sources AS (
      SELECT
        'note'::"SearchDocumentKind" AS kind,
        notes.id AS "sourceId",
        meeting."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        meeting.title || ' — AI notes' AS title,
        concat_ws(E'\\n', notes."summaryMd", notes."contentMd") AS body,
        notes."updatedAt"
      FROM "EnhancedNotes" notes
      JOIN "Meeting" meeting ON meeting.id = notes."meetingId"
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id AND invite.status = 'invited'
      ) invites ON true
      WHERE notes.status = 'done'
    ), event_sources AS (
      SELECT
        'event'::"SearchDocumentKind" AS kind,
        event.id AS "sourceId",
        event."organizationId",
        event."ownerId",
        coalesce(access.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        event.title,
        concat_ws(E'\\n', event.description, event.location, event."startsAt"::text, event."endsAt"::text) AS body,
        event."updatedAt"
      FROM "CalendarEvent" event
      LEFT JOIN LATERAL (
        SELECT array_agg(DISTINCT lower(email)) AS emails
        FROM (
          SELECT attendee.email
          FROM "CalendarEventAttendee" attendee
          WHERE attendee."eventId" = event.id
             OR attendee."eventId" = event."recurrenceParentId"
          UNION ALL
          SELECT shared_user.email
          FROM "CalendarEventAcl" acl
          JOIN "User" shared_user ON shared_user.id = acl."userId"
          WHERE acl."eventId" = event.id
             OR acl."eventId" = event."recurrenceParentId"
        ) allowed
      ) access ON true
    ), action_sources AS (
      SELECT
        'action_item'::"SearchDocumentKind" AS kind,
        item.id AS "sourceId",
        meeting."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        item.text AS title,
        concat_ws(E'\\n', meeting.title, item.owner, item.due, CASE WHEN item.done THEN 'Completed' ELSE 'Open' END) AS body,
        item."updatedAt"
      FROM "ActionItem" item
      JOIN "Meeting" meeting ON meeting.id = item."meetingId"
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id AND invite.status = 'invited'
      ) invites ON true
      WHERE item."dismissedAt" IS NULL
    ), sources AS (
      SELECT * FROM meeting_sources
      UNION ALL SELECT * FROM rough_note_sources
      UNION ALL SELECT * FROM enhanced_note_sources
      UNION ALL SELECT * FROM event_sources
      UNION ALL SELECT * FROM action_sources
    )
    INSERT INTO "SearchDocument" (
      id, kind, "sourceId", "organizationId", "ownerId",
      "allowedUserEmails", title, body, "updatedAt"
    )
    SELECT
      md5(kind::text || ':' || "sourceId"), kind, "sourceId", "organizationId", "ownerId",
      "allowedUserEmails", title, body, "updatedAt"
    FROM sources
    ON CONFLICT (kind, "sourceId") DO UPDATE SET
      "organizationId" = EXCLUDED."organizationId",
      "ownerId" = EXCLUDED."ownerId",
      "allowedUserEmails" = EXCLUDED."allowedUserEmails",
      title = EXCLUDED.title,
      body = EXCLUDED.body,
      "updatedAt" = EXCLUDED."updatedAt"
    WHERE "SearchDocument"."projectionVersion" = 0
  `);
  await client.query("COMMIT");
  console.log(`Backfilled ${result.rowCount ?? 0} global-search documents.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
