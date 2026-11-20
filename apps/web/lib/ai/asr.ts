import "server-only";

import { readFile } from "node:fs/promises";
import crypto from "node:crypto";
import { io } from "socket.io-client";

type SautechLanguage = "ar" | "en" | "codeswitch" | "auto";

export interface TranscriptionResult {
  provider: string;
  segments: unknown[] | null;
  text: string;
}

export interface AsrProvider {
  name: string;
  transcribe(wavPath: string): Promise<TranscriptionResult>;
}

interface SautechTranscriptionMessage {
  id?: string;
  is_final?: boolean;
  seq?: number;
  transcription?: string;
  words?: unknown[];
}

interface SautechErrorMessage {
  code?: string;
  id?: string;
  message?: string;
}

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
    throw new Error(`${keys.join(" or ")} is required for Sautech ASR.`);
  }

  return value;
}

function normalizeSocketUrl(endpoint: string) {
  return endpoint
    .replace(/^wss:/, "https:")
    .replace(/^ws:/, "http:")
    .replace(/\/+$/, "");
}

function normalizeSocketPath(pathValue: string) {
  const withLeadingSlash = pathValue.startsWith("/") ? pathValue : `/${pathValue}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

function languageToId(language: string | undefined) {
  const normalized = (language ?? "codeswitch").toLowerCase() as SautechLanguage;

  switch (normalized) {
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

function uuidToBytes(id: string) {
  return Buffer.from(id.replaceAll("-", ""), "hex");
}

function modelKeyField(value: string | undefined) {
  const bytes = Buffer.from(value ?? "", "utf8");
  const length = Buffer.alloc(2);

  length.writeUInt16LE(bytes.length, 0);
  return Buffer.concat([length, bytes]);
}

function buildAudioFilePacket({
  audioBytes,
  transcriptionId,
}: {
  audioBytes: Buffer;
  transcriptionId: string;
}) {
  return Buffer.concat([
    uuidToBytes(transcriptionId),
    Buffer.from([languageToId(process.env.SAUTECH_ASR_LANGUAGE)]),
    modelKeyField(readEnv("SAUTECH_ASR_MODEL")),
    modelKeyField(readEnv("SAUTECH_DIARIZATION_MODEL", "SAUTECH_DIA_MODEL")),
    modelKeyField(readEnv("SAUTECH_ITN_MODEL")),
    modelKeyField(readEnv("SAUTECH_REDACT_MODEL")),
    audioBytes,
  ]);
}

function normalizeFinalResult(
  provider: string,
  results: SautechTranscriptionMessage[],
) {
  const finalResult = [...results].reverse().find((result) => result.is_final) ?? results.at(-1);
  const text = finalResult?.transcription?.trim() ?? "";
  const words = finalResult?.words;

  return {
    provider,
    segments: Array.isArray(words) && words.length > 0 ? words : results,
    text,
  };
}

export class SautechAsrProvider implements AsrProvider {
  name = "sautech";

  async transcribe(wavPath: string): Promise<TranscriptionResult> {
    const apiKey = requiredEnv("SAUTECH_ASR_API_KEY", "SAUTECH_API_KEY");
	    const endpoint = requiredEnv("SAUTECH_ASR_ENDPOINT", "SAUTECH_ENDPOINT");
	    const socketUrl = normalizeSocketUrl(endpoint);
    const socketPath = normalizeSocketPath(
      readEnv("SAUTECH_ASR_PATH", "SAUTECH_SOCKET_PATH") ?? "/realtime/socket.io/",
    );
	    const origin = readEnv("SAUTECH_ASR_ORIGIN") ?? new URL(socketUrl).origin;
    const timeoutMs = Number(process.env.SAUTECH_ASR_TIMEOUT_MS ?? 30 * 60 * 1000);
    const transcriptionId = crypto.randomUUID();
    const audioBytes = await readFile(wavPath);
    const packet = buildAudioFilePacket({ audioBytes, transcriptionId });
    const results: SautechTranscriptionMessage[] = [];
    const providerName = this.name;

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
        if (settled) {
          return;
        }

        settled = true;
        socket.disconnect();
        reject(new Error(`Sautech ASR timed out after ${timeoutMs}ms.`));
      }, timeoutMs);

      function finish(error?: Error) {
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

        const normalized = normalizeFinalResult(providerName, results);

        if (!normalized.text) {
          reject(new Error("Sautech ASR returned no transcript text."));
          return;
        }

        resolve(normalized);
      }

      socket.on("connect", () => {
        socket.emit("audio_file", packet);
      });

      socket.on("connect_error", (error) => {
        finish(new Error(`Sautech ASR connection failed: ${error.message}`));
      });

      socket.on("error", (payload: SautechErrorMessage | string) => {
        const message =
          typeof payload === "string"
            ? payload
            : payload.message ?? payload.code ?? "unknown Sautech ASR error";
        finish(new Error(`Sautech ASR failed: ${message}`));
      });

      socket.on("transcription_result", (payload: SautechTranscriptionMessage) => {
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
}

export function getAsrProvider(): AsrProvider {
  return new SautechAsrProvider();
}

export async function transcribeAudio(wavPath: string) {
  const provider = getAsrProvider();
  return provider.transcribe(wavPath);
}
