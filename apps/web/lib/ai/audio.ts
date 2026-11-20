import "server-only";

import { execFile } from "node:child_process";
import { mkdir, mkdtemp, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { downloadRecordingObject } from "@/lib/storage";

const execFileAsync = promisify(execFile);
const DEFAULT_JIBRI_IMAGE = "jitsi/jibri:stable-11031";

export interface ExtractedAudio {
  inputPath: string;
  inputSizeBytes: number;
  wavPath: string;
  wavSizeBytes: number;
  workDir: string;
}

function getWorkRoot() {
  return (
    process.env.AI_WORK_DIR ??
    path.join(process.cwd(), ".next", "cache", "openmeet-ai")
  );
}

function getJibriImage() {
  return process.env.JIBRI_FFMPEG_IMAGE ?? DEFAULT_JIBRI_IMAGE;
}

export async function extractMono16kWavFromRecording({
  objectKey,
  recordingId,
}: {
  objectKey: string;
  recordingId: string;
}): Promise<ExtractedAudio> {
  const workRoot = getWorkRoot();
  await mkdir(workRoot, { recursive: true });

  const workDir = await mkdtemp(path.join(workRoot, `${recordingId}-`));
  const inputPath = path.join(workDir, "recording.mp4");
  const wavPath = path.join(workDir, "audio.wav");

  await downloadRecordingObject({ filePath: inputPath, objectKey });

  const inputStat = await stat(inputPath);
  if (inputStat.size <= 0) {
    throw new Error(`Downloaded recording ${objectKey} was empty.`);
  }

  const dockerArgs = [
    "run",
    "--rm",
    "-v",
    `${workDir}:/work`,
    "--entrypoint",
    "ffmpeg",
    getJibriImage(),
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
  ];

  try {
    await execFileAsync("docker", dockerArgs, {
      maxBuffer: 10 * 1024 * 1024,
      timeout: Number(process.env.AI_FFMPEG_TIMEOUT_MS ?? 20 * 60 * 1000),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown ffmpeg error";
    throw new Error(`Failed to extract WAV audio with ${getJibriImage()}: ${message}`);
  }

  const wavStat = await stat(wavPath);
  if (wavStat.size <= 0) {
    throw new Error(`ffmpeg produced an empty WAV for ${objectKey}.`);
  }

  return {
    inputPath,
    inputSizeBytes: inputStat.size,
    wavPath,
    wavSizeBytes: wavStat.size,
    workDir,
  };
}
