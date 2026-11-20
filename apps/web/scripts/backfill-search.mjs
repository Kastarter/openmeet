#!/usr/bin/env node

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const { Client } = pg;
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");

dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });
dotenv.config({ path: path.join(portalDir, ".env.local"), override: false, quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to backfill global search.");
}

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query("BEGIN");
  const result = await client.query(`
    WITH meeting_sources AS (
      SELECT
        'meeting'::"SearchDocumentKind" AS kind,
        meeting.id AS "sourceId",
        membership."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        meeting.title,
        concat_ws(E'\\n', organizer.name, meeting."scheduledAt"::text, meeting."durationMinutes" || ' minutes') AS body,
        coalesce(meeting."scheduledAt", meeting."createdAt") AS "updatedAt"
      FROM "Meeting" meeting
      JOIN "User" organizer ON organizer.id = meeting."organizerId"
      JOIN LATERAL (
        SELECT member."organizationId"
        FROM "Membership" member
        WHERE member."userId" = meeting."organizerId"
        ORDER BY member."createdAt" ASC
        LIMIT 1
      ) membership ON true
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id
      ) invites ON true
    ), rough_note_sources AS (
      SELECT
        'note'::"SearchDocumentKind" AS kind,
        note.id AS "sourceId",
        membership."organizationId",
        note."userId" AS "ownerId",
        ARRAY[]::text[] AS "allowedUserEmails",
        meeting.title || ' — Rough notes' AS title,
        note."contentMd" AS body,
        note."updatedAt"
      FROM "MeetingNote" note
      JOIN "Meeting" meeting ON meeting.id = note."meetingId"
      JOIN LATERAL (
        SELECT member."organizationId"
        FROM "Membership" member
        WHERE member."userId" = meeting."organizerId"
        ORDER BY member."createdAt" ASC
        LIMIT 1
      ) membership ON true
    ), enhanced_note_sources AS (
      SELECT
        'note'::"SearchDocumentKind" AS kind,
        notes.id AS "sourceId",
        membership."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        meeting.title || ' — AI notes' AS title,
        concat_ws(E'\\n', notes."summaryMd", notes."contentMd") AS body,
        notes."updatedAt"
      FROM "EnhancedNotes" notes
      JOIN "Meeting" meeting ON meeting.id = notes."meetingId"
      JOIN LATERAL (
        SELECT member."organizationId"
        FROM "Membership" member
        WHERE member."userId" = meeting."organizerId"
        ORDER BY member."createdAt" ASC
        LIMIT 1
      ) membership ON true
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id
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
        membership."organizationId",
        meeting."organizerId" AS "ownerId",
        coalesce(invites.emails, ARRAY[]::text[]) AS "allowedUserEmails",
        item.text AS title,
        concat_ws(E'\\n', meeting.title, item.owner, item.due, CASE WHEN item.done THEN 'Completed' ELSE 'Open' END) AS body,
        item."updatedAt"
      FROM "ActionItem" item
      JOIN "Meeting" meeting ON meeting.id = item."meetingId"
      JOIN LATERAL (
        SELECT member."organizationId"
        FROM "Membership" member
        WHERE member."userId" = meeting."organizerId"
        ORDER BY member."createdAt" ASC
        LIMIT 1
      ) membership ON true
      LEFT JOIN LATERAL (
        SELECT array_agg(lower(invite.email) ORDER BY lower(invite.email)) AS emails
        FROM "MeetingInvite" invite
        WHERE invite."meetingId" = meeting.id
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
