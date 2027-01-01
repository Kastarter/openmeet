import "server-only";

import crypto from "node:crypto";
import type { Dirent } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { isMultiTenant } from "@/lib/identity-config";
import { associateRecordingFiles } from "@/lib/recording/association.mjs";
import { enqueueRecordingReadyEmailOutboxJob } from "@/lib/meeting-email-outbox";
import { prisma } from "@/lib/prisma";
import {
  ensureRecordingsBucket,
  recordingObjectExists,
  uploadRecordingObject,
} from "@/lib/storage";

interface MeetingMatch {
  id: string;
  slug: string;
}

interface RecordingFile {
  absolutePath: string;
  relativePath: string;
  sizeBytes: number;
}

export interface RecordingIngestResult {
  aiProcessed: number;
  aiProcessingFailed: Array<{
    meetingId: string;
    reason: string;
    slug: string;
  }>;
  deletedLocalFiles: number;
  failed: Array<{
    file: string;
    reason: string;
  }>;
  matchedFiles: number;
  scannedFiles: number;
  skippedExisting: number;
  skippedUnmatched: string[];
  uploaded: number;
}

function getRecordingsDir() {
  const recordingsDir = process.env.JIBRI_RECORDINGS_DIR ?? process.env.RECORDINGS_DIR;

  if (!recordingsDir) {
    throw new Error("JIBRI_RECORDINGS_DIR or RECORDINGS_DIR is required for recording ingest.");
  }

  return recordingsDir;
}

async function collectMp4Files(
  directory: string,
  root = directory,
): Promise<RecordingFile[]> {
  let entries: Dirent[];

  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }

  const files = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return collectMp4Files(absolutePath, root);
      }

      if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".mp4") {
        return [];
      }

      const stat = await fs.stat(absolutePath);

      if (stat.size <= 0) {
        return [];
      }

      return [
        {
          absolutePath,
          relativePath: path.relative(root, absolutePath),
          sizeBytes: stat.size,
        },
      ];
    }),
  );

  return files.flat();
}

function normalizeForMatch(value: string) {
  return value.toLowerCase().replaceAll(path.sep, "/");
}

function slugVariants(slug: string) {
  return [
    slug.toLowerCase(),
    encodeURIComponent(slug).toLowerCase(),
    slug.toLowerCase().replaceAll("-", "_"),
  ];
}

function matchMeeting(file: RecordingFile, meetings: MeetingMatch[]) {
  const searchable = normalizeForMatch(file.relativePath);

  return meetings.find((meeting) =>
    slugVariants(meeting.slug).some((variant) => searchable.includes(variant)),
  );
}

function buildObjectKey(meetingSlug: string, relativePath: string) {
  const normalizedRelative = relativePath.replaceAll(path.sep, "/");
  const digest = crypto
    .createHash("sha256")
    .update(normalizedRelative)
    .digest("hex")
    .slice(0, 12);
  const safeBasename =
    path.posix
      .basename(normalizedRelative)
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "recording.mp4";

  return `recordings/${meetingSlug}/${digest}-${safeBasename}`;
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

async function deleteLocalFile(filePath: string) {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

async function removeEmptyAncestorDirectories(startDir: string, stopDir: string) {
  const resolvedStop = path.resolve(stopDir);
  let current = path.resolve(startDir);

  while (current !== resolvedStop && current.startsWith(`${resolvedStop}${path.sep}`)) {
    try {
      await fs.rmdir(current);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;

      if (code === "ENOENT") {
        return;
      }

      if (code === "ENOTEMPTY" || code === "EEXIST") {
        return;
      }

      throw error;
    }

    current = path.dirname(current);
  }
}

async function cleanupLocalRecording(filePath: string, recordingsDir: string) {
  let deletedFiles = 0;
  const recordingDir = path.dirname(filePath);

  if (await deleteLocalFile(filePath)) {
    deletedFiles += 1;
  }

  if (await deleteLocalFile(path.join(recordingDir, "metadata.json"))) {
    deletedFiles += 1;
  }

  await removeEmptyAncestorDirectories(recordingDir, recordingsDir);

  return deletedFiles;
}

async function createOrLoadIngestingRecording({
  meetingId,
  objectKey,
  sizeBytes,
}: {
  meetingId: string;
  objectKey: string;
  sizeBytes: number;
}) {
  try {
    return await prisma.recording.create({
      data: {
        meetingId,
        objectKey,
        sizeBytes,
        status: "ingesting",
      },
      select: {
        id: true,
        status: true,
      },
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }

    return prisma.recording.findUniqueOrThrow({
      select: {
        id: true,
        status: true,
      },
      where: { objectKey, meetingId },
    });
  }
}

export async function ingestRecordings(
  options: {
    meetingIds?: string[];
    recordingsDir?: string;
  } = {},
): Promise<RecordingIngestResult> {
  const recordingsDir = options.recordingsDir ?? getRecordingsDir();
  const meetingIds = options.meetingIds?.filter(Boolean);
  const files = await collectMp4Files(recordingsDir);
  const shared = isMultiTenant();
  const meetings = await prisma.meeting.findMany({
    orderBy: { slug: "desc" },
    select: {
      id: true,
      slug: true,
    },
    ...(!shared && meetingIds && meetingIds.length > 0
      ? {
          where: {
            id: {
              in: meetingIds,
            },
          },
        }
      : {}),
  });
  const result: RecordingIngestResult = {
    aiProcessed: 0,
    aiProcessingFailed: [],
    deletedLocalFiles: 0,
    failed: [],
    matchedFiles: 0,
    scannedFiles: files.length,
    skippedExisting: 0,
    skippedUnmatched: [],
    uploaded: 0,
  };

  if (files.length === 0 || meetings.length === 0) {
    result.skippedUnmatched = files.map((file) => file.relativePath);
    return result;
  }

  // Check the entire session before filtering by meeting. A conflicting
  // directory must never become valid by asking for only one of its rooms.
  const exact = shared
    ? new Map((await associateRecordingFiles(files, meetings)).associations.map(({ file, meeting }) => [file, meeting]))
    : null;
  let bucketReady = false;

  for (const file of files) {
    const meeting = exact ? exact.get(file) : matchMeeting(file, meetings);
    if (meeting && meetingIds?.length && !meetingIds.includes(meeting.id)) continue;

    if (!meeting) {
      result.skippedUnmatched.push(file.relativePath);
      continue;
    }

    result.matchedFiles += 1;

    const objectKey = buildObjectKey(meeting.slug, file.relativePath);

    try {
      const recording = await createOrLoadIngestingRecording({
        meetingId: meeting.id,
        objectKey,
        sizeBytes: file.sizeBytes,
      });

      if (recording.status === "uploaded") {
        result.skippedExisting += 1;
        result.deletedLocalFiles += await cleanupLocalRecording(
          file.absolutePath,
          recordingsDir,
        );

        continue;
      }

      if (!bucketReady) {
        await ensureRecordingsBucket();
        bucketReady = true;
      }

      const alreadyUploaded = await recordingObjectExists(objectKey);

      if (!alreadyUploaded) {
        await uploadRecordingObject({
          contentLength: file.sizeBytes,
          filePath: file.absolutePath,
          objectKey,
        });
      }

      await prisma.$transaction(async (transaction) => {
        const transition = await transaction.recording.updateMany({
          data: {
            sizeBytes: file.sizeBytes,
            status: "uploaded",
          },
          where: {
            id: recording.id,
            status: "ingesting",
          },
        });

        if (transition.count !== 1) {
          return;
        }

        const currentMeeting = await transaction.meeting.findUniqueOrThrow({
          select: {
            organizer: {
              select: { email: true },
            },
          },
          where: { id: meeting.id },
        });

        await enqueueRecordingReadyEmailOutboxJob(transaction, {
          meetingId: meeting.id,
          recipientEmail: currentMeeting.organizer.email,
          recordingId: recording.id,
        });
      });

      result.deletedLocalFiles += await cleanupLocalRecording(
        file.absolutePath,
        recordingsDir,
      );

      result.uploaded += alreadyUploaded ? 0 : 1;
      revalidatePath("/");
      revalidatePath(`/m/${meeting.slug}`);

    } catch (error) {
      result.failed.push({
        file: file.relativePath,
        reason: error instanceof Error ? error.message : "Unknown ingest error",
      });
    }
  }

  return result;
}
