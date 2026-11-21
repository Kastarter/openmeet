import { randomUUID } from "node:crypto";
import { expect, type APIRequestContext, type Page, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config({ path: path.resolve(".env.local") });
dotenv.config({ path: path.resolve(".env"), override: false });

const artifactsDir = path.resolve("e2e/artifacts");
const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const mailpitApiUrl = process.env.MAILPIT_API_URL ?? "http://localhost:8025/api/v1";
const mailpitUiUrl = process.env.MAILPIT_UI_URL ?? "http://localhost:8025";

interface MailpitAddress {
  Address: string;
  Name: string;
}

interface MailpitAttachment {
  ContentType: string;
  FileName: string;
  PartID: string;
  Size: number;
}

interface MailpitMessageSummary {
  ID: string;
  Subject: string;
  To: MailpitAddress[];
}

interface MailpitMessagesResponse {
  messages: MailpitMessageSummary[];
  total: number;
}

interface MailpitMessageDetail extends MailpitMessageSummary {
  Attachments: MailpitAttachment[] | null;
}

interface RetentionFixture {
  id: string;
  scheduledAt: Date;
  scheduledTimeZone: string;
  slug: string;
}

interface RetentionSnapshot {
  actionItemCount: string;
  cancelledAt: Date | null;
  enhancedNotesCount: string;
  inviteCount: string;
  meetingNoteCount: string;
  recordingCount: string;
  transcriptCount: string;
}

interface NonCancellableMeetingFixtures {
  instantTitle: string;
  startedTitle: string;
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  timezoneId: "Pacific/Honolulu",
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(120_000);

test.beforeAll(async () => {
  await mkdir(artifactsDir, { recursive: true });
});

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function requiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required for invite e2e tests.`);
  }

  return value;
}

async function createRetentionArtifacts(title: string): Promise<RetentionFixture> {
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  const suffix = randomUUID();

  await client.connect();

  try {
    await client.query("BEGIN");
    const meetingResult = await client.query<{
      id: string;
      organizerId: string;
      scheduledAt: Date | null;
      scheduledTimeZone: string | null;
      slug: string;
    }>(
      `
        SELECT id, "organizerId", "scheduledAt", "scheduledTimeZone", slug
        FROM "Meeting"
        WHERE title = $1
        ORDER BY "createdAt" DESC
        LIMIT 1
        FOR UPDATE
      `,
      [title],
    );
    const meeting = meetingResult.rows[0];

    if (!meeting) {
      throw new Error(`Scheduled meeting ${title} was not persisted.`);
    }

    if (!meeting.scheduledAt || !meeting.scheduledTimeZone) {
      throw new Error(`Scheduled meeting ${title} lost its scheduling time zone.`);
    }

    const digest = `cancel-retention-${suffix}`;

    await client.query(
      `
        INSERT INTO "Recording" (
          id, "meetingId", "objectKey", "sizeBytes", "durationSeconds", status
        )
        VALUES ($1, $2, $3, 1024, 60, 'uploaded'::"RecordingStatus")
      `,
      [`cancel-recording-${suffix}`, meeting.id, `e2e/cancel-retention-${suffix}.mp4`],
    );
    await client.query(
      `
        INSERT INTO "Transcript" (
          id, "meetingId", text, segments, provider, digest, revision,
          "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, '[]'::jsonb, 'e2e', $4, 1, NOW(), NOW())
      `,
      [
        `cancel-transcript-${suffix}`,
        meeting.id,
        "Cancellation must retain this transcript.",
        digest,
      ],
    );
    await client.query(
      `
        INSERT INTO "EnhancedNotes" (
          id, "meetingId", "contentMd", "summaryMd", "actionItems", provider,
          template, status, "sourceRevision", "sourceDigest", "updatedAt"
        )
        VALUES (
          $1, $2, '# Retained notes', '- Retained after cancellation.',
          '[]'::jsonb, 'e2e', 'general', 'done'::"EnhancedNotesStatus", 1, $3, NOW()
        )
      `,
      [`cancel-enhanced-${suffix}`, meeting.id, digest],
    );
    await client.query(
      `
        INSERT INTO "MeetingNote" (id, "meetingId", "userId", "contentMd", "updatedAt")
        VALUES ($1, $2, $3, 'Retained organizer note.', NOW())
      `,
      [`cancel-note-${suffix}`, meeting.id, meeting.organizerId],
    );
    await client.query(
      `
        INSERT INTO "ActionItem" (id, "meetingId", text, "normalizedText", source)
        VALUES ($1, $2, 'Retain this action item', $3, 'ai'::"ActionItemSource")
      `,
      [`cancel-action-${suffix}`, meeting.id, `retain this action item ${suffix}`],
    );
    await client.query("COMMIT");

    return {
      id: meeting.id,
      scheduledAt: meeting.scheduledAt,
      scheduledTimeZone: meeting.scheduledTimeZone,
      slug: meeting.slug,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

async function readRetentionSnapshot(meetingId: string) {
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });

  await client.connect();

  try {
    const result = await client.query<RetentionSnapshot>(
      `
        SELECT m."cancelledAt",
               (SELECT COUNT(*)::text FROM "MeetingInvite" WHERE "meetingId" = m.id)
                 AS "inviteCount",
               (SELECT COUNT(*)::text FROM "Recording" WHERE "meetingId" = m.id)
                 AS "recordingCount",
               (SELECT COUNT(*)::text FROM "Transcript" WHERE "meetingId" = m.id)
                 AS "transcriptCount",
               (SELECT COUNT(*)::text FROM "EnhancedNotes" WHERE "meetingId" = m.id)
                 AS "enhancedNotesCount",
               (SELECT COUNT(*)::text FROM "MeetingNote" WHERE "meetingId" = m.id)
                 AS "meetingNoteCount",
               (SELECT COUNT(*)::text FROM "ActionItem" WHERE "meetingId" = m.id)
                 AS "actionItemCount"
        FROM "Meeting" m
        WHERE m.id = $1
      `,
      [meetingId],
    );

    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

async function createNonCancellableMeetings(
  organizerEmail: string,
): Promise<NonCancellableMeetingFixtures> {
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  const suffix = randomUUID();
  const instantTitle = `Instant no-cancel ${suffix}`;
  const startedTitle = `Started no-cancel ${suffix}`;

  await client.connect();

  try {
    const organizer = await client.query<{ id: string }>(
      'SELECT id FROM "User" WHERE email = $1',
      [organizerEmail],
    );
    const organizerId = organizer.rows[0]?.id;

    if (!organizerId) {
      throw new Error(`Organizer ${organizerEmail} was not persisted.`);
    }

    await client.query(
      `
        INSERT INTO "Meeting" (
          id, slug, title, "organizerId", "scheduledAt", "durationMinutes",
          "notesTemplate", "createdAt"
        )
        VALUES
          ($1, $2, $3, $4, NULL, 30, 'general', NOW()),
          ($5, $6, $7, $4, NOW() - INTERVAL '5 minutes', 30, 'general', NOW())
      `,
      [
        `instant-no-cancel-${suffix}`,
        `instant-no-cancel-${suffix}`,
        instantTitle,
        organizerId,
        `started-no-cancel-${suffix}`,
        `started-no-cancel-${suffix}`,
        startedTitle,
      ],
    );

    return { instantTitle, startedTitle };
  } finally {
    await client.end();
  }
}

function formatDateTimeLocal(value: Date) {
  const pad = (part: number) => part.toString().padStart(2, "0");

  return [
    value.getFullYear(),
    pad(value.getMonth() + 1),
    pad(value.getDate()),
  ].join("-") + `T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

function unfoldIcs(value: string) {
  return value.replace(/\r?\n[ \t]/g, "");
}

function formatIcsUtc(value: Date) {
  return value
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

async function screenshot(page: Page, name: string) {
  await page.screenshot({
    fullPage: true,
    path: path.join(artifactsDir, name),
  });
}

async function clearMailpit(api: APIRequestContext) {
  const response = await api.delete(`${mailpitApiUrl}/messages`);
  expect(response.ok(), "Mailpit mailbox should be cleared before the test").toBeTruthy();
}

async function fetchMessages(api: APIRequestContext, title: string) {
  const response = await api.get(`${mailpitApiUrl}/messages`);
  expect(response.ok(), "Mailpit messages API should respond").toBeTruthy();

  const body = (await response.json()) as MailpitMessagesResponse;

  return body.messages.filter((message) => message.Subject.includes(title));
}

async function waitForMessages(
  api: APIRequestContext,
  title: string,
  predicate: (message: MailpitMessageSummary) => boolean,
  count: number,
) {
  await expect
    .poll(
      async () => {
        const messages = await fetchMessages(api, title);
        return messages.filter(predicate).length;
      },
      { intervals: [500, 1000, 2000], timeout: 30_000 },
    )
    .toBe(count);

  const messages = await fetchMessages(api, title);
  return messages.filter(predicate);
}

async function fetchMessageDetail(api: APIRequestContext, id: string) {
  const response = await api.get(`${mailpitApiUrl}/message/${encodeURIComponent(id)}`);
  expect(response.ok(), `Mailpit message ${id} should be readable`).toBeTruthy();

  return (await response.json()) as MailpitMessageDetail;
}

async function downloadAttachment(
  api: APIRequestContext,
  messageId: string,
  partId: string,
) {
  const response = await api.get(
    `${mailpitApiUrl}/message/${encodeURIComponent(messageId)}/part/${encodeURIComponent(partId)}`,
  );
  expect(response.ok(), `Mailpit attachment ${partId} should be downloadable`).toBeTruthy();

  return response.text();
}

async function expectCalendarAttachment({
  api,
  expectedMethod,
  expectedStart,
  message,
  participants,
}: {
  api: APIRequestContext;
  expectedMethod: "REQUEST" | "CANCEL";
  expectedStart: string;
  message: MailpitMessageSummary;
  participants: string[];
}) {
  const detail = await fetchMessageDetail(api, message.ID);
  const attachment = detail.Attachments?.find((item) =>
    item.FileName.endsWith(".ics"),
  );

  expect(detail.Subject).toContain(message.Subject);
  expect(attachment, "message should include a calendar attachment").toBeTruthy();
  if (!attachment) {
    throw new Error(`No ICS attachment found for message ${message.ID}`);
  }

  expect(attachment.ContentType).toContain("text/calendar");
  expect(attachment.Size).toBeGreaterThan(0);

  const ics = unfoldIcs(
    await downloadAttachment(api, message.ID, attachment.PartID),
  );

  expect(ics).toContain(`METHOD:${expectedMethod}`);
  expect(ics).toMatch(/(?:^|\r?\n)UID:[^\r\n]+/);
  expect(ics).toMatch(
    new RegExp(`(?:^|\\r?\\n)DTSTART:${escapeRegex(expectedStart)}(?:\\r?\\n|$)`),
  );
  expect(ics).toMatch(
    new RegExp(
      `(?:^|\\r?\\n)URL;VALUE=URI:${escapeRegex(`${baseUrl}/m/`)}[A-Za-z0-9_-]+`,
    ),
  );

  for (const participant of participants) {
    expect(ics).toMatch(
      new RegExp(`(?:^|\\r?\\n)ATTENDEE[^\\r\\n]*mailto:${escapeRegex(participant)}`),
    );
  }

  if (expectedMethod === "CANCEL") {
    expect(ics).toContain("STATUS:CANCELLED");
  }
}

test("schedules participant invites and sends cancellation ICS emails", async ({
  browser,
  context,
  page,
  request,
}) => {
  await clearMailpit(request);

  const title = `E2E Invite Meeting ${Date.now()}`;
  const participants = ["alice@example.com", "bob@example.com"];
  const scheduledAt = new Date(Date.now() + 60 * 60_000);

  await page.goto("/login");
  await page.getByLabel("Name").fill("Scheduler");
  await page.getByLabel("Email").fill("scheduler@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);

  await page.getByRole("button", { name: "Schedule" }).first().click();
  await expect(page.getByRole("heading", { name: "Schedule a meeting" })).toBeVisible();
  await page.getByLabel("Meeting title").fill(title);
  await page.getByLabel("Date & time").fill(formatDateTimeLocal(scheduledAt));
  const expectedScheduledInstant = await page
    .getByLabel("Date & time")
    .evaluate((element) => new Date((element as HTMLInputElement).value).toISOString());
  const expectedScheduledTimeZone = await page.evaluate(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  expect(expectedScheduledTimeZone).toBe("Pacific/Honolulu");
  await page.getByLabel("Duration").fill("45");
  await page.getByLabel("Invitees").fill(participants.join(", "));
  await page.getByRole("button", { name: "Schedule meeting" }).click();
  await expect(page).toHaveURL(/\/meetings\?scheduled=[A-Za-z0-9_-]+$/);
  await expect(page.getByTestId("schedule-confirmation")).toContainText(title);
  await expect(page.getByTestId("schedule-confirmation")).toContainText("Invitations queued");

  const retentionFixture = await createRetentionArtifacts(title);
  expect(retentionFixture.scheduledAt.toISOString()).toBe(expectedScheduledInstant);
  expect(retentionFixture.scheduledTimeZone).toBe(expectedScheduledTimeZone);
  const expectedIcsStart = formatIcsUtc(retentionFixture.scheduledAt);
  const nonCancellableMeetings = await createNonCancellableMeetings(
    "scheduler@example.com",
  );

  await page.goto("/meetings");
  await page.getByRole("tab", { name: /Upcoming/ }).click();

  const meetingRow = page.locator("article").filter({ hasText: title }).first();
  await expect(meetingRow).toBeVisible();
  await expect(meetingRow).toContainText("45 min");
  await expect(meetingRow).toContainText("2");
  await expect(meetingRow).toContainText("participants");
  await expect(meetingRow.getByRole("link", { name: "Join" })).toBeVisible();
  await expect(meetingRow.getByRole("button", { name: "Copy link" })).toBeVisible();

  for (const nonCancellableTitle of [
    nonCancellableMeetings.instantTitle,
    nonCancellableMeetings.startedTitle,
  ]) {
    const nonCancellableRow = page
      .locator("article")
      .filter({ hasText: nonCancellableTitle })
      .first();
    await expect(nonCancellableRow).toBeVisible();
    await nonCancellableRow.getByRole("button", { name: "Details" }).click();
    await expect(
      nonCancellableRow.getByRole("button", { name: `Cancel ${nonCancellableTitle}` }),
    ).toHaveCount(0);
  }

  await screenshot(page, "invites-dashboard-upcoming.png");

  const inviteMessages = await waitForMessages(
    request,
    title,
    (message) => message.Subject.startsWith("Invitation:"),
    2,
  );
  expect(inviteMessages.map((message) => message.To[0]?.Address).sort()).toEqual(
    [...participants].sort(),
  );

  for (const message of inviteMessages) {
    expect(message.Subject).toContain(title);
    await expectCalendarAttachment({
      api: request,
      expectedMethod: "REQUEST",
      expectedStart: expectedIcsStart,
      message,
      participants,
    });
  }

  const inviteeContext = await browser.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
  });
  const inviteePage = await inviteeContext.newPage();

  try {
    await inviteePage.goto("/login");
    await inviteePage.getByLabel("Name").fill("Alice Invitee");
    await inviteePage.getByLabel("Email").fill(participants[0]);
    await inviteePage.getByRole("button", { name: "Continue" }).click();
    await expect(inviteePage).toHaveURL(`${baseUrl}/`);
    await inviteePage.goto("/meetings");
    await inviteePage.waitForLoadState("networkidle");
    const inviteeUpcomingTab = inviteePage.getByRole("tab", { name: /Upcoming/ });
    await inviteeUpcomingTab.click();
    await expect(inviteeUpcomingTab).toHaveAttribute("aria-selected", "true");

    const inviteeMeetingRow = inviteePage
      .locator("article")
      .filter({ hasText: title })
      .first();
    await expect(inviteeMeetingRow).toBeVisible();
    await inviteeMeetingRow.getByRole("button", { name: "Details" }).click();
    await expect(inviteeMeetingRow.getByLabel("Add participants")).toHaveCount(0);
    await expect(
      inviteeMeetingRow.getByRole("button", { name: `Cancel ${title}` }),
    ).toHaveCount(0);
  } finally {
    await inviteeContext.close();
  }

  await meetingRow.getByRole("button", { name: "Details" }).click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await meetingRow.getByRole("button", { name: `Cancel ${title}` }).click();
  await expect(meetingRow).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await meetingRow.getByRole("button", { name: `Cancel ${title}` }).click();

  const cancellationMessages = await waitForMessages(
    request,
    title,
    (message) => message.Subject.startsWith("Canceled:"),
    2,
  );
  expect(cancellationMessages.map((message) => message.To[0]?.Address).sort()).toEqual(
    [...participants].sort(),
  );

  for (const message of cancellationMessages) {
    await expectCalendarAttachment({
      api: request,
      expectedMethod: "CANCEL",
      expectedStart: expectedIcsStart,
      message,
      participants,
    });
  }

  await page.goto("/meetings");
  const refreshedUpcomingTab = page.getByRole("tab", { name: /Upcoming/ });
  await expect(async () => {
    await refreshedUpcomingTab.click();
    await expect(refreshedUpcomingTab).toHaveAttribute("aria-selected", "true");
  }).toPass();
  await expect(page.locator("article").filter({ hasText: title })).toHaveCount(0);

  const retained = await readRetentionSnapshot(retentionFixture.id);
  expect(retained).not.toBeNull();
  expect(retained?.cancelledAt).toBeInstanceOf(Date);
  expect(retained).toMatchObject({
    actionItemCount: "1",
    enhancedNotesCount: "1",
    inviteCount: "2",
    meetingNoteCount: "1",
    recordingCount: "1",
    transcriptCount: "1",
  });

  await page.getByRole("tab", { name: /Past/ }).click();
  const canceledRow = page.locator("article").filter({ hasText: title }).first();
  await expect(canceledRow).toContainText("Canceled");
  await expect(canceledRow.getByRole("link", { name: "View retained notes" })).toBeVisible();
  await expect(canceledRow.getByRole("button", { name: `Cancel ${title}` })).toHaveCount(0);

  await page.goto(`/m/${retentionFixture.slug}`);
  await expect(page).toHaveURL(`${baseUrl}/m/${retentionFixture.slug}/notes`);
  await expect(page.getByTestId("meeting-call-embed")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  const outsiderContext = await browser.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
  });
  const outsiderPage = await outsiderContext.newPage();

  try {
    await outsiderPage.goto("/login");
    await outsiderPage.getByLabel("Name").fill("Link-only user");
    await outsiderPage.getByLabel("Email").fill(`link-only-${Date.now()}@example.com`);
    await outsiderPage.getByRole("button", { name: "Continue" }).click();
    await expect(outsiderPage).toHaveURL(`${baseUrl}/`);
    await outsiderPage.goto(`/m/${retentionFixture.slug}`);
    await expect(outsiderPage).toHaveURL(`${baseUrl}/meetings`);
    await expect(outsiderPage.getByTestId("meeting-call-embed")).toHaveCount(0);
  } finally {
    await outsiderContext.close();
  }

  const mailpitPage = await context.newPage();
  await mailpitPage.goto(mailpitUiUrl);
  await expect(mailpitPage.getByText(title).first()).toBeVisible({
    timeout: 15_000,
  });
  await screenshot(mailpitPage, "invites-mailpit-inbox.png");
  await mailpitPage.close();
});
