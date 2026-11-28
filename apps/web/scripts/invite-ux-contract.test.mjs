import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import {
  buildStandaloneEventDateLines,
  buildStandaloneEventRrule,
  foldIcsLine,
} from "../lib/ics-core.mjs";
import { decideMeetingEmailLeaseExpiry } from "../lib/meeting-email-outbox-policy.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot },
});
const {
  isValidEmailToken,
  planMeetingCreationEmailRecipients,
  splitEmailTokens,
  uniqueEmails,
} = await jiti.import(path.join(portalRoot, "lib/invite-ux.ts"));

const files = {
  auth: "lib/auth.ts",
  calendarAccess: "lib/calendar/access.ts",
  calendarEvents: "lib/calendar/events.ts",
  calendarWorkspace: "components/calendar-workspace.tsx",
  chipInput: "components/email-chips-input.tsx",
  dashboard: "components/dashboard-shell.tsx",
  email: "lib/email.ts",
  emailOutbox: "lib/meeting-email-outbox.ts",
  guestIdentity: "lib/guest-identity.ts",
  ics: "lib/ics.ts",
  icsCore: "lib/ics-core.mjs",
  inviteUx: "lib/invite-ux.ts",
  meetingActions: "app/(portal)/meetings/actions.ts",
  meetingCreation: "lib/meeting-creation.ts",
  meetingForm: "components/meeting-form/meeting-form.tsx",
  messagingService: "lib/messaging/service.ts",
  emailOutboxPolicy: "lib/meeting-email-outbox-policy.mjs",
  outboxMigration:
    "prisma/migrations/20260729130000_cluster_d_email_confirmations/migration.sql",
  schema: "prisma/schema.prisma",
  timeZoneMigration:
    "prisma/migrations/20260729140000_calendar_event_time_zone/migration.sql",
  worker: "scripts/worker.mjs",
};
const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

test("solo organizer creation plans exactly one confirmation and no invites", () => {
  const plan = planMeetingCreationEmailRecipients("Owner@Example.com", []);

  assert.deepEqual(plan, {
    confirmationRecipientEmails: ["owner@example.com"],
    inviteRecipientEmails: [],
  });
});

test("synthetic guest organizers do not enqueue undeliverable confirmations", () => {
  const plan = planMeetingCreationEmailRecipients(
    "guest-proof@guest.openmeet.local",
    [],
  );

  assert.deepEqual(plan, {
    confirmationRecipientEmails: [],
    inviteRecipientEmails: [],
  });
  assert.match(
    sources.inviteUx,
    /!isGuestIdentityEmail\(email\)/,
  );
  assert.match(
    sources.emailOutbox,
    /isGuestIdentityEmail\(recipientEmail\)[\s\S]*?finishMeetingEmailJob\(claim, "skipped"\)/,
    "old or manually-created guest jobs are skipped by the delivery worker",
  );
  assert.match(
    sources.meetingCreation,
    /assertOrganizerCanInviteAttendees\(organizer\.email, participants\.length\)/,
    "synthetic guests cannot generate attendee ICS with an unroutable organizer",
  );
});

test("organizer plus two attendees plans one confirmation and two invite jobs without overlap", () => {
  const plan = planMeetingCreationEmailRecipients("owner@example.com", [
    "first@example.com",
    "OWNER@Example.COM",
    "second@example.com",
    "first@example.com",
  ]);

  assert.deepEqual(plan.confirmationRecipientEmails, ["owner@example.com"]);
  assert.deepEqual(plan.inviteRecipientEmails, [
    "first@example.com",
    "second@example.com",
  ]);
  assert.equal(
    plan.inviteRecipientEmails.includes(plan.confirmationRecipientEmails[0]),
    false,
  );
});

test("meeting and calendar creation enqueue organizer confirmations atomically", () => {
  assert.match(
    sources.meetingCreation,
    /planMeetingCreationEmailRecipients\([\s\S]+?kind: "invite"[\s\S]+?if \(scheduledAt\) \{[\s\S]+?kind: "meeting_confirmation"/,
  );
  assert.match(
    sources.calendarEvents,
    /calendarEvent\.create\([\s\S]+?if \(!meeting\) \{[\s\S]+?kind: "event_confirmation"/,
  );
  assert.match(
    sources.emailOutbox,
    /"event_confirmation"[\s\S]+?"meeting_confirmation"/,
  );
  assert.match(
    sources.emailOutbox,
    /job\.kind === "meeting_confirmation"[\s\S]+?emailNotificationsEnabled/,
  );
  assert.match(
    sources.emailOutbox,
    /job\.kind === "event_confirmation"[\s\S]+?emailNotificationsEnabled/,
  );
  assert.match(
    sources.outboxMigration,
    /kind IN \([\s\S]+?'meeting_confirmation'[\s\S]+?'event_confirmation'/,
  );
  assert.match(
    sources.outboxMigration,
    /WHEN kind IN \([\s\S]+?'meeting_confirmation'[\s\S]+?'event_confirmation'[\s\S]+?payload -> 'version' = '1'::jsonb/,
  );
  assert.match(
    sources.outboxMigration,
    /CREATE UNIQUE INDEX "MeetingEmailOutbox_meeting_confirmation_parent_key"/,
  );
  assert.match(
    sources.outboxMigration,
    /CREATE UNIQUE INDEX "MeetingEmailOutbox_event_confirmation_parent_key"/,
  );
  assert.match(sources.emailOutbox, /skipDuplicates: true/);
  assert.match(
    sources.emailOutbox,
    /messageId: `meeting-email-\$\{job\.id\}`/,
  );
  assert.match(
    sources.email,
    /"Idempotency-Key": idempotencyKey/,
  );
  assert.match(
    sources.email,
    /`Resend-Idempotency-Key: \$\{idempotencyKey\}`/,
  );
  assert.match(
    sources.worker,
    /runQueuedMeetingEmailJobs[\s\S]+?pathname: "\/api\/email\/jobs\/run"/,
  );
  assert.doesNotMatch(
    sources.meetingActions,
    /intent === "schedule"[\s\S]{0,100}participants\.length === 0/,
  );
  assert.doesNotMatch(
    sources.dashboard,
    /<EmailChipsInput[\s\S]{0,200}required[\s\S]{0,100}value=\{participantEmails\}/,
  );
});

test("standalone confirmation ICS preserves recurrence", () => {
  assert.equal(
    buildStandaloneEventRrule({
      recurrenceByWeekday: [1],
      recurrenceCount: 4,
      recurrenceFreq: "weekly",
      recurrenceInterval: 1,
      recurrenceUntil: null,
    }),
    "RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;COUNT=4",
  );
  assert.equal(
    buildStandaloneEventRrule({
      recurrenceCount: null,
      recurrenceFreq: "daily",
      recurrenceInterval: 2,
      recurrenceUntil: new Date("2027-02-01T08:30:00.000Z"),
    }),
    "RRULE:FREQ=DAILY;INTERVAL=2;UNTIL=20270201T083000Z",
  );
  assert.match(
    sources.ics,
    /const recurrenceRule = buildStandaloneEventRrule\(event\)[\s\S]*?\.\.\.\(recurrenceRule \? \[recurrenceRule\] : \[\]\)/,
  );
});

test("standalone all-day ICS uses exclusive local date values", () => {
  assert.deepEqual(
    buildStandaloneEventDateLines({
      allDay: true,
      endsAt: new Date("2026-07-30T21:00:00.000Z"),
      scheduledTimeZone: "Asia/Riyadh",
      startsAt: new Date("2026-07-29T21:00:00.000Z"),
    }),
    {
      endLine: "DTEND;VALUE=DATE:20260731",
      startLine: "DTSTART;VALUE=DATE:20260730",
    },
  );
  assert.match(
    sources.ics,
    /const \{ endLine, startLine \} = buildStandaloneEventDateLines\(event\)/,
  );
  assert.match(
    sources.calendarEvents,
    /scheduledTimeZone: input\.scheduledTimeZone/,
  );
  assert.match(
    sources.schema,
    /model CalendarEvent \{[\s\S]*?scheduledTimeZone\s+String\?/,
  );
  assert.match(
    sources.timeZoneMigration,
    /ALTER TABLE "CalendarEvent"[\s\S]*?ADD COLUMN "scheduledTimeZone" TEXT/,
  );
});

test("ICS line folding preserves Unicode code points and 75-octet limits", () => {
  const original = `SUMMARY:${"a".repeat(64)}😀Z`;
  const folded = foldIcsLine(original);
  const physicalLines = folded.split("\r\n");

  for (const line of physicalLines) {
    assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  }
  assert.equal(folded.replace(/\r\n /g, ""), original);
  assert.equal(
    Buffer.from(folded, "utf8").toString("utf8"),
    folded,
  );
  assert.doesNotMatch(folded, /\ufffd/u);
  assert.match(sources.icsCore, /for \(const codePoint of line\)/);
});

test("SMTP crash recovery quarantines only durable provider handoffs", () => {
  assert.deepEqual(decideMeetingEmailLeaseExpiry(1, 1_000, false), {
    availableAtMs: 6_000,
    retry: true,
    status: "pending",
  });
  assert.deepEqual(decideMeetingEmailLeaseExpiry(1, 1_000, true), {
    availableAtMs: 1_000,
    retry: false,
    status: "failed",
  });
  assert.match(
    sources.email,
    /RCPT TO:[\s\S]*?await beforeData\?\.\(\);[\s\S]*?await session\.data\(message\)/,
    "the durable marker is written after recipient acceptance and before SMTP DATA",
  );
  assert.match(
    sources.emailOutbox,
    /markMeetingEmailSmtpProviderHandoff[\s\S]*?data: \{ providerHandoffAt: now \}[\s\S]*?beforeSmtpData: handoff\.beforeSmtpData/,
  );
  assert.match(
    sources.emailOutbox,
    /Boolean\(expiredJob\.providerHandoffAt\)[\s\S]*?requires manual reconciliation/,
  );
  assert.match(
    sources.schema,
    /model MeetingEmailOutbox \{[\s\S]*?providerHandoffAt\s+DateTime\?/,
  );
  assert.match(
    sources.timeZoneMigration,
    /ALTER TABLE "MeetingEmailOutbox"[\s\S]*?ADD COLUMN "providerHandoffAt" TIMESTAMP\(3\)/,
  );
});

test("delivery eligibility is refreshed after lease renewal before send", () => {
  assert.match(
    sources.emailOutbox,
    /renewMeetingEmailLease\(claim\)[\s\S]*?const refreshedJob = await prisma\.meetingEmailOutbox\.findUnique[\s\S]*?job = refreshedJob/,
    "the worker re-reads cancellation, invite, and preference state after renewing",
  );
  assert.match(
    sources.emailOutbox,
    /job = refreshedJob[\s\S]*?job\.meeting\.cancelledAt[\s\S]*?createMeetingEmailSmtpHandoffGuard\(claim\)[\s\S]*?sendMeetingInviteEmail/,
    "meeting eligibility checks use the refreshed snapshot immediately before delivery",
  );
});

test("IME composition Enter does not commit an email chip", () => {
  assert.match(
    sources.chipInput,
    /event\.nativeEvent\.isComposing[\s\S]*?event\.nativeEvent\.keyCode === 229[\s\S]*?return[\s\S]*?event\.key === "Enter"/,
    "both modern and keyCode 229 composition signals return before preventDefault and commit",
  );
});

test("localized comma separators split multiple email addresses", () => {
  assert.deepEqual(
    splitEmailTokens("one@example.com\u060ctwo@example.com"),
    ["one@example.com", "two@example.com"],
  );
  assert.deepEqual(
    splitEmailTokens("one@example.com\uff0ctwo@example.com"),
    ["one@example.com", "two@example.com"],
  );
  assert.match(
    sources.inviteUx,
    /EMAIL_SEPARATOR_PATTERN = \/\[\\s,;\\u060c\\uff0c\]\+\/u/,
  );
  assert.match(sources.chipInput, /event\.key === "\\u060c"/);
  assert.match(sources.chipInput, /event\.key === "\\uff0c"/);
});

test("email chip parsing handles paste separators and rejects invalid tokens", () => {
  assert.deepEqual(
    splitEmailTokens(
      "one@example.com, two@example.com;three@example.com\nfour@example.com",
    ),
    [
      "one@example.com",
      "two@example.com",
      "three@example.com",
      "four@example.com",
    ],
  );
  assert.equal(isValidEmailToken("person@example.com"), true);
  assert.equal(isValidEmailToken("not-an-email"), false);
  assert.deepEqual(
    uniqueEmails([
      "one@example.com",
      "two@example.com",
      "ONE@EXAMPLE.COM",
      "three@example.com",
    ]),
    ["one@example.com", "two@example.com", "three@example.com"],
  );
  assert.match(sources.chipInput, /event\.key === "Enter"/);
  assert.match(sources.chipInput, /event\.key === "Backspace"/);
  assert.match(sources.chipInput, /onBlur=\{\(\) => commit\(draft\)\}/);
  assert.match(sources.chipInput, /setCustomValidity/);
  assert.match(sources.chipInput, /dir="auto"/);
  assert.match(
    sources.chipInput,
    /const valueRef = useRef\(value\)[\s\S]+?uniqueEmails\(\[\.\.\.valueRef\.current, \.\.\.valid\]\)[\s\S]+?valueRef\.current = nextValue/,
  );
  assert.match(sources.chipInput, /aria-label=\{`Remove \$\{email\}`\}/);
  assert.match(
    sources.meetingForm,
    /<TokenInput[\s\S]+?split=\{splitEmailTokens\}[\s\S]+?validate=\{isValidEmailToken\}[\s\S]+?value=\{draft\.attendeeEmails\}/,
  );
  assert.match(
    sources.calendarWorkspace,
    /<AttendeeTokens[\s\S]+?value=\{createDraft\.attendeeEmails\}/,
  );
});

test("calendar and messaging directories exclude authoritative guest identities", () => {
  assert.match(
    sources.guestIdentity,
    /GUEST_EMAIL_SUFFIX = "@guest\.openmeet\.local"/,
  );
  assert.match(
    sources.auth,
    /guest-\$\{randomBytes\(16\)[\s\S]+?\}\$\{GUEST_EMAIL_SUFFIX\}/,
  );
  assert.match(
    sources.calendarAccess,
    /email: \{ not: \{ endsWith: GUEST_EMAIL_SUFFIX \} \}/,
  );
  assert.match(
    sources.messagingService,
    /export async function listMessagingDirectory[\s\S]+?email: \{ not: \{ endsWith: GUEST_EMAIL_SUFFIX \} \}/,
  );
  assert.match(
    sources.messagingService,
    /export async function listMessagingMentionSuggestions[\s\S]+?email: \{ not: \{ endsWith: GUEST_EMAIL_SUFFIX \} \}/,
  );
  assert.match(
    sources.calendarWorkspace,
    /Colleagues you pick see the details without an invite\. Others see a busy block\./,
  );
});

test("client attendee controls import only client-safe invite logic", () => {
  assert.match(sources.chipInput, /^"use client";/);
  assert.doesNotMatch(sources.inviteUx, /server-only/);
  assert.doesNotMatch(
    sources.chipInput,
    /@\/lib\/(?:email|meeting-creation|meeting-email-outbox)/,
  );
  assert.match(sources.emailOutbox, /^import "server-only";/);
  assert.match(sources.email, /^import "server-only";/);
});
