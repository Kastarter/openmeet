import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { type Browser, expect, type Page, test } from "@playwright/test";
import dotenv from "dotenv";
import { createJiti } from "jiti";
import { Client } from "pg";

/**
 * Scheduling with invitees, then canceling.
 *
 * The organizer schedules through the Schedule meeting dialog (attendees picked
 * by name), invitees see the meeting without a cancel control, and canceling
 * goes through the in-app confirm. Invitation and cancellation emails are
 * checked in the transactional outbox (MeetingEmailOutbox), and their calendar
 * files are built from the saved meeting with the same builder the worker
 * uses, so no mail server is needed.
 *
 *   E2E_BASE_URL=http://localhost:3001 npx playwright test e2e/invites.spec.ts --workers=1
 *
 * Needs the portal with OPENMEET_DEV_LOGIN=1 and DATABASE_URL (from .env.local).
 */

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

const artifactsDir = path.resolve("e2e/artifacts");
const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const TIME_ZONE = "Pacific/Honolulu";

interface RetentionSnapshot {
  actionItemCount: string;
  cancelledAt: Date | null;
  enhancedNotesCount: string;
  inviteCount: string;
  meetingNoteCount: string;
  recordingCount: string;
  transcriptCount: string;
}

interface Person {
  email: string;
  name: string;
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  timezoneId: TIME_ZONE,
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(180_000);

test.beforeAll(async () => {
  await mkdir(artifactsDir, { recursive: true });
});

function requiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required for invite e2e tests.`);
  }

  return value;
}

async function withDb<T>(run: (client: Client) => Promise<T>) {
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

/** The worker's calendar-file builder, loaded outside Next (server-only is a no-op here). */
async function loadIcsBuilder() {
  const jiti = createJiti(path.resolve("e2e/invites.spec.ts"), {
    alias: {
      "@": path.resolve("."),
      "server-only": path.join(path.dirname(createRequire(import.meta.url).resolve("server-only")), "empty.js"),
    },
  });
  return (await jiti.import(path.resolve("lib/ics.ts"))) as typeof import("../lib/ics");
}

async function signIn(page: Page, person: Person, next = "/meetings") {
  await page.goto(`/login/sign-in?next=${encodeURIComponent(next)}`);
  await page.locator('input[name="devName"]').first().fill(person.name);
  await page.locator('input[name="devEmail"]').first().fill(person.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/login"));
}

async function newSignedInPage(browser: Browser, person: Person) {
  const context = await browser.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
    timezoneId: TIME_ZONE,
    viewport: { height: 900, width: 1440 },
  });
  const page = await context.newPage();
  await signIn(page, person);
  return { context, page };
}

/** Tomorrow's calendar date in the browser time zone, as YYYY-MM-DD and its full label. */
function tomorrowInZone() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60_000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: TIME_ZONE,
    year: "numeric",
  }).format(tomorrow);
  const [year, month, day] = parts.split("-").map(Number);
  const label = new Intl.DateTimeFormat("en", { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, day)),
  );
  return { day, label, month, year };
}

async function pickDate(page: Page, dateLabel: string) {
  const dialog = page.getByRole("dialog", { name: "Schedule a meeting" });
  await dialog.getByRole("button", { name: /^Date:/ }).click();
  const day = page.getByRole("gridcell").getByRole("button", { name: dateLabel, exact: true });
  if (!(await day.isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Next month" }).click();
  }
  await day.click();
}

async function setTime(page: Page, label: "End time" | "Start time", value: string) {
  const input = page.getByRole("dialog", { name: "Schedule a meeting" }).getByRole("combobox", { name: label });
  await input.fill(value);
  await input.press("Enter");
  await expect(input).toHaveValue(value);
}

async function addAttendee(page: Page, person: Person) {
  const input = page.getByRole("dialog", { name: "Schedule a meeting" }).getByRole("combobox", { name: "Attendees" });
  await input.fill(person.name);
  await page.getByRole("option", { name: new RegExp(person.name) }).click();
}

async function readOutbox(meetingId: string, kind: "cancellation" | "invite") {
  return withDb(async (client) => {
    const result = await client.query<{ recipient: string; status: string }>(
      `
        SELECT payload -> 'recipientEmails' ->> 0 AS recipient, status
        FROM "MeetingEmailOutbox"
        WHERE "meetingId" = $1 AND kind = $2
        ORDER BY sequence
      `,
      [meetingId, kind],
    );
    return result.rows;
  });
}

async function readMeeting(title: string) {
  return withDb(async (client) => {
    const meeting = await client.query<{
      agenda: string | null;
      durationMinutes: number;
      editVersion: number;
      id: string;
      organizerEmail: string;
      organizerName: string | null;
      scheduledAt: Date | null;
      scheduledTimeZone: string | null;
      slug: string;
      title: string;
    }>(
      `
        SELECT m.id, m.slug, m.title, m.agenda, m."durationMinutes", m."editVersion",
               m."scheduledAt", m."scheduledTimeZone",
               u.email AS "organizerEmail", u.name AS "organizerName"
        FROM "Meeting" m JOIN "User" u ON u.id = m."organizerId"
        WHERE m.title = $1
        ORDER BY m."createdAt" DESC
        LIMIT 1
      `,
      [title],
    );
    const row = meeting.rows[0];
    if (!row) throw new Error(`Scheduled meeting ${title} was not persisted.`);
    const invites = await client.query<{ email: string; name: string | null }>(
      `SELECT email, name FROM "MeetingInvite" WHERE "meetingId" = $1 ORDER BY email`,
      [row.id],
    );
    return { ...row, invites: invites.rows };
  });
}

function unfoldIcs(value: string) {
  return value.replace(/\r?\n[ \t]/g, "");
}

async function expectCalendarFile(
  meeting: Awaited<ReturnType<typeof readMeeting>>,
  method: "CANCEL" | "REQUEST",
  participants: string[],
) {
  const { buildMeetingIcs } = await loadIcsBuilder();
  const ics = unfoldIcs(
    buildMeetingIcs({
      attendees: meeting.invites,
      meeting: { ...meeting, scheduledAt: meeting.scheduledAt },
      method,
      organizer: { email: meeting.organizerEmail, name: meeting.organizerName },
    }),
  );
  const start = meeting.scheduledAt!.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  expect(ics).toContain(`METHOD:${method}`);
  expect(ics).toContain(`DTSTART:${start}`);
  expect(ics).toMatch(new RegExp(`URL;VALUE=URI:\\S+/m/${meeting.slug}`));
  for (const participant of participants) {
    expect(ics).toMatch(new RegExp(`ATTENDEE[^\\r\\n]*mailto:${participant.replace(/[.+]/g, "\\$&")}`));
  }
  if (method === "CANCEL") expect(ics).toContain("STATUS:CANCELLED");
}

async function createRetentionArtifacts(meetingId: string) {
  const suffix = randomUUID();
  await withDb(async (client) => {
    await client.query("BEGIN");
    try {
      const organizer = await client.query<{ organizerId: string }>(
        `SELECT "organizerId" FROM "Meeting" WHERE id = $1 FOR UPDATE`,
        [meetingId],
      );
      const digest = `cancel-retention-${suffix}`;
      await client.query(
        `INSERT INTO "Recording" (id, "meetingId", "objectKey", "sizeBytes", "durationSeconds", status)
         VALUES ($1, $2, $3, 1024, 60, 'uploaded'::"RecordingStatus")`,
        [`cancel-recording-${suffix}`, meetingId, `e2e/cancel-retention-${suffix}.mp4`],
      );
      await client.query(
        `INSERT INTO "Transcript" (id, "meetingId", text, segments, provider, digest, revision, "createdAt", "updatedAt")
         VALUES ($1, $2, 'Cancellation must retain this transcript.', '[]'::jsonb, 'e2e', $3, 1, NOW(), NOW())`,
        [`cancel-transcript-${suffix}`, meetingId, digest],
      );
      await client.query(
        `INSERT INTO "EnhancedNotes" (id, "meetingId", "contentMd", "summaryMd", "actionItems", provider,
           template, status, "sourceRevision", "sourceDigest", "updatedAt")
         VALUES ($1, $2, '# Retained notes', '- Retained after cancellation.', '[]'::jsonb, 'e2e',
           'general', 'done'::"EnhancedNotesStatus", 1, $3, NOW())`,
        [`cancel-enhanced-${suffix}`, meetingId, digest],
      );
      await client.query(
        `INSERT INTO "MeetingNote" (id, "meetingId", "userId", "contentMd", "updatedAt")
         VALUES ($1, $2, $3, 'Retained organizer note.', NOW())`,
        [`cancel-note-${suffix}`, meetingId, organizer.rows[0].organizerId],
      );
      await client.query(
        `INSERT INTO "ActionItem" (id, "meetingId", text, "normalizedText", source)
         VALUES ($1, $2, 'Retain this action item', $3, 'ai'::"ActionItemSource")`,
        [`cancel-action-${suffix}`, meetingId, `retain this action item ${suffix}`],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  });
}

async function readRetentionSnapshot(meetingId: string) {
  return withDb(async (client) => {
    const result = await client.query<RetentionSnapshot>(
      `
        SELECT m."cancelledAt",
               (SELECT COUNT(*)::text FROM "MeetingInvite" WHERE "meetingId" = m.id) AS "inviteCount",
               (SELECT COUNT(*)::text FROM "Recording" WHERE "meetingId" = m.id) AS "recordingCount",
               (SELECT COUNT(*)::text FROM "Transcript" WHERE "meetingId" = m.id) AS "transcriptCount",
               (SELECT COUNT(*)::text FROM "EnhancedNotes" WHERE "meetingId" = m.id) AS "enhancedNotesCount",
               (SELECT COUNT(*)::text FROM "MeetingNote" WHERE "meetingId" = m.id) AS "meetingNoteCount",
               (SELECT COUNT(*)::text FROM "ActionItem" WHERE "meetingId" = m.id) AS "actionItemCount"
        FROM "Meeting" m
        WHERE m.id = $1
      `,
      [meetingId],
    );
    return result.rows[0] ?? null;
  });
}

/** A meeting that started five minutes ago: it may no longer be canceled. */
async function createNonCancellableMeetings(organizerEmail: string) {
  const suffix = randomUUID();
  const startedTitle = `Started no-cancel ${suffix}`;

  await withDb(async (client) => {
    const organizer = await client.query<{ id: string }>('SELECT id FROM "User" WHERE email = $1', [organizerEmail]);
    const organizerId = organizer.rows[0]?.id;
    if (!organizerId) throw new Error(`Organizer ${organizerEmail} was not persisted.`);
    await client.query(
      `
        INSERT INTO "Meeting" (id, slug, title, "organizerId", "scheduledAt", "durationMinutes", "notesTemplate", "createdAt", "organizationId")
        VALUES ($1, $1, $2, $3, NOW() - INTERVAL '5 minutes', 30, 'general', NOW(), 'openmeet-default-organization')
      `,
      [`started-no-cancel-${suffix}`, startedTitle, organizerId],
    );
  });

  return { startedTitle };
}

function meetingRow(page: Page, title: string) {
  return page.locator(".portal-connect-meeting-row").filter({ hasText: title }).filter({ visible: true }).first();
}

/** Opens a row's More menu and returns its menu items' names. */
async function moreMenuItems(page: Page, title: string) {
  await meetingRow(page, title).getByRole("button", { name: `More options for ${title}` }).click();
  const menu = page.getByRole("menu").filter({ visible: true });
  await expect(menu.getByRole("menuitem", { name: "Copy link" })).toBeVisible();
  return menu.getByRole("menuitem").allInnerTexts();
}

async function closeMenu(page: Page) {
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu").filter({ visible: true })).toHaveCount(0);
}

async function openTab(page: Page, name: "Past" | "Upcoming") {
  const tab = page.getByRole("tab", { name: new RegExp(name) }).filter({ visible: true }).first();
  await expect(async () => {
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
  }).toPass();
}

test("schedules invitees by name, queues invitations and cancels with retained artifacts", async ({
  browser,
  page,
}) => {
  const runId = Date.now().toString(36);
  const organizer = { email: `scheduler-${runId}@example.com`, name: `Sam Scheduler ${runId}` };
  const alice = { email: `alice-${runId}@example.com`, name: `Alice Invitee ${runId}` };
  const bob = { email: `bob-${runId}@example.com`, name: `Bob Invitee ${runId}` };
  const participants = [alice.email, bob.email];
  const title = `E2E Invite Meeting ${runId}`;

  // Invitees sign in first so they are in the directory and can be picked by name.
  const aliceSession = await newSignedInPage(browser, alice);
  const bobSession = await newSignedInPage(browser, bob);
  await bobSession.context.close();

  await signIn(page, organizer);
  await page.goto("/meetings");
  await page.getByRole("button", { name: "Schedule meeting" }).filter({ visible: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Schedule a meeting" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("textbox", { name: "Meeting title" }).fill(title);
  const tomorrow = tomorrowInZone();
  await pickDate(page, tomorrow.label);
  await setTime(page, "Start time", "10:00 AM");
  await setTime(page, "End time", "10:45 AM");
  await expect(dialog.getByRole("button", { name: /^Time zone:/ })).toContainText("Honolulu");
  await addAttendee(page, alice);
  await addAttendee(page, bob);
  await expect(dialog.getByRole("button", { name: `Remove ${alice.email}` })).toBeVisible();
  await expect(dialog.getByRole("button", { name: `Remove ${bob.email}` })).toBeVisible();
  await dialog.getByRole("button", { name: "Schedule meeting" }).click();

  await expect(page).toHaveURL(/\/meetings\?scheduled=[A-Za-z0-9_-]+$/);
  const confirmation = page.getByTestId("schedule-confirmation").filter({ visible: true });
  await expect(confirmation).toContainText(title);
  await expect(confirmation).toContainText("Invitations queued");

  // Honolulu has no daylight saving: 10:00 there is 20:00 UTC on the same day.
  const meeting = await readMeeting(title);
  const pad = (value: number) => value.toString().padStart(2, "0");
  expect(meeting.scheduledAt?.toISOString()).toBe(
    `${tomorrow.year}-${pad(tomorrow.month)}-${pad(tomorrow.day)}T20:00:00.000Z`,
  );
  expect(meeting.scheduledTimeZone).toBe(TIME_ZONE);
  expect(meeting.durationMinutes).toBe(45);
  expect(meeting.invites.map((invite) => invite.email).sort()).toEqual([...participants].sort());

  const invitations = await readOutbox(meeting.id, "invite");
  expect(invitations.map((job) => job.recipient).sort()).toEqual([...participants].sort());
  await expectCalendarFile(meeting, "REQUEST", participants);

  await createRetentionArtifacts(meeting.id);
  const nonCancellable = await createNonCancellableMeetings(organizer.email);

  await page.goto("/meetings");
  await openTab(page, "Upcoming");
  const row = meetingRow(page, title);
  await expect(row).toBeVisible();
  await expect(row).toContainText("Tomorrow · 10:00 AM · 45 min · 2 participants");
  await expect(row.getByRole("button", { name: "Join" })).toHaveAttribute("href", `/m/${meeting.slug}`);
  expect(await moreMenuItems(page, title)).toEqual(expect.arrayContaining(["Copy link", "Edit meeting", "Cancel meeting"]));
  await closeMenu(page);

  // A meeting that already started can no longer be canceled.
  await page.getByRole("textbox", { name: "Search meetings" }).fill(nonCancellable.startedTitle);
  await expect(meetingRow(page, nonCancellable.startedTitle)).toBeVisible();
  expect(await moreMenuItems(page, nonCancellable.startedTitle)).not.toContain("Cancel meeting");
  await closeMenu(page);
  await page.getByRole("textbox", { name: "Search meetings" }).fill("");
  await page.screenshot({ fullPage: true, path: path.join(artifactsDir, "invites-meetings-upcoming.png") });

  // An invitee sees the meeting but cannot cancel it.
  try {
    await aliceSession.page.goto("/meetings");
    await openTab(aliceSession.page, "Upcoming");
    await expect(meetingRow(aliceSession.page, title)).toBeVisible();
    const inviteeItems = await moreMenuItems(aliceSession.page, title);
    expect(inviteeItems).not.toContain("Cancel meeting");
    expect(inviteeItems).not.toContain("Edit meeting");
  } finally {
    await aliceSession.context.close();
  }

  // Canceling asks first; "Keep meeting" leaves it alone.
  await moreMenuItems(page, title);
  await page.getByRole("menuitem", { name: "Cancel meeting" }).click();
  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toContainText(`Cancel “${title}”?`);
  await expect(confirm).toContainText("Existing recordings, transcripts, and notes will be retained.");
  await confirm.getByRole("button", { name: "Keep meeting" }).click();
  await expect(confirm).toBeHidden();
  await expect(row).toBeVisible();

  await moreMenuItems(page, title);
  await page.getByRole("menuitem", { name: "Cancel meeting" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancel meeting" }).click();
  await expect(page.locator(".portal-connect-meeting-row").filter({ hasText: title }).filter({ visible: true })).toHaveCount(0);

  await expect
    .poll(async () => (await readOutbox(meeting.id, "cancellation")).map((job) => job.recipient).sort(), {
      timeout: 15_000,
    })
    .toEqual([...participants].sort());
  await expectCalendarFile(meeting, "CANCEL", participants);

  const retained = await readRetentionSnapshot(meeting.id);
  expect(retained?.cancelledAt).toBeInstanceOf(Date);
  expect(retained).toMatchObject({
    actionItemCount: "1",
    enhancedNotesCount: "1",
    inviteCount: "2",
    meetingNoteCount: "1",
    recordingCount: "1",
    transcriptCount: "1",
  });

  await page.goto("/meetings");
  await openTab(page, "Past");
  const canceledRow = meetingRow(page, title);
  await expect(canceledRow).toBeVisible();
  await expect(canceledRow).toContainText("Canceled");
  await expect(canceledRow).toContainText("Recording ready");
  await expect(canceledRow).toContainText("Transcript");
  await expect(canceledRow.getByRole("button", { name: "Summary" })).toHaveAttribute("href", `/m/${meeting.slug}/notes`);
  expect(await moreMenuItems(page, title)).not.toContain("Cancel meeting");
  await closeMenu(page);
  await page.screenshot({ fullPage: true, path: path.join(artifactsDir, "invites-meetings-past.png") });

  // The room of a canceled meeting is closed and points to the retained notes.
  await page.goto(`/m/${meeting.slug}`);
  const closedRoom = page.getByRole("main", { name: "Meeting cancelled" });
  await expect(closedRoom).toContainText(`${title} was cancelled.`);
  await expect(page.getByTestId("meeting-call-embed")).toHaveCount(0);
  await closedRoom.getByRole("link", { name: "View meeting notes" }).click();
  await expect(page).toHaveURL(`${baseUrl}/m/${meeting.slug}/notes`);
  await expect(page.getByRole("heading", { name: title }).filter({ visible: true }).first()).toBeVisible();
});
