import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { resolveJibriFfmpegImage } from "../ai/ffmpeg-image.mjs";
import { sharedTeamsEnabled } from "../workspaces/database-mode.mjs";

const execute = promisify(execFile);

// These paths contain user media. Only the two recording containers are
// accepted here. Never interpret a recording as a playlist or a network URL.
export const recordingInputOptions = [
  "-protocol_whitelist", "file",
  "-format_whitelist", "matroska,webm,mov,mp4,m4a,3gp,3g2,mj2",
];

export function audioCommand(workDir, env = process.env) {
  const binary = env.FFMPEG_PATH?.trim();
  // Our web and worker images ship ffmpeg. A legacy self-hosted installation
  // without a configured binary may still use the pinned Jibri container.
  const docker = !binary && !sharedTeamsEnabled(env.OPENMEET_MULTI_TENANT ?? "0");
  const root = docker ? "/work" : workDir;
  return {
    command: docker ? "docker" : binary || "ffmpeg",
    args: [
      ...(docker ? [
        "run", "--rm", "--network", "none", "-v", `${workDir}:/work`,
        "--entrypoint", "ffmpeg", resolveJibriFfmpegImage(env),
      ] : []),
      "-nostdin", "-loglevel", "error", "-y", ...recordingInputOptions,
      "-i", path.join(root, "recording.mp4"),
      "-vn", "-ac", "1", "-ar", "16000", "-sample_fmt", "s16", path.join(root, "audio.wav"),
    ],
  };
}

/** Both the background scanner and AI jobs use the same private workspace.
 * The caller owns cleanup only once the completed WAV has been returned. */
export async function extractRecordingAudio({ workRoot, writeInput }) {
  await mkdir(workRoot, { recursive: true });
  const workDir = await mkdtemp(path.join(workRoot, "audio-"));
  try {
    const inputPath = path.join(workDir, "recording.mp4");
    const wavPath = path.join(workDir, "audio.wav");
    await writeInput(inputPath);
    const inputSizeBytes = (await stat(inputPath)).size;
    if (!inputSizeBytes) throw new Error("The recording is empty.");

    const { args, command } = audioCommand(workDir);
    const timeout = Number(process.env.AI_FFMPEG_TIMEOUT_MS);
    await execute(/* turbopackIgnore: true */ command, args, {
      maxBuffer: 128 * 1024,
      timeout: Number.isSafeInteger(timeout) && timeout > 0 ? timeout : 20 * 60 * 1000,
      killSignal: "SIGKILL",
    });
    const wavSizeBytes = (await stat(wavPath)).size;
    if (!wavSizeBytes) throw new Error("The recording did not produce audio.");
    return { inputPath, inputSizeBytes, wavPath, wavSizeBytes, workDir };
  } catch (error) {
    await rm(workDir, { force: true, recursive: true });
    throw error;
  }
}
