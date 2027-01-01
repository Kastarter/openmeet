import "server-only";

import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { once } from "node:events";
import os from "node:os";
import path from "node:path";
import { revalidatePath } from "next/cache";
import {
  EgressClient,
  EgressStatus,
  EncodedFileOutput,
  EncodedFileType,
  EncodingOptionsPreset,
  S3Upload,
  type EgressInfo,
} from "livekit-server-sdk";
import { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { isMultiTenant } from "@/lib/identity-config";
import { participantMeetingByIdWhere } from "@/lib/meeting-access";
import { getLiveKitConfig, liveKitRoomNameForSlug } from "@/lib/livekit";
import { enqueueRecordingReadyEmailOutboxJob } from "@/lib/meeting-email-outbox";
import { prisma } from "@/lib/prisma";
import { recordingInputOptions } from "@/lib/recording/media-tools.mjs";
import { egressLayout, maxRecordingSeconds, recordingMode } from "@/lib/recording/config";
import {
  bucketEgressOutcome,
  egressNeedsBucketCheck,
  egressOutcome,
  RECORDING_STALE_MS,
  normalizeRecordingContentType,
  RECORDING_ASSEMBLY_LEASE_MS,
  RECORDING_CHUNK_MS,
  RECORDING_DISABLED_MESSAGE,
  recordingLimitReached,
  recordingObjectKey,
  recordingPartKey,
  resolveRecordingDuration,
} from "@/lib/recording/live-recording.mjs";
import {
  deleteRecordingObjects,
  ensureRecordingsBucket,
  getEgressStorageConfig,
  openRecordingObject,
  putRecordingPartObject,
  recordingObjectSize,
  uploadRecordingObject,
} from "@/lib/storage";

/**
 * Live call recording. One capture at a time per meeting (a partial unique
 * index on Recording), started and stopped by a host:
 *
 * - `egress`: LiveKit Egress composites the room and uploads an MP4 straight
 *   to our S3 bucket; the `egress_ended` webhook (or the sweeper asking
 *   LiveKit) finishes the row.
 * - `browser`: the host's tab composites the stage and uploads ~2 s chunks
 *   here; stop, or the sweeper when chunks stop arriving, joins them into one
 *   file (remuxed with ffmpeg when it is installed, so the file seeks).
 *
 * A finished recording becomes `uploaded` and queues the "recording ready"
 * email, exactly like the old file-drop ingest.
 */

export class RecordingError extends Error {
  constructor(
    readonly code:
      | "already_recording"
      | "egress_unavailable"
      | "invalid_content_type"
      | "limit_reached"
      | "not_found"
      | "not_recording"
      | "out_of_order"
      | "recording_disabled"
      | "recording_unavailable",
    readonly status: number,
    message: string,
    readonly detail?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "RecordingError";
  }
}

// A 4 h capture at the browser encoder's target bitrate is about 3.6 GiB.
// Cap the total as well as each request on a shared installation.
export const CLOUD_BROWSER_RECORDING_BYTES = 4 * 1024 ** 3;

const LIVE_WHERE = {
  deletedAt: null,
  endedAt: null,
  source: { not: null },
  status: "recording",
} satisfies Prisma.RecordingWhereInput;

/** Recording policy belongs to the meeting, independently of its host's other teams. */
export async function isRecordingAllowedForMeeting(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: { organization: { select: { recordingAllowed: true } } },
    where: { id: meetingId },
  });
  return meeting?.organization.recordingAllowed ?? false;
}

/**
 * Stops and saves every live capture in an organization's meetings (an admin
 * turned recording off). Nothing is discarded: browser captures are joined
 * from the chunks already uploaded, and LiveKit finishes Egress files.
 * Returns the finalize steps to run in the background.
 */
export async function stopOrganizationRecordings(organizationId: string) {
  const live = await prisma.recording.findMany({
    select: { id: true, meetingId: true },
    take: 200,
    where: {
      ...LIVE_WHERE,
      meeting: { organizationId },
    },
  });
  const stopped: Array<{ finalize: (() => Promise<unknown>) | null; id: string }> = [];
  for (const row of live) {
    const result = await stopMeetingRecording({ meetingId: row.meetingId, recordingId: row.id });
    if (result) stopped.push({ finalize: result.finalize, id: result.id });
  }
  return stopped;
}

export interface ActiveRecordingDto {
  id: string;
  source: "browser" | "egress";
  startedAt: string;
  startedById: string | null;
  startedByName: string | null;
}

async function toDto(row: {
  id: string;
  source: string | null;
  startedAt: Date | null;
  startedById: string | null;
  createdAt: Date;
}): Promise<ActiveRecordingDto> {
  const starter = row.startedById
    ? await prisma.user.findUnique({ select: { name: true }, where: { id: row.startedById } })
    : null;
  return {
    id: row.id,
    source: row.source === "egress" ? "egress" : "browser",
    startedAt: (row.startedAt ?? row.createdAt).toISOString(),
    startedById: row.startedById,
    startedByName: starter?.name ?? null,
  };
}

const ACTIVE_SELECT = {
  createdAt: true,
  id: true,
  source: true,
  startedAt: true,
  startedById: true,
} as const;

/**
 * The meeting's most recent capture that ended in the last 10 minutes, so a
 * host learns when a recording failed by itself (Egress could not start,
 * storage refused it) instead of the indicator just disappearing.
 */
export async function getRecentlyEndedRecording(meetingId: string) {
  const row = await prisma.recording.findFirst({
    orderBy: { endedAt: "desc" },
    select: { failedAt: true, failureReason: true, id: true, status: true },
    where: {
      endedAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
      meetingId,
      source: { not: null },
    },
  });
  return row
    ? {
        failureReason: row.failedAt ? (row.failureReason ?? "The recording failed.") : null,
        id: row.id,
        saved: row.status === "uploaded",
      }
    : null;
}

export async function getActiveRecording(meetingId: string) {
  const row = await prisma.recording.findFirst({
    orderBy: { createdAt: "desc" },
    select: ACTIVE_SELECT,
    where: { ...LIVE_WHERE, meetingId },
  });
  return row ? toDto(row) : null;
}

function isUniqueViolation(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function egressClient() {
  const config = getLiveKitConfig();
  if (!config) {
    throw new RecordingError("egress_unavailable", 503, "LiveKit is not configured.");
  }
  return new EgressClient(config.httpUrl, config.apiKey, config.apiSecret);
}

async function startEgress(slug: string, objectKey: string) {
  const storage = getEgressStorageConfig();
  const output = new EncodedFileOutput({
    fileType: EncodedFileType.MP4,
    filepath: objectKey,
    output: {
      case: "s3",
      value: new S3Upload({
        accessKey: storage.accessKeyId,
        bucket: storage.bucket,
        contentDisposition: "inline",
        endpoint: storage.endpoint,
        forcePathStyle: true,
        region: storage.region,
        secret: storage.secretAccessKey,
      }),
    },
  });
  // The bucket must exist before Egress uploads into it.
  await ensureRecordingsBucket();
  return egressClient().startRoomCompositeEgress(await liveKitRoomNameForSlug(slug), output, {
    encodingOptions: EncodingOptionsPreset.H264_720P_30,
    layout: egressLayout(),
  });
}

export async function startMeetingRecording(input: {
  contentType?: string | null;
  meetingId: string;
  slug: string;
  userId: string;
}) {
  const mode = recordingMode();
  if (mode === "off") {
    throw new RecordingError("recording_unavailable", 503, "Recording is not available here.");
  }
  if (!(await isRecordingAllowedForMeeting(input.meetingId))) {
    throw new RecordingError("recording_disabled", 403, RECORDING_DISABLED_MESSAGE);
  }

  const existing = await getActiveRecording(input.meetingId);
  if (existing) {
    throw new RecordingError("already_recording", 409, "This meeting is already being recorded.", {
      active: existing,
    });
  }

  const type =
    mode === "egress"
      ? { contentType: "video/mp4" as const, extension: "mp4" as const }
      : normalizeRecordingContentType(input.contentType);
  if (!type) {
    throw new RecordingError(
      "invalid_content_type",
      400,
      "This browser cannot record in a supported format (MP4 or WebM).",
    );
  }

  const id = randomUUID();
  const objectKey = recordingObjectKey(input.slug, id, type.extension);
  const startedAt = new Date();

  try {
    await prisma.recording.create({
      data: {
        contentType: type.contentType,
        id,
        meetingId: input.meetingId,
        objectKey,
        sizeBytes: 0,
        source: mode,
        startedAt,
        startedById: input.userId,
        status: "recording",
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      const active = await getActiveRecording(input.meetingId);
      throw new RecordingError("already_recording", 409, "This meeting is already being recorded.", {
        active,
      });
    }
    throw error;
  }

  if (mode === "egress") {
    let info: EgressInfo;
    try {
      info = await startEgress(input.slug, objectKey);
    } catch (error) {
      console.error("LiveKit Egress could not start a recording", {
        error: error instanceof Error ? error.message : String(error),
        meetingId: input.meetingId,
      });
      await prisma.recording.update({
        data: {
          deletedAt: new Date(),
          endedAt: new Date(),
          failedAt: new Date(),
          failureReason: "The recorder (LiveKit Egress) could not start.",
          status: "ingesting",
        },
        where: { id },
      });
      throw new RecordingError(
        "egress_unavailable",
        503,
        "The recorder could not start. Check that the LiveKit Egress service is running.",
      );
    }
    await prisma.recording.update({ data: { egressId: info.egressId }, where: { id } });
  }

  revalidateMeeting(input.meetingId);
  return {
    contentType: type.contentType,
    id,
    maxSeconds: maxRecordingSeconds(),
    source: mode,
    startedAt: startedAt.toISOString(),
  };
}

/**
 * Stores one browser chunk. Chunks arrive in order (the recorder uploads them
 * one at a time); a retry of the last stored chunk is accepted and ignored.
 */
export async function appendRecordingPart(input: {
  data: Uint8Array;
  recordingId: string;
  sequence: number;
  meetingId: string;
  user: CurrentUser;
}) {
  const row = await prisma.recording.findFirst({
    select: {
      endedAt: true,
      objectKey: true,
      partCount: true,
      partBytes: true,
      startedAt: true,
      status: true,
    },
    where: {
      deletedAt: null,
      id: input.recordingId,
      source: "browser",
      meeting: participantMeetingByIdWhere(input.user, input.meetingId),
      startedById: input.user.id,
    },
  });

  if (!row) {
    throw new RecordingError("not_found", 404, "Recording not found.");
  }
  if (row.status !== "recording" || row.endedAt) {
    throw new RecordingError("not_recording", 409, "This recording has already stopped.");
  }
  if (input.sequence > row.partCount) {
    throw new RecordingError("out_of_order", 409, "A recording chunk is missing.", {
      expected: row.partCount,
    });
  }

  if (input.sequence < row.partCount) {
    return { duplicate: true, partCount: row.partCount };
  }
  const byteLimit = isMultiTenant() ? CLOUD_BROWSER_RECORDING_BYTES : Number.POSITIVE_INFINITY;
  const remaining = byteLimit - Number(row.partBytes);
  if (input.data.byteLength > remaining) {
    throw new RecordingError("limit_reached", 413, "The recording reached its maximum size.");
  }
  const limit = maxRecordingSeconds();
  if (recordingLimitReached({ maxSeconds: limit + 30, startedAt: row.startedAt })) {
    throw new RecordingError("limit_reached", 413, "The recording reached its maximum length.");
  }

  const stored = await putRecordingPartObject({
    data: input.data,
    objectKey: recordingPartKey(row.objectKey, input.sequence),
  });
  if (stored > remaining) {
    throw new RecordingError("limit_reached", 413, "The recording reached its maximum size.");
  }

  const updated = await prisma.recording.updateMany({
    data: {
      lastPartAt: new Date(),
      partBytes: { increment: stored },
      partCount: { increment: 1 },
    },
    where: {
      deletedAt: null, endedAt: null, id: input.recordingId,
      meeting: participantMeetingByIdWhere(input.user, input.meetingId),
      partCount: input.sequence, startedById: input.user.id, status: "recording",
    },
  });

  if (updated.count !== 1) {
    const current = await prisma.recording.findUnique({
      select: { partCount: true },
      where: { id: input.recordingId, deletedAt: null, meeting: participantMeetingByIdWhere(input.user, input.meetingId) },
    });
    if (current && current.partCount > input.sequence) return { duplicate: true, partCount: current.partCount };
    throw new RecordingError("not_recording", 409, "This recording has already stopped.");
  }

  return {
    duplicate: false,
    limitReached: stored === remaining || recordingLimitReached({ maxSeconds: limit, startedAt: row.startedAt }),
    partCount: input.sequence + 1,
  };
}

function isEgressGone(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return /not.?found|cannot be stopped|EGRESS_(COMPLETE|FAILED|ABORTED)|404|412/i.test(message);
}

/**
 * Stops the meeting's live capture, if any. Idempotent. Browser recordings
 * are assembled in the background (`after`, or the caller awaits it).
 */
export async function stopMeetingRecording(input: {
  meetingId: string;
  recordingId?: string;
  reportedDurationSeconds?: number | null;
}) {
  const row = await prisma.recording.findFirst({
    select: { egressId: true, id: true, source: true },
    where: {
      ...LIVE_WHERE,
      meetingId: input.meetingId,
      ...(input.recordingId ? { id: input.recordingId } : {}),
    },
  });

  if (!row) return null;

  const endedAt = new Date();
  const claimed = await prisma.recording.updateMany({
    data: { endedAt, status: "ingesting" },
    where: { endedAt: null, id: row.id, status: "recording" },
  });
  if (claimed.count !== 1) return null;

  if (row.source === "egress" && row.egressId) {
    await egressClient()
      .stopEgress(row.egressId)
      .catch((error: unknown) => {
        if (!isEgressGone(error)) {
          console.error("LiveKit Egress stop failed", {
            error: error instanceof Error ? error.message : String(error),
            recordingId: row.id,
          });
        }
      });
  }

  revalidateMeeting(input.meetingId);
  return {
    id: row.id,
    source: row.source as "browser" | "egress",
    finalize:
      row.source === "browser"
        ? () => finalizeBrowserRecording(row.id, { claim: endedAt, reportedDurationSeconds: input.reportedDurationSeconds })
        : null,
  };
}

const assembling = (() => {
  const holder = globalThis as typeof globalThis & { __openMeetRecordingAssembly?: Set<string> };
  holder.__openMeetRecordingAssembly ??= new Set();
  return holder.__openMeetRecordingAssembly;
})();

function run(command: string, args: string[]) {
  return new Promise<{ code: number | null; stdout: string }>((resolve, reject) => {
    const child = spawn(/* turbopackIgnore: true */ command, args, {
      killSignal: "SIGKILL",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 10 * 60_000,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => {
      stdout = (stdout + chunk.toString()).slice(-2000);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-2000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0 && stderr) console.warn(`${path.basename(command)} exited ${code}: ${stderr.trim()}`);
      resolve({ code, stdout });
    });
  });
}

function ffmpegPath() {
  return process.env.FFMPEG_PATH?.trim() || "ffmpeg";
}

function ffprobePath() {
  const configured = process.env.FFPROBE_PATH?.trim();
  if (configured) return configured;
  const ffmpeg = ffmpegPath();
  return ffmpeg.endsWith("ffmpeg") ? `${ffmpeg.slice(0, -"ffmpeg".length)}ffprobe` : "ffprobe";
}

/**
 * MediaRecorder output has no seek index (WebM: no cues or duration; MP4:
 * fragmented). A stream copy into a regular file fixes both without
 * re-encoding. Without ffmpeg the joined stream is stored as is (it plays,
 * but seeking may be limited).
 */
async function remux(input: string, output: string, extension: string) {
  try {
    const args = ["-nostdin", "-hide_banner", "-loglevel", "error", "-y", ...recordingInputOptions, "-i", input, "-map", "0", "-c", "copy"];
    if (extension === "mp4") args.push("-movflags", "+faststart");
    const result = await run(ffmpegPath(), [...args, output]);
    return result.code === 0;
  } catch {
    return false;
  }
}

async function probeDuration(file: string) {
  try {
    const result = await run(ffprobePath(), [
      "-v",
      "error",
      ...recordingInputOptions,
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      file,
    ]);
    const seconds = Number(result.stdout.trim());
    return result.code === 0 && Number.isFinite(seconds) ? seconds : null;
  } catch {
    return null;
  }
}

async function readObject(objectKey: string) {
  const object = await openRecordingObject({ objectKey });
  return new Uint8Array(await new Response(object.body).arrayBuffer());
}

/** Writes the chunks in order, fetching a few ahead (a 4 h recording has ~7,200). */
async function writeChunksInOrder(keys: string[], out: NodeJS.WritableStream, ahead = 6) {
  const pending: Array<Promise<Uint8Array> | undefined> = [];
  const fetchAt = (index: number) => {
    const promise = readObject(keys[index]);
    promise.catch(() => undefined); // awaited below; avoid an unhandled rejection meanwhile
    pending[index] = promise;
  };
  for (let index = 0; index < Math.min(ahead, keys.length); index += 1) fetchAt(index);
  for (let index = 0; index < keys.length; index += 1) {
    const data = await pending[index]!;
    pending[index] = undefined;
    if (index + ahead < keys.length) fetchAt(index + ahead);
    if (!out.write(data)) await once(out, "drain");
  }
}

/** Joins a browser recording's chunks into its final object and marks it ready. */
export async function finalizeBrowserRecording(
  recordingId: string,
  options: { claim: Date; reportedDurationSeconds?: number | null },
) {
  if (assembling.has(recordingId)) return;
  assembling.add(recordingId);
  let workDir: string | null = null;

  try {
    const row = await prisma.recording.findFirst({
      select: {
        contentType: true,
        endedAt: true,
        lastPartAt: true,
        meetingId: true,
        objectKey: true,
        partCount: true,
        startedAt: true,
      },
      where: { deletedAt: null, failedAt: null, id: recordingId, source: "browser", status: "ingesting" },
    });
    if (!row) return;

    // Lease: `endedAt` is refreshed when assembly starts. A crashed process
    // leaves the row "ingesting"; the sweeper claims it again after
    // RECORDING_ASSEMBLY_LEASE_MS. Durations use the chunk times, not this.
    // Compare the exact state observed by stop, retry or the sweeper. A
    // second worker must not assemble (or delete) another replica's parts.
    const lease = await prisma.recording.updateMany({
      data: { endedAt: new Date(Math.max(Date.now(), options.claim.getTime() + 1)) },
      where: { deletedAt: null, endedAt: options.claim, failedAt: null, id: recordingId, status: "ingesting" },
    });
    if (lease.count !== 1) return;

    if (row.partCount === 0) {
      await markFailed(recordingId, "No video reached the server before the recording stopped.");
      return;
    }

    const type = normalizeRecordingContentType(row.contentType) ?? {
      contentType: "video/webm" as const,
      extension: "webm" as const,
    };
    workDir = await mkdtemp(path.join(os.tmpdir(), "openmeet-recording-"));
    // These files are created at runtime in an OS temporary directory.
    const raw = path.join(/* turbopackIgnore: true */ workDir, `raw.${type.extension}`);
    const fixed = path.join(/* turbopackIgnore: true */ workDir, `remux.${type.extension}`);

    const out = createWriteStream(raw);
    try {
      await writeChunksInOrder(
        Array.from({ length: row.partCount }, (_, sequence) => recordingPartKey(row.objectKey, sequence)),
        out,
      );
    } finally {
      out.end();
      await once(out, "close").catch(() => undefined);
    }

    const final = (await remux(raw, fixed, type.extension)) ? fixed : raw;
    const { size } = await stat(final);
    const probed = await probeDuration(final);
    const lastChunkEnd = row.lastPartAt ? new Date(row.lastPartAt.getTime() + RECORDING_CHUNK_MS / 2) : row.endedAt;
    const durationSeconds = resolveRecordingDuration({
      endedAt: lastChunkEnd,
      maxSeconds: maxRecordingSeconds() + 60,
      probed,
      reported: options.reportedDurationSeconds ?? null,
      startedAt: row.startedAt,
    });

    await uploadRecordingObject({
      contentLength: size,
      contentType: type.contentType,
      filePath: final,
      objectKey: row.objectKey,
    });

    await markUploaded(recordingId, {
      contentType: type.contentType,
      durationSeconds,
      sizeBytes: size,
    });

    const partKeys = Array.from({ length: row.partCount }, (_, sequence) =>
      recordingPartKey(row.objectKey, sequence),
    );
    await deleteRecordingObjects(partKeys).catch((error: unknown) => {
      console.warn("Recording chunks could not be deleted after assembly", {
        error: error instanceof Error ? error.message : String(error),
        recordingId,
      });
    });
  } catch (error) {
    console.error("Recording assembly failed", {
      error: error instanceof Error ? error.message : String(error),
      recordingId,
    });
    await markFailed(recordingId, "The recording could not be saved. Retry from the meeting notes.").catch(
      () => undefined,
    );
  } finally {
    assembling.delete(recordingId);
    if (workDir) await rm(workDir, { force: true, recursive: true }).catch(() => undefined);
  }
}

async function markUploaded(
  recordingId: string,
  input: { contentType: string; durationSeconds: number; sizeBytes: number },
) {
  const meetingId = await prisma.$transaction(async (transaction) => {
    const transition = await transaction.recording.updateMany({
      data: {
        contentType: input.contentType,
        durationSeconds: input.durationSeconds,
        failedAt: null,
        failureReason: null,
        sizeBytes: input.sizeBytes,
        status: "uploaded",
      },
      where: { deletedAt: null, id: recordingId, status: { in: ["ingesting", "recording"] } },
    });
    if (transition.count !== 1) return null;

    const recording = await transaction.recording.findUniqueOrThrow({
      select: { meeting: { select: { id: true, organizer: { select: { email: true } } } } },
      where: { id: recordingId },
    });
    await enqueueRecordingReadyEmailOutboxJob(transaction, {
      meetingId: recording.meeting.id,
      recipientEmail: recording.meeting.organizer.email,
      recordingId,
    });
    return recording.meeting.id;
  });

  if (meetingId) revalidateMeeting(meetingId);
}

async function markFailed(recordingId: string, reason: string) {
  await prisma.recording.updateMany({
    data: {
      endedAt: new Date(),
      failedAt: new Date(),
      failureReason: reason.slice(0, 500),
      status: "ingesting",
    },
    where: { id: recordingId, status: { in: ["ingesting", "recording"] } },
  });
}

/** Applies a finished egress (webhook or a status query) to its Recording row. */
export async function applyEgressInfo(
  info: Pick<EgressInfo, "egressId" | "error" | "fileResults" | "status"> &
    Partial<Pick<EgressInfo, "endedAt" | "startedAt">>,
) {
  const ended =
    info.status === EgressStatus.EGRESS_COMPLETE ||
    info.status === EgressStatus.EGRESS_FAILED ||
    info.status === EgressStatus.EGRESS_ABORTED ||
    info.status === EgressStatus.EGRESS_LIMIT_REACHED;
  if (!ended || !info.egressId) return false;

  const row = await prisma.recording.findUnique({
    select: { id: true, meetingId: true, objectKey: true, startedAt: true, status: true },
    where: { egressId: info.egressId },
  });
  if (!row || row.status === "uploaded") return false;

  // Egress can end by itself (room closed, limit, crash): free the meeting's
  // live slot either way.
  await prisma.recording.updateMany({
    data: { endedAt: new Date() },
    where: { endedAt: null, id: row.id },
  });

  let outcome = egressOutcome(info);
  // LiveKit Cloud can report a completed egress with no fileResults (or a
  // file entry of size 0) although the MP4 is in the bucket; a 20 MB
  // recording was marked "finished without any media". Trust the bucket
  // before failing a finished egress.
  if (!outcome.ok && egressNeedsBucketCheck(info)) {
    const stored = await recordingObjectSize(row.objectKey).catch((error: unknown) => {
      console.error("LiveKit Egress result check failed", { error, recordingId: row.id });
      return null;
    });
    if (stored && stored > 0) {
      outcome = bucketEgressOutcome(info, stored, row.startedAt?.getTime());
    }
  }
  if (outcome.ok) {
    await markUploaded(row.id, {
      contentType: "video/mp4",
      durationSeconds: Math.min(outcome.durationSeconds, maxRecordingSeconds() + 60),
      sizeBytes: outcome.sizeBytes,
    });
  } else {
    console.error("LiveKit Egress recording failed", { reason: outcome.reason, recordingId: row.id });
    await markFailed(row.id, outcome.reason);
    revalidateMeeting(row.meetingId);
  }
  return true;
}

/**
 * Background upkeep, every 30 s from instrumentation.ts:
 * - browser captures whose tab stopped sending chunks are finished;
 * - captures past the maximum length are stopped;
 * - assemblies orphaned by a crash are retried;
 * - egress results whose webhook never arrived are fetched from LiveKit.
 */
export async function sweepLiveRecordings(now = Date.now()) {
  const maxSeconds = maxRecordingSeconds();
  const stale = new Date(now - RECORDING_STALE_MS);
  const live = await prisma.recording.findMany({
    orderBy: [{ startedAt: "asc" }, { id: "asc" }],
    select: { id: true, meetingId: true },
    take: 50,
    // Filter before limiting so busy teams cannot starve captures in other
    // teams. Include a start that raced an admin turning recording off.
    where: {
      ...LIVE_WHERE,
      OR: [
        { startedAt: { lte: new Date(now - (maxSeconds + 30) * 1000) } },
        { source: "browser", lastPartAt: { lte: stale } },
        { source: "browser", lastPartAt: null, startedAt: { lte: stale } },
        { meeting: { organization: { recordingAllowed: false } } },
      ],
    },
  });

  for (const row of live) {
    const stopped = await stopMeetingRecording({ meetingId: row.meetingId, recordingId: row.id });
    await stopped?.finalize?.();
  }

  const orphaned = await prisma.recording.findMany({
    select: { endedAt: true, id: true },
    take: 10,
    where: {
      deletedAt: null,
      endedAt: { lt: new Date(now - RECORDING_ASSEMBLY_LEASE_MS) },
      failedAt: null,
      source: "browser",
      status: "ingesting",
    },
  });
  for (const row of orphaned) {
    if (row.endedAt) await finalizeBrowserRecording(row.id, { claim: row.endedAt });
  }

  const config = getLiveKitConfig();
  if (!config) return;
  const pendingEgress = await prisma.recording.findMany({
    select: { egressId: true },
    take: 20,
    where: {
      deletedAt: null,
      egressId: { not: null },
      failedAt: null,
      source: "egress",
      status: { in: ["ingesting", "recording"] },
      startedAt: { lt: new Date(now - 60_000) },
    },
  });
  if (pendingEgress.length === 0) return;
  const client = egressClient();
  for (const row of pendingEgress) {
    try {
      const [info] = await client.listEgress({ egressId: row.egressId! });
      if (info) await applyEgressInfo(info);
    } catch (error) {
      console.warn("LiveKit Egress status check failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

export function ensureLiveRecordingSweepLoop() {
  const holder = globalThis as typeof globalThis & { __openMeetRecordingSweep?: NodeJS.Timeout };
  if (holder.__openMeetRecordingSweep) return;
  let running = false;
  holder.__openMeetRecordingSweep = setInterval(() => {
    if (running) return;
    running = true;
    void sweepLiveRecordings()
      .catch((error: unknown) => {
        console.error("Live recording sweep failed", error);
      })
      .finally(() => {
        running = false;
      });
  }, 30_000);
  holder.__openMeetRecordingSweep.unref?.();
}

function revalidateMeeting(meetingId: string) {
  void prisma.meeting
    .findUnique({ select: { slug: true }, where: { id: meetingId } })
    .then((meeting) => {
      if (!meeting) return;
      try {
        revalidatePath(`/m/${meeting.slug}`);
        revalidatePath(`/m/${meeting.slug}/notes`);
        revalidatePath("/recordings");
      } catch {
        // Outside a request (sweeper) there is no cache to revalidate.
      }
    })
    .catch(() => undefined);
}
