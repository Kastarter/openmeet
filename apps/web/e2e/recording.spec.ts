import { HeadObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { expect, type Page, test } from "@playwright/test";
import dotenv from "dotenv";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

const artifactsDir = path.resolve("e2e/artifacts");
const baseUrl = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const recordingsDir =
  process.env.JIBRI_RECORDINGS_DIR ??
  process.env.RECORDINGS_DIR ??
  "./infra/recordings";
const minRecordingBytes = 100_000;
const recordingDurationMs = Number(
  process.env.E2E_RECORDING_DURATION_MS ?? 45_000,
);

dotenv.config({ path: path.resolve(".env.local") });
dotenv.config({ path: path.resolve(".env"), override: false });

interface RecordingFile {
  absolutePath: string;
  relativePath: string;
  sizeBytes: number;
}

declare global {
  interface Window {
    __openMeetJitsiApi?: OpenMeetJitsiApi;
    __jitsiRecordingProof?: {
      joined: boolean;
      recordingEvents: unknown[];
    };
  }
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  launchOptions: {
    args: [
      "--ignore-certificate-errors",
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
    ],
  },
  permissions: ["camera", "microphone"],
  viewport: { height: 900, width: 1440 },
});

test.setTimeout(600_000);

test.beforeAll(async () => {
  await mkdir(artifactsDir, { recursive: true });
});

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
    throw new Error(`${keys.join(" or ")} is required for recording e2e`);
  }

  return value;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function screenshot(page: Page, name: string) {
  await page.screenshot({
    fullPage: true,
    path: path.join(artifactsDir, name),
  });
}

async function collectFiles(directory: string, root = directory): Promise<RecordingFile[]> {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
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
        return collectFiles(absolutePath, root);
      }

      if (!entry.isFile()) {
        return [];
      }

      const fileStat = await stat(absolutePath);

      return [
        {
          absolutePath,
          relativePath: path.relative(root, absolutePath),
          sizeBytes: fileStat.size,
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

function matchesSlug(file: RecordingFile, slug: string) {
  const searchable = normalizeForMatch(file.relativePath);

  return slugVariants(slug).some((variant) => searchable.includes(variant));
}

async function waitForStableRecordingFile(slug: string) {
  const deadline = Date.now() + 240_000;
  let previous: RecordingFile | null = null;

  while (Date.now() < deadline) {
    const candidate =
      (await collectFiles(recordingsDir))
        .filter((file) => path.extname(file.relativePath).toLowerCase() === ".mp4")
        .filter((file) => matchesSlug(file, slug))
        .sort((a, b) => b.sizeBytes - a.sizeBytes)[0] ?? null;

    if (
      candidate &&
      candidate.sizeBytes > minRecordingBytes &&
      previous?.absolutePath === candidate.absolutePath &&
      previous.sizeBytes === candidate.sizeBytes
    ) {
      return candidate;
    }

    previous = candidate;
    await delay(3_000);
  }

  throw new Error(
    `Timed out waiting for a stable MP4 for ${slug}; latest candidate was ${
      previous ? `${previous.relativePath} (${previous.sizeBytes} bytes)` : "none"
    }`,
  );
}

function createS3Client() {
  return {
    bucket: readEnv("S3_BUCKET", "RECORDINGS_BUCKET") ?? "recordings",
    client: new S3Client({
      credentials: {
        accessKeyId:
          readEnv("S3_ACCESS_KEY_ID", "MINIO_ROOT_USER") ??
          "openmeet",
        secretAccessKey:
          readEnv("S3_SECRET_ACCESS_KEY", "MINIO_ROOT_PASSWORD") ??
          "openmeet-recordings-local",
      },
      endpoint: readEnv("S3_ENDPOINT", "MINIO_ENDPOINT") ?? "http://localhost:9000",
      forcePathStyle: true,
      region: readEnv("S3_REGION") ?? "us-east-1",
    }),
  };
}

async function findUploadedRecording(roomSlug: string) {
  const client = new Client({
    connectionString: requiredEnv("DATABASE_URL"),
  });

  await client.connect();

  try {
    const result = await client.query<{
      objectKey: string;
      sizeBytes: string;
      status: string;
    }>(
      `
        SELECT r."objectKey" AS "objectKey",
               r."sizeBytes"::text AS "sizeBytes",
               r.status AS status
        FROM "Recording" r
        INNER JOIN "Meeting" m ON m.id = r."meetingId"
        WHERE m.slug = $1 AND r.status = 'uploaded'
        ORDER BY r."createdAt" DESC
        LIMIT 1
      `,
      [roomSlug],
    );

    return result.rows[0] ?? null;
  } finally {
    await client.end();
  }
}

async function registerJitsiProofListeners(page: Page) {
  await page.addInitScript(() => {
    window.__jitsiRecordingProof = {
      joined: false,
      recordingEvents: [],
    };
    window.addEventListener("openmeet:jitsi-video-conference-joined", () => {
      if (window.__jitsiRecordingProof) {
        window.__jitsiRecordingProof.joined = true;
      }
    });
  });
}

async function attachRecordingStatusListener(page: Page) {
  await page.evaluate(() => {
    const api = window.__openMeetJitsiApi;

    if (!api?.addListener) {
      throw new Error("Jitsi API listener hook is unavailable");
    }

    api.addListener("recordingStatusChanged", (...args) => {
      window.__jitsiRecordingProof?.recordingEvents.push(args.length === 1 ? args[0] : args);
    });
  });
}

async function executeJitsiCommand(page: Page, command: string, ...args: unknown[]) {
  await page.evaluate(
    ({ args: commandArgs, commandName }) => {
      const api = window.__openMeetJitsiApi;

      if (!api?.executeCommand) {
        throw new Error("Jitsi API command hook is unavailable");
      }

      api.executeCommand(commandName, ...commandArgs);
    },
    { args, commandName: command },
  );
}

async function joinMeetingFromPrejoin(page: Page) {
  const frame = page.frameLocator('iframe[src*=":8443"]').first();
  const joinButton = frame.locator('button:has-text("Join meeting")').first();

  try {
    await joinButton.waitFor({ state: "visible", timeout: 10_000 });
    await joinButton.click();
  } catch {
    // Some Jitsi configurations skip prejoin; the parent API join event covers that path.
  }
}

test("records a Jitsi meeting, ingests it, and serves playback from MinIO", async ({
  page,
  request,
}) => {
  await registerJitsiProofListeners(page);

  await page.goto("/login");
  await page.getByLabel("Name").fill("Recording E2E");
  await page.getByLabel("Email").fill("recorder@example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(`${baseUrl}/`);

  await page.getByRole("button", { name: "Start now" }).first().click();
  await expect(page).toHaveURL(/\/m\/[A-Za-z0-9_-]+$/);

  const roomSlug = new URL(page.url()).pathname.split("/").pop();
  expect(roomSlug).toBeTruthy();
  if (!roomSlug) {
    throw new Error("Meeting slug was not present in the URL");
  }

  const iframe = page.locator('iframe[src*=":8443"]').first();
  await expect(iframe).toBeVisible({ timeout: 90_000 });
  await joinMeetingFromPrejoin(page);

  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            window.__jitsiRecordingProof?.joined === true &&
            typeof window.__openMeetJitsiApi?.executeCommand === "function",
        ),
      { intervals: [1000, 2000, 5000], timeout: 180_000 },
    )
    .toBe(true);

  await attachRecordingStatusListener(page);
  await executeJitsiCommand(page, "startRecording", { mode: "file" });
  await delay(recordingDurationMs);
  await executeJitsiCommand(page, "stopRecording", "file");
  await delay(8_000);
  await executeJitsiCommand(page, "hangup");

  const localRecording = await waitForStableRecordingFile(roomSlug);
  expect(localRecording.sizeBytes).toBeGreaterThan(minRecordingBytes);

  const ingestResponse = await page.context().request.post("/api/recordings/ingest", {
    data: { slug: roomSlug },
  });
  expect(ingestResponse.ok(), "recording ingest API should respond successfully").toBeTruthy();
  const ingestResult = await ingestResponse.json();
  expect(ingestResult.scannedFiles).toBeGreaterThanOrEqual(1);
  expect(ingestResult.matchedFiles).toBeGreaterThanOrEqual(1);
  expect(ingestResult.failed).toEqual([]);
  expect(ingestResult.deletedLocalFiles).toBeGreaterThanOrEqual(1);

  const recording = await findUploadedRecording(roomSlug);

  expect(recording, "uploaded recording row should exist").toBeTruthy();
  if (!recording) {
    throw new Error("Uploaded recording row was not found");
  }

  const recordingSize = Number(recording.sizeBytes);
  expect(recordingSize).toBeGreaterThan(minRecordingBytes);

  const { bucket, client } = createS3Client();
  const head = await client.send(
    new HeadObjectCommand({
      Bucket: bucket,
      Key: recording.objectKey,
    }),
  );
  expect(head.ContentLength).toBeGreaterThan(minRecordingBytes);

  await page.goto(`/m/${roomSlug}#recordings`);
  await expect(
    page.getByRole("heading", { exact: true, name: "Recording" }),
  ).toBeVisible({ timeout: 30_000 });
  const player = page.getByLabel("Playback for recording 1");
  await expect(player).toBeVisible();
  const playbackUrl = await player.getAttribute("src");
  expect(playbackUrl).toBeTruthy();
  if (!playbackUrl) {
    throw new Error("Playback video src was not present");
  }

  const playbackResponse = await request.get(playbackUrl);
  expect(playbackResponse.status()).toBe(200);
  expect(playbackResponse.headers()["content-type"]).toContain("video/mp4");
  const playbackLength = Number(playbackResponse.headers()["content-length"] ?? "0");
  expect(playbackLength).toBeGreaterThan(minRecordingBytes);

  await screenshot(page, `recording-player-${roomSlug}.png`);

  const remainingMeetingMp4s = (await collectFiles(recordingsDir))
    .filter((file) => path.extname(file.relativePath).toLowerCase() === ".mp4")
    .filter((file) => matchesSlug(file, roomSlug));
  expect(
    remainingMeetingMp4s,
    "the ingested meeting's local MP4 should be removed without touching other sessions",
  ).toEqual([]);

  await writeFile(
    path.join(artifactsDir, "recording-proof.json"),
    JSON.stringify(
      {
        ingestResult,
        localRecording,
        objectKey: recording.objectKey,
        playback: {
          contentLength: playbackLength,
          contentType: playbackResponse.headers()["content-type"],
          status: playbackResponse.status(),
        },
        recordingEvents: await page.evaluate(
          () => window.__jitsiRecordingProof?.recordingEvents ?? [],
        ),
        roomSlug,
        s3Head: {
          contentLength: head.ContentLength,
          contentType: head.ContentType,
        },
        sizeBytes: recordingSize,
      },
      null,
      2,
    ),
  );
});
