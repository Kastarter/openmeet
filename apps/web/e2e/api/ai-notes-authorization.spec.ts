import { randomUUID } from "node:crypto";
import path from "node:path";
import {
  expect,
  request as playwrightRequest,
  test,
  type APIResponse,
} from "@playwright/test";
import dotenv from "dotenv";
import { Client } from "pg";
import {
  baseUrl,
  createFeatureFixture,
  type FeatureFixture,
} from "../features/fixtures";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "../../lib/session";

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

test.setTimeout(120_000);

const PRIVATE_ROUGH_NOTES_MARKER =
  "INVITEE PRIVATE ROUGH NOTES MUST NEVER ENTER SHARED AI NOTES";

interface TestUser {
  userEmail: string;
  userId: string;
  userName: string;
}

function requiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required for AI notes authorization e2e tests.`);
  }

  return value;
}

async function dbClient() {
  const client = new Client({
    connectionString: requiredEnv("DATABASE_URL"),
  });

  await client.connect();
  return client;
}

async function createInvitedParticipant(
  fixture: FeatureFixture,
): Promise<TestUser> {
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const user = {
    userEmail: `ai-notes-invitee-${suffix}@example.com`,
    userId: `ai_notes_invitee_${suffix.replace(/-/g, "_")}`,
    userName: "AI Notes Invitee",
  };
  const client = await dbClient();

  try {
    await client.query("BEGIN");
    await client.query(
      `
        INSERT INTO "User" (
          id,
          email,
          name,
          "defaultNotesTemplate",
          "personalRoomSlug",
          "recordingDefaultEnabled",
          "aiNotesDefaultEnabled",
          "preferredLanguage"
        )
        VALUES ($1, $2, $3, 'general', $4, true, true, 'en')
      `,
      [user.userId, user.userEmail, user.userName, `invitee-room-${suffix}`],
    );

    // A real invitee who signs in gets a workspace membership; without one the
    // portal pages (the calendar directory on /meetings) refuse the session.
    await client.query(
      `
        INSERT INTO "Membership" (id, "organizationId", "userId", role, "updatedAt")
        SELECT $1, id, $2, 'member', now()
        FROM "Organization"
        ORDER BY "createdAt" ASC
        LIMIT 1
      `,
      [`ai_notes_member_${randomUUID().replace(/-/g, "_")}`, user.userId],
    );

    for (const meeting of [fixture.meetings.ready, fixture.meetings.failed]) {
      await client.query(
        `
          INSERT INTO "MeetingInvite" (id, "meetingId", email, name, status, token)
          VALUES ($1, $2, $3, $4, 'accepted', $5)
        `,
        [
          `ai_notes_invite_${randomUUID().replace(/-/g, "_")}`,
          meeting.id,
          user.userEmail,
          user.userName,
          randomUUID(),
        ],
      );
    }

    await client.query(
      `
        INSERT INTO "MeetingNote" (
          id,
          "meetingId",
          "userId",
          "contentMd",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5)
      `,
      [
        `ai_notes_private_${randomUUID().replace(/-/g, "_")}`,
        fixture.meetings.ready.id,
        user.userId,
        PRIVATE_ROUGH_NOTES_MARKER,
        new Date(),
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }

  return user;
}

async function createOutsideUser(): Promise<TestUser> {
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const user = {
    userEmail: `ai-notes-outsider-${suffix}@example.com`,
    userId: `ai_notes_outsider_${suffix.replace(/-/g, "_")}`,
    userName: "AI Notes Outsider",
  };
  const client = await dbClient();

  try {
    await client.query(
      `
        INSERT INTO "User" (
          id,
          email,
          name,
          "defaultNotesTemplate",
          "personalRoomSlug",
          "recordingDefaultEnabled",
          "aiNotesDefaultEnabled",
          "preferredLanguage"
        )
        VALUES ($1, $2, $3, 'general', $4, true, true, 'en')
      `,
      [user.userId, user.userEmail, user.userName, `outsider-room-${suffix}`],
    );
  } finally {
    await client.end();
  }

  return user;
}

async function createApiContext(user: TestUser) {
  const token = await signSessionToken({
    email: user.userEmail,
    name: user.userName,
    userId: user.userId,
  });

  return playwrightRequest.newContext({
    baseURL: baseUrl,
    extraHTTPHeaders: {
      Cookie: `${SESSION_COOKIE_NAME}=${token}`,
    },
    ignoreHTTPSErrors: true,
  });
}

async function readSharedAiState(meetingId: string) {
  const client = await dbClient();

  try {
    const result = await client.query<{
      actionItems: string;
      contentMd: string;
      notesTemplate: string;
      status: string;
      summaryMd: string;
      template: string;
      updatedAt: string;
    }>(
      `
        SELECT
          e."actionItems"::text AS "actionItems",
          e."contentMd" AS "contentMd",
          m."notesTemplate" AS "notesTemplate",
          e.status::text AS status,
          e."summaryMd" AS "summaryMd",
          e.template,
          e."updatedAt"::text AS "updatedAt"
        FROM "Meeting" m
        JOIN "EnhancedNotes" e ON e."meetingId" = m.id
        WHERE m.id = $1
      `,
      [meetingId],
    );

    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

async function expectNotFound(response: APIResponse) {
  expect(response.status()).toBe(404);
  expect(await response.json()).toMatchObject({ error: "Meeting not found" });
}

async function expectForbidden(response: APIResponse) {
  expect(response.status()).toBe(403);
  expect(await response.json()).toMatchObject({ error: "Forbidden" });
}

test("recording ingest credentials cannot read or mutate AI state", async () => {
  const fixture = await createFeatureFixture("ai-notes-machine-auth");
  const api = await playwrightRequest.newContext({
    baseURL: baseUrl,
    extraHTTPHeaders: {
      Authorization: `Bearer ${
        process.env.RECORDINGS_INGEST_SECRET ?? "recording-ingest-secret-probe"
      }`,
    },
    ignoreHTTPSErrors: true,
  });
  const processPath = `/api/meetings/${fixture.meetings.ready.id}/process`;

  try {
    for (const response of [
      await api.get(processPath),
      await api.post(processPath, { data: { template: "standup" } }),
      await api.patch(processPath, { data: { template: "standup" } }),
    ]) {
      expect(response.status()).toBe(401);
      expect(await response.json()).toMatchObject({ error: "Unauthorized" });
    }
  } finally {
    await api.dispose();
  }
});

test("invitees can read shared AI notes but cannot mutate or generate them from private rough notes", async ({
  browser,
}) => {
  const fixture = await createFeatureFixture("ai-notes-organizer-auth");
  const invitee = await createInvitedParticipant(fixture);
  const api = await createApiContext(invitee);
  const meeting = fixture.meetings.ready;

  try {
    const readable = await api.get(`/api/meetings/${meeting.id}/process`);
    expect(readable.status()).toBe(200);
    const readableBody = (await readable.json()) as {
      enhancedNotes: { contentMd: string } | null;
    };
    expect(readableBody.enhancedNotes?.contentMd).toContain(
      "Fiduciary launch marker belongs to AI notes",
    );

    const before = await readSharedAiState(meeting.id);
    expect(before).not.toBeNull();
    expect(before?.contentMd).not.toContain(PRIVATE_ROUGH_NOTES_MARKER);

    await expectForbidden(
      await api.post(`/api/meetings/${meeting.id}/process`, {
        data: { template: "standup" },
      }),
    );
    await expectForbidden(
      await api.patch(`/api/meetings/${meeting.id}/process`, {
        data: { template: "standup" },
      }),
    );

    const after = await readSharedAiState(meeting.id);
    expect(after).toEqual(before);
    expect(after?.contentMd).not.toContain(PRIVATE_ROUGH_NOTES_MARKER);

    const sessionToken = await signSessionToken({
      email: invitee.userEmail,
      name: invitee.userName,
      userId: invitee.userId,
    });
    const browserContext = await browser.newContext({
      baseURL: baseUrl,
      ignoreHTTPSErrors: true,
    });

    try {
      await browserContext.addCookies([
        {
          httpOnly: true,
          name: SESSION_COOKIE_NAME,
          sameSite: "Lax",
          secure: new URL(baseUrl).protocol === "https:",
          url: baseUrl,
          value: sessionToken,
        },
      ]);
      const page = await browserContext.newPage();

      await page.goto(`/m/${meeting.slug}/notes`);
      // While the page streams in, Next keeps the incoming copy in a hidden
      // template for a moment, so match the copy on screen.
      await expect(
        page.getByText("Fiduciary launch marker belongs to AI notes").filter({ visible: true }),
      ).toBeVisible();
      await expect(page.getByTestId("ai-notes-read-only")).toBeVisible();
      await expect(page.getByRole("button", { exact: true, name: "Edit" })).toHaveCount(0);
      await expect(page.getByRole("button", { exact: true, name: "Regenerate" })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Notes template" })).toHaveCount(0);

      // Ended meetings live under the Past tab, and Retry AI notes is in the
      // row's More menu, where an invitee sees it disabled.
      await page.goto("/meetings");
      await page.getByRole("tab", { name: "Past" }).click();
      await expect(page.getByText(fixture.meetings.failed.title)).toBeVisible();
      await page
        .getByRole("button", { name: `More options for ${fixture.meetings.failed.title}` })
        .click();
      await expect(page.getByRole("menuitem", { name: "Retry AI notes" })).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    } finally {
      await browserContext.close();
    }
  } finally {
    await api.dispose();
  }
});

test("signed-in outsiders cannot open notes, regenerate notes, or chat with a meeting", async ({
  browser,
}) => {
  const fixture = await createFeatureFixture("ai-notes-outsider-auth");
  const outsider = await createOutsideUser();
  const api = await createApiContext(outsider);
  const meeting = fixture.meetings.ready;

  try {
    const before = await readSharedAiState(meeting.id);

    await expectForbidden(
      await api.post(`/api/meetings/${meeting.id}/process`, {
        data: { template: "standup" },
      }),
    );
    // Meeting AI answers 404, not 403, so the response does not confirm the meeting exists.
    await expectNotFound(
      await api.post(`/api/meetings/${meeting.id}/chat`, {
        data: {
          messages: [{ content: "Summarize this meeting.", role: "user" }],
        },
      }),
    );

    expect(await readSharedAiState(meeting.id)).toEqual(before);

    const sessionToken = await signSessionToken({
      email: outsider.userEmail,
      name: outsider.userName,
      userId: outsider.userId,
    });
    const browserContext = await browser.newContext({
      baseURL: baseUrl,
      ignoreHTTPSErrors: true,
    });

    try {
      await browserContext.addCookies([
        {
          httpOnly: true,
          name: SESSION_COOKIE_NAME,
          sameSite: "Lax",
          secure: new URL(baseUrl).protocol === "https:",
          url: baseUrl,
          value: sessionToken,
        },
      ]);
      const page = await browserContext.newPage();
      const notesPath = `/m/${meeting.slug}/notes`;
      const response = await page.goto(notesPath);

      expect(response, "notes navigation should return an HTTP response").not.toBeNull();
      await expect(page).toHaveURL(new URL(notesPath, baseUrl).toString());
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
      await expect(
        page.getByText("Fiduciary launch marker belongs to AI notes"),
      ).toHaveCount(0);
    } finally {
      await browserContext.close();
    }
  } finally {
    await api.dispose();
  }
});
