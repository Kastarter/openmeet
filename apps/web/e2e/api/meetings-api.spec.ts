import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { request as playwrightRequest, expect, test, type APIRequestContext } from "@playwright/test";
import dotenv from "dotenv";
import { Client, type QueryResultRow } from "pg";
import {
  addFixtureMembership,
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

const recordingsDir =
  process.env.JIBRI_RECORDINGS_DIR ??
  process.env.RECORDINGS_DIR ??
  "./infra/recordings";

test.setTimeout(300_000);

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requiredEnv(...keys: string[]) {
  const value = readEnv(...keys);

  if (!value) {
    throw new Error(`${keys.join(" or ")} is required for API e2e tests.`);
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

async function createApiContext(user: {
  userEmail: string;
  userId: string;
  userName: string;
}) {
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

async function readCaptionsFinalizeSecret() {
  const envSecret = readEnv("CAPTIONS_FINALIZE_SECRET");

  if (envSecret) {
    return envSecret;
  }

  const secretPaths = [
    path.resolve(".next", "cache", "captions-finalize-secret"),
    path.resolve("portal", ".next", "cache", "captions-finalize-secret"),
  ];
  let secret = "";

  for (const secretPath of secretPaths) {
    try {
      secret = (await readFile(secretPath, "utf8")).trim();
      break;
    } catch (error) {
      if (typeof error === "object" && error && "code" in error && error.code === "ENOENT") {
        continue;
      }

      throw error;
    }
  }

  if (!secret) {
    throw new Error(`CAPTIONS_FINALIZE_SECRET is empty or missing in ${secretPaths.join(", ")}.`);
  }

  return secret;
}

interface CaptionPublisher {
  email: string;
  id: string;
  name: string;
  sessionId: string;
}

interface CaptionTranscriptSegment {
  digest: string;
  epochId: string;
  provisional: boolean;
  publisherId: string | null;
  publisherSessionId: string | null;
  sequence: number;
  speaker: string;
  speakerId?: string;
  text: string;
  timestamp: string;
}

interface CaptionFinalizePayload {
  digest: string;
  epochId: string;
  publisherEmail: string;
  publisherId: string;
  publisherSessionId: string;
  room: string;
  segments: CaptionTranscriptSegment[];
  sequenceEnd: number;
  sequenceStart: number;
  waitForNotes: boolean;
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function publicCaptionSegment(segment: CaptionTranscriptSegment) {
  return {
    digest: segment.digest,
    epochId: segment.epochId,
    provisional: segment.provisional,
    publisherId: segment.publisherId,
    publisherSessionId: segment.publisherSessionId,
    sequence: segment.sequence,
    speaker: segment.speaker,
    ...(segment.speakerId ? { speakerId: segment.speakerId } : {}),
    text: segment.text,
    timestamp: segment.timestamp,
  };
}

function createCaptionSegment({
  epochId,
  provisional = false,
  publisher,
  sequence,
  speaker = publisher.name,
  speakerId = publisher.id,
  text,
  timestamp,
}: {
  epochId: string;
  provisional?: boolean;
  publisher: CaptionPublisher;
  sequence: number;
  speaker?: string;
  speakerId?: string;
  text: string;
  timestamp: string;
}): CaptionTranscriptSegment {
  const normalizedTimestamp = new Date(timestamp).toISOString();
  const digestInput = {
    epochId,
    provisional,
    publisherId: publisher.id,
    publisherSessionId: publisher.sessionId,
    sequence,
    speaker,
    speakerId: speakerId ?? null,
    text,
    timestamp: normalizedTimestamp,
  };

  return {
    digest: sha256(JSON.stringify(digestInput)),
    epochId,
    provisional,
    publisherId: publisher.id,
    publisherSessionId: publisher.sessionId,
    sequence,
    speaker,
    ...(speakerId ? { speakerId } : {}),
    text,
    timestamp: normalizedTimestamp,
  };
}

function createCaptionFinalizePayload({
  epochId,
  publisher,
  room,
  segments,
  sequenceEnd = segments.at(-1)?.sequence,
  sequenceStart = segments[0]?.sequence,
}: {
  epochId: string;
  publisher: CaptionPublisher;
  room: string;
  segments: CaptionTranscriptSegment[];
  sequenceEnd?: number;
  sequenceStart?: number;
}): CaptionFinalizePayload {
  if (sequenceStart === undefined || sequenceEnd === undefined) {
    throw new Error("Caption finalize test payloads require at least one segment.");
  }

  const digest = sha256(JSON.stringify({
    epochId,
    room,
    sequenceEnd,
    segments: segments.map(publicCaptionSegment),
    version: 1,
  }));

  return {
    digest,
    epochId,
    publisherEmail: publisher.email,
    publisherId: publisher.id,
    publisherSessionId: publisher.sessionId,
    room,
    segments,
    sequenceEnd,
    sequenceStart,
    waitForNotes: false,
  };
}

function captionEpochText(segments: CaptionTranscriptSegment[]) {
  return segments
    .map((segment) => `[${segment.timestamp.slice(11, 19)}] ${segment.speaker}: ${segment.text}`)
    .join("\n");
}

function canonicalCaptionTranscript(epochs: CaptionTranscriptSegment[][]) {
  return epochs
    .map((segments, index) => `--- Caption session ${index + 1} ---\n${captionEpochText(segments)}`)
    .join("\n\n");
}

async function createOutsideUser(label: string) {
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  const user = {
    userEmail: `${label}-${suffix}@example.com`,
    userId: `api_outside_${suffix.replace(/-/g, "_")}`,
    userName: "API Outsider",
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
      [user.userId, user.userEmail, user.userName, `api-outside-room-${suffix}`],
    );
    await addFixtureMembership(client, user.userId);
  } finally {
    await client.end();
  }

  return user;
}

async function queryOne<T extends QueryResultRow>(sql: string, values: unknown[]) {
  const client = await dbClient();

  try {
    const result = await client.query<T>(sql, values);
    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

async function queryRows<T extends QueryResultRow>(sql: string, values: unknown[]) {
  const client = await dbClient();

  try {
    const result = await client.query<T>(sql, values);
    return result.rows;
  } finally {
    await client.end();
  }
}

interface CaptionFinalizeState {
  enhancedNotesCount: string;
  epochCount: string;
  generationJobCount: string;
  transcriptDigest: string | null;
  transcriptId: string | null;
  transcriptProvider: string | null;
  transcriptRevision: number | null;
  transcriptSegments: CaptionTranscriptSegment[] | null;
  transcriptText: string | null;
}

interface CaptionEpochRow {
  digest: string;
  firstSequence: number;
  id: string;
  lastSequence: number;
  segments: CaptionTranscriptSegment[];
  text: string;
}

interface CaptionGenerationJobRow {
  id: string;
  status: "failed" | "queued" | "running" | "succeeded" | "superseded";
  transcriptDigest: string;
  transcriptRevision: number;
  triggerKey: string | null;
}

async function readCaptionFinalizeState(meetingId: string) {
  const state = await queryOne<CaptionFinalizeState>(
    `
      SELECT t.id AS "transcriptId",
             t.digest AS "transcriptDigest",
             t.provider AS "transcriptProvider",
             t.revision AS "transcriptRevision",
             t.segments AS "transcriptSegments",
             t.text AS "transcriptText",
             (
               SELECT COUNT(*)::text
               FROM "CaptionTranscriptEpoch"
               WHERE "meetingId" = m.id
             ) AS "epochCount",
             (
               SELECT COUNT(*)::text
               FROM "AiGenerationJob"
               WHERE "meetingId" = m.id
             ) AS "generationJobCount",
             (
               SELECT COUNT(*)::text
               FROM "EnhancedNotes"
               WHERE "meetingId" = m.id
             ) AS "enhancedNotesCount"
      FROM "Meeting" AS m
      LEFT JOIN "Transcript" AS t ON t."meetingId" = m.id
      WHERE m.id = $1
    `,
    [meetingId],
  );

  if (!state) {
    throw new Error(`Caption finalize test meeting ${meetingId} was not found.`);
  }

  return state;
}

function readCaptionEpochs(meetingId: string) {
  return queryRows<CaptionEpochRow>(
    `
      SELECT id,
             digest,
             "firstSequence",
             "lastSequence",
             segments,
             text
      FROM "CaptionTranscriptEpoch"
      WHERE "meetingId" = $1
      ORDER BY "createdAt" ASC, id ASC
    `,
    [meetingId],
  );
}

function readCaptionGenerationJobs(meetingId: string) {
  return queryRows<CaptionGenerationJobRow>(
    `
      SELECT id,
             status::text,
             "transcriptDigest",
             "transcriptRevision",
             "triggerKey"
      FROM "AiGenerationJob"
      WHERE "meetingId" = $1
      ORDER BY "createdAt" ASC, id ASC
    `,
    [meetingId],
  );
}

async function withApiContexts(
  label: string,
  callback: (args: {
    fixture: FeatureFixture;
    outsider: Awaited<ReturnType<typeof createOutsideUser>>;
    outsiderContext: APIRequestContext;
    ownerContext: APIRequestContext;
    unauthContext: APIRequestContext;
  }) => Promise<void>,
) {
  const fixture = await createFeatureFixture(label);
  const outsider = await createOutsideUser(label);
  const [ownerContext, outsiderContext, unauthContext] = await Promise.all([
    createApiContext(fixture),
    createApiContext(outsider),
    playwrightRequest.newContext({ baseURL: baseUrl, ignoreHTTPSErrors: true }),
  ]);

  try {
    await callback({
      fixture,
      outsider,
      outsiderContext,
      ownerContext,
      unauthContext,
    });
  } finally {
    await Promise.all([
      ownerContext.dispose(),
      outsiderContext.dispose(),
      unauthContext.dispose(),
    ]);
  }
}

async function expectAuthGate(
  contexts: {
    outsiderContext: APIRequestContext;
    ownerContext: APIRequestContext;
    unauthContext: APIRequestContext;
  },
  requestFactory: (context: APIRequestContext) => Promise<{
    status: () => number;
  }>,
) {
  await expect((await requestFactory(contexts.unauthContext)).status()).toBe(401);
  await expect((await requestFactory(contexts.ownerContext)).status()).toBe(200);
  await expect((await requestFactory(contexts.outsiderContext)).status()).toBe(404);
}

async function writeFakeRecording(slug: string) {
  const directory = path.join(recordingsDir, "e2e-api", slug);
  const filePath = path.join(directory, "recording.mp4");
  const bytes = Buffer.concat([
    Buffer.from("not-a-real-mp4-but-valid-for-upload-"),
    Buffer.from(slug),
    Buffer.alloc(4096, 7),
  ]);

  await mkdir(directory, { recursive: true });
  await writeFile(filePath, bytes);
}

test("auth-gates export, process, and scoped ingest APIs", async () => {
  await withApiContexts("api-auth", async ({
    fixture,
    outsiderContext,
    ownerContext,
    unauthContext,
  }) => {
    const readyId = fixture.meetings.ready.id;
    const roughId = fixture.meetings.rough.id;

    await expectAuthGate(
      { outsiderContext, ownerContext, unauthContext },
      (context) => context.get(`/api/meetings/${readyId}/export.md`),
    );
    await expectAuthGate(
      { outsiderContext, ownerContext, unauthContext },
      (context) => context.get(`/api/meetings/${readyId}/process`),
    );
    await expectAuthGate(
      { outsiderContext, ownerContext, unauthContext },
      (context) => context.post("/api/recordings/ingest", { data: { meetingId: roughId } }),
    );
  });
});

test("organizer ends a meeting and room-link holders observe ended status", async () => {
  await withApiContexts("api-end-meeting", async ({
    fixture,
    outsider,
    outsiderContext,
    ownerContext,
    unauthContext,
  }) => {
    const meeting = fixture.meetings.rough;
    const statusPath = `/api/meetings/${meeting.id}/status?slug=${encodeURIComponent(meeting.slug)}`;

    expect((await unauthContext.get(statusPath)).status()).toBe(401);
    expect(
      (
        await outsiderContext.get(
          `/api/meetings/${meeting.id}/status?slug=not-${encodeURIComponent(meeting.slug)}`,
        )
      ).status(),
    ).toBe(404);

    const initialStatus = await outsiderContext.get(statusPath);
    expect(initialStatus.status()).toBe(200);
    // Status also carries the call generation (personal rooms reset by it).
    expect(await initialStatus.json()).toEqual({ callGeneration: 0, endedAt: null });

    await queryOne<{ id: string }>(
      `
        INSERT INTO "MeetingInvite" (id, "meetingId", email, name, status, token)
        VALUES ($1, $2, $3, $4, 'invited', $5)
        RETURNING id
      `,
      [
        `end_meeting_invite_${randomUUID()}`,
        meeting.id,
        outsider.userEmail,
        outsider.userName,
        randomUUID(),
      ],
    );

    const inviteeEnd = await outsiderContext.post(
      `/api/meetings/${meeting.id}/end`,
    );
    expect(inviteeEnd.status()).toBe(403);

    const ownerEnd = await ownerContext.post(`/api/meetings/${meeting.id}/end`);
    expect(ownerEnd.status()).toBe(200);
    const ownerEndBody = (await ownerEnd.json()) as { endedAt: string };
    expect(new Date(ownerEndBody.endedAt).toISOString()).toBe(ownerEndBody.endedAt);

    const repeatedEnd = await ownerContext.post(`/api/meetings/${meeting.id}/end`);
    expect(repeatedEnd.status()).toBe(200);
    expect(await repeatedEnd.json()).toEqual(ownerEndBody);

    const endedStatus = await outsiderContext.get(statusPath);
    expect(endedStatus.status()).toBe(200);
    expect(await endedStatus.json()).toEqual({ callGeneration: 0, endedAt: ownerEndBody.endedAt });

    const endedRow = await queryOne<{ endedAt: Date }>(
      'SELECT "endedAt" FROM "Meeting" WHERE id = $1',
      [meeting.id],
    );
    expect(endedRow?.endedAt.toISOString()).toBe(ownerEndBody.endedAt);
  });
});

test("search returns scoped content matches with highlighted snippets", async () => {
  await withApiContexts("api-search", async ({
    fixture,
    outsiderContext,
    ownerContext,
    unauthContext,
  }) => {
    const unauthSearch = await unauthContext.get("/api/search?q=payroll%20exception");
    expect(unauthSearch.status()).toBe(401);

    const titleSearch = await ownerContext.get(
      `/api/search?q=${encodeURIComponent(fixture.meetings.ready.title)}`,
    );
    expect(titleSearch.status()).toBe(200);
    const titleBody = (await titleSearch.json()) as {
      results: Array<{ field: string; slug: string }>;
    };
    expect(titleBody.results[0]).toMatchObject({
      field: "title",
      slug: fixture.meetings.ready.slug,
    });

    const transcriptSearch = await ownerContext.get("/api/search?q=payroll%20exception");
    expect(transcriptSearch.status()).toBe(200);
    const transcriptBody = (await transcriptSearch.json()) as {
      results: Array<{
        field: string;
        slug: string;
        snippet: Array<{ highlighted: boolean; text: string }>;
        title: string;
      }>;
    };
    expect(transcriptBody.results).toHaveLength(1);
    expect(transcriptBody.results[0]).toMatchObject({
      field: "transcript",
      slug: fixture.meetings.ready.slug,
      title: fixture.meetings.ready.title,
    });
    expect(
      transcriptBody.results[0].snippet
        .filter((segment) => segment.highlighted)
        .map((segment) => segment.text)
        .join(" "),
    ).toMatch(/payroll exception/i);

    const notesSearch = await ownerContext.get("/api/search?q=fiduciary%20launch%20marker");
    expect(notesSearch.status()).toBe(200);
    const notesBody = (await notesSearch.json()) as {
      results: Array<{ field: string; slug: string }>;
    };
    expect(notesBody.results[0]).toMatchObject({
      field: "notes",
      slug: fixture.meetings.ready.slug,
    });

    const outsiderSearch = await outsiderContext.get("/api/search?q=payroll%20exception");
    expect(outsiderSearch.status()).toBe(200);
    const outsiderBody = (await outsiderSearch.json()) as { results: unknown[] };
    expect(outsiderBody.results).toEqual([]);
  });
});

test("caption finalization serializes with meeting cancellation", async () => {
  const fixture = await createFeatureFixture("api-caption-cancel-race");
  const unauthContext = await playwrightRequest.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
  });
  const client = await dbClient();
  let transactionOpen = false;

  try {
    const meeting = fixture.meetings.upcoming;
    const publisher: CaptionPublisher = {
      email: fixture.userEmail,
      id: fixture.userId,
      name: fixture.userName,
      sessionId: `caption-cancel-race-${randomUUID()}`,
    };
    const epochId = `caption-cancel-race-${randomUUID()}`;
    const segments = [
      createCaptionSegment({
        epochId,
        publisher,
        sequence: 1,
        text: "Cancellation must serialize before caption persistence.",
        timestamp: new Date().toISOString(),
      }),
    ];
    const payload = createCaptionFinalizePayload({
      epochId,
      publisher,
      room: meeting.slug,
      segments,
    });
    const finalizeSecret = await readCaptionsFinalizeSecret();

    // Warm compilation before the lock timing assertion.
    const warmup = await unauthContext.post("/api/captions/finalize", {
      data: payload,
    });
    expect(warmup.status()).toBe(401);

    await client.query("BEGIN");
    transactionOpen = true;
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))::text",
      [`meeting-lifecycle:${meeting.id}`],
    );
    await client.query(
      'UPDATE "Meeting" SET "cancelledAt" = CURRENT_TIMESTAMP WHERE id = $1',
      [meeting.id],
    );

    let finalizeResolved = false;
    const finalizePromise = unauthContext
      .post("/api/captions/finalize", {
        data: payload,
        headers: {
          Authorization: `Bearer ${finalizeSecret}`,
        },
      })
      .then((response) => {
        finalizeResolved = true;
        return response;
      });

    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(finalizeResolved).toBe(false);

    await client.query("COMMIT");
    transactionOpen = false;

    const response = await finalizePromise;
    expect(response.status()).toBe(403);
    expect(await response.json()).toEqual({
      error: "Caption publication is forbidden.",
    });

    const state = await readCaptionFinalizeState(meeting.id);
    expect(state.epochCount).toBe("0");
    expect(state.generationJobCount).toBe("0");
    expect(state.transcriptId).toBeNull();
  } finally {
    if (transactionOpen) {
      await client.query("ROLLBACK");
    }
    await client.end();
    await unauthContext.dispose();
  }
});

test("caption finalize authenticates relay epochs and preserves canonical idempotent history", async () => {
  const fixture = await createFeatureFixture("api-captions-finalize");
  const unauthContext = await playwrightRequest.newContext({
    baseURL: baseUrl,
    ignoreHTTPSErrors: true,
  });

  try {
    const room = fixture.meetings.rough.slug;
    const startedAt = Date.now() - 5 * 60_000;
    const publisher: CaptionPublisher = {
      email: fixture.userEmail,
      id: fixture.userId,
      name: fixture.userName,
      sessionId: `caption-relay-${randomUUID()}`,
    };
    const firstEpochId = `caption-epoch-${randomUUID()}`;
    const firstSegments = [
      createCaptionSegment({
        epochId: firstEpochId,
        publisher,
        sequence: 1,
        text: "The relay opened the launch readiness review.",
        timestamp: new Date(startedAt).toISOString(),
      }),
      createCaptionSegment({
        epochId: firstEpochId,
        publisher,
        sequence: 2,
        speaker: "Alex",
        speakerId: `speaker-${randomUUID()}`,
        text: "Canonical captions retain every finalized segment.",
        timestamp: new Date(startedAt + 1_000).toISOString(),
      }),
    ];
    const firstPayload = createCaptionFinalizePayload({
      epochId: firstEpochId,
      publisher,
      room,
      segments: firstSegments,
    });

    const noSecretResponse = await unauthContext.post("/api/captions/finalize", {
      data: firstPayload,
    });
    expect(noSecretResponse.status()).toBe(401);
    expect(await noSecretResponse.json()).toEqual({
      error: "Authorization is required.",
    });

    const wrongSecretResponse = await unauthContext.post("/api/captions/finalize", {
      data: firstPayload,
      headers: {
        Authorization: "Bearer wrong-captions-finalize-secret",
      },
    });
    expect(wrongSecretResponse.status()).toBe(403);
    expect(await wrongSecretResponse.json()).toEqual({
      error: "Authorization is invalid.",
    });

    const finalizeSecret = await readCaptionsFinalizeSecret();
    const outsider = await createOutsideUser("api-caption-outsider");
    const outsiderPublisher: CaptionPublisher = {
      email: outsider.userEmail,
      id: outsider.userId,
      name: outsider.userName,
      sessionId: `caption-relay-${randomUUID()}`,
    };
    const outsiderEpochId = `caption-epoch-${randomUUID()}`;
    const outsiderSegments = [
      createCaptionSegment({
        epochId: outsiderEpochId,
        publisher: outsiderPublisher,
        sequence: 1,
        text: "A nonparticipant cannot publish this room's captions.",
        timestamp: new Date(startedAt + 2_000).toISOString(),
      }),
    ];
    const outsiderResponse = await unauthContext.post("/api/captions/finalize", {
      data: createCaptionFinalizePayload({
        epochId: outsiderEpochId,
        publisher: outsiderPublisher,
        room,
        segments: outsiderSegments,
      }),
      headers: {
        Authorization: `Bearer ${finalizeSecret}`,
      },
    });
    expect(outsiderResponse.status()).toBe(403);
    expect(await outsiderResponse.json()).toEqual({
      error: "Caption publication is forbidden.",
    });

    const mixedEpochId = `caption-epoch-${randomUUID()}`;
    const mixedPublisherResponse = await unauthContext.post("/api/captions/finalize", {
      data: createCaptionFinalizePayload({
        epochId: mixedEpochId,
        publisher,
        room,
        segments: [
          createCaptionSegment({
            epochId: mixedEpochId,
            publisher,
            sequence: 1,
            text: "The authorized publisher starts this epoch.",
            timestamp: new Date(startedAt + 2_500).toISOString(),
          }),
          createCaptionSegment({
            epochId: mixedEpochId,
            publisher: outsiderPublisher,
            sequence: 2,
            text: "A different contributor cannot be smuggled into the same epoch.",
            timestamp: new Date(startedAt + 2_750).toISOString(),
          }),
        ],
      }),
      headers: {
        Authorization: `Bearer ${finalizeSecret}`,
      },
    });
    expect(mixedPublisherResponse.status()).toBe(400);
    expect(await mixedPublisherResponse.json()).toEqual({
      error: "Caption segment 2 does not belong to the authorized epoch publisher.",
    });

    const splicedIdentityResponse = await unauthContext.post("/api/captions/finalize", {
      data: {
        ...firstPayload,
        publisherEmail: outsiderPublisher.email,
      },
      headers: {
        Authorization: `Bearer ${finalizeSecret}`,
      },
    });
    expect(splicedIdentityResponse.status()).toBe(403);
    expect(await splicedIdentityResponse.json()).toEqual({
      error: "Caption publication is forbidden.",
    });

    const cancelledMeeting = await queryOne<{ id: string }>(
      `
        UPDATE "Meeting"
        SET "cancelledAt" = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING id
      `,
      [fixture.meetings.upcoming.id],
    );
    expect(cancelledMeeting).toEqual({ id: fixture.meetings.upcoming.id });

    const cancelledEpochId = `caption-epoch-${randomUUID()}`;
    const cancelledSegments = [
      createCaptionSegment({
        epochId: cancelledEpochId,
        publisher,
        sequence: 1,
        text: "Cancelled meetings reject relay publication.",
        timestamp: new Date(startedAt + 3_000).toISOString(),
      }),
    ];
    const cancelledResponse = await unauthContext.post("/api/captions/finalize", {
      data: createCaptionFinalizePayload({
        epochId: cancelledEpochId,
        publisher,
        room: fixture.meetings.upcoming.slug,
        segments: cancelledSegments,
      }),
      headers: {
        Authorization: `Bearer ${finalizeSecret}`,
      },
    });
    expect(cancelledResponse.status()).toBe(403);
    expect(await cancelledResponse.json()).toEqual({
      error: "Caption publication is forbidden.",
    });

    expect(await readCaptionFinalizeState(fixture.meetings.rough.id)).toEqual({
      enhancedNotesCount: "0",
      epochCount: "0",
      generationJobCount: "0",
      transcriptDigest: null,
      transcriptId: null,
      transcriptProvider: null,
      transcriptRevision: null,
      transcriptSegments: null,
      transcriptText: null,
    });
    expect(await readCaptionFinalizeState(fixture.meetings.upcoming.id)).toMatchObject({
      enhancedNotesCount: "0",
      epochCount: "0",
      generationJobCount: "0",
      transcriptId: null,
    });

    const missingTemplateId = `missing-caption-template-${randomUUID()}`;
    const templateUpdate = await queryOne<{ id: string }>(
      `
        UPDATE "Meeting"
        SET "notesTemplate" = $2
        WHERE id = $1
        RETURNING id
      `,
      [fixture.meetings.rough.id, missingTemplateId],
    );
    expect(templateUpdate).toEqual({ id: fixture.meetings.rough.id });

    const relayHeaders = {
      Authorization: `Bearer ${finalizeSecret}`,
    };
    const firstResponse = await unauthContext.post("/api/captions/finalize", {
      data: firstPayload,
      headers: relayHeaders,
    });
    expect(firstResponse.status()).toBe(202);
    const firstBody = (await firstResponse.json()) as {
      epochId: string;
      generationJobId: string | null;
      meetingId: string;
      segments: number;
      status: string;
      transcriptId: string;
      transcriptRevision: number;
    };
    expect(firstBody).toMatchObject({
      epochId: firstEpochId,
      generationJobId: expect.any(String),
      meetingId: fixture.meetings.rough.id,
      segments: 2,
      status: "queued",
      transcriptId: expect.any(String),
      transcriptRevision: 1,
    });

    const firstState = await readCaptionFinalizeState(fixture.meetings.rough.id);
    expect(firstState).toEqual({
      enhancedNotesCount: "1",
      epochCount: "1",
      generationJobCount: "1",
      transcriptDigest: expect.stringMatching(/^[a-f0-9]{64}$/u),
      transcriptId: firstBody.transcriptId,
      transcriptProvider: "sautech-live",
      transcriptRevision: 1,
      transcriptSegments: firstSegments,
      transcriptText: canonicalCaptionTranscript([firstSegments]),
    });
    expect(await readCaptionEpochs(fixture.meetings.rough.id)).toEqual([
      {
        digest: firstPayload.digest,
        firstSequence: 1,
        id: firstEpochId,
        lastSequence: 2,
        segments: firstSegments,
        text: captionEpochText(firstSegments),
      },
    ]);

    const firstJobs = await readCaptionGenerationJobs(fixture.meetings.rough.id);
    expect(firstJobs).toHaveLength(1);
    expect(firstJobs[0]).toMatchObject({
      id: firstBody.generationJobId,
      transcriptDigest: firstState.transcriptDigest,
      transcriptRevision: 1,
      triggerKey: `captions:${firstEpochId}:2:${firstPayload.digest}`,
    });
    expect(["failed", "queued", "running", "succeeded", "superseded"]).toContain(
      firstJobs[0]?.status,
    );

    const replayResponse = await unauthContext.post("/api/captions/finalize", {
      data: firstPayload,
      headers: relayHeaders,
    });
    expect(replayResponse.status()).toBe(200);
    const replayBody = (await replayResponse.json()) as typeof firstBody;
    expect(replayBody).toMatchObject({
      epochId: firstEpochId,
      generationJobId: firstBody.generationJobId,
      meetingId: fixture.meetings.rough.id,
      segments: 2,
      transcriptId: firstBody.transcriptId,
      transcriptRevision: 1,
    });
    expect(["failed", "queued", "running", "succeeded", "superseded"]).toContain(
      replayBody.status,
    );
    expect(await readCaptionFinalizeState(fixture.meetings.rough.id)).toEqual(firstState);
    const replayJobs = await readCaptionGenerationJobs(fixture.meetings.rough.id);
    expect(replayJobs).toHaveLength(1);
    expect(replayJobs[0]).toMatchObject({
      id: firstBody.generationJobId,
      triggerKey: `captions:${firstEpochId}:2:${firstPayload.digest}`,
    });

    const secondPublisher: CaptionPublisher = {
      ...publisher,
      sessionId: `caption-relay-${randomUUID()}`,
    };
    const secondEpochId = `caption-epoch-${randomUUID()}`;
    const secondSegments = [
      createCaptionSegment({
        epochId: secondEpochId,
        publisher: secondPublisher,
        sequence: 1,
        text: "A reconnect begins a second immutable caption session.",
        timestamp: new Date(startedAt + 60_000).toISOString(),
      }),
    ];
    const secondPayload = createCaptionFinalizePayload({
      epochId: secondEpochId,
      publisher: secondPublisher,
      room,
      segments: secondSegments,
    });
    const secondResponse = await unauthContext.post("/api/captions/finalize", {
      data: secondPayload,
      headers: relayHeaders,
    });
    expect(secondResponse.status()).toBe(202);
    const secondBody = (await secondResponse.json()) as typeof firstBody;
    expect(secondBody).toMatchObject({
      epochId: secondEpochId,
      generationJobId: expect.any(String),
      meetingId: fixture.meetings.rough.id,
      segments: 1,
      status: "queued",
      transcriptId: firstBody.transcriptId,
      transcriptRevision: 2,
    });
    expect(secondBody.generationJobId).not.toBe(firstBody.generationJobId);

    const secondState = await readCaptionFinalizeState(fixture.meetings.rough.id);
    expect(secondState).toEqual({
      enhancedNotesCount: "1",
      epochCount: "2",
      generationJobCount: "2",
      transcriptDigest: expect.stringMatching(/^[a-f0-9]{64}$/u),
      transcriptId: firstBody.transcriptId,
      transcriptProvider: "sautech-live",
      transcriptRevision: 2,
      transcriptSegments: [...firstSegments, ...secondSegments],
      transcriptText: canonicalCaptionTranscript([firstSegments, secondSegments]),
    });
    expect(secondState.transcriptDigest).not.toBe(firstState.transcriptDigest);
    expect(await readCaptionEpochs(fixture.meetings.rough.id)).toEqual([
      {
        digest: firstPayload.digest,
        firstSequence: 1,
        id: firstEpochId,
        lastSequence: 2,
        segments: firstSegments,
        text: captionEpochText(firstSegments),
      },
      {
        digest: secondPayload.digest,
        firstSequence: 1,
        id: secondEpochId,
        lastSequence: 1,
        segments: secondSegments,
        text: captionEpochText(secondSegments),
      },
    ]);
    const secondJobs = await readCaptionGenerationJobs(fixture.meetings.rough.id);
    expect(secondJobs).toHaveLength(2);
    expect(secondJobs.map((job) => job.id)).toEqual(
      expect.arrayContaining([firstBody.generationJobId, secondBody.generationJobId]),
    );
    expect(secondJobs.find((job) => job.id === secondBody.generationJobId)).toMatchObject({
      transcriptDigest: secondState.transcriptDigest,
      transcriptRevision: 2,
      triggerKey: `captions:${secondEpochId}:1:${secondPayload.digest}`,
    });

    const extendedSecondSegments = [
      ...secondSegments,
      createCaptionSegment({
        epochId: secondEpochId,
        publisher: secondPublisher,
        sequence: 2,
        speaker: "Sam",
        speakerId: `speaker-${randomUUID()}`,
        text: "The cumulative boundary now includes the reconnect follow-up.",
        timestamp: new Date(startedAt + 61_000).toISOString(),
      }),
      createCaptionSegment({
        epochId: secondEpochId,
        publisher: secondPublisher,
        sequence: 3,
        text: "Only the longer, matching prefix advances the epoch.",
        timestamp: new Date(startedAt + 62_000).toISOString(),
      }),
    ];
    const extendedSecondPayload = createCaptionFinalizePayload({
      epochId: secondEpochId,
      publisher: secondPublisher,
      room,
      segments: extendedSecondSegments,
    });
    const extensionResponse = await unauthContext.post("/api/captions/finalize", {
      data: extendedSecondPayload,
      headers: relayHeaders,
    });
    expect(extensionResponse.status()).toBe(202);
    const extensionBody = (await extensionResponse.json()) as typeof firstBody;
    expect(extensionBody).toMatchObject({
      epochId: secondEpochId,
      generationJobId: expect.any(String),
      meetingId: fixture.meetings.rough.id,
      segments: 3,
      status: "queued",
      transcriptId: firstBody.transcriptId,
      transcriptRevision: 3,
    });
    expect(extensionBody.generationJobId).not.toBe(firstBody.generationJobId);
    expect(extensionBody.generationJobId).not.toBe(secondBody.generationJobId);

    const extensionState = await readCaptionFinalizeState(fixture.meetings.rough.id);
    expect(extensionState).toEqual({
      enhancedNotesCount: "1",
      epochCount: "2",
      generationJobCount: "3",
      transcriptDigest: expect.stringMatching(/^[a-f0-9]{64}$/u),
      transcriptId: firstBody.transcriptId,
      transcriptProvider: "sautech-live",
      transcriptRevision: 3,
      transcriptSegments: [...firstSegments, ...extendedSecondSegments],
      transcriptText: canonicalCaptionTranscript([firstSegments, extendedSecondSegments]),
    });
    expect(extensionState.transcriptDigest).not.toBe(secondState.transcriptDigest);
    const extensionEpochs = await readCaptionEpochs(fixture.meetings.rough.id);
    expect(extensionEpochs).toEqual([
      {
        digest: firstPayload.digest,
        firstSequence: 1,
        id: firstEpochId,
        lastSequence: 2,
        segments: firstSegments,
        text: captionEpochText(firstSegments),
      },
      {
        digest: extendedSecondPayload.digest,
        firstSequence: 1,
        id: secondEpochId,
        lastSequence: 3,
        segments: extendedSecondSegments,
        text: captionEpochText(extendedSecondSegments),
      },
    ]);
    const extensionJobs = await readCaptionGenerationJobs(fixture.meetings.rough.id);
    expect(extensionJobs).toHaveLength(3);
    expect(extensionJobs.map((job) => job.id)).toEqual(
      expect.arrayContaining([
        firstBody.generationJobId,
        secondBody.generationJobId,
        extensionBody.generationJobId,
      ]),
    );
    expect(extensionJobs.find((job) => job.id === extensionBody.generationJobId)).toMatchObject({
      transcriptDigest: extensionState.transcriptDigest,
      transcriptRevision: 3,
      triggerKey: `captions:${secondEpochId}:3:${extendedSecondPayload.digest}`,
    });

    const stalePrefixResponse = await unauthContext.post("/api/captions/finalize", {
      data: secondPayload,
      headers: relayHeaders,
    });
    expect(stalePrefixResponse.status()).toBe(200);
    expect(await stalePrefixResponse.json()).toMatchObject({
      epochId: secondEpochId,
      generationJobId: secondBody.generationJobId,
      meetingId: fixture.meetings.rough.id,
      segments: 1,
      transcriptId: firstBody.transcriptId,
      transcriptRevision: 3,
    });
    expect(await readCaptionFinalizeState(fixture.meetings.rough.id)).toEqual(extensionState);
    expect(await readCaptionEpochs(fixture.meetings.rough.id)).toEqual(extensionEpochs);
    expect(await readCaptionGenerationJobs(fixture.meetings.rough.id)).toHaveLength(3);

    const conflictingSegments = [
      createCaptionSegment({
        epochId: secondEpochId,
        publisher: secondPublisher,
        sequence: 1,
        text: "A conflicting rewrite must not replace finalized content.",
        timestamp: secondSegments[0]!.timestamp,
      }),
      ...extendedSecondSegments.slice(1),
    ];
    const conflictingPayload = createCaptionFinalizePayload({
      epochId: secondEpochId,
      publisher: secondPublisher,
      room,
      segments: conflictingSegments,
    });
    const conflictResponse = await unauthContext.post("/api/captions/finalize", {
      data: conflictingPayload,
      headers: relayHeaders,
    });
    expect(conflictResponse.status()).toBe(409);
    expect(await conflictResponse.json()).toEqual({
      error: "Caption epoch conflicts with previously finalized content.",
    });
    expect(await readCaptionFinalizeState(fixture.meetings.rough.id)).toEqual(extensionState);
    expect(await readCaptionEpochs(fixture.meetings.rough.id)).toEqual(extensionEpochs);

    const skippedEpochId = `caption-epoch-${randomUUID()}`;
    const skippedSegments = [
      createCaptionSegment({
        epochId: skippedEpochId,
        publisher,
        sequence: 1,
        text: "Sequence one is present.",
        timestamp: new Date(startedAt + 120_000).toISOString(),
      }),
      createCaptionSegment({
        epochId: skippedEpochId,
        publisher,
        sequence: 3,
        text: "Sequence two cannot be skipped.",
        timestamp: new Date(startedAt + 122_000).toISOString(),
      }),
    ];
    const skippedPayload = createCaptionFinalizePayload({
      epochId: skippedEpochId,
      publisher,
      room,
      segments: skippedSegments,
    });
    const skippedResponse = await unauthContext.post("/api/captions/finalize", {
      data: skippedPayload,
      headers: relayHeaders,
    });
    expect(skippedResponse.status()).toBe(400);
    expect(await skippedResponse.json()).toEqual({
      error: "Caption segments must be a contiguous sequence matching the boundaries.",
    });
    expect(await readCaptionFinalizeState(fixture.meetings.rough.id)).toEqual(extensionState);
    expect(await readCaptionEpochs(fixture.meetings.rough.id)).toEqual(extensionEpochs);
    const rejectedJobs = await readCaptionGenerationJobs(fixture.meetings.rough.id);
    expect(rejectedJobs).toHaveLength(3);
    expect(rejectedJobs.map((job) => job.id)).toEqual(
      expect.arrayContaining([
        firstBody.generationJobId,
        secondBody.generationJobId,
        extensionBody.generationJobId,
      ]),
    );
  } finally {
    await unauthContext.dispose();
  }
});

test("creates instant and scheduled meetings and rejects past scheduled starts", async () => {
  await withApiContexts("api-create", async ({ fixture, ownerContext }) => {
    const instantTitle = `API Instant ${Date.now()}`;
    const instantResponse = await ownerContext.post("/api/meetings", {
      data: { title: instantTitle },
    });

    expect(instantResponse.status()).toBe(201);
    const instant = (await instantResponse.json()) as {
      meeting: { id: string; scheduledAt: string | null; slug: string };
    };
    expect(instant.meeting.slug).toMatch(/^api-instant-.*-[A-Za-z0-9_-]{22}$/);
    expect(instant.meeting.scheduledAt).toBeNull();

    const instantRow = await queryOne<{
      durationMinutes: number;
      organizerId: string;
      scheduledAt: Date | null;
      title: string;
    }>(
      `
        SELECT title,
               "organizerId",
               "scheduledAt",
               "durationMinutes"
        FROM "Meeting"
        WHERE id = $1
      `,
      [instant.meeting.id],
    );
    expect(instantRow).toEqual({
      durationMinutes: 30,
      organizerId: fixture.userId,
      scheduledAt: null,
      title: instantTitle,
    });

    const scheduledTitle = `API Scheduled ${Date.now()}`;
    const scheduledAt = new Date(Date.now() + 2 * 60 * 60_000);
    const scheduledResponse = await ownerContext.post("/api/meetings", {
      data: {
        durationMinutes: 45,
        participants: ["api-alex@example.com", "API Sam <api-sam@example.com>"],
        scheduledAt: scheduledAt.toISOString(),
        scheduledTimeZone: "Asia/Riyadh",
        title: scheduledTitle,
      },
    });

    const scheduledBody = await scheduledResponse.json();
    expect(
      scheduledResponse.status(),
      JSON.stringify(scheduledBody),
    ).toBe(201);
    const scheduled = scheduledBody as {
      meeting: {
        id: string;
        scheduledAt: string | null;
        scheduledTimeZone: string | null;
      };
    };
    expect(scheduled.meeting.scheduledAt).toBeTruthy();
    expect(scheduled.meeting.scheduledTimeZone).toBe("Asia/Riyadh");

    const scheduledRow = await queryOne<{
      durationMinutes: number;
      emailJobCount: string;
      inviteCount: string;
      organizerId: string;
      scheduledAt: Date;
      scheduledTimeZone: string;
      title: string;
    }>(
      `
        SELECT m.title,
               m."organizerId",
               m."scheduledAt",
               m."scheduledTimeZone",
               m."durationMinutes",
               (
                 SELECT COUNT(*)::text
                 FROM "MeetingEmailOutbox" email_job
                 WHERE email_job."meetingId" = m.id
                   AND email_job.kind = 'invite'
               ) AS "emailJobCount",
               COUNT(i.id)::text AS "inviteCount"
        FROM "Meeting" m
        LEFT JOIN "MeetingInvite" i ON i."meetingId" = m.id
        WHERE m.id = $1
        GROUP BY m.id
      `,
      [scheduled.meeting.id],
    );
    expect(scheduledRow).toEqual({
      durationMinutes: 45,
      emailJobCount: "2",
      inviteCount: "2",
      organizerId: fixture.userId,
      scheduledAt,
      scheduledTimeZone: "Asia/Riyadh",
      title: scheduledTitle,
    });

    const probeYear = new Date().getUTCFullYear() + 2;
    const riyadhWallTime = `${probeYear}-02-03T09:15:00+03:00`;
    const crossZoneResponse = await ownerContext.post("/api/meetings", {
      data: {
        scheduledAt: riyadhWallTime,
        scheduledTimeZone: "Asia/Riyadh",
        title: `Riyadh wall-time probe ${Date.now()}`,
      },
    });
    expect(crossZoneResponse.status()).toBe(201);
    const crossZoneMeeting = (await crossZoneResponse.json()) as {
      meeting: { scheduledAt: string; scheduledTimeZone: string };
    };
    expect(crossZoneMeeting.meeting.scheduledAt).toBe(
      `${probeYear}-02-03T06:15:00.000Z`,
    );
    expect(crossZoneMeeting.meeting.scheduledTimeZone).toBe("Asia/Riyadh");

    const missingZoneResponse = await ownerContext.post("/api/meetings", {
      data: {
        scheduledAt: scheduledAt.toISOString(),
        title: `Missing timezone ${Date.now()}`,
      },
    });
    expect(missingZoneResponse.status()).toBe(400);

    const naiveScheduledTitle = `Naive timestamp ${Date.now()}`;
    const naiveScheduledResponse = await ownerContext.post("/api/meetings", {
      data: {
        scheduledAt: `${probeYear}-02-03T09:15:00`,
        scheduledTimeZone: "Asia/Riyadh",
        title: naiveScheduledTitle,
      },
    });
    expect(naiveScheduledResponse.status()).toBe(400);
    expect(await naiveScheduledResponse.json()).toMatchObject({
      error: "scheduledAt must be an ISO date-time with an explicit offset or Z.",
    });
    expect(
      await queryOne<{ id: string }>(
        'SELECT id FROM "Meeting" WHERE title = $1',
        [naiveScheduledTitle],
      ),
    ).toBeNull();

    const pastTitle = `API Past ${Date.now()}`;
    const pastResponse = await ownerContext.post("/api/meetings", {
      data: {
        scheduledAt: new Date(Date.now() - 60 * 60_000).toISOString(),
        scheduledTimeZone: "Asia/Riyadh",
        title: pastTitle,
      },
    });

    expect(pastResponse.status()).toBe(400);
    const pastRow = await queryOne<{ id: string }>(
      'SELECT id FROM "Meeting" WHERE title = $1',
      [pastTitle],
    );
    expect(pastRow).toBeNull();

    for (const durationMinutes of [0, 1441, 12.5, "not-a-duration"]) {
      const invalidDurationResponse = await ownerContext.post("/api/meetings", {
        data: {
          durationMinutes,
          title: `Invalid duration ${String(durationMinutes)}`,
        },
      });

      expect(invalidDurationResponse.status()).toBe(400);
      expect(await invalidDurationResponse.json()).toMatchObject({
        error: "Duration must be a whole number between 1 and 1440 minutes.",
      });
    }
  });
});

test("process status, regeneration template, export markdown, and ingest idempotence", async () => {
  await withApiContexts("api-flow", async ({ fixture, ownerContext }) => {
    const readyId = fixture.meetings.ready.id;
    const readyStatus = await ownerContext.get(`/api/meetings/${readyId}/process`);
    expect(readyStatus.status()).toBe(200);
    const readyState = await readyStatus.json();
    expect(readyState.enhancedNotes.status).toBe("done");
    expect(readyState.transcript.provider).toBe("sautech");

    const regenResponse = await ownerContext.post(`/api/meetings/${readyId}/process`, {
      data: { template: "standup" },
    });
    expect(regenResponse.status()).toBe(202);
    const regenerated = await regenResponse.json();
    expect(regenerated.message).toBe("AI notes generation queued.");
    expect(regenerated.generationJobId).toEqual(expect.any(String));
    expect(regenerated.notesTemplate).toBe("standup");
    expect(regenerated.enhancedNotes.template).toBe("standup");
    expect(["pending", "running", "done"]).toContain(
      regenerated.enhancedNotes.status,
    );

    const templateRow = await queryOne<{
      enhancedTemplate: string;
      meetingTemplate: string;
      provider: string;
      status: string;
    }>(
      `
        SELECT m."notesTemplate" AS "meetingTemplate",
               e.template AS "enhancedTemplate",
               e.provider,
               e.status
        FROM "Meeting" m
        INNER JOIN "EnhancedNotes" e ON e."meetingId" = m.id
        WHERE m.id = $1
      `,
      [readyId],
    );
    expect(templateRow).toMatchObject({
      enhancedTemplate: "standup",
      meetingTemplate: "standup",
    });
    expect(["pending", "running", "done"]).toContain(templateRow?.status);

    const exportResponse = await ownerContext.get(`/api/meetings/${readyId}/export.md`);
    expect(exportResponse.status()).toBe(200);
    expect(exportResponse.headers()["content-disposition"]).toContain("attachment");
    expect(exportResponse.headers()["content-type"]).toContain("text/markdown");
    const markdown = await exportResponse.text();
    expect(markdown).toContain(`# ${fixture.meetings.ready.title}`);
    expect(markdown).toContain("## Action items");
    expect(markdown).toContain("<summary>Transcript</summary>");

    const rough = fixture.meetings.rough;
    await writeFakeRecording(rough.slug);
    const firstIngest = await ownerContext.post("/api/recordings/ingest", {
      data: { meetingId: rough.id },
    });
    expect(firstIngest.status()).toBe(200);
    const firstIngestBody = await firstIngest.json();
    expect(firstIngestBody.matchedFiles).toBeGreaterThanOrEqual(1);
    expect(firstIngestBody.uploaded).toBeGreaterThanOrEqual(1);
    expect(firstIngestBody.failed).toEqual([]);

    await writeFakeRecording(rough.slug);
    const secondIngest = await ownerContext.post("/api/recordings/ingest", {
      data: { meetingId: rough.id },
    });
    expect(secondIngest.status()).toBe(200);
    const secondIngestBody = await secondIngest.json();
    expect(secondIngestBody.matchedFiles).toBeGreaterThanOrEqual(1);
    expect(secondIngestBody.skippedExisting).toBeGreaterThanOrEqual(1);
    expect(secondIngestBody.failed).toEqual([]);

    const recordingCount = await queryOne<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM "Recording" WHERE "meetingId" = $1',
      [rough.id],
    );
    expect(Number(recordingCount?.count ?? 0)).toBeGreaterThanOrEqual(1);
  });
});
