import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import {
  EMAIL_NOTIFICATION_TYPES,
  extractMentionUsernames,
  isNotificationEmailType,
  isRoomNotificationSuppressed,
  normalizeNotificationHref,
  notificationDedupeKey,
} from "../lib/notifications/contracts.mjs";
import { parseMeetingEmailOutboxPayload } from "../lib/meeting-email-outbox-policy.mjs";
import { personalRoomSessionKey } from "../lib/meeting-lifecycle.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.BETTER_AUTH_URL ??= "https://meet.example.test";
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";

const files = {
  auth: "lib/auth.ts",
  bell: "components/notification-center.tsx",
  calendarEvents: "lib/calendar/events.ts",
  emailOutbox: "lib/meeting-email-outbox.ts",
  emailOutboxV2Migration:
    "prisma/migrations/20260718030000_notification_email_outbox_v2/migration.sql",
  inviteActions: "app/(portal)/meetings/actions.ts",
  meetingCreation: "lib/meeting-creation.ts",
  meetingsRoute: "app/api/meetings/route.ts",
  mentionRoute: "app/api/messaging/rooms/[roomId]/messages/route.ts",
  messagingService: "lib/messaging/service.ts",
  migration: "prisma/migrations/20260718020000_notification_backbone/migration.sql",
  notesPipeline: "lib/ai/pipeline.ts",
  notificationsRoute: "app/api/notifications/route.ts",
  notificationsService: "lib/notifications/service.ts",
  participantJoinedReporter: "components/participant-joined-notification-reporter.tsx",
  participantJoinedRoute: "app/api/meetings/[id]/participant-joined/route.ts",
  readRoute: "app/api/notifications/read/route.ts",
  schema: "prisma/schema.prisma",
  settings: "components/settings-shell.tsx",
  settingsAction: "app/(portal)/settings/actions.ts",
  sidebar: "components/connect/app-shell.tsx",
  startingSoonRoute: "app/api/notifications/starting-soon/run/route.ts",
  worker: "scripts/worker.mjs",
  workerIntegrity: "scripts/worker-integrity.mjs",
};
const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

function section(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);

  assert.notEqual(startIndex, -1, `Missing source section: ${start}`);
  assert.notEqual(endIndex, -1, `Missing source section terminator: ${end}`);
  return source.slice(startIndex, endIndex);
}

test("schema and migration add the user-scoped notification ledger", () => {
  const model = section(sources.schema, "model Notification {", "\n}");

  for (const field of [
    "id",
    "userId",
    "type",
    "title",
    "body",
    "href",
    "readAt",
    "emailedAt",
    "createdAt",
    "meta",
  ]) {
    assert.match(model, new RegExp(`\\b${field}\\b`));
  }
  assert.match(model, /@@index\(\[userId, readAt, createdAt\(sort: Desc\)\]\)/);
  assert.match(sources.schema, /emailNotificationsEnabled\s+Boolean\s+@default\(true\)/);
  assert.match(sources.migration, /ADD COLUMN "emailNotificationsEnabled" BOOLEAN NOT NULL DEFAULT TRUE/);
  assert.match(sources.migration, /CREATE TABLE "Notification"/);
  assert.match(sources.migration, /"createdAt" DESC/);
  assert.match(sources.migration, /Notification_href_portal_relative_check/);
});

test("notification href validation only accepts portal-relative links", () => {
  assert.equal(normalizeNotificationHref("/meetings?view=upcoming"), "/meetings?view=upcoming");
  for (const href of [
    "https://evil.example/steal",
    "//evil.example/steal",
    "javascript:alert(1)",
    "/\\evil.example/steal",
    "/meetings\nX-Test: injected",
  ]) {
    assert.throws(() => normalizeNotificationHref(href), /portal-relative/);
  }
  assert.match(sources.notificationsService, /normalizeNotificationHref\(input\.href\)/);
});

test("invite and cancellation producers only target portal users matched by email", () => {
  const producer = section(
    sources.notificationsService,
    "export async function createMatchedUserMeetingNotifications",
    "export async function createAiNotesReadyNotification",
  );

  assert.match(producer, /transaction\.user\.findMany/);
  assert.match(producer, /email: \{ equals: email, mode: "insensitive"/);
  assert.match(
    sources.notificationsService,
    /interface MatchedUserMeetingNotificationInput[\s\S]+?type: "meeting_cancelled" \| "meeting_invited"/,
  );
  assert.doesNotMatch(sources.meetingCreation, /createMatchedUserMeetingNotifications/);
  assert.match(sources.meetingCreation, /enqueueMeetingEmailOutboxJobs\(transaction/);
  assert.match(sources.inviteActions, /createMatchedUserMeetingNotificationsBestEffort/);
  assert.match(sources.calendarEvents, /createMatchedUserMeetingNotificationsBestEffort/);
  assert.match(sources.meetingsRoute, /createMatchedUserMeetingNotificationsBestEffort/);
  assert.match(sources.inviteActions, /type: "meeting_invited"/);
  assert.match(sources.inviteActions, /type: "meeting_cancelled"/);
});

test("notes-ready publication targets only the meeting organizer", () => {
  const producer = section(
    sources.notificationsService,
    "export async function createAiNotesReadyNotification",
    "export async function createMentionNotifications",
  );

  assert.match(producer, /userId: organizer\.id/);
  assert.doesNotMatch(producer, /invites|recipientEmails|findMany/);
  assert.match(producer, /type = "ai_notes_ready"/);
  assert.match(sources.notesPipeline, /status: "done"/);
  assert.match(
    sources.notesPipeline,
    /createAiNotesReadyNotificationBestEffort\(publication\.notificationInput\)/,
  );
  assert.ok(
    sources.notesPipeline.indexOf("status: \"done\"") <
      sources.notesPipeline.indexOf(
        "createAiNotesReadyNotificationBestEffort(publication.notificationInput)",
      ),
  );
});

test("mention production excludes self and respects nothing-level room preferences", () => {
  assert.deepEqual(extractMentionUsernames("Hello @Alex, @alex and @sam.dev"), [
    "alex",
    "sam.dev",
  ]);
  assert.equal(isRoomNotificationSuppressed("nothing"), true);
  assert.equal(isRoomNotificationSuppressed("mentions"), false);

  const producer = section(
    sources.messagingService,
    "export async function createMessagingMentionNotifications",
    "interface MessagingUploadInput",
  );
  assert.match(producer, /findOrganizationMentionUsers\(actor, organizationId/);
  assert.match(producer, /isRoomNotificationSuppressed\(room\.notificationPreference\.level\)/);
  assert.match(producer, /catch \(error\)[\s\S]+?return null;/);
  assert.match(sources.notificationsService, /\.filter\(\(target\) => target\.id !== actorId\)/);
  const post = sources.mentionRoute.slice(sources.mentionRoute.indexOf("export async function POST"));
  assert.ok(
    post.indexOf("await sendMessagingMessage") <
      post.indexOf("createMessagingMentionNotifications"),
  );
});

test("notification failures are logged after parent operations commit", () => {
  const matchedBestEffort = section(
    sources.notificationsService,
    "export async function createMatchedUserMeetingNotificationsBestEffort",
    "export async function createAiNotesReadyNotification",
  );
  const aiBestEffort = section(
    sources.notificationsService,
    "export async function createAiNotesReadyNotificationBestEffort",
    "export async function createMentionNotifications",
  );

  for (const wrapper of [matchedBestEffort, aiBestEffort]) {
    assert.match(wrapper, /try \{/);
    assert.match(wrapper, /prisma\.\$transaction/);
    assert.match(wrapper, /console\.error/);
    assert.match(wrapper, /catch \(error\)/);
  }

  assert.match(matchedBestEffort, /return 0;/);
  assert.match(aiBestEffort, /return null;/);
  assert.doesNotMatch(sources.meetingCreation, /Notification/);
  assert.match(
    sources.notesPipeline,
    /const publication = await prisma\.\$transaction[\s\S]+?\n  \}\);\n\n  await createAiNotesReadyNotificationBestEffort/,
  );
  assert.match(
    sources.mentionRoute,
    /await sendMessagingMessage[\s\S]+?try \{[\s\S]+?createMessagingMentionNotifications[\s\S]+?catch \(error\)[\s\S]+?console\.error/,
  );

  const aiProducer = section(
    sources.notificationsService,
    "export async function createAiNotesReadyNotification",
    "export async function createAiNotesReadyNotificationBestEffort",
  );
  assert.ok(
    aiProducer.indexOf("createNotification(transaction") <
      aiProducer.indexOf("enqueueNotificationEmailOutboxJob(transaction"),
  );
  assert.match(aiBestEffort, /createAiNotesReadyNotification\(transaction, input\)/);
});

test("starting-soon production is per-meeting, per-user idempotent", () => {
  const first = notificationDedupeKey("meeting_starting_soon", "meeting-1", "user-1");
  assert.equal(first, notificationDedupeKey("meeting_starting_soon", "meeting-1", "user-1"));
  assert.notEqual(first, notificationDedupeKey("meeting_starting_soon", "meeting-1", "user-2"));

  const producer = section(
    sources.notificationsService,
    "export async function createStartingSoonNotifications",
    "interface NotificationCursor",
  );
  assert.match(producer, /15 \* 60 \* 1_000|STARTING_SOON_WINDOW_MS/);
  assert.match(producer, /cancelledAt: null/);
  assert.match(producer, /endedAt: null/);
  assert.match(producer, /notificationDedupeKey\(type, meeting\.id, recipient\.id\)/);
  assert.match(sources.notificationsService, /createMany\([\s\S]+?skipDuplicates: true/);
  assert.match(sources.migration, /CREATE UNIQUE INDEX "Notification_dedupeKey_key"/);
  assert.match(sources.startingSoonRoute, /await jobBatchLimit\(request, 100, 500\)/);
  assert.match(sources.worker, /runStartingSoonNotifications/);
  assert.match(sources.workerIntegrity, /startingSoon: runStartingSoon/);
});

test("participant joins produce one durable in-app notification per recipient and meeting", () => {
  const first = notificationDedupeKey("meeting_participant_joined", "meeting-1", "user-1");
  assert.equal(
    first,
    notificationDedupeKey("meeting_participant_joined", "meeting-1", "user-1"),
  );
  assert.notEqual(
    first,
    notificationDedupeKey("meeting_participant_joined", "meeting-1", "user-2"),
  );

  const producer = section(
    sources.notificationsService,
    "export async function createParticipantJoinedNotification",
    "export async function createAiNotesReadyNotification",
  );
  assert.match(producer, /createNotification\(transaction/);
  // Per call session, so a reused personal room can notify again next session.
  assert.match(producer, /callSessionKey \? `\$\{meetingId\}:\$\{callSessionKey\}` : meetingId/u);
  assert.match(
    sources.participantJoinedRoute,
    /callSessionKey: isPersonalRoomMeeting\(meeting\) \? personalRoomSessionKey\(meeting\) : null/u,
  );
  assert.match(sources.participantJoinedRoute, /createdAt: true/u);
  // callGeneration alone only changes on "End for all"; a revival after idle
  // expiry keeps it and resets createdAt, so the session key covers both.
  const firstSession = { callGeneration: 2, createdAt: new Date("2026-11-28T09:00:00Z") };
  const revived = { ...firstSession, createdAt: new Date("2026-11-28T15:00:00Z") };
  const endedForAll = { ...revived, callGeneration: 3 };
  assert.notEqual(personalRoomSessionKey(firstSession), personalRoomSessionKey(revived));
  assert.notEqual(personalRoomSessionKey(revived), personalRoomSessionKey(endedForAll));
  assert.equal(personalRoomSessionKey(firstSession), personalRoomSessionKey({ ...firstSession }));
  assert.doesNotMatch(producer, /enqueueNotificationEmailOutboxJob/);
  assert.match(sources.participantJoinedRoute, /inviteScopeViolation/);
  assert.match(sources.participantJoinedRoute, /participantNames/);
  assert.match(sources.participantJoinedRoute, /createParticipantJoinedNotification/);
  assert.match(sources.participantJoinedReporter, /\/participant-joined`/);
  assert.match(sources.participantJoinedReporter, /PARTICIPANT_PRESENCE_BURST_MS/);
  assert.match(sources.participantJoinedReporter, /reportedMeetingKeyRef/);
  assert.match(sources.participantJoinedReporter, /participantNames/);
});

test("durable email enqueue is limited to notes-ready and starting-soon", () => {
  assert.deepEqual([...EMAIL_NOTIFICATION_TYPES].sort(), [
    "ai_notes_ready",
    "meeting_starting_soon",
  ]);
  assert.equal(isNotificationEmailType("meeting_invited"), false);
  assert.equal(isNotificationEmailType("meeting_cancelled"), false);
  assert.equal(isNotificationEmailType("ai_notes_ready"), true);
  assert.deepEqual(
    parseMeetingEmailOutboxPayload({
      notificationId: "notification-1",
      recipientEmails: ["USER@EXAMPLE.COM"],
      version: 2,
    }),
    {
      notificationId: "notification-1",
      recipientEmail: "user@example.com",
      version: 2,
    },
  );
  assert.throws(
    () => parseMeetingEmailOutboxPayload({ recipientEmails: ["user@example.com"], version: 2 }),
    /notification id/,
  );
  assert.match(sources.emailOutbox, /type: EmailNotificationType/);
  assert.match(sources.notificationsService, /organizer\.emailNotificationsEnabled/);
  assert.match(sources.notificationsService, /recipient\.emailNotificationsEnabled/);
  assert.match(sources.emailOutbox, /notification\.user\.emailNotificationsEnabled/);
  assert.match(sources.emailOutbox, /emailedAt: sentAt/);
});

test("database outbox constraints accept legacy and notification email payloads", () => {
  assert.match(
    sources.emailOutboxV2Migration,
    /DROP CONSTRAINT "MeetingEmailOutbox_kind_check"/,
  );
  assert.match(
    sources.emailOutboxV2Migration,
    /kind IN \([\s\S]+?'invite',[\s\S]+?'cancellation',[\s\S]+?'ai_notes_ready',[\s\S]+?'meeting_starting_soon'[\s\S]+?\)/,
  );
  assert.match(
    sources.emailOutboxV2Migration,
    /WHEN kind IN \('invite', 'cancellation'\)[\s\S]+?payload -> 'version' = '1'::jsonb/,
  );
  assert.match(
    sources.emailOutboxV2Migration,
    /WHEN kind IN \('ai_notes_ready', 'meeting_starting_soon'\)[\s\S]+?payload -> 'version' = '2'::jsonb/,
  );
  assert.match(
    sources.emailOutboxV2Migration,
    /jsonb_typeof\(payload -> 'notificationId'\) = 'string'/,
  );
  assert.match(
    sources.emailOutboxV2Migration,
    /VALIDATE CONSTRAINT "MeetingEmailOutbox_payload_check"/,
  );
});

test("notification API requires a full session in the selected workspace", async () => {
  const jiti = createJiti(import.meta.url, {
    alias: {
      "@": portalRoot,
      "server-only": serverOnlyEmptyPath,
    },
  });
  const { handleNotificationApi } = await jiti.import(
    path.join(portalRoot, "lib/notifications/http.ts"),
  );
  let actionCalls = 0;
  let rateLimitCalls = 0;
  const action = async () => {
    actionCalls += 1;
    return Response.json({ ok: true });
  };
  const inviteSession = await handleNotificationApi(action, {}, {
    enforceRateLimit: async () => {
      rateLimitCalls += 1;
    },
    getCurrentUser: async () => ({ id: "user-1", sessionScope: "invite" }),
  });
  assert.equal(inviteSession.status, 403);
  assert.equal(actionCalls, 0);
  assert.equal(rateLimitCalls, 0);

  const fullSession = await handleNotificationApi(action, {}, {
    enforceRateLimit: async (policy) => {
      rateLimitCalls += 1;
      assert.equal(policy.scope, "notifications-read");
    },
    getCurrentUser: async () => ({ id: "user-1", organizationId: "team-1", sessionScope: "full" }),
  });
  assert.equal(fullSession.status, 200);
  assert.equal(actionCalls, 1);
  assert.equal(rateLimitCalls, 1);
  assert.match(sources.notificationsRoute, /listNotificationsForUser\(user,/);
  assert.match(sources.notificationsRoute, /clearNotificationsForUser\(user\)/);
  assert.match(sources.readRoute, /markNotificationsRead\(user, input\)/);
});

test("list and read API shapes remain cursor-paginated and user-scoped", () => {
  const list = section(
    sources.notificationsService,
    "export async function listNotificationsForUser",
    "export async function markNotificationsRead",
  );
  const read = sources.notificationsService.slice(
    sources.notificationsService.indexOf("export async function markNotificationsRead"),
  );

  assert.match(list, /take: pageSize \+ 1/);
  assert.match(list, /nextCursor/);
  assert.match(list, /unreadCount/);
  assert.match(list, /where: \{\s*userId,\s*organizationId,/);
  assert.match(list, /readAt: null, organizationId, userId/);
  assert.match(read, /organizationId,\s*userId,/);
  assert.match(read, /where: \{[\s\S]+?userId,/);
  assert.match(read, /id: \{ in: input\.ids \}/);
  assert.match(sources.readRoute, /\{ all: true \}/);
  assert.match(sources.readRoute, /ids\.length > 100/);
});

test("the shell bell and settings UI expose the notification controls", () => {
  assert.match(sources.bell, /workspaceFetch\("\/api\/notifications\?limit=20"/);
  assert.match(sources.bell, /setTimeout\(\(\) => void poll\(\), 30_000\)/);
  assert.match(sources.bell, /visibilitychange/);
  assert.match(sources.bell, /router\.push\(safeNotificationHref\(notification\.href\)\)/);
  assert.doesNotMatch(sources.bell, /(?:window\.)?location\.(?:assign|href|replace)/);
  assert.doesNotMatch(sources.bell, /server-only|notifications\/service|notifications\/http/);
  assert.doesNotMatch(sources.sidebar, /from "@\/lib\/auth"/);
  assert.doesNotMatch(sources.settings, /from "@\/lib\/auth"/);
  assert.match(sources.bell, /unreadCount > 9 \? "9\+"/);
  assert.match(sources.bell, /Mark all read/);
  assert.match(sources.bell, /NotificationTypeIcon/);
  assert.match(sources.settings, /emailNotificationsEnabled: String\(checked\)/);
  assert.match(sources.settingsAction, /emailNotificationsEnabled: readBoolean/);
  assert.match(sources.auth, /emailNotificationsEnabled: true/);
});
