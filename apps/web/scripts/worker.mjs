#!/usr/bin/env node

import {
  CreateBucketCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import pg from "pg";
import { io } from "socket.io-client";
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import { createReadStream } from "node:fs";
import {
  copyFile,
  open,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  rmdir,
  stat,
  unlink,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { resolveJibriFfmpegImage } from "../lib/ai/ffmpeg-image.mjs";
import {
  associateRecordingFile,
  buildInternalJobRequest,
  buildInternalPortalUrl,
  createRecordingTranscriptPart,
  groupAssociatedRecordings,
  mergeRecordingTranscripts,
  parseJibriMetadata,
  rejectCrossMeetingSessions,
  representedRecordingObjectKeys,
  runWorkerJobRunners,
  runWorkerPollTasks,
} from "./worker-integrity.mjs";

const execFileAsync = promisify(execFile);
const { Pool } = pg;
const portalDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MP4_BOX_SCAN_BYTES = 1024 * 1024;

for (const envFile of [
  ".env.production.local",
  ".env.production",
  ".env.local",
  ".env",
]) {
  dotenv.config({ path: path.join(portalDir, envFile), override: false });
}

function readEnv(...keys) {
  for (const key of keys) {
    const value = process.env[key];

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requiredEnv(...keys) {
  const value = readEnv(...keys);

  if (!value) {
    throw new Error(`${keys.join(" or ")} is required.`);
  }

  return value;
}

function numberEnv(key, fallback) {
  const value = Number(process.env[key]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRecordingsDir() {
  return requiredEnv("JIBRI_RECORDINGS_DIR", "RECORDINGS_DIR");
}

function internalPortalUrl(pathname) {
  const origin =
    readEnv("CAPTIONS_PORTAL_INTERNAL_URL", "OPENMEET_PORTAL_URL", "NEXT_PUBLIC_PORTAL_URL") ??
    "http://127.0.0.1:3000";

  return buildInternalPortalUrl(origin, pathname);
}

async function runInternalJobs({ batchSize, label, pathname, timeoutMs }) {
  const secret = process.env.AI_JOB_RUNNER_SECRET ||
    (process.env.NODE_ENV === "production"
      ? undefined
      : process.env.CAPTIONS_FINALIZE_SECRET);

  if (!secret) {
    throw new Error(
      "AI_JOB_RUNNER_SECRET is required for internal job execution in production.",
    );
  }
  const response = await fetch(internalPortalUrl(pathname), {
    ...buildInternalJobRequest({ limit: batchSize, secret }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `${label} returned HTTP ${response.status}: ${responseText.slice(0, 400)}`,
    );
  }

  return JSON.parse(responseText);
}

async function runQueuedAiJobs() {
  return runInternalJobs({
    batchSize: numberEnv("AI_JOB_RUNNER_BATCH_SIZE", 1),
    label: "AI job runner",
    pathname: "/api/ai/jobs/run",
    timeoutMs: numberEnv("AI_JOB_RUNNER_TIMEOUT_MS", 15 * 60 * 1000),
  });
}

async function runQueuedMeetingEmailJobs() {
  return runInternalJobs({
    batchSize: numberEnv("EMAIL_JOB_RUNNER_BATCH_SIZE", 10),
    label: "Meeting email job runner",
    pathname: "/api/email/jobs/run",
    timeoutMs: numberEnv("EMAIL_JOB_RUNNER_TIMEOUT_MS", 10 * 60 * 1000),
  });
}

async function runStartingSoonNotifications() {
  return runInternalJobs({
    batchSize: numberEnv("NOTIFICATION_POLL_BATCH_SIZE", 100),
    label: "Starting-soon notification runner",
    pathname: "/api/notifications/starting-soon/run",
    timeoutMs: numberEnv("NOTIFICATION_POLL_TIMEOUT_MS", 60_000),
  });
}

function getStorageConfig() {
  return {
    accessKeyId: requiredEnv("S3_ACCESS_KEY_ID", "MINIO_ROOT_USER"),
    bucket: requiredEnv("S3_BUCKET", "RECORDINGS_BUCKET"),
    endpoint: requiredEnv("S3_ENDPOINT", "MINIO_ENDPOINT"),
    region: requiredEnv("S3_REGION"),
    secretAccessKey: requiredEnv("S3_SECRET_ACCESS_KEY", "MINIO_ROOT_PASSWORD"),
  };
}

function createS3Client() {
  const config = getStorageConfig();

  return {
    bucket: config.bucket,
    client: new S3Client({
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      endpoint: config.endpoint,
      forcePathStyle: true,
      region: config.region,
    }),
  };
}

async function ensureBucket() {
  const { bucket, client } = createS3Client();

  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
  }
}

async function objectExists(objectKey) {
  const { bucket, client } = createS3Client();

  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
    return true;
  } catch {
    return false;
  }
}

async function uploadRecording({ filePath, objectKey, sizeBytes }) {
  const { bucket, client } = createS3Client();

  await client.send(
    new PutObjectCommand({
      Body: createReadStream(filePath),
      Bucket: bucket,
      ContentLength: sizeBytes,
      ContentType: "video/mp4",
      Key: objectKey,
    }),
  );
}

async function collectMp4Files(directory, root = directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }

  const nested = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return collectMp4Files(absolutePath, root);
      }

      if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".mp4") {
        return [];
      }

      const fileStat = await stat(absolutePath);

      if (fileStat.size <= 0) {
        return [];
      }

      return [
        {
          absolutePath,
          mtimeMs: fileStat.mtimeMs,
          relativePath: path.relative(root, absolutePath),
          sizeBytes: fileStat.size,
        },
      ];
    }),
  );

  return nested.flat();
}

async function isStableFile(file) {
  const stableMs = numberEnv("WORKER_STABLE_FILE_MS", 5000);
  const minimumBytes = numberEnv("WORKER_MIN_RECORDING_BYTES", 64 * 1024);
  const first = await stat(file.absolutePath);

  if (first.size < minimumBytes) {
    return false;
  }

  await sleep(stableMs);

  const second = await stat(file.absolutePath);
  return (
    first.size === second.size &&
    second.size >= minimumBytes &&
    first.mtimeMs === second.mtimeMs &&
    (await hasFinalizedMp4(file.absolutePath, second.size))
  );
}

async function hasFinalizedMp4(filePath, sizeBytes) {
  const handle = await open(filePath, "r");

  try {
    const scanBytes = Math.min(MP4_BOX_SCAN_BYTES, sizeBytes);
    const head = Buffer.alloc(scanBytes);
    await handle.read(head, 0, scanBytes, 0);

    const tailStart = Math.max(0, sizeBytes - scanBytes);
    const tail = Buffer.alloc(Math.min(scanBytes, sizeBytes - tailStart));
    await handle.read(tail, 0, tail.length, tailStart);

    return (
      (head.includes("mdat") || tail.includes("mdat")) &&
      (head.includes("moov") || tail.includes("moov"))
    );
  } finally {
    await handle.close();
  }
}

function buildObjectKey(meetingSlug, relativePath) {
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

async function deleteIfExists(filePath) {
  try {
    await unlink(filePath);
    return true;
  } catch (error) {
    if (error.code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

async function removeEmptyAncestorDirectories(startDir, stopDir) {
  const resolvedStop = path.resolve(stopDir);
  let current = path.resolve(startDir);

  while (current !== resolvedStop && current.startsWith(`${resolvedStop}${path.sep}`)) {
    try {
      await rmdir(current);
    } catch (error) {
      if (error.code === "ENOENT") {
        return;
      }

      if (error.code === "ENOTEMPTY" || error.code === "EEXIST") {
        return;
      }

      throw error;
    }

    current = path.dirname(current);
  }
}

async function directoryContainsMp4(directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") {
      return false;
    }

    throw error;
  }

  return entries.some(
    (entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === ".mp4",
  );
}

async function cleanupLocalRecordings(files, recordingsDir) {
  const recordingDirs = new Set(files.map((file) => path.dirname(file.absolutePath)));
  let deleted = 0;

  for (const file of files) {
    if (await deleteIfExists(file.absolutePath)) {
      deleted += 1;
    }
  }

  for (const recordingDir of recordingDirs) {
    if (await directoryContainsMp4(recordingDir)) {
      continue;
    }

    if (await deleteIfExists(path.join(recordingDir, "metadata.json"))) {
      deleted += 1;
    }

    await removeEmptyAncestorDirectories(recordingDir, recordingsDir);
  }

  return deleted;
}

async function extractAudio(filePath, recordingId) {
  const workRoot = readEnv("AI_WORK_DIR") ?? path.join(portalDir, ".next", "cache", "openmeet-worker");
  const image = resolveJibriFfmpegImage();

  await mkdir(workRoot, { recursive: true });

  const workDir = await mkdtemp(path.join(workRoot, `${recordingId}-`));
  const inputPath = path.join(workDir, "recording.mp4");
  const wavPath = path.join(workDir, "audio.wav");

  await copyFile(filePath, inputPath);

  await execFileAsync(
    "docker",
    [
      "run",
      "--rm",
      "-v",
      `${workDir}:/work`,
      "--entrypoint",
      "ffmpeg",
      image,
      "-y",
      "-i",
      "/work/recording.mp4",
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-sample_fmt",
      "s16",
      "/work/audio.wav",
    ],
    {
      maxBuffer: 10 * 1024 * 1024,
      timeout: numberEnv("AI_FFMPEG_TIMEOUT_MS", 20 * 60 * 1000),
    },
  );

  const wavStat = await stat(wavPath);

  if (wavStat.size <= 0) {
    throw new Error(`ffmpeg produced an empty WAV for ${filePath}.`);
  }

  return { wavPath, workDir };
}

function normalizeSocketUrl(endpoint) {
  return endpoint.replace(/^wss:/, "https:").replace(/^ws:/, "http:").replace(/\/+$/, "");
}

function normalizeSocketPath(pathValue) {
  const withLeadingSlash = pathValue.startsWith("/") ? pathValue : `/${pathValue}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

function languageToId(language) {
  switch ((language ?? "codeswitch").toLowerCase()) {
    case "ar":
      return 0;
    case "en":
      return 1;
    case "auto":
      return 255;
    case "codeswitch":
    default:
      return 2;
  }
}

function uuidToBytes(id) {
  return Buffer.from(id.replaceAll("-", ""), "hex");
}

function modelKeyField(value) {
  const bytes = Buffer.from(value ?? "", "utf8");
  const length = Buffer.alloc(2);
  length.writeUInt16LE(bytes.length, 0);
  return Buffer.concat([length, bytes]);
}

async function transcribeAudio(wavPath) {
  const apiKey = requiredEnv("SAUTECH_ASR_API_KEY", "SAUTECH_API_KEY");
  const endpoint = requiredEnv("SAUTECH_ASR_ENDPOINT", "SAUTECH_ENDPOINT");
  const socketUrl = normalizeSocketUrl(endpoint);
  const socketPath = normalizeSocketPath(
    readEnv("SAUTECH_ASR_PATH", "SAUTECH_SOCKET_PATH") ?? "/realtime/socket.io/",
  );
  const origin = readEnv("SAUTECH_ASR_ORIGIN") ?? new URL(socketUrl).origin;
  const timeoutMs = numberEnv("SAUTECH_ASR_TIMEOUT_MS", 30 * 60 * 1000);
  const transcriptionId = crypto.randomUUID();
  const audioBytes = await readFile(wavPath);
  const packet = Buffer.concat([
    uuidToBytes(transcriptionId),
    Buffer.from([languageToId(process.env.SAUTECH_ASR_LANGUAGE)]),
    modelKeyField(readEnv("SAUTECH_ASR_MODEL")),
    modelKeyField(readEnv("SAUTECH_DIARIZATION_MODEL", "SAUTECH_DIA_MODEL")),
    modelKeyField(readEnv("SAUTECH_ITN_MODEL")),
    modelKeyField(readEnv("SAUTECH_REDACT_MODEL")),
    audioBytes,
  ]);
  const results = [];

  return new Promise((resolve, reject) => {
    let settled = false;
    const socket = io(socketUrl, {
      extraHeaders: {
        Origin: origin,
        "x-api-key": apiKey,
      },
      path: socketPath,
      timeout: 30_000,
      transports: ["websocket"],
    });
    const timer = setTimeout(() => {
      finish(new Error(`Sautech ASR timed out after ${timeoutMs}ms.`));
    }, timeoutMs);

    function finish(error) {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timer);
      socket.disconnect();

      if (error) {
        reject(error);
        return;
      }

      const finalResult = [...results].reverse().find((result) => result.is_final) ?? results.at(-1);
      const text = finalResult?.transcription?.trim() ?? "";

      if (!text) {
        const emptyError = new Error("Sautech ASR returned no transcript text.");
        // Terminal for this file (silent/empty audio), unlike transport
        // failures which should retry on the next scan.
        emptyError.code = "EMPTY_TRANSCRIPT";
        reject(emptyError);
        return;
      }

      resolve({
        provider: "sautech",
        segments: Array.isArray(finalResult?.words) && finalResult.words.length > 0 ? finalResult.words : results,
        text,
      });
    }

    socket.on("connect", () => {
      socket.emit("audio_file", packet);
    });

    socket.on("connect_error", (error) => {
      finish(new Error(`Sautech ASR connection failed: ${error.message}`));
    });

    socket.on("error", (payload) => {
      const message =
        typeof payload === "string"
          ? payload
          : payload?.message ?? payload?.code ?? "unknown Sautech ASR error";
      finish(new Error(`Sautech ASR failed: ${message}`));
    });

    socket.on("transcription_result", (payload) => {
      if (payload.id && payload.id !== transcriptionId) {
        return;
      }

      results.push(payload);

      if (payload.is_final) {
        finish();
      }
    });
  });
}

async function loadMeetings(pool) {
  const result = await pool.query(`
    SELECT id, slug, title, "organizerId", "notesTemplate"
    FROM "Meeting"
    ORDER BY slug DESC
  `);

  return result.rows;
}

async function getOrCreateRecording(pool, { meetingId, objectKey, sizeBytes }) {
  const result = await pool.query(
    `
      INSERT INTO "Recording" (id, "meetingId", "objectKey", "sizeBytes", status)
      VALUES ($1, $2, $3, $4, 'ingesting')
      ON CONFLICT ("objectKey") DO UPDATE
        SET "sizeBytes" = EXCLUDED."sizeBytes"
      RETURNING id, status, "meetingId"
    `,
    [crypto.randomUUID(), meetingId, objectKey, sizeBytes],
  );

  return result.rows[0];
}

async function markRecordingUploaded(pool, recordingId, sizeBytes) {
  await pool.query(
    `
      UPDATE "Recording"
      SET "sizeBytes" = $2, status = 'uploaded'
      WHERE id = $1
    `,
    [recordingId, sizeBytes],
  );
}

function transcriptDigest({ provider, segments, text }) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify({ provider, segments: segments ?? null, text }), "utf8")
    .digest("hex");
}

async function saveTranscriptAndEnqueueGeneration(
  client,
  { meetingId, newParts },
) {
  await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [meetingId]);
  const stateResult = await client.query(
    `
      SELECT t.id AS "transcriptId",
             t.digest AS "transcriptDigest",
             t.provider AS "transcriptProvider",
             t.revision AS "transcriptRevision",
             t.segments AS "transcriptSegments",
             t.text AS "transcriptText",
             m."notesTemplate",
             u."preferredLanguage"
      FROM "Meeting" m
      INNER JOIN "User" u ON u.id = m."organizerId"
      LEFT JOIN "Transcript" t ON t."meetingId" = m.id
      WHERE m.id = $1
      FOR UPDATE OF m
    `,
    [meetingId],
  );
  const state = stateResult.rows[0];

  if (!state) {
    throw new Error(`Meeting ${meetingId} was not found.`);
  }

  if (
    state.transcriptProvider === "sautech-live" &&
    typeof state.transcriptText === "string" &&
    state.transcriptText.trim()
  ) {
    return { generationJobId: null, preservedLiveTranscript: true };
  }

  const mergedTranscript = mergeRecordingTranscripts(
    transcriptFromState(state),
    newParts,
  );
  const { provider, segments, text } = mergedTranscript;
  const digest = transcriptDigest({ provider, segments, text });
  const serializedSegments = segments ? JSON.stringify(segments) : null;
  let transcriptRevision = Number(state.transcriptRevision) || 1;

  if (!state.transcriptId) {
    const transcriptResult = await client.query(
      `
        INSERT INTO "Transcript"
          (id, "meetingId", text, segments, provider, digest, revision, "updatedAt")
        VALUES ($1, $2, $3, $4::jsonb, $5, $6, 1, NOW())
        RETURNING revision
      `,
      [
        crypto.randomUUID(),
        meetingId,
        text,
        serializedSegments,
        provider,
        digest,
      ],
    );
    transcriptRevision = Number(transcriptResult.rows[0].revision);
  } else if (state.transcriptDigest !== digest) {
    const transcriptResult = await client.query(
      `
        UPDATE "Transcript"
        SET text = $2,
            segments = $3::jsonb,
            provider = $4,
            digest = $5,
            revision = revision + 1,
            "updatedAt" = NOW()
        WHERE id = $1
        RETURNING revision
      `,
      [state.transcriptId, text, serializedSegments, provider, digest],
    );
    transcriptRevision = Number(transcriptResult.rows[0].revision);
  }

  const generationJobId = crypto.randomUUID();
  const triggerKey = `recording:${meetingId}:${digest}`;
  const insertedJob = await client.query(
    `
      INSERT INTO "AiGenerationJob"
        (id, "meetingId", "transcriptRevision", "transcriptDigest", "notesTemplate",
         "preferredLanguage", "triggerKey")
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT ("triggerKey") DO NOTHING
      RETURNING id
    `,
    [
      generationJobId,
      meetingId,
      transcriptRevision,
      digest,
      state.notesTemplate,
      state.preferredLanguage === "ar" ? "ar" : "en",
      triggerKey,
    ],
  );

  if (insertedJob.rowCount === 0) {
    return { generationJobId: null, preservedLiveTranscript: false };
  }

  await client.query(
    `
      UPDATE "AiGenerationJob"
      SET status = 'superseded'::"AiGenerationStatus",
          error = 'Superseded by a newer generation request.',
          "finishedAt" = NOW(),
          "leaseExpiresAt" = NULL,
          "leaseOwner" = NULL,
          "updatedAt" = NOW()
      WHERE "meetingId" = $1
        AND id <> $2
        AND status IN ('queued'::"AiGenerationStatus", 'running'::"AiGenerationStatus")
    `,
    [meetingId, generationJobId],
  );
  await client.query(
    `
      INSERT INTO "EnhancedNotes"
        (id, "meetingId", "contentMd", "summaryMd", "actionItems", provider, template,
         status, error, "generationId", "sourceRevision", "sourceDigest", version, "updatedAt")
      VALUES ($1, $2, '', '', '[]'::jsonb, 'pending', $3,
              'pending'::"EnhancedNotesStatus", NULL, $4, $5, $6, 0, NOW())
      ON CONFLICT ("meetingId") DO UPDATE
        SET provider = 'pending',
            template = EXCLUDED.template,
            status = 'pending'::"EnhancedNotesStatus",
            error = NULL,
            "generationId" = EXCLUDED."generationId",
            "generationStartedAt" = NULL,
            "sourceRevision" = EXCLUDED."sourceRevision",
            "sourceDigest" = EXCLUDED."sourceDigest",
            version = "EnhancedNotes".version + 1,
            "updatedAt" = NOW()
    `,
    [
      crypto.randomUUID(),
      meetingId,
      state.notesTemplate,
      generationJobId,
      transcriptRevision,
      digest,
    ],
  );

  return { generationJobId, preservedLiveTranscript: false };
}

async function loadExistingTranscriptState(pool, meetingId) {
  const result = await pool.query(
    `
      SELECT t.provider AS "transcriptProvider",
             t.segments AS "transcriptSegments",
             t.text AS "transcriptText",
             e.status AS "notesStatus"
      FROM "Meeting" m
      LEFT JOIN "Transcript" t ON t."meetingId" = m.id
      LEFT JOIN "EnhancedNotes" e ON e."meetingId" = m.id
      WHERE m.id = $1
      LIMIT 1
    `,
    [meetingId],
  );

  return result.rows[0] ?? null;
}

function hasLiveCaptionTranscript(state) {
  return (
    state?.transcriptProvider === "sautech-live" &&
    typeof state.transcriptText === "string" &&
    state.transcriptText.trim().length > 0
  );
}

async function withTransaction(pool, callback) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function markPreparedRecordingsUploaded(client, preparedFiles) {
  for (const prepared of preparedFiles) {
    await markRecordingUploaded(
      client,
      prepared.recording.id,
      prepared.file.sizeBytes,
    );
  }
}

function transcriptFromState(state) {
  if (!state?.transcriptProvider || !state.transcriptText?.trim()) {
    return null;
  }

  return {
    provider: state.transcriptProvider,
    segments: state.transcriptSegments,
    text: state.transcriptText,
  };
}

async function prepareRecordingFiles(pool, batch) {
  await ensureBucket();

  const preparedFiles = [];

  for (const file of batch.files) {
    const objectKey = buildObjectKey(batch.meeting.slug, file.relativePath);
    const recording = await getOrCreateRecording(pool, {
      meetingId: batch.meeting.id,
      objectKey,
      sizeBytes: file.sizeBytes,
    });

    if (recording.meetingId !== batch.meeting.id) {
      throw new Error(
        `Recording object ${objectKey} is already attached to another meeting.`,
      );
    }

    if (!(await objectExists(objectKey))) {
      await uploadRecording({
        filePath: file.absolutePath,
        objectKey,
        sizeBytes: file.sizeBytes,
      });
    }

    // Playback readiness is decoupled from transcription: the object is in
    // storage now, so the row becomes 'uploaded' (playable) immediately.
    // ASR/notes failures later must not pin it at 'ingesting'.
    await markRecordingUploaded(pool, recording.id, file.sizeBytes);

    preparedFiles.push({
      file,
      objectKey,
      recording,
    });
  }

  return preparedFiles;
}

async function completeLiveTranscriptBatch(pool, batch, preparedFiles, recordingsDir) {
  await withTransaction(pool, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [batch.meeting.id]);
    const state = await loadExistingTranscriptState(client, batch.meeting.id);

    if (!hasLiveCaptionTranscript(state)) {
      throw new Error("The live-caption transcript disappeared during processing.");
    }

    await markPreparedRecordingsUploaded(client, preparedFiles);
  });

  return cleanupLocalRecordings(
    preparedFiles.map((prepared) => prepared.file),
    recordingsDir,
  );
}

async function processRecordingBatch(pool, batch, recordingsDir) {
  const preparedFiles = await prepareRecordingFiles(pool, batch);
  const initialState = await loadExistingTranscriptState(pool, batch.meeting.id);

  if (hasLiveCaptionTranscript(initialState)) {
    return completeLiveTranscriptBatch(pool, batch, preparedFiles, recordingsDir);
  }

  const existingTranscript = transcriptFromState(initialState);
  const representedObjectKeys = representedRecordingObjectKeys(existingTranscript);
  const pendingFiles = preparedFiles.filter(
    (prepared) => !representedObjectKeys.has(prepared.objectKey),
  );

  if (pendingFiles.length === 0 && initialState?.notesStatus === "done") {
    await withTransaction(pool, (client) =>
      markPreparedRecordingsUploaded(client, preparedFiles),
    );
    return cleanupLocalRecordings(
      preparedFiles.map((prepared) => prepared.file),
      recordingsDir,
    );
  }

  const workDirs = [];

  try {
    const newParts = [];
    const emptyTranscriptFiles = [];

    for (const prepared of pendingFiles) {
      const extracted = await extractAudio(
        prepared.file.absolutePath,
        prepared.recording.id,
      );
      workDirs.push(extracted.workDir);

      let transcription;
      try {
        transcription = await transcribeAudio(extracted.wavPath);
      } catch (error) {
        if (error?.code === "EMPTY_TRANSCRIPT") {
          // Silent/empty audio: the recording is already uploaded and
          // playable; there is simply nothing to transcribe. Terminal — do
          // not fail the batch or retry this file forever.
          emptyTranscriptFiles.push(prepared.file.relativePath);
          continue;
        }
        throw error;
      }
      newParts.push(
        createRecordingTranscriptPart({
          file: prepared.file,
          objectKey: prepared.objectKey,
          sessionId: prepared.file.sessionId,
          transcription,
        }),
      );
    }

    if (emptyTranscriptFiles.length > 0) {
      console.log(
        JSON.stringify({
          at: new Date().toISOString(),
          emptyTranscriptFiles,
          meetingId: batch.meeting.id,
          note: "recordings uploaded and playable; no speech transcribed",
        }),
      );
    }

    if (newParts.length > 0) {
      await withTransaction(pool, async (client) => {
        await saveTranscriptAndEnqueueGeneration(client, {
          meetingId: batch.meeting.id,
          newParts,
        });
        await markPreparedRecordingsUploaded(client, preparedFiles);
      });
    }
  } catch (error) {
    const latestState = await loadExistingTranscriptState(pool, batch.meeting.id);

    if (hasLiveCaptionTranscript(latestState)) {
      return completeLiveTranscriptBatch(pool, batch, preparedFiles, recordingsDir);
    }

    throw error;
  } finally {
    await Promise.all(
      workDirs.map((workDir) => rm(workDir, { force: true, recursive: true })),
    );
  }

  return cleanupLocalRecordings(
    preparedFiles.map((prepared) => prepared.file),
    recordingsDir,
  );
}

async function associateRecordingFiles(files, meetings) {
  const metadataCache = new Map();
  const associations = [];
  const rejected = [];

  for (const file of files) {
    const metadataPath = path.join(path.dirname(file.absolutePath), "metadata.json");

    try {
      let metadataPromise = metadataCache.get(metadataPath);

      if (!metadataPromise) {
        metadataPromise = readFile(metadataPath, "utf8").then((contents) =>
          parseJibriMetadata(JSON.parse(contents), metadataPath),
        );
        metadataCache.set(metadataPath, metadataPromise);
      }

      const metadata = await metadataPromise;
      associations.push(associateRecordingFile(file, metadata, meetings));
    } catch (error) {
      rejected.push({
        file: file.relativePath,
        reason:
          error instanceof Error
            ? error.message
            : "Recording metadata could not be resolved.",
      });
    }
  }

  const partitioned = rejectCrossMeetingSessions(associations);

  rejected.push(
    ...partitioned.rejected.map(({ association, reason }) => ({
      file: association.file.relativePath,
      reason,
    })),
  );

  return {
    associations: partitioned.accepted,
    rejected,
  };
}

async function scanOnce(pool) {
  const recordingsDir = getRecordingsDir();
  const files = await collectMp4Files(recordingsDir);
  const meetings = await loadMeetings(pool);
  const result = {
    deletedLocalFiles: 0,
    failed: [],
    matchedFiles: 0,
    processed: 0,
    rejectedAssociations: [],
    scannedFiles: files.length,
    skippedUnmatched: [],
    unstableFiles: [],
  };

  const stability = await Promise.all(
    files.map(async (file) => {
      try {
        return {
          file,
          stable: await isStableFile(file),
        };
      } catch {
        return { file, stable: false };
      }
    }),
  );
  const stableFiles = [];

  for (const item of stability) {
    if (item.stable) {
      stableFiles.push(item.file);
    } else {
      result.unstableFiles.push(item.file.relativePath);
    }
  }

  const associated = await associateRecordingFiles(stableFiles, meetings);
  result.rejectedAssociations = associated.rejected;
  result.skippedUnmatched = associated.rejected.map((item) => item.file);
  result.matchedFiles = associated.associations.length;
  const batches = groupAssociatedRecordings(associated.associations);

  for (const batch of batches) {
    try {
      result.deletedLocalFiles += await processRecordingBatch(
        pool,
        batch,
        recordingsDir,
      );
      result.processed += batch.files.length;
    } catch (error) {
      result.failed.push(
        ...batch.files.map((file) => ({
          file: file.relativePath,
          reason: error instanceof Error ? error.message : "Unknown worker error",
        })),
      );
    }
  }

  return result;
}

async function main() {
  const pool = new Pool({
    connectionString: requiredEnv("DATABASE_URL"),
  });
  const once = process.argv.includes("--once");
  const intervalMs = numberEnv("WORKER_POLL_INTERVAL_MS", 15_000);
  const emailIntervalMs = numberEnv(
    "EMAIL_JOB_RUNNER_POLL_INTERVAL_MS",
    intervalMs,
  );
  let stopped = false;

  async function runRecordingAndAiPoll() {
    const result = await runWorkerPollTasks({
      runAiGeneration: runQueuedAiJobs,
      runStartingSoon: runStartingSoonNotifications,
      scan: () => scanOnce(pool),
    });
    process.stdout.write(
      `${JSON.stringify({ at: new Date().toISOString(), poll: "recordings-ai-notifications", ...result })}\n`,
    );
  }

  async function runEmailPoll() {
    const result = await runWorkerJobRunners({
      emailDelivery: runQueuedMeetingEmailJobs,
    });
    process.stdout.write(
      `${JSON.stringify({ at: new Date().toISOString(), poll: "meeting-email", ...result })}\n`,
    );
  }

  async function pollUntilStopped(runPoll, pollIntervalMs) {
    do {
      await runPoll();

      if (once || stopped) {
        return;
      }

      await sleep(pollIntervalMs);
    } while (!stopped);
  }

  process.on("SIGINT", () => {
    stopped = true;
  });
  process.on("SIGTERM", () => {
    stopped = true;
  });

  try {
    await Promise.all([
      pollUntilStopped(runRecordingAndAiPoll, intervalMs),
      pollUntilStopped(runEmailPoll, emailIntervalMs),
    ]);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});
