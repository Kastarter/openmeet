import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import dotenv from "dotenv";
import { createJiti } from "jiti";
import { Client, type QueryResultRow } from "pg";

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const ENV_KEYS = [
  "AI_NOTES_PROVIDER",
  "AWS_ACCESS_KEY_ID",
  "AWS_REGION",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_SESSION_TOKEN",
  "BEDROCK_MODEL_ID",
  "LLM_PROVIDER",
] as const;

type EnvironmentKey = (typeof ENV_KEYS)[number];
type EnvironmentSnapshot = Record<EnvironmentKey, string | undefined>;
type AiGenerationStatus =
  | "failed"
  | "queued"
  | "running"
  | "succeeded"
  | "superseded";

interface FailureRecoveryFixture {
  meetingId: string;
  slug: string;
  transcriptDigest: string;
  userEmail: string;
  userId: string;
  userName: string;
}

interface AiJobRow extends QueryResultRow {
  attempts: number;
  error: string | null;
  finishedAt: Date | null;
  id: string;
  leaseExpiresAt: Date | null;
  leaseOwner: string | null;
  runAfter: Date;
  startedAt: Date | null;
  status: AiGenerationStatus;
  transcriptDigest: string;
  transcriptRevision: number;
}

interface EnhancedNotesRow extends QueryResultRow {
  contentMd: string;
  error: string | null;
  generationId: string | null;
  generationStartedAt: Date | null;
  provider: string;
  sourceDigest: string;
  sourceRevision: number;
  status: "done" | "failed" | "pending" | "running";
  summaryMd: string;
}

type PipelineModule = typeof import("../lib/ai/pipeline");

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(12 * 60_000);

function requiredEnv(key: string) {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`${key} is required for the AI failure recovery e2e test.`);
  }

  return value;
}

function snapshotEnvironment(): EnvironmentSnapshot {
  return Object.fromEntries(
    ENV_KEYS.map((key) => [key, process.env[key]]),
  ) as EnvironmentSnapshot;
}

function restoreEnvironment(snapshot: EnvironmentSnapshot) {
  for (const key of ENV_KEYS) {
    const value = snapshot[key];

    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

function assertValidBedrockConfiguration(snapshot: EnvironmentSnapshot) {
  const requiredKeys = [
    "AWS_ACCESS_KEY_ID",
    "AWS_REGION",
    "AWS_SECRET_ACCESS_KEY",
    "BEDROCK_MODEL_ID",
  ] as const;
  const missing = requiredKeys.filter((key) => !snapshot[key]?.trim());

  expect(
    missing,
    `A real Bedrock recovery requires valid ${requiredKeys.join(", ")} values in the test environment.`,
  ).toEqual([]);
}

function selectBedrockProvider() {
  process.env.LLM_PROVIDER = "bedrock";
}

function forcePermanentBedrockConfigurationFailure() {
  selectBedrockProvider();
  delete process.env.BEDROCK_MODEL_ID;
}

async function loadPipeline(): Promise<PipelineModule> {
  // The pipeline is server-only application code. This test executes it in an
  // isolated Playwright Node worker so it can target one exact generation job.
  const jiti = createJiti(path.resolve("e2e/ai-failure-recovery.spec.ts"), {
    tsconfigPaths: path.resolve("tsconfig.json"),
    virtualModules: { "server-only": {} },
  });

  return jiti.import<PipelineModule>(path.resolve("lib/ai/pipeline.ts"));
}

async function createFixture(client: Client): Promise<FailureRecoveryFixture> {
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 12)}`;
  const safeSuffix = suffix.replace(/-/g, "_");
  const userId = `ai_failure_user_${safeSuffix}`;
  const meetingId = `ai_failure_meeting_${safeSuffix}`;
  const slug = `ai-failure-recovery-${suffix}`;
  const userName = "AI Failure Recovery Organizer";
  const userEmail = `ai-failure-recovery-${suffix}@example.com`;
  const provider = "sautech-live";
  const timestamp = new Date(Date.now() - 25 * 60_000).toISOString();
  const segments = [
    {
      speaker: userName,
      text: "We agreed to launch Project Atlas on Monday after the final access review.",
      timestamp,
    },
    {
      speaker: "Maya",
      text: "I will send the launch checklist to the team by Friday.",
      timestamp: new Date(Date.now() - 24 * 60_000).toISOString(),
    },
    {
      speaker: userName,
      text: "The only open risk is the production access approval.",
      timestamp: new Date(Date.now() - 23 * 60_000).toISOString(),
    },
  ];
  const text = segments
    .map((segment) => `${segment.speaker}: ${segment.text}`)
    .join("\n");
  const transcriptDigest = createHash("sha256")
    .update(JSON.stringify({ provider, segments, text }), "utf8")
    .digest("hex");

  await client.query("BEGIN");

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
      [userId, userEmail, userName, `ai-failure-personal-${suffix}`],
    );
    await client.query(
      `
        INSERT INTO "Meeting" (
          id,
          slug,
          title,
          "organizerId",
          "scheduledAt",
          "scheduledTimeZone",
          "durationMinutes",
          "notesTemplate",
          "createdAt", "organizationId"
        )
        VALUES ($1, $2, $3, $4, $5, 'Asia/Riyadh', 30, 'general', $6, 'openmeet-default-organization')
      `,
      [
        meetingId,
        slug,
        `AI failure recovery ${suffix}`,
        userId,
        new Date(Date.now() - 30 * 60_000),
        new Date(Date.now() - 35 * 60_000),
      ],
    );
    await client.query(
      `
        INSERT INTO "Transcript" (
          id,
          "meetingId",
          text,
          segments,
          provider,
          revision,
          digest,
          "createdAt",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4::jsonb, $5, 1, $6, $7, $7)
      `,
      [
        `ai_failure_transcript_${safeSuffix}`,
        meetingId,
        text,
        JSON.stringify(segments),
        provider,
        transcriptDigest,
        new Date(Date.now() - 22 * 60_000),
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }

  return {
    meetingId,
    slug,
    transcriptDigest,
    userEmail,
    userId,
    userName,
  };
}

async function readAiJob(client: Client, jobId: string) {
  const result = await client.query<AiJobRow>(
    `
      SELECT id,
             status::text,
             attempts,
             error,
             -- A timestamp without time zone holding UTC; node-postgres would
             -- read it in the machine's zone and the wait below would never end.
             "runAfter" AT TIME ZONE 'UTC' AS "runAfter",
             "startedAt",
             "finishedAt",
             "leaseOwner",
             "leaseExpiresAt",
             "transcriptRevision",
             "transcriptDigest"
      FROM "AiGenerationJob"
      WHERE id = $1
    `,
    [jobId],
  );

  return result.rows[0] ?? null;
}

async function readEnhancedNotes(client: Client, meetingId: string) {
  const result = await client.query<EnhancedNotesRow>(
    `
      SELECT status::text,
             error,
             provider,
             "generationId",
             "generationStartedAt",
             "sourceRevision",
             "sourceDigest",
             "summaryMd",
             "contentMd"
      FROM "EnhancedNotes"
      WHERE "meetingId" = $1
    `,
    [meetingId],
  );

  return result.rows[0] ?? null;
}

async function loginAsOrganizer(page: Page, fixture: FailureRecoveryFixture) {
  const notesPath = `/m/${fixture.slug}/notes`;

  // The name-only form on /login makes a meeting-scoped guest; the organizer
  // signs in through developer sign-in, which reuses the user by email.
  await page.goto(`/login/sign-in?next=${encodeURIComponent(notesPath)}`);
  await page.locator("input[name=devName]:visible").first().fill(fixture.userName);
  await page.locator("input[name=devEmail]:visible").first().fill(fixture.userEmail);
  await page.getByRole("button", { name: "Sign in as developer" }).first().click();
  await expect(page).toHaveURL(new URL(notesPath, baseUrl).toString());
}

async function runExactJobToSuccess({
  client,
  jobId,
  pipeline,
}: {
  client: Client;
  jobId: string;
  pipeline: PipelineModule;
}) {
  const deadline = Date.now() + 9 * 60_000;

  while (Date.now() < deadline) {
    const current = await readAiJob(client, jobId);

    if (!current) {
      throw new Error(`AI generation job ${jobId} disappeared.`);
    }

    if (current.status === "succeeded") {
      return current;
    }

    if (current.status === "failed" || current.status === "superseded") {
      throw new Error(
        `AI generation job ${jobId} ended as ${current.status}: ${current.error ?? "no error"}`,
      );
    }

    if (current.status === "queued") {
      const waitMs = Math.max(0, current.runAfter.getTime() - Date.now());

      if (waitMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(waitMs + 25, 1_000)));
        continue;
      }

      try {
        await pipeline.runAiGenerationJob(jobId);
      } catch {
        // The persisted exact-job status below is the source of truth. A
        // transient provider failure may intentionally requeue this job.
      }
      continue;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  const current = await readAiJob(client, jobId);
  throw new Error(
    `Timed out waiting for exact AI generation job ${jobId}; last status was ${current?.status ?? "missing"}.`,
  );
}

test("surfaces a terminal Bedrock failure and recovers through organizer Regenerate", async ({
  page,
}) => {
  const environment = snapshotEnvironment();
  assertValidBedrockConfiguration(environment);
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  let fixture: FailureRecoveryFixture | null = null;

  await client.connect();

  try {
    fixture = await createFixture(client);
    const pipeline = await loadPipeline();
    const failedJob = await pipeline.enqueueMeetingGeneration(fixture.meetingId, {
      notesTemplate: "general",
      preferredLanguage: "en",
      triggerKey: `e2e:ai-failure:${fixture.meetingId}`,
    });

    forcePermanentBedrockConfigurationFailure();

    try {
      await expect(pipeline.runAiGenerationJob(failedJob.id)).rejects.toThrow(
        /BEDROCK_MODEL_ID is required for the configured LLM provider/u,
      );
    } finally {
      restoreEnvironment(environment);
      selectBedrockProvider();
    }

    const terminalFailure = await readAiJob(client, failedJob.id);
    const failedNotes = await readEnhancedNotes(client, fixture.meetingId);

    expect(terminalFailure).toMatchObject({
      attempts: 1,
      id: failedJob.id,
      leaseExpiresAt: null,
      leaseOwner: null,
      status: "failed",
      transcriptDigest: fixture.transcriptDigest,
      transcriptRevision: 1,
    });
    expect(terminalFailure?.finishedAt).toBeInstanceOf(Date);
    expect(terminalFailure?.status).not.toBe("running");
    expect(terminalFailure?.error).toMatch(/BEDROCK_MODEL_ID is required/u);
    expect(failedNotes).toMatchObject({
      generationId: failedJob.id,
      generationStartedAt: null,
      provider: "pending",
      sourceDigest: fixture.transcriptDigest,
      sourceRevision: 1,
      status: "failed",
    });
    expect(failedNotes?.status).not.toBe("running");
    expect(failedNotes?.error).toMatch(/BEDROCK_MODEL_ID is required/u);

    await loginAsOrganizer(page, fixture);
    await expect(page.getByText("AI notes failed", { exact: true })).toBeVisible();
    await expect(page.getByText(/BEDROCK_MODEL_ID is required/u)).toBeVisible();

    const summarySection = page.getByRole("tabpanel", { name: "Summary" });
    const regenerateButton = summarySection.getByRole("button", {
      exact: true,
      name: "Regenerate",
    });

    await expect(regenerateButton).toBeVisible();
    await expect(regenerateButton).toBeEnabled();
    await regenerateButton.click();

    const dialog = page.getByRole("alertdialog");
    await expect(
      dialog.getByRole("heading", {
        exact: true,
        name: "Regenerate in General format?",
      }),
    ).toBeVisible();
    const regenerationResponsePromise = page.waitForResponse((response) => {
      const url = new URL(response.url());

      return (
        url.pathname === `/api/meetings/${fixture?.meetingId}/process` &&
        response.request().method() === "POST"
      );
    });

    await dialog.getByRole("button", { exact: true, name: "Regenerate" }).click();
    const regenerationResponse = await regenerationResponsePromise;
    expect(regenerationResponse.status()).toBe(202);
    const regenerationBody = (await regenerationResponse.json()) as {
      generationJobId?: string;
    };
    const recoveryJobId = regenerationBody.generationJobId;

    expect(recoveryJobId).toEqual(expect.any(String));
    expect(recoveryJobId).not.toBe(failedJob.id);

    const successfulJob = await runExactJobToSuccess({
      client,
      jobId: recoveryJobId as string,
      pipeline,
    });
    const recoveredNotes = await readEnhancedNotes(client, fixture.meetingId);

    expect(successfulJob).toMatchObject({
      leaseExpiresAt: null,
      leaseOwner: null,
      status: "succeeded",
      transcriptDigest: fixture.transcriptDigest,
      transcriptRevision: 1,
    });
    expect(successfulJob.finishedAt).toBeInstanceOf(Date);
    expect(recoveredNotes).toMatchObject({
      error: null,
      generationId: recoveryJobId,
      generationStartedAt: null,
      provider: `bedrock:${environment.BEDROCK_MODEL_ID}`,
      sourceDigest: fixture.transcriptDigest,
      sourceRevision: 1,
      status: "done",
    });
    expect(recoveredNotes?.contentMd.trim().length).toBeGreaterThan(0);
    expect(recoveredNotes?.summaryMd.trim().length).toBeGreaterThan(0);

    console.log(
      `AI_FAILURE_RECOVERY_EVIDENCE=${JSON.stringify({
        failure: {
          attempts: terminalFailure?.attempts,
          error: terminalFailure?.error,
          finishedAt: terminalFailure?.finishedAt?.toISOString(),
          jobId: failedJob.id,
          notesStatus: failedNotes?.status,
          status: terminalFailure?.status,
        },
        meeting: {
          id: fixture.meetingId,
          slug: fixture.slug,
          transcriptDigest: fixture.transcriptDigest,
        },
        recovery: {
          attempts: successfulJob.attempts,
          finishedAt: successfulJob.finishedAt?.toISOString(),
          jobId: recoveryJobId,
          notesStatus: recoveredNotes?.status,
          provider: recoveredNotes?.provider,
          status: successfulJob.status,
        },
      })}`,
    );

    await page.reload();
    await expect(page.getByText("Summary ready", { exact: true })).toBeVisible();
    await expect(page.getByText(`bedrock:${environment.BEDROCK_MODEL_ID}`)).toBeVisible();
    await expect(
      summarySection.getByRole("button", { exact: true, name: "Regenerate" }),
    ).toBeEnabled();
  } finally {
    restoreEnvironment(environment);

    if (fixture) {
      await client.query('DELETE FROM "User" WHERE id = $1', [fixture.userId]);
    }

    await client.end();
  }
});
