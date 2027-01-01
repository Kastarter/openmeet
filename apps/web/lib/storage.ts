import "server-only";

import { createReadStream, createWriteStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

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
    throw new Error(`${keys.join(" or ")} is required for recording storage.`);
  }

  return value;
}

function getStorageConfig(endpointOverride?: string) {
  return {
    accessKeyId: requiredEnv("S3_ACCESS_KEY_ID", "MINIO_ROOT_USER"),
    bucket: requiredEnv("S3_BUCKET", "RECORDINGS_BUCKET"),
    endpoint:
      endpointOverride ??
      requiredEnv("S3_ENDPOINT", "MINIO_ENDPOINT"),
    region: requiredEnv("S3_REGION"),
    secretAccessKey: requiredEnv("S3_SECRET_ACCESS_KEY", "MINIO_ROOT_PASSWORD"),
  };
}

function createClient(endpointOverride?: string) {
  const config = getStorageConfig(endpointOverride);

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

export function getRecordingsBucket() {
  return getStorageConfig().bucket;
}

/** True when every storage variable is set (recording can be offered). */
export function isRecordingStorageConfigured() {
  try {
    getStorageConfig();
    return true;
  } catch {
    return false;
  }
}

/**
 * Storage settings handed to LiveKit Egress so it uploads the file itself.
 * `LIVEKIT_EGRESS_S3_ENDPOINT` overrides the endpoint when Egress reaches the
 * store at a different address than the web server (another container or
 * host).
 */
export function getEgressStorageConfig() {
  return getStorageConfig(process.env.LIVEKIT_EGRESS_S3_ENDPOINT?.trim() || undefined);
}

/** One chunk of a live browser recording. */
export async function putRecordingPartObject({
  data,
  objectKey,
}: {
  data: Uint8Array;
  objectKey: string;
}) {
  await ensureBucketOnce();
  const { bucket, client } = createClient();

  // Multiple replicas may receive the same sequence number. The first write
  // wins, including when its database update or HTTP response was lost.
  try {
    await client.send(
      new PutObjectCommand({
        Body: data,
        Bucket: bucket,
        ContentLength: data.byteLength,
        ContentType: "application/octet-stream",
        IfNoneMatch: "*",
        Key: objectKey,
      }),
    );
    return data.byteLength;
  } catch (error) {
    if ((error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode !== 412) throw error;
    const stored = await recordingObjectSize(objectKey);
    if (!stored) throw error;
    return stored;
  }
}

/** Deletes up to 1,000 objects per request; missing keys are not an error. */
export async function deleteRecordingObjects(objectKeys: string[]) {
  const { bucket, client } = createClient();

  for (let index = 0; index < objectKeys.length; index += 1000) {
    const batch = objectKeys.slice(index, index + 1000);
    if (batch.length === 0) continue;
    await client.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: batch.map((Key) => ({ Key })), Quiet: true },
      }),
    );
  }
}

export async function ensureRecordingsBucket() {
  const { bucket, client } = createClient();

  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
  }
}

/**
 * A fresh self-hosted store (the stack's RustFS volume) starts with no bucket,
 * so the first write creates it. Checked once per process; a failure is
 * retried on the next write.
 */
let bucketReady: Promise<void> | null = null;
function ensureBucketOnce() {
  bucketReady ??= ensureRecordingsBucket().catch((error: unknown) => {
    bucketReady = null;
    throw error;
  });
  return bucketReady;
}

/**
 * The stored object's size in bytes, or null when it does not exist. Other
 * storage errors reach the caller.
 */
export async function recordingObjectSize(objectKey: string): Promise<number | null> {
  const { bucket, client } = createClient();
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
    return Number(head.ContentLength ?? 0);
  } catch (error) {
    const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
    const name = (error as { name?: string })?.name;
    if (status === 404 || name === "NotFound" || name === "NoSuchKey") return null;
    throw error;
  }
}

export async function recordingObjectExists(objectKey: string) {
  const { bucket, client } = createClient();

  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
    return true;
  } catch (error) {
    // A missing object is the only negative result. Credential, network, and
    // other storage failures must reach the caller so its durable outbox can
    // retry instead of treating an unavailable object store as an empty one.
    const metadata =
      typeof error === "object" && error !== null && "$metadata" in error
        ? (error as { $metadata?: { httpStatusCode?: unknown } }).$metadata
        : undefined;
    const statusCode = metadata?.httpStatusCode;
    const code =
      typeof error === "object" && error !== null
        ? (error as { Code?: unknown; code?: unknown; name?: unknown })
        : {};
    const errorCode =
      typeof code.Code === "string"
        ? code.Code
        : typeof code.code === "string"
          ? code.code
          : typeof code.name === "string"
            ? code.name
            : "";

    if (
      statusCode === 404 ||
      errorCode === "NoSuchKey" ||
      errorCode === "NoSuchObject" ||
      errorCode === "NotFound"
    ) {
      return false;
    }

    throw error;
  }
}

export async function uploadRecordingObject({
  contentLength,
  contentType = "video/mp4",
  filePath,
  objectKey,
}: {
  contentLength: number;
  contentType?: string;
  filePath: string;
  objectKey: string;
}) {
  await ensureBucketOnce();
  const { bucket, client } = createClient();

  await client.send(
    new PutObjectCommand({
      Body: createReadStream(filePath),
      Bucket: bucket,
      ContentLength: contentLength,
      ContentType: contentType,
      Key: objectKey,
    }),
  );
}

export async function uploadMeetingAttachmentObject({
  contentLength,
  contentType,
  data,
  objectKey,
}: {
  contentLength: number;
  contentType: string;
  data: Uint8Array;
  objectKey: string;
}) {
  await ensureBucketOnce();
  const { bucket, client } = createClient();

  await client.send(
    new PutObjectCommand({
      Body: data,
      Bucket: bucket,
      ContentLength: contentLength,
      ContentType: contentType,
      Key: objectKey,
    }),
  );
}

export async function deleteMeetingAttachmentObject(objectKey: string) {
  const { bucket, client } = createClient();

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: objectKey,
    }),
  );
}

export async function downloadRecordingObject({
  filePath,
  objectKey,
}: {
  filePath: string;
  objectKey: string;
}) {
  const { bucket, client } = createClient();
  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: objectKey,
    }),
  );

  if (!response.Body) {
    throw new Error(`Recording object ${objectKey} had no response body.`);
  }

  if (response.Body instanceof Readable) {
    await pipeline(response.Body, createWriteStream(filePath));
    return;
  }

  const body = response.Body as {
    transformToByteArray?: () => Promise<Uint8Array>;
  };

  if (typeof body.transformToByteArray !== "function") {
    throw new Error(`Recording object ${objectKey} could not be streamed.`);
  }

  await writeFile(filePath, Buffer.from(await body.transformToByteArray()));
}

function toWebStream(body: unknown) {
  if (body instanceof Readable) {
    return Readable.toWeb(body) as ReadableStream<Uint8Array>;
  }

  const candidate = body as {
    transformToWebStream?: () => ReadableStream<Uint8Array>;
  };
  if (typeof candidate.transformToWebStream === "function") {
    return candidate.transformToWebStream();
  }

  throw new Error("Recording object could not be streamed.");
}

export async function openRecordingObject({
  objectKey,
  range,
}: {
  objectKey: string;
  range?: string;
}) {
  const { bucket, client } = createClient();
  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ...(range ? { Range: range } : {}),
    }),
  );

  if (!response.Body) {
    throw new Error(`Recording object ${objectKey} had no response body.`);
  }

  return {
    body: toWebStream(response.Body),
    contentLength: response.ContentLength,
    contentRange: response.ContentRange,
    etag: response.ETag,
    lastModified: response.LastModified,
  };
}

export async function openMeetingAttachmentObject(objectKey: string) {
  const { bucket, client } = createClient();
  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: objectKey,
    }),
  );

  if (!response.Body) {
    throw new Error(`Meeting attachment object ${objectKey} had no response body.`);
  }

  return {
    body: toWebStream(response.Body),
    contentLength: response.ContentLength,
    etag: response.ETag,
    lastModified: response.LastModified,
  };
}
