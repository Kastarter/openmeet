import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";
import {
  baseUrl,
  featureViewport,
  loginAs,
  submitSettingsForm,
} from "./features/fixtures";

const execFileAsync = promisify(execFile);
// Playwright runs from apps/web; override with OPENMEET_REPO_DIR if needed.
const repoDir = path.resolve(process.env.OPENMEET_REPO_DIR ?? "../..");
const portalDir = path.join(repoDir, "apps/web");
const audioPath = path.join(
  portalDir,
  ".next/cache/live-validation/granola-two-epochs.wav",
);
const captionsPidPath = path.join(portalDir, ".next/openmeet-captions.pid");
const journalDirectory = path.resolve(
  process.env.CAPTIONS_JOURNAL_DIR ??
    path.join(portalDir, ".next/cache/captions-relay"),
);
const startAllPath = path.join(repoDir, "scripts/start-all.sh");
const anchorTerms = [
  "granola",
  "riyadh",
  "falcon",
  "finance",
  "monday",
  "jeddah",
  "atlas",
  "nora",
  "checklist",
  "tuesday",
] as const;

interface JournalRecord {
  epochId?: string;
  journalVersion?: number;
  room?: string;
  sequence?: number;
  text?: string;
  type?: string;
}

interface JournalSnapshot {
  epochId: string;
  fileName: string;
  firstSequence: number;
  lastSequence: number;
  room: string;
  text: string;
}

interface JournalInspection {
  invalidFileCount: number;
  journals: JournalSnapshot[];
}

interface RecoveryRow {
  canonicalDigest: string;
  canonicalProvider: string;
  canonicalRevision: number;
  canonicalText: string;
  epochDigest: string;
  epochId: string;
  epochText: string;
  firstSequence: number;
  lastSequence: number;
}

declare global {
  interface Window {
    __captionsCrashRecoveryJoined?: boolean;
  }
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  launchOptions: {
    args: [
      "--ignore-certificate-errors",
      "--allow-insecure-localhost",
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--use-file-for-fake-audio-capture=${audioPath}`,
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
  permissions: ["camera", "microphone"],
  viewport: featureViewport,
});

test.setTimeout(900_000);

function evidence(event: string, data: Record<string, unknown> = {}) {
  console.log(JSON.stringify({ at: new Date().toISOString(), event, ...data }));
}

function matchingAnchors(
  text: string,
  candidates: readonly string[] = anchorTerms,
) {
  const normalized = text.toLowerCase();
  return candidates.filter((anchor) => normalized.includes(anchor.toLowerCase()));
}

function requiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required for the caption crash-recovery test.`);
  }

  return value;
}

async function inspectJournalDirectory(): Promise<JournalInspection> {
  let fileNames: string[];

  try {
    fileNames = (await readdir(journalDirectory))
      .filter((fileName) => fileName.endsWith(".jsonl"))
      .sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { invalidFileCount: 0, journals: [] };
    }

    throw error;
  }

  const journals: JournalSnapshot[] = [];
  let invalidFileCount = 0;

  for (const fileName of fileNames) {
    let contents: string;

    try {
      contents = await readFile(path.join(journalDirectory, fileName), "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        continue;
      }

      invalidFileCount += 1;
      continue;
    }

    const records: JournalRecord[] = [];
    let valid = true;

    for (const line of contents.split("\n")) {
      if (!line.trim()) {
        continue;
      }

      try {
        records.push(JSON.parse(line) as JournalRecord);
      } catch {
        valid = false;
        break;
      }
    }

    const header = records[0];
    const segments = records.filter(
      (record) =>
        record.type === "segment" &&
        record.epochId === header?.epochId &&
        Number.isSafeInteger(record.sequence) &&
        typeof record.text === "string",
    );

    if (
      !valid ||
      header?.type !== "epoch" ||
      header.journalVersion !== 1 ||
      !header.room ||
      !header.epochId
    ) {
      invalidFileCount += 1;
      continue;
    }

    const sequences = segments.map((segment) => segment.sequence as number);
    journals.push({
      epochId: header.epochId,
      fileName,
      firstSequence: sequences[0] ?? 0,
      lastSequence: sequences.at(-1) ?? 0,
      room: header.room,
      text: segments.map((segment) => segment.text).join("\n"),
    });
  }

  return { invalidFileCount, journals };
}

async function waitForMatchingJournal(
  room: string,
  observedAnchors: string[],
): Promise<{ anchors: string[]; journal: JournalSnapshot }> {
  let match: { anchors: string[]; journal: JournalSnapshot } | null = null;

  await expect
    .poll(
      async () => {
        const inspection = await inspectJournalDirectory();
        const journal = inspection.journals.find(
          (candidate) => candidate.room === room && candidate.lastSequence > 0,
        );

        if (!journal) {
          return 0;
        }

        const anchors = matchingAnchors(journal.text, observedAnchors);
        match = { anchors, journal };
        return anchors.length;
      },
      { intervals: [250, 500, 1_000], timeout: 90_000 },
    )
    .toBeGreaterThanOrEqual(2);

  if (!match) {
    throw new Error("The active caption journal never exposed a matching segment.");
  }

  return match;
}

async function commandOutput(command: string, args: string[]) {
  const result = await execFileAsync(command, args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024,
  });
  return String(result.stdout).trim();
}

async function trackedRelayPid() {
  const rawPid = (await readFile(captionsPidPath, "utf8")).trim();

  if (!/^\d+$/u.test(rawPid)) {
    throw new Error("The captions relay PID file does not contain a valid PID.");
  }

  const pid = Number(rawPid);
  const command = await commandOutput("/bin/ps", [
    "-p",
    String(pid),
    "-o",
    "command=",
  ]);

  if (!command.includes("scripts/captions-server.mjs")) {
    throw new Error("Refusing to signal a PID that is not the tracked captions relay.");
  }

  const lsof = await commandOutput("/usr/sbin/lsof", [
    "-a",
    "-p",
    String(pid),
    "-d",
    "cwd",
    "-Fn",
  ]);
  const cwd = lsof
    .split("\n")
    .find((line) => line.startsWith("n"))
    ?.slice(1);

  if (!cwd || path.resolve(cwd) !== portalDir) {
    throw new Error("Refusing to signal a captions process outside the portal directory.");
  }

  return pid;
}

function processIsAlive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ESRCH") {
      return false;
    }

    throw error;
  }
}

function runStartAll() {
  const portalOrigin = new URL(baseUrl).origin;
  const lanIp = new URL(portalOrigin).hostname;
  const nodeMajor = Number(process.versions.node.split(".")[0]);

  if (nodeMajor !== 22) {
    throw new Error("Run this recovery spec with Node 22 so start-all.sh also uses Node 22.");
  }

  if (isIP(lanIp) === 0) {
    throw new Error("E2E_BASE_URL must contain the LAN IP used by start-all.sh.");
  }

  const nodeBinDirectory = path.dirname(process.execPath);
  const childPath = [nodeBinDirectory, process.env.PATH].filter(Boolean).join(":");

  return new Promise<void>((resolve, reject) => {
    const child = spawn(startAllPath, [], {
      cwd: repoDir,
      env: {
        ...process.env,
        CAPTIONS_JOURNAL_DIR: journalDirectory,
        OPENMEET_LAN_IP: lanIp,
        OPENMEET_PORTAL_URL: portalOrigin,
        OPENMEET_SEED_DEMO: "0",
        NEXT_PUBLIC_PORTAL_URL: portalOrigin,
        PATH: childPath,
      },
      stdio: "ignore",
    });

    child.once("error", () => {
      reject(new Error("Unable to invoke scripts/start-all.sh for relay recovery."));
    });
    child.once("exit", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(
        new Error(
          `scripts/start-all.sh failed during relay recovery (exit ${
            code ?? "none"
          }, signal ${signal ?? "none"}).`,
        ),
      );
    });
  });
}

async function leaveRoomOnce(page: Page, room: string) {
  if (new URL(page.url()).pathname !== `/m/${room}`) {
    throw new Error("The browser left the live room before the final Leave action.");
  }

  await page.getByTestId("room-leave-button").click();
  await page.waitForURL((url) => url.pathname === `/m/${room}/notes`, {
    timeout: 30_000,
  });
}

test("recovers a fsynced real-speech caption epoch after relay SIGKILL", async ({
  page,
}) => {
  const audio = await stat(audioPath);
  expect(audio.size, "the known real-speech WAV must be present").toBeGreaterThan(
    1_000_000,
  );

  const database = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  await database.connect();
  const suffix = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const user = {
    userEmail: `captions-crash-${suffix}@example.com`,
    userName: `Captions Crash ${suffix}`,
  };
  let room = "";
  let relayKilled = false;
  let relayRestarted = false;
  let leaveAttempted = false;

  await page.addInitScript(() => {
    window.__captionsCrashRecoveryJoined = false;
    window.addEventListener("openmeet:jitsi-video-conference-joined", () => {
      window.__captionsCrashRecoveryJoined = true;
    });
  });

  try {
    await loginAs(page, user);
    await page.goto("/settings", { waitUntil: "networkidle" });
    const recordingDefault = page.getByRole("button", {
      name: /Recording default/,
    });

    if ((await recordingDefault.getAttribute("aria-pressed")) !== "false") {
      await recordingDefault.click();
      await expect(recordingDefault).toHaveAttribute("aria-pressed", "false");
      await submitSettingsForm(page);
    }

    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Start now" }).first().click();
    await page.waitForURL(/\/m\/[A-Za-z0-9_-]+$/u, { timeout: 30_000 });
    room = new URL(page.url()).pathname.split("/").at(-1) ?? "";

    const meetingResult = await database.query<{ id: string; title: string }>(
      `SELECT id, title FROM "Meeting" WHERE slug = $1`,
      [room],
    );
    const meeting = meetingResult.rows[0];
    expect(meeting, "Start now should persist the unique meeting").toBeTruthy();
    evidence("meeting-started", {
      meetingId: meeting.id,
      room,
      title: meeting.title,
    });

    await expect
      .poll(
        () => page.evaluate(() => window.__captionsCrashRecoveryJoined === true),
        { intervals: [500], timeout: 180_000 },
      )
      .toBe(true);

    const captions = page
      .getByRole("button", {
        name: /Live captions|Captions on|Captions unavailable/i,
      })
      .first();
    await expect(captions).toBeVisible();
    await expect(captions).toBeEnabled();
    await expect(captions).toHaveAttribute("aria-pressed", "true", {
      timeout: 20_000,
    });

    const card = page.getByTestId("live-captions-card");
    await expect
      .poll(async () => matchingAnchors(await card.innerText()).length, {
        intervals: [1_000],
        timeout: 120_000,
      })
      .toBeGreaterThanOrEqual(2);
    const observedAnchors = matchingAnchors(await card.innerText());
    evidence("speech-observed", { anchors: observedAnchors, room });

    const matched = await waitForMatchingJournal(room, observedAnchors);
    const killInspection = await inspectJournalDirectory();
    const matchingJournals = killInspection.journals.filter(
      (journal) => journal.room === room,
    );
    const unrelatedJournalCount = killInspection.journals.length - matchingJournals.length;

    if (
      killInspection.invalidFileCount > 0 ||
      unrelatedJournalCount > 0 ||
      matchingJournals.length !== 1 ||
      matchingJournals[0]?.epochId !== matched.journal.epochId ||
      matchingJournals[0].lastSequence < 1
    ) {
      throw new Error(
        "Refusing to SIGKILL the shared relay while unrelated, invalid, or ambiguous journals exist.",
      );
    }

    evidence("journal-fsynced", {
      anchors: matched.anchors,
      epochId: matched.journal.epochId,
      fileName: matched.journal.fileName,
      firstSequence: matched.journal.firstSequence,
      lastSequence: matched.journal.lastSequence,
      room,
    });

    const oldRelayPid = await trackedRelayPid();
    process.kill(oldRelayPid, "SIGKILL");
    relayKilled = true;
    await expect
      .poll(() => processIsAlive(oldRelayPid), {
        intervals: [50, 100, 250],
        timeout: 10_000,
      })
      .toBe(false);
    evidence("relay-sigkilled", {
      epochId: matched.journal.epochId,
      pid: oldRelayPid,
      room,
    });

    await runStartAll();
    const newRelayPid = await trackedRelayPid();
    expect(newRelayPid).not.toBe(oldRelayPid);
    relayRestarted = true;
    evidence("relay-restarted", { pid: newRelayPid, room });

    const readRecovery = async () => {
      const result = await database.query<RecoveryRow>(
        `
          SELECT epoch.id AS "epochId",
                 epoch.text AS "epochText",
                 epoch.digest AS "epochDigest",
                 epoch."firstSequence" AS "firstSequence",
                 epoch."lastSequence" AS "lastSequence",
                 transcript.text AS "canonicalText",
                 transcript.provider AS "canonicalProvider",
                 transcript.revision AS "canonicalRevision",
                 transcript.digest AS "canonicalDigest"
          FROM "CaptionTranscriptEpoch" epoch
          JOIN "Meeting" meeting ON meeting.id = epoch."meetingId"
          JOIN "Transcript" transcript ON transcript."meetingId" = meeting.id
          WHERE meeting.slug = $1 AND epoch.id = $2
        `,
        [room, matched.journal.epochId],
      );
      return result.rows[0] ?? null;
    };

    await expect
      .poll(
        async () => {
          const recovered = await readRecovery();

          if (!recovered) {
            return 0;
          }

          const epochAnchors = matchingAnchors(recovered.epochText, matched.anchors);
          const canonicalAnchors = matchingAnchors(
            recovered.canonicalText,
            matched.anchors,
          );

          return Math.min(epochAnchors.length, canonicalAnchors.length);
        },
        { intervals: [250, 500, 1_000], timeout: 90_000 },
      )
      .toBe(matched.anchors.length);

    const recovered = await readRecovery();

    if (!recovered) {
      throw new Error("The recovered caption epoch disappeared after polling.");
    }

    expect(recovered.canonicalProvider).toBe("sautech-live");
    expect(recovered.epochId).toBe(matched.journal.epochId);
    expect(recovered.firstSequence).toBe(matched.journal.firstSequence);
    expect(recovered.lastSequence).toBeGreaterThanOrEqual(
      matched.journal.lastSequence,
    );
    expect(recovered.epochDigest).toMatch(/^[a-f0-9]{64}$/u);
    expect(recovered.canonicalDigest).toMatch(/^[a-f0-9]{64}$/u);
    evidence("crash-recovery-verified", {
      anchors: matched.anchors,
      canonicalRevision: recovered.canonicalRevision,
      epochId: recovered.epochId,
      firstSequence: recovered.firstSequence,
      lastSequence: recovered.lastSequence,
      provider: recovered.canonicalProvider,
      room,
    });

    leaveAttempted = true;
    await leaveRoomOnce(page, room);
    evidence("single-leave-complete", { room });
  } finally {
    if (relayKilled && !relayRestarted) {
      await runStartAll();
      relayRestarted = true;
    }

    if (room && !leaveAttempted && !page.isClosed()) {
      leaveAttempted = true;
      await leaveRoomOnce(page, room);
    }

    await database.end();
  }
});
