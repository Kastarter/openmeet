#!/usr/bin/env node

import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";
import { normalizeGeneratedActionItemText } from "../lib/action-item-integrity.mjs";

const { Client } = pg;
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");

dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });
dotenv.config({
  path: path.join(portalDir, ".env.local"),
  override: false,
  quiet: true,
});

const seedOptIn = process.env.OPENMEET_SEED_DEMO?.trim().toLowerCase();

if (!["1", "true", "yes"].includes(seedOptIn ?? "")) {
  throw new Error(
    "Demo seeding is disabled. Set OPENMEET_SEED_DEMO=1 only for an intentional demo-data run.",
  );
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed demo data.");
}

const FIXTURE_NAMESPACE = "openmeet-demo-v1";
const fixtureTimeZone =
  Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const demoUsers = [
  {
    email: "jordan@example.com",
    fixtureId: `${FIXTURE_NAMESPACE}-user-jordan`,
    name: "Jordan Park",
    personalRoomSlug: "jordan-demo-room",
  },
  {
    email: "alex@example.com",
    fixtureId: `${FIXTURE_NAMESPACE}-user-alex`,
    name: "Alex Kim",
    personalRoomSlug: "alex-demo-room",
  },
  {
    email: "sam@example.com",
    fixtureId: `${FIXTURE_NAMESPACE}-user-sam`,
    name: "Sam Lee",
    personalRoomSlug: "sam-demo-room",
  },
];

const demoMeetings = [
  {
    durationMinutes: 30,
    fixtureId: `${FIXTURE_NAMESPACE}-meeting-product-sync`,
    scheduledAt: nextLocalSlot(1, 10),
    slug: "product-sync-demo",
    title: "Product Sync",
  },
  {
    durationMinutes: 45,
    fixtureId: `${FIXTURE_NAMESPACE}-meeting-ai-roadmap-review`,
    scheduledAt: nextLocalSlot(2, 14),
    slug: "ai-roadmap-review-demo",
    title: "AI Roadmap Review",
  },
];

const readyNotesMeeting = {
  actionItems: [
    {
      due: "Jul 12",
      item: "Draft onboarding redesign plan",
      owner: "Sam",
    },
    {
      due: "Jul 15",
      item: "Scope RTL support timeline",
      owner: "Alex",
    },
    {
      due: "Jul 18",
      item: "Review storage retention policy",
      owner: "Jordan",
    },
  ],
  contentMd: [
    "#### Summary",
    "The team aligned on prioritizing the onboarding redesign for Q3, with transcript speaker labels moving to GA by August. Cost review flagged a self-hosted transcription fallback as viable but secondary.",
    "",
    "#### Decisions",
    "- The onboarding redesign is the Q3 priority.",
    "- Transcript speaker labels ship to GA in August.",
    "- Recording retention is capped at 90 days by default.",
    "",
    "#### Risks",
    "- Recording storage retention needs a final policy review.",
    "- RTL support timelines need product and design confirmation.",
  ].join("\n"),
  durationMinutes: 42,
  fixtureId: `${FIXTURE_NAMESPACE}-meeting-q3-platform-roadmap`,
  scheduledAt: previousLocalSlot(0, 12),
  slug: "q3-platform-roadmap-demo",
  summaryMd: [
    "The team aligned on prioritizing the onboarding redesign for Q3, with transcript speaker labels moving to GA by August. Cost review flagged a self-hosted transcription fallback as viable but secondary. Two open risks remain around recording storage retention and RTL support timelines.",
    "",
    "- The onboarding redesign is the Q3 priority.",
    "- Transcript speaker labels ship to GA in August.",
    "- Recording retention capped at 90 days by default.",
  ].join("\n"),
  title: "Q3 Platform Roadmap Review",
  transcriptText:
    "Jordan: The onboarding redesign stays the Q3 priority. Alex: Speaker labels can reach GA by August. Sam: We should cap recording retention at ninety days by default.",
};

function id() {
  return crypto.randomUUID();
}

function cleanWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function normalizeActionItemText(value) {
  return normalizeGeneratedActionItemText(cleanWhitespace(value));
}

function nextLocalSlot(daysFromNow, hour) {
  const value = new Date();
  value.setDate(value.getDate() + daysFromNow);
  value.setHours(hour, 0, 0, 0);

  if (value.getTime() <= Date.now()) {
    value.setDate(value.getDate() + 1);
  }

  return value;
}

function previousLocalSlot(daysAgo, hour) {
  const value = new Date();
  value.setDate(value.getDate() - daysAgo);
  value.setHours(hour, 0, 0, 0);

  if (value.getTime() >= Date.now()) {
    value.setDate(value.getDate() - 1);
  }

  return value;
}

async function createUserIfMissing(client, user) {
  const inserted = await client.query(
    `
      INSERT INTO "User" (id, email, name, "personalRoomSlug")
      VALUES ($1, $2, $3, $4)
      ON CONFLICT DO NOTHING
      RETURNING id, email, name, "personalRoomSlug"
    `,
    [user.fixtureId, user.email, user.name, user.personalRoomSlug],
  );

  if (inserted.rowCount === 1) {
    return { created: true, user: inserted.rows[0] };
  }

  const existing = await client.query(
    `
      SELECT id, email, name, "personalRoomSlug"
      FROM "User"
      WHERE email = $1
      LIMIT 1
    `,
    [user.email],
  );
  const row = existing.rows[0];

  if (
    !row ||
    row.id !== user.fixtureId ||
    row.personalRoomSlug !== user.personalRoomSlug
  ) {
    throw new Error(
      `Refusing to seed ${user.email}: its fixture identity conflicts with existing data.`,
    );
  }

  return { created: false, user: row };
}

async function createInvites(client, meetingId, meetingFixtureId, invitees) {
  const created = [];

  for (const invitee of invitees) {
    const result = await client.query(
      `
        INSERT INTO "MeetingInvite" (id, "meetingId", email, name, status, token)
        VALUES ($1, $2, $3, $4, 'invited', $5)
        RETURNING email, name, status
      `,
      [
        `${meetingFixtureId}-invite-${invitee.email.split("@")[0]}`,
        meetingId,
        invitee.email,
        invitee.name,
        id(),
      ],
    );

    created.push(result.rows[0]);
  }

  return created;
}

async function createReadyNotesArtifacts(client, meeting, notes) {
  const segments = [
    {
      speaker: "Jordan",
      start: 0,
      text: "The onboarding redesign stays the Q3 priority.",
    },
    {
      speaker: "Alex",
      start: 18,
      text: "Speaker labels can reach GA by August.",
    },
    {
      speaker: "Sam",
      start: 42,
      text: "Recording retention should be capped at ninety days by default.",
    },
  ];
  const transcriptProvider = "sautech-demo";
  const transcriptDigest = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        provider: transcriptProvider,
        segments,
        text: notes.transcriptText,
      }),
      "utf8",
    )
    .digest("hex");

  await client.query(
    `
      INSERT INTO "Transcript" (id, "meetingId", text, segments, provider, digest)
      VALUES ($1, $2, $3, $4::jsonb, $5, $6)
    `,
    [
      `${meeting.fixtureId}-transcript`,
      meeting.id,
      notes.transcriptText,
      JSON.stringify(segments),
      transcriptProvider,
      transcriptDigest,
    ],
  );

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
        "sourceRevision",
        "sourceDigest",
        "updatedAt"
      )
      VALUES ($1, $2, $3, $4, $5::jsonb, 'bedrock-demo', 'standup', 'done', 1, $6, $7)
    `,
    [
      `${meeting.fixtureId}-enhanced-notes`,
      meeting.id,
      notes.contentMd,
      notes.summaryMd,
      JSON.stringify(notes.actionItems),
      transcriptDigest,
      new Date(Date.now() - 2 * 60 * 60 * 1000),
    ],
  );

  for (const [index, actionItem] of notes.actionItems.entries()) {
    const text = cleanWhitespace(actionItem.item ?? "");
    const normalizedText = normalizeActionItemText(text);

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
        VALUES ($1, $2, $3, $4, $5, $6, 'ai'::"ActionItemSource", $7, NOW())
      `,
      [
        `${meeting.fixtureId}-action-${index + 1}`,
        meeting.id,
        text,
        normalizedText,
        actionItem.owner ? cleanWhitespace(actionItem.owner).slice(0, 120) : null,
        actionItem.due ? cleanWhitespace(actionItem.due).slice(0, 120) : null,
        `ai:v1:${crypto.createHash("sha256").update(normalizedText, "utf8").digest("hex")}`,
      ],
    );
  }
}

async function createMeetingIfMissing(
  client,
  meeting,
  organizerId,
  invitees,
  artifacts,
) {
  const inserted = await client.query(
    `
      INSERT INTO "Meeting" (
        id,
        slug,
        title,
        "organizerId",
        "scheduledAt",
        "scheduledTimeZone",
        "durationMinutes"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT DO NOTHING
      RETURNING id, slug, title, "scheduledAt", "durationMinutes"
    `,
    [
      meeting.fixtureId,
      meeting.slug,
      meeting.title,
      organizerId,
      meeting.scheduledAt,
      fixtureTimeZone,
      meeting.durationMinutes,
    ],
  );

  if (inserted.rowCount === 0) {
    const existing = await client.query(
      `
        SELECT id, slug, "organizerId"
        FROM "Meeting"
        WHERE id = $1 OR slug = $2
        LIMIT 1
      `,
      [meeting.fixtureId, meeting.slug],
    );
    const row = existing.rows[0];

    if (
      !row ||
      row.id !== meeting.fixtureId ||
      row.slug !== meeting.slug ||
      row.organizerId !== organizerId
    ) {
      throw new Error(
        `Refusing to seed ${meeting.slug}: its fixture identity conflicts with existing data.`,
      );
    }

    return {
      created: false,
      fixtureId: meeting.fixtureId,
      slug: meeting.slug,
    };
  }

  const row = inserted.rows[0];
  const invites = await createInvites(
    client,
    row.id,
    meeting.fixtureId,
    invitees,
  );

  if (artifacts) {
    await createReadyNotesArtifacts(
      client,
      { fixtureId: meeting.fixtureId, id: row.id },
      artifacts,
    );
  }

  return {
    created: true,
    durationMinutes: row.durationMinutes,
    fixtureId: meeting.fixtureId,
    invites,
    scheduledAt: row.scheduledAt.toISOString(),
    slug: row.slug,
    title: row.title,
  };
}

const client = new Client({ connectionString: databaseUrl });

await client.connect();

try {
  await client.query("BEGIN");

  const userResults = [];

  for (const user of demoUsers) {
    userResults.push(await createUserIfMissing(client, user));
  }

  const [organizerResult, ...colleagueResults] = userResults;
  const colleagues = colleagueResults.map((result) => result.user);
  const meetingResults = [];

  for (const meeting of demoMeetings) {
    meetingResults.push(
      await createMeetingIfMissing(
        client,
        meeting,
        organizerResult.user.id,
        colleagues,
        null,
      ),
    );
  }

  meetingResults.push(
    await createMeetingIfMissing(
      client,
      readyNotesMeeting,
      organizerResult.user.id,
      colleagues,
      readyNotesMeeting,
    ),
  );

  await client.query("COMMIT");

  process.stdout.write(
    `${JSON.stringify(
      {
        fixtureNamespace: FIXTURE_NAMESPACE,
        meetings: meetingResults,
        users: userResults.map((result) => ({
          created: result.created,
          email: result.user.email,
          id: result.user.id,
          name: result.user.name,
        })),
      },
      null,
      2,
    )}\n`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
