import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { expect, type BrowserContext, type Page } from "@playwright/test";
import dotenv from "dotenv";
import { Client } from "pg";
import {
  createActionItemSourceHash,
  normalizeGeneratedActionItemText,
} from "../../lib/action-item-integrity.mjs";

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

export const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
export const featureViewport = { height: 900, width: 1440 };

const SESSION_COOKIE_NAME = "openmeet_session";
// Developer and Entra sign-in use Better Auth's cookie; guests and access-code
// sessions use the legacy signed cookie.
const SESSION_COOKIE_NAMES = new Set([SESSION_COOKIE_NAME, "openmeet-identity.session_token"]);

interface InsertMeetingInput {
  createdAt: Date;
  durationMinutes?: number;
  key: keyof FeatureFixture["meetings"];
  notesTemplate?: string;
  scheduledAt: Date | null;
  title: string;
}

interface InsertEnhancedNotesInput {
  actionItems: Array<{
    due?: string;
    item: string;
    owner?: string;
  }>;
  contentMd: string;
  error?: string | null;
  meetingId: string;
  provider?: string;
  status: "done" | "failed" | "pending" | "running";
  summaryMd: string;
  template?: string;
}

export interface FeatureMeetingFixture {
  id: string;
  slug: string;
  title: string;
}

export interface FeatureFixture {
  meetings: {
    failed: FeatureMeetingFixture;
    generating: FeatureMeetingFixture;
    ready: FeatureMeetingFixture;
    rough: FeatureMeetingFixture;
    upcoming: FeatureMeetingFixture;
  };
  userEmail: string;
  userId: string;
  userName: string;
}

function requiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required for feature e2e tests.`);
  }

  return value;
}

function normalizeLabel(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28) || "feature";
}

function makeId(prefix: string, suffix: string) {
  return `${prefix}_${suffix.replace(/-/g, "_")}`;
}

function cleanWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

async function syncFixtureActionItems(
  client: Client,
  meetingId: string,
  actionItems: InsertEnhancedNotesInput["actionItems"],
) {
  for (const actionItem of actionItems) {
    const text = cleanWhitespace(actionItem.item);
    const normalizedText = normalizeGeneratedActionItemText(text);

    if (!text || !normalizedText) {
      continue;
    }

    await client.query(
      `
        INSERT INTO "ActionItem" (
          id,
          "meetingId",
          text,
          "normalizedText",
          owner,
          due,
          source,
          "sourceHash",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'ai'::"ActionItemSource", $7, $8)
        ON CONFLICT ("meetingId", "normalizedText")
        DO UPDATE SET
          text = EXCLUDED.text,
          owner = EXCLUDED.owner,
          due = EXCLUDED.due,
          source = EXCLUDED.source,
          "sourceHash" = EXCLUDED."sourceHash",
          "dismissedAt" = NULL,
          "updatedAt" = EXCLUDED."updatedAt"
      `,
      [
        makeId("action_item", randomUUID()),
        meetingId,
        text,
        normalizedText,
        actionItem.owner ? cleanWhitespace(actionItem.owner) : null,
        actionItem.due ? cleanWhitespace(actionItem.due) : null,
        createActionItemSourceHash(normalizedText),
        new Date(),
      ],
    );
  }
}

export function formatDateTimeLocal(value: Date) {
  const pad = (part: number) => part.toString().padStart(2, "0");

  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(
    value.getDate(),
  )}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

export async function loginAs(
  page: Page,
  user: { userEmail: string; userName: string },
  nextPath = "/",
) {
  // /login is a chooser now, and the name-only form there makes a guest
  // scoped to one meeting. Workspace users sign in through developer sign-in
  // (OPENMEET_DEV_LOGIN=1), which reuses the user by email and adds the
  // workspace membership.
  const loginUrl = `/login/sign-in${nextPath === "/" ? "" : `?next=${encodeURIComponent(nextPath)}`}`;
  await page.goto(loginUrl);
  await page.locator("input[name=devName]:visible").first().fill(user.userName);
  await page.locator("input[name=devEmail]:visible").first().fill(user.userEmail);
  await page.getByRole("button", { name: "Sign in as developer" }).first().click();
  await expect(page).toHaveURL(new URL(nextPath, baseUrl).toString());
}

export async function expectSessionCookie(context: BrowserContext) {
  const cookies = await context.cookies(baseUrl);
  const sessionCookie = cookies.find((cookie) => SESSION_COOKIE_NAMES.has(cookie.name));

  expect(sessionCookie, "login should set a session cookie").toBeTruthy();
  expect(sessionCookie?.httpOnly, "session cookie should be HTTP-only").toBe(true);
}

export async function expectNoSessionCookie(context: BrowserContext) {
  const cookies = await context.cookies(baseUrl);

  expect(cookies.some((cookie) => SESSION_COOKIE_NAMES.has(cookie.name))).toBe(false);
}

export async function submitSettingsForm(page: Page) {
  const [response] = await Promise.all([
    page.waitForResponse((candidate) => {
      const request = candidate.request();
      return candidate.url().includes("/settings") && request.method() === "POST";
    }),
    page.getByRole("button", { name: "Save preferences" }).click(),
  ]);

  expect(response.ok(), "settings form action should complete").toBe(true);
}

export async function selectNotesTemplate(page: Page, value: string, label: string) {
  const control = page.getByLabel("Notes template").first();
  const tagName = await control.evaluate((element) => element.tagName.toLowerCase());

  if (tagName === "select") {
    await control.selectOption(value);
    return;
  }

  await control.click();
  await page.getByRole("option", { name: label }).click();
}

export async function readUserPreferences(userId: string) {
  const client = new Client({
    connectionString: requiredEnv("DATABASE_URL"),
  });

  await client.connect();

  try {
    const result = await client.query<{
      aiNotesDefaultEnabled: boolean;
      defaultNotesTemplate: string;
      preferredLanguage: string;
      recordingDefaultEnabled: boolean;
    }>(
      `
        SELECT "aiNotesDefaultEnabled",
               "defaultNotesTemplate",
               "preferredLanguage",
               "recordingDefaultEnabled"
        FROM "User"
        WHERE id = $1
      `,
      [userId],
    );

    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

// These tests insert accounts directly, bypassing the default membership
// created during an ordinary single-workspace sign-in.
export async function addFixtureMembership(client: Client, userId: string) {
  await client.query(
    `INSERT INTO "Membership" (id, "organizationId", "userId")
     VALUES ($1, 'openmeet-default-organization', $2)`,
    [randomUUID(), userId],
  );
}

export async function createFeatureFixture(label: string): Promise<FeatureFixture> {
  const safeLabel = normalizeLabel(label);
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const userId = makeId("user", suffix);
  const userName = "Feature Tester";
  const userEmail = `${safeLabel}-${suffix}@example.com`;
  const client = new Client({
    connectionString: requiredEnv("DATABASE_URL"),
  });
  const now = Date.now();

  await client.connect();

  try {
    await client.query("BEGIN");
    await client.query('DELETE FROM "User" WHERE email = $1', [userEmail]);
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
      [userId, userEmail, userName, `personal-room-${suffix}`],
    );

    await addFixtureMembership(client, userId);

    const meetings = {} as FeatureFixture["meetings"];

    async function insertMeeting(input: InsertMeetingInput) {
      const id = makeId(`meeting_${input.key}`, suffix);
      const slug = `feature-${safeLabel}-${input.key}-${suffix}`;
      const meeting = {
        id,
        slug,
        title: input.title,
      };

      await client.query(
        `
          INSERT INTO "Meeting" (
            id,
            slug,
            title,
            "organizerId",
            "scheduledAt",
            "durationMinutes",
            "notesTemplate",
            "createdAt", "organizationId"
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'openmeet-default-organization')
        `,
        [
          id,
          slug,
          input.title,
          userId,
          input.scheduledAt,
          input.durationMinutes ?? 30,
          input.notesTemplate ?? "general",
          input.createdAt,
        ],
      );

      meetings[input.key] = meeting;
      return meeting;
    }

    async function insertInvite(meetingId: string, email: string, name: string) {
      await client.query(
        `
          INSERT INTO "MeetingInvite" (id, "meetingId", email, name, status, token)
          VALUES ($1, $2, $3, $4, 'invited', $5)
        `,
        [makeId("invite", randomUUID()), meetingId, email, name, randomUUID()],
      );
    }

    async function insertRecording(meetingId: string, slug: string) {
      await client.query(
        `
          INSERT INTO "Recording" (
            id,
            "meetingId",
            "objectKey",
            "sizeBytes",
            "durationSeconds",
            "createdAt",
            status
          )
          VALUES ($1, $2, $3, 245760, 1840, $4, $5::"RecordingStatus")
        `,
        [
          makeId("recording", randomUUID()),
          meetingId,
          `feature/${slug}.mp4`,
          new Date(now - 70 * 60_000),
          "uploaded",
        ],
      );
    }

    async function insertTranscript(meetingId: string, extraLine = "") {
      const transcriptLines = [
        "Speaker 1: Review customer migration risks.",
        "Speaker 2: Confirm action owners before launch.",
        extraLine ? `Speaker 3: ${extraLine}` : "",
      ].filter(Boolean);
      const segments = [
        {
          speaker: "Jordan",
          start: 0,
          text: "Review customer migration risks.",
        },
        {
          speaker: "Alex",
          start: 18,
          text: "Confirm action owners before launch.",
        },
        ...(extraLine
          ? [
              {
                speaker: "Sautech Live",
                start: 39,
                text: extraLine,
              },
            ]
          : []),
      ];
      const text = transcriptLines.join("\n");
      const provider = "sautech";
      const digest = createHash("sha256")
        .update(JSON.stringify({ provider, segments, text }), "utf8")
        .digest("hex");

      await client.query(
        `
          INSERT INTO "Transcript" (
            id,
            "meetingId",
            text,
            segments,
            provider,
            digest,
            "createdAt"
          )
          VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7)
        `,
        [
          makeId("transcript", randomUUID()),
          meetingId,
          text,
          JSON.stringify(segments),
          provider,
          digest,
          new Date(now - 65 * 60_000),
        ],
      );
    }

    async function insertEnhancedNotes(input: InsertEnhancedNotesInput) {
      await client.query(
        `
          INSERT INTO "EnhancedNotes" (
            id,
            "meetingId",
            "contentMd",
            "summaryMd",
            "actionItems",
            provider,
            template,
            status,
            error,
            "sourceRevision",
            "sourceDigest",
            "createdAt",
            "updatedAt"
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5::jsonb,
            $6,
            $7,
            $8::"EnhancedNotesStatus",
            $9,
            COALESCE((SELECT revision FROM "Transcript" WHERE "meetingId" = $2), 0),
            COALESCE((SELECT digest FROM "Transcript" WHERE "meetingId" = $2), ''),
            $10,
            $10
          )
        `,
        [
          makeId("enhanced", randomUUID()),
          input.meetingId,
          input.contentMd,
          input.summaryMd,
          JSON.stringify(input.actionItems),
          input.provider ?? "bedrock:feature",
          input.template ?? "general",
          input.status,
          input.error ?? null,
          new Date(now - 55 * 60_000),
        ],
      );
      await syncFixtureActionItems(client, input.meetingId, input.actionItems);
    }

    async function insertRoughNote(meetingId: string) {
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
          makeId("rough_note", randomUUID()),
          meetingId,
          userId,
          "Rough follow-up notes for the feature suite. Rough phoenix marker belongs to rough notes.",
          new Date(now - 30 * 60_000),
        ],
      );
    }

    const upcoming = await insertMeeting({
      createdAt: new Date(now - 5 * 60_000),
      key: "upcoming",
      scheduledAt: new Date(now + 75 * 60_000),
      title: `Feature Next Up ${suffix}`,
    });
    await insertInvite(upcoming.id, `alex-${suffix}@example.com`, "Alex");
    await insertInvite(upcoming.id, `sam-${suffix}@example.com`, "Sam");

    const ready = await insertMeeting({
      createdAt: new Date(now - 26 * 60 * 60_000),
      durationMinutes: 45,
      key: "ready",
      notesTemplate: "general",
      scheduledAt: new Date(now - 25 * 60 * 60_000),
      title: `Feature Ready Notes ${suffix}`,
    });
    await insertRecording(ready.id, ready.slug);
    await insertTranscript(
      ready.id,
      "Sautech live payroll exception belongs only to this transcript.",
    );
    await insertEnhancedNotes({
      actionItems: [
        {
          due: "Friday",
          item: "Send migration follow-up to pilot customers.",
          owner: "Jordan",
        },
        {
          due: "Monday",
          item: "Prepare launch-readiness summary.",
          owner: "Alex",
        },
      ],
      contentMd:
        "# Launch Readiness\n\nThe feature suite checks the customer migration path and owner follow-up. Fiduciary launch marker belongs to AI notes.",
      meetingId: ready.id,
      summaryMd:
        "- Customer migration risks were reviewed.\n- Owners confirmed the launch readiness follow-up.\n- Fiduciary launch marker belongs to AI notes.",
      status: "done",
      template: "general",
    });

    const failed = await insertMeeting({
      createdAt: new Date(now - 29 * 60 * 60_000),
      key: "failed",
      scheduledAt: new Date(now - 28 * 60 * 60_000),
      title: `Feature Failed Notes ${suffix}`,
    });
    await insertRecording(failed.id, failed.slug);
    await insertEnhancedNotes({
      actionItems: [],
      contentMd: "",
      error: "Feature fixture failure",
      meetingId: failed.id,
      summaryMd: "",
      status: "failed",
    });

    const generating = await insertMeeting({
      createdAt: new Date(now - 32 * 60 * 60_000),
      key: "generating",
      scheduledAt: new Date(now - 31 * 60 * 60_000),
      title: `Feature Generating Notes ${suffix}`,
    });
    await insertRecording(generating.id, generating.slug);
    await insertTranscript(generating.id);
    await insertEnhancedNotes({
      actionItems: [],
      contentMd: "",
      meetingId: generating.id,
      summaryMd: "",
      status: "running",
    });

    const rough = await insertMeeting({
      createdAt: new Date(now - 35 * 60 * 60_000),
      key: "rough",
      scheduledAt: new Date(now - 34 * 60 * 60_000),
      title: `Feature Rough Notes ${suffix}`,
    });
    await insertRoughNote(rough.id);

    await client.query("COMMIT");

    return {
      meetings,
      userEmail,
      userId,
      userName,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}
