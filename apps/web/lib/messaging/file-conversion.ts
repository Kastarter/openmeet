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

// LibreOffice does not like parallel runs; one conversion at a time per process.
let queue: Promise<unknown> = Promise.resolve();
const inFlight = new Map<string, Promise<Buffer>>();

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
    const run = queue.then(() => convert(binary, bytes, input.extension, input.format));
    queue = run.catch(() => undefined);
    let output: Buffer;
    try {
      output = await run;
    } catch {
      throw new MessagingError(
        "This file could not be converted for preview.",
        422,
        "preview_failed",
      );
    }
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(cachePath, output).catch(() => undefined);
    return output;
  })();
  inFlight.set(key, job);
  try {
    return await job;
  } finally {
    inFlight.delete(key);
  }
}
