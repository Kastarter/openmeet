import "server-only";

import crypto from "node:crypto";
import { rm } from "node:fs/promises";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { syncAiActionItemsForMeeting } from "@/lib/action-items";
import {
  projectActionItemSearchDocumentBestEffort,
  projectEnhancedNotesSearchDocumentBestEffort,
} from "@/lib/search/projection";
import { extractMono16kWavFromRecording } from "@/lib/ai/audio";
import { transcribeAudio } from "@/lib/ai/asr";
import { enhanceMeetingNotes } from "@/lib/ai/enhance";
import { decideAiGenerationDisposition } from "@/lib/ai/generation-retry.mjs";
import {
  digestGenerationContext,
  digestGenerationRoughNotes,
  digestGenerationTemplate,
  generationSourceDigestsMatch,
} from "@/lib/ai/generation-source.mjs";
import { resolveNotesTemplateForGeneration } from "@/lib/ai/templates.server";
import { prisma } from "@/lib/prisma";
import { createAiNotesReadyNotificationBestEffort } from "@/lib/notifications/service";

const GENERATION_LEASE_MS = 10 * 60 * 1000;
const GENERATION_HEARTBEAT_MS = 30 * 1000;

interface RunProcessMeetingOptions {
  forceTranscription?: boolean;
  generationJobId?: string;
  notesTemplate?: string | null;
  preferredLanguage?: "ar" | "en" | null;
  triggerKey?: string;
}

export interface EnqueueAiGenerationInput {
  meetingId: string;
  notesTemplate: string;
  preferredLanguage: "ar" | "en";
  transcriptDigest: string;
  transcriptRevision: number;
  triggerKey?: string | null;
}

class SupersededGenerationError extends Error {
  constructor(message = "A newer transcript or generation superseded this run.") {
    super(message);
    this.name = "SupersededGenerationError";
  }
}

function truncateError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown AI pipeline error";
  return message.slice(0, 4000);
}

function jsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value ?? [])) as Prisma.InputJsonValue;
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

export function digestTranscript({
  provider,
  segments,
  text,
}: {
  provider: string;
  segments: unknown;
  text: string;
}) {
  return sha256(JSON.stringify({ provider, segments: segments ?? null, text }));
}

function preferredLanguage(value: string | null | undefined): "ar" | "en" {
  return value === "ar" ? "ar" : "en";
}

function generationContext(meeting: {
  createdAt: Date;
  invites: Array<{ email: string; name: string | null }>;
  organizer: { email: string; name: string };
  scheduledAt: Date | null;
  title: string;
}) {
  return {
    attendees: [
      { email: meeting.organizer.email, name: meeting.organizer.name },
      ...meeting.invites.map((invite) => ({
        email: invite.email,
        name: invite.name ?? invite.email,
      })),
    ],
    meetingDateTime: (meeting.scheduledAt ?? meeting.createdAt).toISOString(),
    meetingTitle: meeting.title,
  };
}

function revalidateMeetingPages(slug: string) {
  try {
    revalidatePath("/");
    revalidatePath("/notes");
    revalidatePath("/todos");
    revalidatePath(`/m/${slug}`);
    revalidatePath(`/m/${slug}/notes`);
  } catch {
    // Direct verifier scripts run outside a Next request context.
  }
}

async function lockMeeting(
  transaction: Prisma.TransactionClient,
  meetingId: string,
) {
  await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${meetingId}))::text`;
}

export async function enqueueAiGenerationInTransaction(
  transaction: Prisma.TransactionClient,
  input: EnqueueAiGenerationInput,
) {
  await lockMeeting(transaction, input.meetingId);

  if (input.triggerKey) {
    const existing = await transaction.aiGenerationJob.findUnique({
      where: { triggerKey: input.triggerKey },
    });

    if (existing) {
      return existing;
    }
  }

  const job = await transaction.aiGenerationJob.create({
    data: {
      meetingId: input.meetingId,
      notesTemplate: input.notesTemplate,
      preferredLanguage: input.preferredLanguage,
      transcriptDigest: input.transcriptDigest,
      transcriptRevision: input.transcriptRevision,
      triggerKey: input.triggerKey ?? null,
    },
  });
  const now = new Date();

  await transaction.aiGenerationJob.updateMany({
    data: {
      error: "Superseded by a newer generation request.",
      finishedAt: now,
      leaseExpiresAt: null,
      leaseOwner: null,
      status: "superseded",
    },
    where: {
      id: { not: job.id },
      meetingId: input.meetingId,
      status: { in: ["queued", "running"] },
    },
  });
  await transaction.enhancedNotes.upsert({
    create: {
      actionItems: [],
      contentMd: "",
      error: null,
      generationId: job.id,
      meetingId: input.meetingId,
      provider: "pending",
      sourceDigest: input.transcriptDigest,
      sourceRevision: input.transcriptRevision,
      status: "pending",
      summaryMd: "",
      template: input.notesTemplate,
    },
    update: {
      error: null,
      generationId: job.id,
      generationStartedAt: null,
      provider: "pending",
      sourceDigest: input.transcriptDigest,
      sourceRevision: input.transcriptRevision,
      status: "pending",
      template: input.notesTemplate,
      version: { increment: 1 },
    },
    where: { meetingId: input.meetingId },
  });

  return job;
}

export async function expireStaleAiGenerations() {
  const now = new Date();
  const staleJobs = await prisma.aiGenerationJob.findMany({
    select: {
      attempts: true,
      id: true,
      leaseExpiresAt: true,
      leaseOwner: true,
      meetingId: true,
    },
    where: {
      status: "running",
      OR: [
        { leaseExpiresAt: { lt: now } },
        { leaseExpiresAt: null },
      ],
    },
  });
  let transitioned = 0;

  for (const job of staleJobs) {
    await prisma.$transaction(async (transaction) => {
      const disposition = decideAiGenerationDisposition({
        attempts: job.attempts,
        leaseExpired: true,
        nowMs: now.getTime(),
      });
      const retryAt = disposition.nextRunAtMs
        ? new Date(disposition.nextRunAtMs)
        : null;
      const error = disposition.retry
        ? `AI notes generation lease expired after attempt ${job.attempts}; retry scheduled for ${retryAt?.toISOString()}.`
        : `AI notes generation timed out after ${job.attempts} attempts. Please use Regenerate to try again.`;
      const changed = await transaction.aiGenerationJob.updateMany({
        data: disposition.retry
          ? {
              error,
              finishedAt: null,
              leaseExpiresAt: null,
              leaseOwner: null,
              runAfter: retryAt ?? now,
              startedAt: null,
              status: "queued",
            }
          : {
              error,
              finishedAt: now,
              leaseExpiresAt: null,
              leaseOwner: null,
              status: "failed",
            },
        where: {
          id: job.id,
          leaseExpiresAt: job.leaseExpiresAt,
          leaseOwner: job.leaseOwner,
          status: "running",
        },
      });

      if (changed.count > 0) {
        transitioned += changed.count;
        await transaction.enhancedNotes.updateMany({
          data: disposition.retry
            ? {
                error: null,
                generationStartedAt: null,
                status: "pending",
                version: { increment: 1 },
              }
            : {
                error,
                generationStartedAt: null,
                status: "failed",
                version: { increment: 1 },
              },
          where: {
            generationId: job.id,
            meetingId: job.meetingId,
            status: { in: ["pending", "running"] },
          },
        });
      }
    });
  }

  return transitioned;
}

async function claimGenerationJob(jobId?: string) {
  await expireStaleAiGenerations();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = await prisma.aiGenerationJob.findFirst({
      orderBy: { createdAt: "asc" },
      where: {
        ...(jobId ? { id: jobId } : {}),
        runAfter: { lte: new Date() },
        status: "queued",
      },
    });

    if (!candidate) {
      return null;
    }

    const now = new Date();
    const leaseOwner = crypto.randomUUID();
    const claimed = await prisma.$transaction(async (transaction) => {
      const result = await transaction.aiGenerationJob.updateMany({
        data: {
          attempts: { increment: 1 },
          error: null,
          leaseExpiresAt: new Date(now.getTime() + GENERATION_LEASE_MS),
          leaseOwner,
          contextDigest: null,
          roughNotesDigest: null,
          startedAt: now,
          status: "running",
          templateDigest: null,
        },
        where: {
          id: candidate.id,
          runAfter: { lte: now },
          status: "queued",
        },
      });

      if (result.count === 0) {
        return null;
      }

      const notes = await transaction.enhancedNotes.updateMany({
        data: {
          error: null,
          generationStartedAt: now,
          status: "running",
          version: { increment: 1 },
        },
        where: {
          generationId: candidate.id,
          meetingId: candidate.meetingId,
          sourceDigest: candidate.transcriptDigest,
          sourceRevision: candidate.transcriptRevision,
        },
      });

      if (notes.count === 0) {
        await transaction.aiGenerationJob.update({
          data: {
            error: "Superseded before the job was claimed.",
            finishedAt: now,
            leaseExpiresAt: null,
            leaseOwner: null,
            status: "superseded",
          },
          where: { id: candidate.id, leaseOwner },
        });
        return null;
      }

      const job = await transaction.aiGenerationJob.findUnique({
        where: { id: candidate.id },
      });

      return job ? { job, leaseOwner } : null;
    });

    if (claimed) {
      return claimed;
    }
  }

  return null;
}

type MeetingNoteReadClient = Pick<Prisma.TransactionClient, "meetingNote">;

async function getRoughNotes(
  meetingId: string,
  userId: string,
  client: MeetingNoteReadClient = prisma,
) {
  const note = await client.meetingNote.findUnique({
    select: { contentMd: true },
    where: {
      meetingId_userId: { meetingId, userId },
    },
  });

  return note?.contentMd ?? "";
}

function startGenerationHeartbeat(jobId: string, leaseOwner: string) {
  let stopped = false;
  let inFlight: Promise<void> | null = null;

  const renewLease = async () => {
    const updated = await prisma.$executeRaw`
      UPDATE "AiGenerationJob"
      SET "leaseExpiresAt" = GREATEST(
            "leaseExpiresAt",
            CURRENT_TIMESTAMP + (${GENERATION_LEASE_MS} * INTERVAL '1 millisecond')
          ),
          "updatedAt" = CURRENT_TIMESTAMP
      WHERE id = ${jobId}
        AND "leaseOwner" = ${leaseOwner}
        AND status = 'running'::"AiGenerationStatus"
        AND "leaseExpiresAt" > CURRENT_TIMESTAMP
    `;

    if (!stopped && updated === 0) {
      console.warn(`AI generation lease ownership was lost for ${jobId}.`);
    }
  };

  const timer = setInterval(() => {
    if (inFlight) {
      return;
    }

    inFlight = renewLease()
      .catch((error) => {
        console.error(`AI generation heartbeat failed for ${jobId}: ${truncateError(error)}`);
      })
      .finally(() => {
        inFlight = null;
      });
  }, GENERATION_HEARTBEAT_MS);
  timer.unref?.();
  return async () => {
    stopped = true;
    clearInterval(timer);
    await inFlight;
  };
}

async function markGenerationFailure(
  jobId: string,
  leaseOwner: string,
  error: unknown,
) {
  const message = truncateError(error);
  const now = new Date();

  return prisma.$transaction(async (transaction) => {
    const job = await transaction.aiGenerationJob.findFirst({
      select: { attempts: true, meetingId: true },
      where: {
        id: jobId,
        leaseExpiresAt: { gt: now },
        leaseOwner,
        status: "running",
      },
    });

    if (!job) {
      return { applied: false, retry: false, status: "stale" as const };
    }

    const disposition = decideAiGenerationDisposition({
      attempts: job.attempts,
      error,
      nowMs: now.getTime(),
    });
    const retryAt = disposition.nextRunAtMs
      ? new Date(disposition.nextRunAtMs)
      : null;
    const storedError = disposition.retry
      ? `${message} Retry scheduled for ${retryAt?.toISOString()}.`
      : disposition.exhausted && disposition.classification === "transient"
        ? `${message} AI notes generation exhausted ${job.attempts} attempts.`
        : message;
    const changed = await transaction.aiGenerationJob.updateMany({
      data: disposition.retry
        ? {
            error: storedError,
            finishedAt: null,
            leaseExpiresAt: null,
            leaseOwner: null,
            runAfter: retryAt ?? now,
            startedAt: null,
            status: "queued",
          }
        : {
            error: storedError,
            finishedAt: now,
            leaseExpiresAt: null,
            leaseOwner: null,
            status: "failed",
          },
      where: {
        id: jobId,
        leaseExpiresAt: { gt: now },
        leaseOwner,
        status: "running",
      },
    });

    if (changed.count === 0) {
      return { applied: false, retry: false, status: "stale" as const };
    }

    await transaction.enhancedNotes.updateMany({
      data: disposition.retry
        ? {
            error: null,
            generationStartedAt: null,
            status: "pending",
            version: { increment: 1 },
          }
        : {
            error: storedError,
            generationStartedAt: null,
            status: "failed",
            version: { increment: 1 },
          },
      where: {
        generationId: jobId,
        meetingId: job.meetingId,
        status: { in: ["pending", "running"] },
      },
    });

    return {
      applied: true,
      retry: disposition.retry,
      status: disposition.status,
    };
  });
}

async function markGenerationSuperseded(
  jobId: string,
  leaseOwner: string,
  message = "A newer transcript, template, or generation superseded this run.",
) {
  const now = new Date();

  await prisma.$transaction(async (transaction) => {
    const job = await transaction.aiGenerationJob.findFirst({
      select: { meetingId: true },
      where: {
        id: jobId,
        leaseExpiresAt: { gt: now },
        leaseOwner,
        status: "running",
      },
    });

    if (!job) {
      return;
    }

    const changed = await transaction.aiGenerationJob.updateMany({
      data: {
        error: message,
        finishedAt: now,
        leaseExpiresAt: null,
        leaseOwner: null,
        status: "superseded",
      },
      where: {
        id: jobId,
        leaseExpiresAt: { gt: now },
        leaseOwner,
        status: "running",
      },
    });

    if (changed.count === 0) {
      return;
    }
    await transaction.enhancedNotes.updateMany({
      data: {
        error: `${message} Use Regenerate to create notes from the current meeting state.`,
        generationStartedAt: null,
        status: "failed",
        version: { increment: 1 },
      },
      where: {
        generationId: jobId,
        meetingId: job.meetingId,
        status: { in: ["pending", "running"] },
      },
    });
  });
}

async function publishGenerationResult({
  enhanced,
  jobId,
  leaseOwner,
}: {
  enhanced: Awaited<ReturnType<typeof enhanceMeetingNotes>>;
  jobId: string;
  leaseOwner: string;
}) {
  const publication = await prisma.$transaction(async (transaction) => {
    const publicationStartedAt = new Date();
    const job = await transaction.aiGenerationJob.findFirst({
      where: {
        id: jobId,
        leaseExpiresAt: { gt: publicationStartedAt },
        leaseOwner,
        status: "running",
      },
    });

    if (!job) {
      throw new SupersededGenerationError();
    }

    await lockMeeting(transaction, job.meetingId);
    const lockedMeetings = await transaction.$queryRaw<Array<{ organizerId: string }>>`
      SELECT "organizerId"
      FROM "Meeting"
      WHERE "id" = ${job.meetingId}
      FOR UPDATE
    `;
    const lockedMeeting = lockedMeetings[0];

    if (!lockedMeeting) {
      throw new SupersededGenerationError();
    }

    await transaction.$queryRaw`
      SELECT "id"
      FROM "User"
      WHERE "id" = ${lockedMeeting.organizerId}
      FOR SHARE
    `;
    const [meeting, transcript] = await Promise.all([
      transaction.meeting.findUnique({
        select: {
          createdAt: true,
          invites: {
            orderBy: { email: "asc" },
            select: { email: true, name: true },
          },
          notesTemplate: true,
          organizer: {
            select: {
              email: true,
              emailNotificationsEnabled: true,
              id: true,
              name: true,
            },
          },
          organizerId: true,
          scheduledAt: true,
          slug: true,
          title: true,
        },
        where: { id: job.meetingId },
      }),
      transaction.transcript.findUnique({
        select: { digest: true, revision: true },
        where: { meetingId: job.meetingId },
      }),
    ]);

    if (
      !meeting ||
      !transcript ||
      meeting.notesTemplate !== job.notesTemplate ||
      transcript.revision !== job.transcriptRevision ||
      transcript.digest !== job.transcriptDigest
    ) {
      throw new SupersededGenerationError();
    }

    await transaction.$queryRaw`
      SELECT "id"
      FROM "CustomNotesTemplate"
      WHERE "id" = ${job.notesTemplate}
        AND "ownerId" = ${meeting.organizerId}
      FOR SHARE
    `;
    await transaction.$queryRaw`
      SELECT "id"
      FROM "MeetingNote"
      WHERE "meetingId" = ${job.meetingId}
        AND "userId" = ${meeting.organizerId}
      FOR SHARE
    `;

    let currentTemplate;

    try {
      currentTemplate = await resolveNotesTemplateForGeneration(
        job.notesTemplate,
        meeting.organizerId,
        transaction,
      );
    } catch {
      throw new SupersededGenerationError();
    }

    const currentRoughNotes = await getRoughNotes(
      job.meetingId,
      meeting.organizerId,
      transaction,
    );

    if (
      !generationSourceDigestsMatch(
        {
          contextDigest: job.contextDigest,
          roughNotesDigest: job.roughNotesDigest,
          templateDigest: job.templateDigest,
        },
        {
          contextDigest: digestGenerationContext(generationContext(meeting)),
          roughNotesDigest: digestGenerationRoughNotes(currentRoughNotes),
          templateDigest: digestGenerationTemplate(currentTemplate),
        },
      )
    ) {
      throw new SupersededGenerationError(
        "The notes template or organizer rough notes changed during generation.",
      );
    }

    const completedJob = await transaction.aiGenerationJob.updateMany({
      data: {
        error: null,
        finishedAt: new Date(),
        leaseExpiresAt: null,
        leaseOwner: null,
        status: "succeeded",
      },
      where: {
        id: job.id,
        leaseExpiresAt: { gt: new Date() },
        leaseOwner,
        status: "running",
      },
    });

    if (completedJob.count === 0) {
      throw new SupersededGenerationError();
    }

    const notesUpdate = await transaction.enhancedNotes.updateMany({
      data: {
        actionItems: jsonValue(enhanced.actionItems),
        contentMd: enhanced.contentMd,
        editedAt: null,
        editedById: null,
        error: null,
        generationStartedAt: null,
        language: preferredLanguage(job.preferredLanguage),
        provider: enhanced.provider,
        status: "done",
        summaryMd: enhanced.summaryMd,
        template: enhanced.template,
        version: { increment: 1 },
      },
      where: {
        generationId: job.id,
        meetingId: job.meetingId,
        sourceDigest: job.transcriptDigest,
        sourceRevision: job.transcriptRevision,
        status: "running",
      },
    });

    if (notesUpdate.count === 0) {
      throw new SupersededGenerationError();
    }

    await syncAiActionItemsForMeeting(
      job.meetingId,
      enhanced.actionItems.map((actionItem) => ({
        due: actionItem.due,
        owner: actionItem.owner,
        text: actionItem.item,
      })),
      transaction,
    );
    await projectEnhancedNotesSearchDocumentBestEffort(transaction, job.meetingId);
    const projectedActionItems = await transaction.actionItem.findMany({
      select: { id: true },
      where: { dismissedAt: null, meetingId: job.meetingId },
    });
    for (const actionItem of projectedActionItems) {
      await projectActionItemSearchDocumentBestEffort(transaction, actionItem.id);
    }
    return {
      enhancedNotes: await transaction.enhancedNotes.findUniqueOrThrow({
        where: { meetingId: job.meetingId },
      }),
      notificationInput: {
        generationJobId: job.id,
        meetingId: job.meetingId,
        meetingSlug: meeting.slug,
        meetingTitle: meeting.title,
        organizer: meeting.organizer,
      },
    };
  });

  await createAiNotesReadyNotificationBestEffort(publication.notificationInput);

  return publication.enhancedNotes;
}

export async function runAiGenerationJob(jobId?: string) {
  const claim = await claimGenerationJob(jobId);

  if (!claim) {
    return null;
  }

  const { job, leaseOwner } = claim;
  const stopHeartbeat = startGenerationHeartbeat(job.id, leaseOwner);

  try {
    const meeting = await prisma.meeting.findUnique({
      include: {
        invites: { orderBy: { email: "asc" } },
        organizer: true,
        transcript: true,
      },
      where: { id: job.meetingId },
    });

    if (!meeting?.transcript) {
      throw new Error("The generation transcript is no longer available.");
    }

    if (
      meeting.transcript.revision !== job.transcriptRevision ||
      meeting.transcript.digest !== job.transcriptDigest ||
      meeting.notesTemplate !== job.notesTemplate
    ) {
      throw new SupersededGenerationError();
    }

    let template;

    try {
      template = await resolveNotesTemplateForGeneration(
        job.notesTemplate,
        meeting.organizerId,
      );
    } catch {
      throw new SupersededGenerationError(
        "The notes template changed or became unavailable during generation.",
      );
    }
    const roughNotes = await getRoughNotes(meeting.id, meeting.organizerId);
    const context = generationContext(meeting);
    const boundSources = await prisma.aiGenerationJob.updateMany({
      data: {
        contextDigest: digestGenerationContext(context),
        roughNotesDigest: digestGenerationRoughNotes(roughNotes),
        templateDigest: digestGenerationTemplate(template),
      },
      where: {
        id: job.id,
        leaseExpiresAt: { gt: new Date() },
        leaseOwner,
        status: "running",
      },
    });

    if (boundSources.count === 0) {
      throw new SupersededGenerationError();
    }

    const enhanced = await enhanceMeetingNotes({
      ...context,
      notesTemplate: template.key,
      notesTemplateDefinition: template,
      preferredLanguage: preferredLanguage(job.preferredLanguage),
      roughNotes,
      transcript: meeting.transcript.text,
    });
    const enhancedNotes = await publishGenerationResult({
      enhanced,
      jobId: job.id,
      leaseOwner,
    });

    revalidateMeetingPages(meeting.slug);
    return { enhancedNotes, transcript: meeting.transcript };
  } catch (error) {
    if (error instanceof SupersededGenerationError) {
      await markGenerationSuperseded(job.id, leaseOwner, error.message);
      return null;
    }

    const failure = await markGenerationFailure(job.id, leaseOwner, error);

    if (!failure.applied || failure.retry) {
      return null;
    }

    throw error;
  } finally {
    await stopHeartbeat();
  }
}

export async function processQueuedAiGenerationJobs(limit = 2) {
  const results: Array<{ error?: string; jobId: string; status: string }> = [];

  await expireStaleAiGenerations();

  for (let index = 0; index < limit; index += 1) {
    const next = await prisma.aiGenerationJob.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
      where: { runAfter: { lte: new Date() }, status: "queued" },
    });

    if (!next) {
      break;
    }

    try {
      const result = await runAiGenerationJob(next.id);
      const current = result
        ? null
        : await prisma.aiGenerationJob.findUnique({
            select: { status: true },
            where: { id: next.id },
          });
      results.push({
        jobId: next.id,
        status: result ? "succeeded" : (current?.status ?? "superseded"),
      });
    } catch (error) {
      const current = await prisma.aiGenerationJob.findUnique({
        select: { status: true },
        where: { id: next.id },
      });
      results.push({
        error: truncateError(error),
        jobId: next.id,
        status: current?.status ?? "failed",
      });
    }
  }

  return results;
}

async function saveBatchTranscript({
  meetingId,
  provider,
  segments,
  text,
}: {
  meetingId: string;
  provider: string;
  segments: unknown;
  text: string;
}) {
  return prisma.$transaction(async (transaction) => {
    await lockMeeting(transaction, meetingId);
    const current = await transaction.transcript.findUnique({
      where: { meetingId },
    });

    // A live caption transcript wins over a later recording transcript.
    if (
      (current?.provider === "sautech-live" || current?.provider === "openmeet-live") &&
      current.text.trim()
    ) {
      return current;
    }

    const digest = digestTranscript({ provider, segments, text });

    if (!current) {
      return transaction.transcript.create({
        data: {
          digest,
          meetingId,
          provider,
          segments: segments ? jsonValue(segments) : Prisma.JsonNull,
          text,
        },
      });
    }

    if (current.digest === digest) {
      return current;
    }

    return transaction.transcript.update({
      data: {
        digest,
        provider,
        revision: { increment: 1 },
        segments: segments ? jsonValue(segments) : Prisma.JsonNull,
        text,
      },
      where: { id: current.id },
    });
  });
}

export async function enqueueMeetingGeneration(
  meetingId: string,
  options: RunProcessMeetingOptions,
) {
  return prisma.$transaction(async (transaction) => {
    await lockMeeting(transaction, meetingId);
    const lockedMeeting = await transaction.meeting.findUnique({
      include: { organizer: true, transcript: true },
      where: { id: meetingId },
    });

    if (!lockedMeeting) {
      throw new Error("Meeting not found.");
    }

    const requestedTemplate = options.notesTemplate ?? lockedMeeting.notesTemplate;

    await transaction.$queryRaw`
      SELECT "id"
      FROM "CustomNotesTemplate"
      WHERE "id" = ${requestedTemplate}
        AND "ownerId" = ${lockedMeeting.organizerId}
      FOR SHARE
    `;
    const template = await resolveNotesTemplateForGeneration(
      requestedTemplate,
      lockedMeeting.organizerId,
      transaction,
    );

    if (lockedMeeting.notesTemplate !== template.key) {
      await transaction.meeting.update({
        data: { notesTemplate: template.key },
        where: { id: meetingId },
      });
    }

    const transcript = lockedMeeting.transcript;

    if (!transcript?.text.trim()) {
      throw new Error("A transcript is required before AI notes can be generated.");
    }

    const transcriptDigest = transcript.digest || digestTranscript(transcript);

    if (!transcript.digest) {
      await transaction.transcript.update({
        data: { digest: transcriptDigest },
        where: { id: transcript.id },
      });
    }

    return enqueueAiGenerationInTransaction(transaction, {
      meetingId,
      notesTemplate: template.key,
      preferredLanguage: preferredLanguage(
        options.preferredLanguage ?? lockedMeeting.organizer.preferredLanguage,
      ),
      transcriptDigest,
      transcriptRevision: transcript.revision,
      triggerKey: options.triggerKey ?? `manual:${meetingId}:${crypto.randomUUID()}`,
    });
  });
}

export async function runProcessMeeting(
  meetingId: string,
  options: RunProcessMeetingOptions = {},
) {
  let workDir: string | null = null;

  try {
    if (!options.generationJobId) {
      const meeting = await prisma.meeting.findUnique({
        include: {
          recordings: {
            orderBy: { createdAt: "desc" },
            take: 1,
            where: { status: "uploaded" },
          },
          transcript: true,
        },
        where: { id: meetingId },
      });

      if (!meeting) {
        throw new Error("Meeting not found.");
      }

      if (!meeting.transcript || options.forceTranscription) {
        const recording = meeting.recordings[0];

        if (!recording) {
          throw new Error(
            "A completed recording or live caption transcript is required before AI notes can be generated.",
          );
        }

        const extracted = await extractMono16kWavFromRecording({
          objectKey: recording.objectKey,
          recordingId: recording.id,
        });
        workDir = extracted.workDir;
        const asrResult = await transcribeAudio(extracted.wavPath);

        await saveBatchTranscript({
          meetingId,
          provider: asrResult.provider,
          segments: asrResult.segments,
          text: asrResult.text,
        });
      }
    }

    const job = options.generationJobId
      ? await prisma.aiGenerationJob.findUnique({ where: { id: options.generationJobId } })
      : await enqueueMeetingGeneration(meetingId, options);

    if (!job || job.meetingId !== meetingId) {
      throw new Error("AI generation job was not found for this meeting.");
    }

    const result = await runAiGenerationJob(job.id);

    if (result) {
      return result;
    }

    const currentJob = await prisma.aiGenerationJob.findUnique({
      where: { id: job.id },
    });
    const currentNotes = await prisma.enhancedNotes.findUnique({
      where: { meetingId },
    });
    const currentTranscript = await prisma.transcript.findUniqueOrThrow({
      where: { meetingId },
    });

    if (currentJob?.status === "succeeded" && currentNotes) {
      return { enhancedNotes: currentNotes, transcript: currentTranscript };
    }

    if (
      currentNotes &&
      (currentNotes.status === "pending" || currentNotes.status === "running")
    ) {
      return { enhancedNotes: currentNotes, transcript: currentTranscript };
    }

    if (currentJob?.status === "failed") {
      throw new Error(currentJob.error ?? "AI notes generation failed.");
    }

    throw new Error("AI notes generation is already running or was superseded.");
  } finally {
    if (workDir) {
      await rm(workDir, { force: true, recursive: true });
    }
  }
}
