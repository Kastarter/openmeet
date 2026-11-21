import "server-only";

import { execFile, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { MessagingError } from "@/lib/messaging/errors";

/**
 * Office previews: LibreOffice converts Word, PowerPoint and spreadsheet files
 * to PDF or CSV on the server. Results are cached on disk per file, so a file
 * is converted once. Callers must authorize the viewer before asking for a
 * conversion; the cache is keyed by file, not by user.
 */

export type MessagingConversionFormat = "csv" | "pdf";

const CONVERSION_TIMEOUT_MS = 60_000;
const CACHE_DIR = path.join(tmpdir(), "openmeet-preview-cache");
const SOFFICE_CANDIDATES = [
  "/opt/homebrew/bin/soffice",
  "/usr/local/bin/soffice",
  "/usr/bin/soffice",
  "/usr/bin/libreoffice",
  "/Applications/LibreOffice.app/Contents/MacOS/soffice",
];

const PROBE_TTL_MS = 5 * 60_000;
let probe: { checkedAt: number; path: Promise<string | null> } | null = null;

function runsOk(binary: string) {
  return new Promise<boolean>((resolve) => {
    execFile(binary, ["--version"], { timeout: 15_000 }, (error) => resolve(!error));
  });
}

/**
 * Path of a working LibreOffice binary, or null. A wrapper script can exist
 * while the app behind it is gone, so each candidate is run once. The answer
 * is cached for a few minutes so installing LibreOffice later is picked up.
 */
export function findLibreOffice(): Promise<string | null> {
  if (probe && Date.now() - probe.checkedAt < PROBE_TTL_MS) return probe.path;
  const configured = process.env.LIBREOFFICE_PATH?.trim();
  const candidates = (configured ? [configured, ...SOFFICE_CANDIDATES] : SOFFICE_CANDIDATES).filter(
    (candidate) => existsSync(candidate),
  );
  const path = (async () => {
    for (const candidate of candidates) {
      if (await runsOk(candidate)) return candidate;
    }
    return null;
  })();
  probe = { checkedAt: Date.now(), path };
  return path;
}

// Each run gets its own LibreOffice profile, so a few can run side by side.
// A small cap keeps one slow file from blocking every other preview without
// letting a burst start dozens of office processes.
const MAX_PARALLEL_CONVERSIONS = 2;
let running = 0;
const waiting: Array<() => void> = [];
const inFlight = new Map<string, Promise<Buffer>>();

async function withConversionSlot<T>(task: () => Promise<T>) {
  if (running >= MAX_PARALLEL_CONVERSIONS) await new Promise<void>((resolve) => waiting.push(resolve));
  running += 1;
  try {
    return await task();
  } finally {
    running -= 1;
    waiting.shift()?.();
  }
}

// The cache is pruned at most every 10 minutes: entries older than a week go,
// then the oldest until the folder is under the size cap.
const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60_000;
const CACHE_MAX_BYTES = 500 * 1024 * 1024;
const PRUNE_EVERY_MS = 10 * 60_000;
let lastPruneAt = 0;

async function pruneCache() {
  if (Date.now() - lastPruneAt < PRUNE_EVERY_MS) return;
  lastPruneAt = Date.now();
  const names = await readdir(CACHE_DIR).catch(() => [] as string[]);
  const entries = (
    await Promise.all(
      names.map(async (name) => {
        const file = path.join(CACHE_DIR, name);
        const info = await stat(file).catch(() => null);
        return info?.isFile() ? { file, mtimeMs: info.mtimeMs, size: info.size } : null;
      }),
    )
  )
    .filter((entry): entry is { file: string; mtimeMs: number; size: number } => Boolean(entry))
    .sort((left, right) => left.mtimeMs - right.mtimeMs);
  let total = entries.reduce((sum, entry) => sum + entry.size, 0);
  const cutoff = Date.now() - CACHE_MAX_AGE_MS;
  for (const entry of entries) {
    if (entry.mtimeMs >= cutoff && total <= CACHE_MAX_BYTES) break;
    await rm(entry.file, { force: true }).catch(() => undefined);
    total -= entry.size;
  }
}

function runSoffice(binary: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(binary, args, { stdio: "ignore" });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("LibreOffice conversion timed out."));
    }, CONVERSION_TIMEOUT_MS);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`LibreOffice exited with code ${code}.`));
    });
  });
}

async function convert(
  binary: string,
  input: Uint8Array,
  extension: string,
  format: MessagingConversionFormat,
) {
  const workDir = path.join(tmpdir(), `openmeet-convert-${randomUUID()}`);
  await mkdir(workDir, { recursive: true });
  try {
    const source = path.join(workDir, `source.${extension || "bin"}`);
    await writeFile(source, input);
    await runSoffice(binary, [
      `-env:UserInstallation=file://${path.join(workDir, "profile")}`,
      "--headless",
      "--norestore",
      "--convert-to",
      format === "csv" ? "csv:Text - txt - csv (StarCalc):44,34,76,1" : "pdf",
      "--outdir",
      workDir,
      source,
    ]);
    const produced = (await readdir(workDir)).find((name) => name.endsWith(`.${format}`));
    if (!produced) throw new Error("LibreOffice produced no output.");
    return await readFile(path.join(workDir, produced));
  } finally {
    await rm(workDir, { force: true, recursive: true }).catch(() => undefined);
  }
}

/**
 * Converts a file, or returns the cached result. Throws a MessagingError with
 * code `preview_unavailable` when LibreOffice is not installed.
 */
export async function convertMessagingFile(input: {
  bytes: () => Promise<Uint8Array>;
  extension: string;
  fileId: string;
  format: MessagingConversionFormat;
}) {
  const binary = await findLibreOffice();
  if (!binary) {
    throw new MessagingError(
      "Preview is not available for this file.",
      501,
      "preview_unavailable",
    );
  }
  const key = createHash("sha256")
    .update(`${input.fileId}\u0000${input.format}`)
    .digest("hex");
  const cachePath = path.join(CACHE_DIR, `${key}.${input.format}`);
  const cached = await stat(cachePath).then((entry) => entry.isFile()).catch(() => false);
  if (cached) return readFile(cachePath);

  const existing = inFlight.get(key);
  if (existing) return existing;

  const job = (async () => {
    const bytes = await input.bytes();
    let output: Buffer;
    try {
      output = await withConversionSlot(() => convert(binary, bytes, input.extension, input.format));
    } catch {
      throw new MessagingError(
        "This file could not be converted for preview.",
        422,
        "preview_failed",
      );
    }
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(cachePath, output).catch(() => undefined);
    void pruneCache().catch(() => undefined);
    return output;
  })();
  inFlight.set(key, job);
  try {
    return await job;
  } finally {
    inFlight.delete(key);
  }
}
