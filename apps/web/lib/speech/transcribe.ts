import "server-only";

import { spawn } from "node:child_process";

import { readHumainVoiceConfig, transcribeHumainFile } from "./humain";
import {
  readOpenAiCompatibleSpeechConfig,
  recognizeFinal,
  transcribeUtterance,
} from "./openai-compatible";
import type { SpeechLanguage } from "./protocol";
import { isNoiseTranscript, languageFromScript } from "./transcript-filter";
import { pcmToWav, resamplePcm, wavToPcm } from "./vad";

/**
 * One-shot transcription of a short recording (chat dictation). Separate from
 * the streaming caption providers; the meeting agent never uses this.
 *
 * HUMAIN Voice HTTP recognition (HUMAIN_STT_API_KEY, HUMAIN_STT_URL) first;
 * when it is not configured or fails, the OpenAI-compatible
 * /audio/transcriptions server (SPEECH_OPENAI_BASE_URL) with the same ar/en
 * language checks the captions use. Fillers and Whisper's silence phrases come
 * back as empty text.
 *
 * Input: 16 kHz mono 16-bit WAV is sent as is. Other WAV rates and channel
 * counts are converted in process; other containers (webm, ogg, mp4) go
 * through ffmpeg when it is installed.
 */

export type TranscribeLanguage = "ar" | "codeswitch" | "en";

export interface TranscribeResult {
  language: SpeechLanguage | null;
  provider: "humain" | "openai-compatible";
  text: string;
}

export type TranscriptionErrorCode = "not_configured" | "unsupported_audio" | "too_long" | "failed";

/** `message` is safe to show to the person who dictated. */
export class TranscriptionError extends Error {
  constructor(
    readonly code: TranscriptionErrorCode,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "TranscriptionError";
  }
}

const TIMEOUT_MS = 40_000;
const MAX_SECONDS = 180;
const RATE = 16_000;

export function isTranscriptionConfigured() {
  return Boolean(readHumainVoiceConfig() || readOpenAiCompatibleSpeechConfig());
}

function isWav(bytes: Uint8Array) {
  return (
    bytes.length > 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WAVE"
  );
}

function ffmpegToPcm(bytes: Uint8Array, signal: AbortSignal) {
  return new Promise<Int16Array>((resolve, reject) => {
    const child = spawn(
      process.env.FFMPEG_PATH?.trim() || "ffmpeg",
      ["-hide_banner", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", String(RATE), "-f", "s16le", "pipe:1"],
      { signal, stdio: ["pipe", "pipe", "ignore"] },
    );
    const chunks: Buffer[] = [];
    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`ffmpeg exited with ${code}`));
      const out = Buffer.concat(chunks);
      resolve(new Int16Array(out.buffer, out.byteOffset, Math.floor(out.byteLength / 2)).slice());
    });
    child.stdin.on("error", () => undefined);
    child.stdin.end(Buffer.from(bytes));
  });
}

/** 16 kHz mono PCM from a WAV (any rate, mono or stereo) or, through ffmpeg, another container. */
async function toPcm16k(audio: Uint8Array, signal: AbortSignal) {
  if (isWav(audio)) {
    try {
      const { pcm, sampleRate } = wavToPcm(audio);
      return resamplePcm(pcm, sampleRate, RATE);
    } catch (error) {
      throw new TranscriptionError("unsupported_audio", "That recording could not be read.", { cause: error });
    }
  }
  try {
    return await ffmpegToPcm(audio, signal);
  } catch (error) {
    throw new TranscriptionError("unsupported_audio", "That recording format is not supported. Try again.", {
      cause: error,
    });
  }
}

async function transcribeWithOpenAi(pcm: Int16Array, language: TranscribeLanguage, signal: AbortSignal) {
  const config = readOpenAiCompatibleSpeechConfig();
  if (!config) throw new TranscriptionError("not_configured", "Dictation is not set up on this server.");
  const fetchWithSignal: typeof fetch = (input, init) => fetch(input, { ...init, signal: AbortSignal.any([signal, ...(init?.signal ? [init.signal] : [])]) });
  const result = await recognizeFinal(
    (audio, forced, prompt) => transcribeUtterance(config, audio, { language: forced, prompt }, fetchWithSignal),
    pcm,
    { current: null, fixed: language === "codeswitch" ? null : language, threshold: config.languageConfidence },
    () => undefined,
  );
  const empty = isNoiseTranscript(result.text, result.avgLogprob, (pcm.length / RATE) * 1000);
  return { language: empty ? null : result.language, text: empty ? "" : result.text };
}

export async function transcribeFile(
  audio: Buffer | Uint8Array,
  options: { language?: TranscribeLanguage; mimeType?: string; signal?: AbortSignal } = {},
): Promise<TranscribeResult> {
  const humain = readHumainVoiceConfig();
  const openAi = readOpenAiCompatibleSpeechConfig();
  if (!humain && !openAi) throw new TranscriptionError("not_configured", "Dictation is not set up on this server.");

  const language = options.language ?? "codeswitch";
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  const bytes = audio instanceof Uint8Array ? audio : new Uint8Array(audio);
  const pcm = await toPcm16k(bytes, signal);
  if (pcm.length > MAX_SECONDS * RATE) {
    throw new TranscriptionError("too_long", `Recordings can be up to ${MAX_SECONDS / 60} minutes.`);
  }
  const audioMs = (pcm.length / RATE) * 1000;

  if (humain) {
    try {
      const text = await transcribeHumainFile(humain, pcmToWav(pcm, RATE), language, signal);
      const clean = isNoiseTranscript(text, null, audioMs) ? "" : text;
      return { language: clean ? languageFromScript(clean) : null, provider: "humain", text: clean };
    } catch (error) {
      if (signal.aborted || !openAi) {
        throw new TranscriptionError("failed", "Could not transcribe that. Try again.", { cause: error });
      }
      console.warn("HUMAIN Voice transcription failed; using the OpenAI-compatible speech server.", String(error));
    }
  }

  try {
    return { ...(await transcribeWithOpenAi(pcm, language, signal)), provider: "openai-compatible" };
  } catch (error) {
    if (error instanceof TranscriptionError) throw error;
    throw new TranscriptionError("failed", "Could not transcribe that. Try again.", { cause: error });
  }
}
