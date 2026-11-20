#!/usr/bin/env node
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import { mkdir, mkdtemp, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import dotenv from "dotenv";
import { io } from "socket.io-client";

const execFileAsync = promisify(execFile);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");
const envPath = path.join(portalDir, ".env.local");

dotenv.config({ path: envPath, quiet: true });

const DEFAULT_TEXT =
  "The quarterly pricing review is on Tuesday. Budget four million dollars. Please confirm invoice number twenty seven and room eight.";
const SAMPLE_RATE = 16_000;
const BYTES_PER_SAMPLE = 2;
const CHUNK_SAMPLES = 1_600;
const CHUNK_BYTES = CHUNK_SAMPLES * BYTES_PER_SAMPLE;
const START_FLAG = 1 << 0;
const FINAL_FLAG = 1 << 1;
const DIARIZATION_FLAG = 1 << 2;
const EXPECTED_TERMS = ["pricing", "tuesday", "budget", "million"];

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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractPcm16FromWav(wavBytes) {
  if (wavBytes.subarray(0, 4).toString("ascii") !== "RIFF" || wavBytes.subarray(8, 12).toString("ascii") !== "WAVE") {
    throw new Error("ffmpeg output was not a RIFF/WAVE file.");
  }

  let offset = 12;
  let format = null;
  let pcm = null;

  while (offset + 8 <= wavBytes.length) {
    const chunkId = wavBytes.subarray(offset, offset + 4).toString("ascii");
    const chunkSize = wavBytes.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = chunkStart + chunkSize;

    if (chunkEnd > wavBytes.length) {
      throw new Error(`Malformed WAV chunk ${chunkId}.`);
    }

    if (chunkId === "fmt ") {
      format = {
        audioFormat: wavBytes.readUInt16LE(chunkStart),
        channels: wavBytes.readUInt16LE(chunkStart + 2),
        sampleRate: wavBytes.readUInt32LE(chunkStart + 4),
        bitsPerSample: wavBytes.readUInt16LE(chunkStart + 14),
      };
    }

    if (chunkId === "data") {
      pcm = wavBytes.subarray(chunkStart, chunkEnd);
    }

    offset = chunkEnd + (chunkSize % 2);
  }

  if (!format) {
    throw new Error("WAV file had no fmt chunk.");
  }

  if (format.audioFormat !== 1 || format.channels !== 1 || format.sampleRate !== SAMPLE_RATE || format.bitsPerSample !== 16) {
    throw new Error(
      `Expected PCM16 mono ${SAMPLE_RATE}Hz WAV, got format=${format.audioFormat} channels=${format.channels} sampleRate=${format.sampleRate} bits=${format.bitsPerSample}.`,
    );
  }

  if (!pcm || pcm.length === 0) {
    throw new Error("WAV file had no PCM data.");
  }

  return { format, pcm };
}

async function synthesizeFixture() {
  const workRoot =
    readEnv("SAUTECH_SPIKE_WORK_DIR", "AI_WORK_DIR") ?? path.join(portalDir, ".next", "cache", "sautech-realtime-spike");
  const image = readEnv("JIBRI_FFMPEG_IMAGE") ?? "jitsi/jibri:stable-11031";
  const speechText = readEnv("SAUTECH_SPIKE_TEXT") ?? DEFAULT_TEXT;

  await mkdir(workRoot, { recursive: true });
  const workDir = await mkdtemp(path.join(workRoot, "sautech-realtime-"));
  const aiffPath = path.join(workDir, "speech.aiff");
  const wavPath = path.join(workDir, "audio.wav");

  await execFileAsync("say", ["-r", "145", "-o", aiffPath, speechText], {
    maxBuffer: 1024 * 1024,
    timeout: 60_000,
  });

  const aiffStat = await stat(aiffPath);
  if (aiffStat.size <= 0) {
    throw new Error("macOS say produced an empty audio file.");
  }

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
      "/work/speech.aiff",
      "-vn",
      "-ac",
      "1",
      "-ar",
      String(SAMPLE_RATE),
      "-sample_fmt",
      "s16",
      "/work/audio.wav",
    ],
    {
      maxBuffer: 10 * 1024 * 1024,
      timeout: Number(process.env.AI_FFMPEG_TIMEOUT_MS ?? 20 * 60 * 1000),
    },
  );

  const wavBytes = await readFile(wavPath);
  const { format, pcm } = extractPcm16FromWav(wavBytes);

  return {
    aiffPath,
    durationSeconds: pcm.length / BYTES_PER_SAMPLE / SAMPLE_RATE,
    format,
    image,
    pcm,
    speechText,
    wavPath,
    workDir,
  };
}

function buildAudioStreamPacket({ chunk, flags, languageId, transcriptionId }) {
  return Buffer.concat([
    uuidToBytes(transcriptionId),
    Buffer.from([flags, languageId]),
    chunk,
  ]);
}

function textMatches(text) {
  const lowerText = text.toLowerCase();
  const matchedTerms = EXPECTED_TERMS.filter((term) => lowerText.includes(term));

  return {
    matchedTerms,
    recognizable: matchedTerms.length >= 2,
  };
}

function summarizeResult(payload) {
  return {
    id: payload?.id,
    is_final: Boolean(payload?.is_final),
    is_speech_final: Boolean(payload?.is_speech_final),
    seq: payload?.seq,
    transcription: typeof payload?.transcription === "string" ? payload.transcription : "",
    wordsCount: Array.isArray(payload?.words) ? payload.words.length : 0,
  };
}

function compactAttemptForOutput(attempt) {
  const nonEmptyEvents = attempt.events.filter((event) => event.transcription);
  const sampleEvents = [];
  const firstNonEmpty = nonEmptyEvents.at(0);
  const finalEvent = [...attempt.events].reverse().find((event) => event.is_final || event.is_speech_final);
  const lastNonEmpty = nonEmptyEvents.at(-1);

  for (const event of [firstNonEmpty, finalEvent, lastNonEmpty]) {
    if (
      event &&
      !sampleEvents.some(
        (sample) =>
          sample.seq === event.seq &&
          sample.is_final === event.is_final &&
          sample.is_speech_final === event.is_speech_final &&
          sample.transcription === event.transcription,
      )
    ) {
      sampleEvents.push(event);
    }
  }

  return {
    chunksSent: attempt.chunksSent,
    connected: attempt.connected,
    emptyEventCount: attempt.events.filter((event) => !event.transcription).length,
    errors: attempt.errors,
    eventCount: attempt.events.length,
    finalMode: attempt.finalMode,
    finalReceived: attempt.finalReceived,
    matchedTerms: attempt.matchedTerms,
    reason: attempt.reason,
    recognizable: attempt.recognizable,
    recognizedText: attempt.recognizedText,
    sampleEvents,
    transcriptionId: attempt.transcriptionId,
  };
}

async function streamAttempt({ finalMode, fixture, protocol }) {
  const transcriptionId = crypto.randomUUID();
  const events = [];
  const errors = [];
  const chunks = [];

  for (let offset = 0; offset < fixture.pcm.length; offset += CHUNK_BYTES) {
    chunks.push(fixture.pcm.subarray(offset, Math.min(offset + CHUNK_BYTES, fixture.pcm.length)));
  }

  return new Promise((resolve) => {
    let connected = false;
    let streamDone = false;
    let settled = false;
    let resultTimer = null;

    const socket = io(protocol.socketUrl, {
      extraHeaders: {
        Origin: protocol.origin,
        "x-api-key": protocol.apiKey,
      },
      path: protocol.socketPath,
      reconnection: false,
      timeout: 30_000,
      transports: ["websocket"],
    });

    const hardTimer = setTimeout(() => {
      finish("timeout");
    }, protocol.timeoutMs);

    function bestText() {
      const finalText = [...events].reverse().find((event) => event.is_final && event.transcription)?.transcription ?? "";
      const latestText = [...events].reverse().find((event) => event.transcription)?.transcription ?? "";

      return finalText || latestText;
    }

    function finish(reason) {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(hardTimer);
      if (resultTimer) {
        clearTimeout(resultTimer);
      }
      socket.disconnect();

      const text = bestText();
      const match = textMatches(text);

      resolve({
        chunksSent: chunks.length,
        connected,
        errors,
        events,
        finalMode,
        finalReceived: events.some((event) => event.is_final || event.is_speech_final),
        reason,
        recognizedText: text,
        transcriptionId,
        ...match,
      });
    }

    async function streamAudio() {
      for (let index = 0; index < chunks.length; index += 1) {
        const chunk = chunks[index];
        let flags = 0;

        if (index === 0) {
          flags |= START_FLAG;
        }

        if (finalMode === "last-chunk" && index === chunks.length - 1) {
          flags |= FINAL_FLAG;
        }

        if (protocol.diarizationEnabled) {
          flags |= DIARIZATION_FLAG;
        }

        socket.emit(
          "audio_stream",
          buildAudioStreamPacket({
            chunk,
            flags,
            languageId: protocol.languageId,
            transcriptionId,
          }),
        );

        await sleep(Math.max(20, Math.round((chunk.length / BYTES_PER_SAMPLE / SAMPLE_RATE) * 1000)));
      }

      if (finalMode === "empty-after") {
        let flags = FINAL_FLAG;
        if (protocol.diarizationEnabled) {
          flags |= DIARIZATION_FLAG;
        }

        socket.emit(
          "audio_stream",
          buildAudioStreamPacket({
            chunk: Buffer.alloc(0),
            flags,
            languageId: protocol.languageId,
            transcriptionId,
          }),
        );
      }

      streamDone = true;
      resultTimer = setTimeout(() => finish("result-timeout-after-stream"), protocol.resultTimeoutMs);
    }

    socket.on("connect", () => {
      connected = true;
      streamAudio().catch((error) => {
        errors.push({ message: error.message, type: "stream" });
        finish("stream-error");
      });
    });

    socket.on("connect_error", (error) => {
      errors.push({ message: error.message, type: "connect_error" });
      finish("connect-error");
    });

    socket.on("error", (payload) => {
      errors.push({
        code: typeof payload === "object" && payload ? payload.code : undefined,
        id: typeof payload === "object" && payload ? payload.id : undefined,
        message: typeof payload === "string" ? payload : payload?.message ?? "unknown Sautech realtime error",
        retryable: typeof payload === "object" && payload ? payload.retryable : undefined,
        type: "provider-error",
      });
    });

    socket.on("disconnect", (reason) => {
      if (!settled && !streamDone) {
        errors.push({ message: reason, type: "disconnect" });
        finish("disconnect");
      }
    });

    socket.on("transcription_result", (payload) => {
      if (payload?.id && payload.id !== transcriptionId) {
        return;
      }

      const event = summarizeResult(payload);
      events.push(event);

      if ((event.is_final || event.is_speech_final) && event.transcription) {
        setTimeout(() => finish("final-result"), 500);
      }
    });
  });
}

async function main() {
  const apiKey = requiredEnv("SAUTECH_ASR_API_KEY", "SAUTECH_API_KEY");
  const endpoint = requiredEnv("SAUTECH_ASR_ENDPOINT", "SAUTECH_ENDPOINT");
  const socketUrl = normalizeSocketUrl(endpoint);
  const socketPath = normalizeSocketPath(readEnv("SAUTECH_ASR_PATH", "SAUTECH_SOCKET_PATH") ?? "/realtime/socket.io/");
  const origin = readEnv("SAUTECH_ASR_ORIGIN") ?? "https://asr.example.com";
  const language = readEnv("SAUTECH_ASR_LANGUAGE") ?? "codeswitch";
  const fixture = await synthesizeFixture();
  const protocol = {
    apiKey,
    diarizationEnabled: readEnv("SAUTECH_REALTIME_DIARIZATION") === "1",
    language,
    languageId: languageToId(language),
    origin,
    resultTimeoutMs: Number(process.env.SAUTECH_REALTIME_RESULT_TIMEOUT_MS ?? 20_000),
    socketPath,
    socketUrl,
    timeoutMs: Number(process.env.SAUTECH_REALTIME_TIMEOUT_MS ?? 60_000),
  };
  const configuredFinalMode = readEnv("SAUTECH_REALTIME_FINAL_MODE");
  const finalModes = configuredFinalMode ? [configuredFinalMode] : ["last-chunk", "empty-after"];
  const attempts = [];

  for (const finalMode of finalModes) {
    const result = await streamAttempt({ finalMode, fixture, protocol });
    attempts.push(result);

    if (result.recognizable && result.finalReceived) {
      break;
    }
  }

  const bestAttempt = [...attempts].sort((a, b) => {
    const scoreA = a.matchedTerms.length + (a.finalReceived ? 10 : 0);
    const scoreB = b.matchedTerms.length + (b.finalReceived ? 10 : 0);
    return scoreB - scoreA;
  })[0];
  const realtimeWorks = Boolean(bestAttempt?.recognizable && bestAttempt.finalReceived);

  const summary = {
    realtimeWorks,
    assertion: realtimeWorks
      ? "recognizable transcript terms observed from realtime final result"
      : "realtime transcript did not produce recognizable final text",
    attempts: attempts.map(compactAttemptForOutput),
    expectedTerms: EXPECTED_TERMS,
    fixture: {
      durationSeconds: Number(fixture.durationSeconds.toFixed(2)),
      pcmBytes: fixture.pcm.length,
      sampleRate: fixture.format.sampleRate,
      speechText: fixture.speechText,
      wavPath: fixture.wavPath,
      workDir: fixture.workDir,
    },
    protocol: {
      audioEvent: "audio_stream",
      audioFormat: "raw PCM16LE mono 16000 Hz after 18-byte realtime header",
      chunkBytes: CHUNK_BYTES,
      chunkMs: 100,
      endpoint: new URL(protocol.socketUrl).origin,
      flags: {
        bit0: "is_start",
        bit1: "is_final",
        bit2: "diarization_enabled",
      },
      language,
      languageId: protocol.languageId,
      origin: protocol.origin,
      resultEvent: "transcription_result",
      socketPath: protocol.socketPath,
      transport: "websocket",
    },
  };

  console.log(JSON.stringify(summary, null, 2));

  if (!realtimeWorks) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(
    JSON.stringify(
      {
        realtimeWorks: false,
        error: error.message,
      },
      null,
      2,
    ),
  );
  process.exitCode = 1;
});
