import crypto, { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import {
  digestTranscript,
  enqueueAiGenerationInTransaction,
  runProcessMeeting,
} from "@/lib/ai/pipeline";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const MAX_SEGMENT_TEXT_LENGTH = 4_000;
const BEARER_PREFIX = "Bearer ";
const CAPTION_JOURNAL_VERSION = 1;
const NOTES_WAIT_POLL_MS = 250;
const NOTES_WAIT_TIMEOUT_MS = 30_000;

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

interface FinalizePayload {
  digest: string;
  epochId: string;
  publisherEmail: string | null;
  publisherId: string | null;
  publisherSessionId: string | null;
  room: string;
  segments: CaptionTranscriptSegment[];
  sequenceEnd: number;
  sequenceStart: number;
  waitForNotes: boolean;
}

class FinalizeRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "FinalizeRequestError";
  }
}

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function jsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function bearerTokenFromRequest(request: Request) {
  const header = request.headers.get("authorization");

  if (!header?.startsWith(BEARER_PREFIX)) {
    return null;
  }

  const token = header.slice(BEARER_PREFIX.length).trim();
  return token || null;
}

function secretsMatch(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function authorizeFinalizeRequest(request: Request) {
  const secret = readEnv("CAPTIONS_FINALIZE_SECRET");

  if (!secret) {
    console.error("CAPTIONS_FINALIZE_SECRET is required for caption finalization.");
    return NextResponse.json(
      { error: "Caption finalization is not configured." },
      { status: 500 },
    );
  }

  const bearerToken = bearerTokenFromRequest(request);

  if (!bearerToken) {
    return NextResponse.json({ error: "Finalize authorization is required." }, { status: 401 });
  }

  if (!secretsMatch(bearerToken, secret)) {
    return NextResponse.json({ error: "Finalize authorization is invalid." }, { status: 403 });
  }

  return null;
}

function normalizeTimestamp(value: unknown) {
  const timestamp = stringValue(value);
  const date = timestamp ? new Date(timestamp) : null;

  if (!date || !Number.isFinite(date.getTime())) {
    throw new Error("Every caption segment must have a valid timestamp.");
  }

  return date.toISOString();
}

function captionSegmentDigest(segment: Omit<CaptionTranscriptSegment, "digest">) {
  return sha256(JSON.stringify({
    epochId: segment.epochId,
    provisional: segment.provisional,
    publisherId: segment.publisherId,
    publisherSessionId: segment.publisherSessionId,
    sequence: segment.sequence,
    speaker: segment.speaker,
    speakerId: segment.speakerId ?? null,
    text: segment.text,
    timestamp: segment.timestamp,
  }));
}

function publicSegment(segment: CaptionTranscriptSegment) {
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

function finalizeDigest(payload: Pick<FinalizePayload, "epochId" | "room" | "segments" | "sequenceEnd">) {
  return sha256(JSON.stringify({
    epochId: payload.epochId,
    room: payload.room,
    sequenceEnd: payload.sequenceEnd,
    segments: payload.segments.map(publicSegment),
    version: CAPTION_JOURNAL_VERSION,
  }));
}

function parseFinalizePayload(value: unknown): FinalizePayload {
  const record = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const room = stringValue(record.room);
  const epochId = stringValue(record.epochId);
  const digest = stringValue(record.digest);
  const publisherId = stringValue(record.publisherId);
  const publisherEmail = stringValue(record.publisherEmail)?.toLowerCase() ?? null;
  const publisherSessionId = stringValue(record.publisherSessionId);
  const publisherIdentity = publisherId ?? publisherEmail;
  const sequenceStart = Number(record.sequenceStart);
  const sequenceEnd = Number(record.sequenceEnd);

  if (!room || room.length > 200 || !epochId || epochId.length > 200) {
    throw new Error("Room and epochId are required.");
  }

  if (!digest || !/^[a-f0-9]{64}$/u.test(digest)) {
    throw new Error("A valid finalize digest is required.");
  }

  if (!publisherIdentity) {
    throw new Error("An authorized caption publisher identity is required.");
  }

  if (!Array.isArray(record.segments) || record.segments.length === 0) {
    throw new Error("At least one transcript segment is required.");
  }

  if (!Number.isSafeInteger(sequenceStart) || !Number.isSafeInteger(sequenceEnd)) {
    throw new Error("Caption sequence boundaries must be integers.");
  }

  const segments = record.segments.map((value, index) => {
    if (!value || typeof value !== "object") {
      throw new Error(`Caption segment ${index + 1} is invalid.`);
    }

    const segmentRecord = value as Record<string, unknown>;
    const segmentEpochId = stringValue(segmentRecord.epochId);
    const segmentDigest = stringValue(segmentRecord.digest);
    const text = stringValue(segmentRecord.text);
    const speaker = stringValue(segmentRecord.speaker) ?? "Participant";
    const speakerId = stringValue(segmentRecord.speakerId) ?? undefined;
    const segmentPublisherId = stringValue(segmentRecord.publisherId);
    const segmentPublisherSessionId = stringValue(segmentRecord.publisherSessionId);
    const sequence = Number(segmentRecord.sequence);

    if (segmentEpochId !== epochId || !Number.isSafeInteger(sequence) || sequence <= 0) {
      throw new Error(`Caption segment ${index + 1} has an invalid epoch or sequence.`);
    }

    if (segmentPublisherId !== publisherIdentity) {
      throw new Error(
        `Caption segment ${index + 1} does not belong to the authorized epoch publisher.`,
      );
    }

    if (!text || text.length > MAX_SEGMENT_TEXT_LENGTH || speaker.length > 160) {
      throw new Error(`Caption segment ${index + 1} has invalid text or speaker data.`);
    }

    if (!segmentDigest || !/^[a-f0-9]{64}$/u.test(segmentDigest)) {
      throw new Error(`Caption segment ${index + 1} has an invalid digest.`);
    }

    const digestInput: Omit<CaptionTranscriptSegment, "digest"> = {
      epochId,
      provisional: segmentRecord.provisional === true,
      publisherId: segmentPublisherId,
      publisherSessionId: segmentPublisherSessionId,
      sequence,
      speaker,
      ...(speakerId ? { speakerId } : {}),
      text,
      timestamp: normalizeTimestamp(segmentRecord.timestamp),
    };

    if (captionSegmentDigest(digestInput) !== segmentDigest) {
      throw new Error(`Caption segment ${index + 1} failed its integrity check.`);
    }

    return { ...digestInput, digest: segmentDigest };
  });

  segments.sort((left, right) => left.sequence - right.sequence);

  if (
    sequenceStart !== 1 ||
    sequenceStart !== segments[0]?.sequence ||
    sequenceEnd !== segments.at(-1)?.sequence ||
    segments.some((segment, index) => segment.sequence !== sequenceStart + index)
  ) {
    throw new Error("Caption segments must be a contiguous sequence matching the boundaries.");
  }

  const payload: FinalizePayload = {
    digest,
    epochId,
    publisherEmail,
    publisherId,
    publisherSessionId,
    room,
    segments,
    sequenceEnd,
    sequenceStart,
    waitForNotes: record.waitForNotes === true,
  };

  if (finalizeDigest(payload) !== digest) {
    throw new Error("Caption finalize payload failed its integrity check.");
  }

  return payload;
}

function transcriptTextFromSegments(segments: CaptionTranscriptSegment[]) {
  return segments
    .map((segment) => {
      const timestamp = new Date(segment.timestamp).toISOString().slice(11, 19);
      return `[${timestamp}] ${segment.speaker}: ${segment.text}`;
    })
    .join("\n");
}

function parseStoredSegments(value: Prisma.JsonValue): CaptionTranscriptSegment[] {
  return Array.isArray(value) ? value as unknown as CaptionTranscriptSegment[] : [];
}

function canonicalTranscript(epochs: Array<{ id: string; segments: Prisma.JsonValue; text: string }>) {
  const segments = epochs.flatMap((epoch) => parseStoredSegments(epoch.segments));
  const text = epochs
    .map((epoch, index) => `--- Caption session ${index + 1} ---\n${epoch.text}`)
    .join("\n\n");

  return { segments, text };
}

function overlappingPrefixMatches(
  existing: CaptionTranscriptSegment[],
  incoming: CaptionTranscriptSegment[],
) {
  const overlapLength = Math.min(existing.length, incoming.length);
  return existing
    .slice(0, overlapLength)
    .every((segment, index) => segment.digest === incoming[index]?.digest);
}

function revalidateMeetingPaths(slug: string) {
  try {
    revalidatePath("/");
    revalidatePath("/notes");
    revalidatePath(`/m/${slug}`);
    revalidatePath(`/m/${slug}/notes`);
  } catch {
    // Direct verifier scripts can run outside a Next cache context.
  }
}

async function waitForGenerationTerminal(meetingId: string, jobId: string) {
  const deadline = Date.now() + NOTES_WAIT_TIMEOUT_MS;
  let lastState: Awaited<ReturnType<typeof readState>> | null = null;

  async function readState() {
    const [job, enhancedNotes] = await Promise.all([
      prisma.aiGenerationJob.findUnique({
        select: { error: true, status: true },
        where: { id: jobId },
      }),
      prisma.enhancedNotes.findUnique({
        select: { id: true, status: true },
        where: { meetingId },
      }),
    ]);

    return { enhancedNotes, job };
  }

  while (Date.now() <= deadline) {
    lastState = await readState();

    if (
      !lastState.job ||
      ["failed", "succeeded", "superseded"].includes(lastState.job.status)
    ) {
      return { ...lastState, timedOut: false as const };
    }

    const remainingMs = deadline - Date.now();

    if (remainingMs <= 0) {
      break;
    }

    await new Promise((resolve) =>
      setTimeout(resolve, Math.min(NOTES_WAIT_POLL_MS, remainingMs)),
    );
  }

  return {
    ...(lastState ?? await readState()),
    timedOut: true as const,
  };
}

export async function POST(request: Request) {
  const authorizationError = authorizeFinalizeRequest(request);

  if (authorizationError) {
    return authorizationError;
  }

  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  let payload: FinalizePayload;

  try {
    payload = parseFinalizePayload(rawBody);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid caption transcript." },
      { status: 400 },
    );
  }

  const meetingIdentity = await prisma.meeting.findUnique({
    select: { id: true, organizationId: true, slug: true },
    where: { slug: payload.room },
  });

  if (!meetingIdentity) {
    return NextResponse.json({ error: "Meeting not found." }, { status: 404 });
  }

  const epochText = transcriptTextFromSegments(payload.segments);
  let result: {
    generationJobId: string | null;
    generationJobStatus: string | null;
    launchGeneration: boolean;
    transcriptId: string;
    transcriptRevision: number;
  };

  try {
    result = await prisma.$transaction(async (transaction) => {
      const lifecycleLockKey = `meeting-lifecycle:${meetingIdentity.id}`;
      await transaction.$queryRaw`
        SELECT pg_advisory_xact_lock(hashtextextended(${lifecycleLockKey}, 0))::text
      `;
      // Match by id first, then email. Do NOT AND the two: generated guest
      // emails contain uppercase characters, so a lowercased email condition
      // combined with the id condition rejects every guest publisher.
      const publisherConditions: Prisma.UserWhereInput[] = [];

      if (payload.publisherId) {
        publisherConditions.push({ id: payload.publisherId });
        publisherConditions.push({
          email: { equals: payload.publisherId, mode: "insensitive" },
        });
      }

      if (payload.publisherEmail) {
        publisherConditions.push({
          email: { equals: payload.publisherEmail, mode: "insensitive" },
        });
      }

      const publisher = publisherConditions.length
        ? await transaction.user.findFirst({
            select: { email: true, id: true },
            where: {
              deactivatedAt: null,
              memberships: { some: { deactivatedAt: null, organizationId: meetingIdentity.organizationId } },
              OR: publisherConditions,
            },
          })
        : null;

      // An id and an email that name two different people is a spliced
      // identity, not a fallback: the OR above would accept either one.
      if (
        !publisher
        || (payload.publisherEmail
          && publisher.email.toLowerCase() !== payload.publisherEmail)
        || (payload.publisherId
          && publisher.id !== payload.publisherId
          && publisher.email.toLowerCase() !== payload.publisherId.toLowerCase())
      ) {
        throw new FinalizeRequestError("Caption publication is forbidden.", 403);
      }

      const meeting = await transaction.meeting.findFirst({
        select: {
          id: true,
          notesTemplate: true,
          organizer: { select: { preferredLanguage: true } },
          slug: true,
        },
        where: {
          AND: [
            { cancelledAt: null, id: meetingIdentity.id },
            {
              OR: [
                { organizerId: publisher.id },
                {
                  invites: {
                    some: {
                      email: { equals: publisher.email, mode: "insensitive" },
                    },
                  },
                },
              ],
            },
          ],
        },
      });

      if (!meeting) {
        throw new FinalizeRequestError("Caption publication is forbidden.", 403);
      }

      const [currentTranscript, epochCount, existingEpoch] = await Promise.all([
        transaction.transcript.findUnique({ where: { meetingId: meeting.id } }),
        transaction.captionTranscriptEpoch.count({ where: { meetingId: meeting.id } }),
        transaction.captionTranscriptEpoch.findUnique({ where: { id: payload.epochId } }),
      ]);

      if (existingEpoch && existingEpoch.meetingId !== meeting.id) {
        throw new Error("Caption epoch is already assigned to a different meeting.");
      }

      if (existingEpoch) {
        const existingSegments = parseStoredSegments(existingEpoch.segments);

        if (
          payload.sequenceStart !== existingEpoch.firstSequence ||
          !overlappingPrefixMatches(existingSegments, payload.segments)
        ) {
          throw new Error("Caption epoch conflicts with previously finalized content.");
        }

        if (payload.sequenceEnd > existingEpoch.lastSequence) {
          await transaction.captionTranscriptEpoch.update({
            data: {
              digest: payload.digest,
              finalizedAt: new Date(),
              lastSequence: payload.sequenceEnd,
              segments: jsonValue(payload.segments),
              text: epochText,
            },
            where: { id: payload.epochId },
          });
        }
      } else {
        if (
          epochCount === 0 &&
          currentTranscript?.provider === "sautech-live" &&
          currentTranscript.text.trim()
        ) {
          await transaction.captionTranscriptEpoch.create({
            data: {
              createdAt: currentTranscript.createdAt,
              digest: currentTranscript.digest || sha256(currentTranscript.text),
              finalizedAt: currentTranscript.updatedAt,
              firstSequence: 0,
              id: `legacy:${meeting.id}`,
              lastSequence: 0,
              meetingId: meeting.id,
              segments: currentTranscript.segments ?? jsonValue([]),
              text: currentTranscript.text,
            },
          });
        }

        await transaction.captionTranscriptEpoch.create({
          data: {
            createdAt: new Date(payload.segments[0]!.timestamp),
            digest: payload.digest,
            finalizedAt: new Date(),
            firstSequence: payload.sequenceStart,
            id: payload.epochId,
            lastSequence: payload.sequenceEnd,
            meetingId: meeting.id,
            segments: jsonValue(payload.segments),
            text: epochText,
          },
        });
      }

      const epochs = await transaction.captionTranscriptEpoch.findMany({
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: { id: true, segments: true, text: true },
        where: { meetingId: meeting.id },
      });
      const canonical = canonicalTranscript(epochs);
      const transcriptDigest = digestTranscript({
        provider: "sautech-live",
        segments: canonical.segments,
        text: canonical.text,
      });
      const transcriptChanged = !currentTranscript || currentTranscript.digest !== transcriptDigest;
      let transcript = currentTranscript;

      if (!currentTranscript) {
        transcript = await transaction.transcript.create({
          data: {
            digest: transcriptDigest,
            meetingId: meeting.id,
            provider: "sautech-live",
            segments: jsonValue(canonical.segments),
            text: canonical.text,
          },
        });
      } else if (currentTranscript.digest !== transcriptDigest) {
        transcript = await transaction.transcript.update({
          data: {
            digest: transcriptDigest,
            provider: "sautech-live",
            revision: { increment: 1 },
            segments: jsonValue(canonical.segments),
            text: canonical.text,
          },
          where: { id: currentTranscript.id },
        });
      }

      if (!transcript) {
        throw new Error("Transcript persistence failed.");
      }

      const triggerKey = `captions:${payload.epochId}:${payload.sequenceEnd}:${payload.digest}`;
      let job = await transaction.aiGenerationJob.findUnique({ where: { triggerKey } });

      if (transcriptChanged) {
        job = await enqueueAiGenerationInTransaction(transaction, {
          meetingId: meeting.id,
          notesTemplate: meeting.notesTemplate,
          preferredLanguage: meeting.organizer.preferredLanguage === "ar" ? "ar" : "en",
          transcriptDigest,
          transcriptRevision: transcript.revision,
          triggerKey,
        });
      }

      return {
        generationJobId: job?.id ?? null,
        generationJobStatus: job?.status ?? null,
        launchGeneration: transcriptChanged && job?.status === "queued",
        transcriptId: transcript.id,
        transcriptRevision: transcript.revision,
      };
    }, { timeout: 15_000 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Caption finalization failed.";
    const status =
      error instanceof FinalizeRequestError
        ? error.status
        : (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") ||
            message.includes("conflict") ||
            message.includes("different meeting")
          ? 409
          : 500;
    console.error(`Caption finalization failed for ${meetingIdentity.slug}: ${message}`);
    return NextResponse.json({ error: message }, { status });
  }

  revalidateMeetingPaths(meetingIdentity.slug);
  if (payload.waitForNotes && result.generationJobId) {
    if (result.generationJobStatus === "queued") {
      void runProcessMeeting(meetingIdentity.id, {
        generationJobId: result.generationJobId,
      }).catch((error) => {
        console.error(
          `Synchronous caption notes attempt failed for ${meetingIdentity.slug}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      });
    }

    const waited = await waitForGenerationTerminal(
      meetingIdentity.id,
      result.generationJobId,
    );
    revalidateMeetingPaths(meetingIdentity.slug);

    if (
      !waited.timedOut &&
      waited.job?.status === "succeeded" &&
      waited.enhancedNotes?.status === "done"
    ) {
      return NextResponse.json({
        enhancedNotesId: waited.enhancedNotes.id,
        epochId: payload.epochId,
        generationJobId: result.generationJobId,
        meetingId: meetingIdentity.id,
        segments: payload.segments.length,
        status: "done",
        transcriptId: result.transcriptId,
        transcriptRevision: result.transcriptRevision,
      });
    }

    if (!waited.timedOut) {
      const status = waited.job?.status === "superseded" ? 409 : 502;
      return NextResponse.json(
        {
          enhancedNotesId: waited.enhancedNotes?.id ?? null,
          epochId: payload.epochId,
          error: waited.job?.error ?? "AI notes generation did not complete.",
          generationJobId: result.generationJobId,
          meetingId: meetingIdentity.id,
          segments: payload.segments.length,
          status: waited.job?.status ?? "missing",
          transcriptId: result.transcriptId,
          transcriptRevision: result.transcriptRevision,
        },
        { status },
      );
    }

    return NextResponse.json(
      {
        enhancedNotesId: waited.enhancedNotes?.id ?? null,
        epochId: payload.epochId,
        generationJobId: result.generationJobId,
        meetingId: meetingIdentity.id,
        segments: payload.segments.length,
        status: waited.job?.status ?? "unknown",
        transcriptId: result.transcriptId,
        transcriptRevision: result.transcriptRevision,
        waitTimedOut: true,
      },
      { status: 202 },
    );
  }

  return NextResponse.json(
    {
      epochId: payload.epochId,
      generationJobId: result.generationJobId,
      meetingId: meetingIdentity.id,
      segments: payload.segments.length,
      status: result.launchGeneration
        ? "queued"
        : result.generationJobStatus ?? "unchanged",
      transcriptId: result.transcriptId,
      transcriptRevision: result.transcriptRevision,
    },
    { status: result.launchGeneration ? 202 : 200 },
  );
}
