import "server-only";

import crypto from "node:crypto";
import { io, type Socket } from "socket.io-client";

import {
  createOpenAiCompatibleTts,
  readOpenAiCompatibleSpeechConfig,
} from "./openai-compatible";
import type { SpeechLanguage } from "./protocol";
import { createLlmTranslator } from "./translate";
import { isNoiseTranscript, languageFromScript } from "./transcript-filter";
import type {
  AsrEvent,
  AsrSession,
  AsrSessionOptions,
  SpeechProvider,
  SpeechSynthesizer,
  StreamingAsr,
} from "./types";

/**
 * HUMAIN speech recognition: Sautech realtime ASR (Arabic, English and
 * Arabic/English code-switching) over socket.io.
 *
 * Wire protocol (socket.io at SAUTECH_ASR_PATH, header `x-api-key`, Origin
 * SAUTECH_ASR_ORIGIN, websocket transport only), verified live against
 * wss://api.voice.humain.com on 2026-11-22:
 * - client emits `audio_stream` with a binary packet: 16 bytes of transcription
 *   UUID, one flags byte (bit 0 start of stream, bit 1 final/end of stream,
 *   bit 2 diarization), one language byte (0 ar, 1 en, 2 codeswitch, 255 auto),
 *   then raw 16 kHz mono PCM16LE. We send 100 ms chunks.
 * - server emits `transcription_result` `{id, transcription, is_final,
 *   is_speech_final, seq, words}`. `transcription` is the current utterance
 *   so far and is revised as it grows; `is_speech_final` ends the utterance
 *   (the server endpoints about 1 s after the speaker stops) and the next
 *   result starts empty. `is_final` with empty text answers the end-of-stream
 *   flag. `error` is `{id, code, message, retryable}`.
 * - The end-of-stream flag must ride on a packet with audio: an empty packet
 *   is rejected with VALIDATION_FILE_CORRUPT.
 * - Arabic comes back with diacritics on some words and not others; they are
 *   stripped so captions read consistently.
 *
 * Quirks carried over from the HUMAIN Meet captions relay:
 * - Every stream needs its own physical connection (`forceNew`); multiplexed
 *   streams fail with ASR_TRANSCRIPTION_FAILED.
 * - A burst of packets at stream start is rejected, so audio queued during a
 *   reconnect drains one chunk every 50 ms.
 *
 * One session per speaker (the meeting agent opens one per microphone). On a
 * dropped connection the session reconnects with backoff (0.5 s doubling to
 * 30 s) on a new transcription id, keeps up to ~16 s of audio queued, and
 * promotes the last partial to a final so nothing said is lost.
 *
 * Sautech has no speech synthesis here: translated speech uses the
 * OpenAI-compatible TTS when SPEECH_OPENAI_BASE_URL is set; otherwise captions
 * and text translation work and spoken translation is unavailable.
 */

const SAMPLE_RATE = 16_000;
const CHUNK_SAMPLES = SAMPLE_RATE / 10;
const START_FLAG = 1 << 0;
const FINAL_FLAG = 1 << 1;
const DIARIZATION_FLAG = 1 << 2;
const DRAIN_INTERVAL_MS = 50;
const MAX_QUEUED_CHUNKS = 160;
const CLOSE_DRAIN_TIMEOUT_MS = 5_000;
const ARABIC_DIACRITICS = /[\u064B-\u0652\u0670]/gu;

export type SautechLanguage = "ar" | "en" | "codeswitch" | "auto";

export interface HumainSpeechConfig {
  apiKey: string;
  diarization: boolean;
  language: SautechLanguage;
  origin: string;
  socketPath: string;
  socketUrl: string;
  timeoutMs: number;
}

function normalizeSocketUrl(endpoint: string) {
  return endpoint.replace(/^wss:/u, "https:").replace(/^ws:/u, "http:").replace(/\/+$/u, "");
}

function normalizeSocketPath(value: string) {
  const withLeading = value.startsWith("/") ? value : `/${value}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function readHumainSpeechConfig(env: NodeJS.ProcessEnv = process.env): HumainSpeechConfig | null {
  // The HUMAIN STT key used for dictation works for realtime ASR too.
  const apiKey = (env.SAUTECH_ASR_API_KEY || env.SAUTECH_API_KEY || env.HUMAIN_STT_API_KEY)?.trim();
  if (!apiKey) return null;
  const language = (env.SAUTECH_ASR_LANGUAGE?.trim().toLowerCase() || "codeswitch") as SautechLanguage;
  const timeout = Number(env.SAUTECH_ASR_CONNECT_TIMEOUT_MS);
  return {
    apiKey,
    diarization: env.SAUTECH_ASR_DIARIZATION?.trim() === "1",
    language: ["ar", "en", "codeswitch", "auto"].includes(language) ? language : "codeswitch",
    origin: env.SAUTECH_ASR_ORIGIN?.trim() || "https://api.voice.humain.com",
    socketPath: normalizeSocketPath(env.SAUTECH_ASR_PATH?.trim() || "/realtime/socket.io/"),
    socketUrl: normalizeSocketUrl(env.SAUTECH_ASR_ENDPOINT?.trim() || "wss://api.voice.humain.com"),
    timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : 15_000,
  };
}

export function sautechLanguageId(language: SautechLanguage | SpeechLanguage) {
  switch (language) {
    case "ar":
      return 0;
    case "en":
      return 1;
    case "auto":
      return 255;
    default:
      return 2;
  }
}

export function buildSautechPacket(transcriptionId: string, flags: number, languageId: number, pcm: Uint8Array) {
  return Buffer.concat([Buffer.from(transcriptionId.replaceAll("-", ""), "hex"), Buffer.from([flags, languageId]), pcm]);
}

export interface SautechResult {
  detected_language?: unknown;
  id?: unknown;
  is_final?: unknown;
  is_speech_final?: unknown;
  is_stream_final?: unknown;
  language?: unknown;
  language_id?: unknown;
  transcription?: unknown;
}

/** Language of a result: an explicit field when Sautech sends one, else the text's script. */
export function sautechResultLanguage(payload: SautechResult, text: string, fallback: SpeechLanguage): SpeechLanguage {
  for (const value of [payload.language, payload.detected_language]) {
    if (typeof value !== "string") continue;
    const normalized = value.trim().toLowerCase();
    if (normalized.startsWith("ar")) return "ar";
    if (normalized.startsWith("en")) return "en";
  }
  if (payload.language_id === 0) return "ar";
  if (payload.language_id === 1) return "en";
  return languageFromScript(text) ?? fallback;
}

/** The parts of a socket.io client socket the session uses; tests pass a fake. */
export type SautechSocket = Pick<Socket, "connected" | "disconnect" | "emit" | "on" | "removeAllListeners">;

export type CreateSautechSocket = (config: HumainSpeechConfig) => SautechSocket;

function defaultSocket(config: HumainSpeechConfig): SautechSocket {
  return io(config.socketUrl, {
    extraHeaders: { Origin: config.origin, "x-api-key": config.apiKey },
    forceNew: true,
    path: config.socketPath,
    reconnection: false,
    timeout: config.timeoutMs,
    transports: ["websocket"],
  });
}

function describeProviderError(payload: unknown) {
  if (typeof payload === "string") return payload;
  if (payload && typeof payload === "object") {
    const { code, message } = payload as { code?: unknown; message?: unknown };
    return [typeof code === "string" ? code : null, typeof message === "string" ? message : null]
      .filter(Boolean)
      .join(": ") || "Sautech realtime error";
  }
  return "Sautech realtime error";
}

export function createSautechAsr(config: HumainSpeechConfig, createSocket: CreateSautechSocket = defaultSocket): StreamingAsr {
  return {
    open(options: AsrSessionOptions): AsrSession {
      const languageId = sautechLanguageId(options.language ?? config.language);
      const fallbackLanguage: SpeechLanguage = options.language ?? "en";
      const sessionId = crypto.randomUUID().slice(0, 8);
      let socket: SautechSocket | null = null;
      let transcriptionId = crypto.randomUUID();
      let firstPacket = true;
      let connected = false;
      let closing = false;
      let attempts = 0;
      let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
      let drainTimer: ReturnType<typeof setInterval> | null = null;
      const queue: Uint8Array[] = [];
      let pending = new Int16Array(0);
      let dropped = 0;

      let utterance = 0;
      let partial: AsrEvent | null = null;
      let utteranceStartedAt = 0;
      let terminal: (() => void) | null = null;

      const report = (message: string) => options.onError(new Error(message));

      function flags(extra = 0) {
        let value = extra;
        if (firstPacket) {
          value |= START_FLAG;
          firstPacket = false;
        }
        if (config.diarization) value |= DIARIZATION_FLAG;
        return value;
      }

      function send(chunk: Uint8Array, extra = 0) {
        socket?.emit("audio_stream", buildSautechPacket(transcriptionId, flags(extra), languageId, chunk));
      }

      function stopDrain() {
        if (drainTimer) clearInterval(drainTimer);
        drainTimer = null;
      }

      function drainOne() {
        if (!connected || !queue.length) {
          stopDrain();
          return;
        }
        send(queue.shift()!);
        if (!queue.length) stopDrain();
      }

      function enqueue(chunk: Uint8Array) {
        if (connected && !queue.length) {
          send(chunk);
          return;
        }
        queue.push(chunk);
        while (queue.length > MAX_QUEUED_CHUNKS) {
          queue.shift();
          dropped += 1;
        }
      }

      /** Ends the current utterance with whatever partial text it had. */
      function promotePartial() {
        if (!partial) return;
        const event = { ...partial, final: true };
        partial = null;
        utterance += 1;
        if (!isNoiseTranscript(event.text, null, 2_000)) options.onEvent(event);
      }

      function onResult(payload: SautechResult) {
        if (typeof payload?.id === "string" && payload.id !== transcriptionId) return;
        const text =
          typeof payload?.transcription === "string" ? payload.transcription.replace(ARABIC_DIACRITICS, "").trim() : "";
        const isFinal = Boolean(payload?.is_final || payload?.is_speech_final);
        const ended = Boolean(payload?.is_stream_final) || isFinal;
        if (!text) {
          if (ended && closing) terminal?.();
          return;
        }
        if (!partial) utteranceStartedAt = Date.now();
        const event: AsrEvent = {
          final: isFinal,
          id: `${sessionId}-${utterance + 1}`,
          language: sautechResultLanguage(payload, text, partial?.language ?? fallbackLanguage),
          startedAt: utteranceStartedAt,
          text,
        };
        if (isFinal) {
          partial = null;
          utterance += 1;
          if (!isNoiseTranscript(text, null, 2_000)) options.onEvent(event);
          if (closing) terminal?.();
          return;
        }
        partial = event;
        options.onEvent(event);
      }

      function scheduleReconnect(reason: string) {
        if (closing || reconnectTimer) return;
        connected = false;
        promotePartial();
        attempts += 1;
        if (attempts === 1 || attempts % 10 === 0) report(`Sautech connection lost (${reason}); reconnecting.`);
        const delay = Math.min(30_000, 500 * 2 ** Math.min(attempts - 1, 6));
        reconnectTimer = setTimeout(() => {
          reconnectTimer = null;
          connect();
        }, delay);
      }

      function connect() {
        stopDrain();
        if (socket) {
          socket.removeAllListeners();
          socket.disconnect();
        }
        transcriptionId = crypto.randomUUID();
        firstPacket = true;
        const next = createSocket(config);
        socket = next;
        next.on("connect", () => {
          if (socket !== next) return;
          connected = true;
          attempts = 0;
          if (dropped) {
            report(`Skipped ${(dropped / 10).toFixed(1)} s of audio while reconnecting to Sautech.`);
            dropped = 0;
          }
          if (queue.length && !drainTimer) {
            drainOne();
            drainTimer = setInterval(drainOne, DRAIN_INTERVAL_MS);
          }
        });
        next.on("connect_error", (error: Error) => {
          if (socket === next) scheduleReconnect(error.message);
        });
        next.on("disconnect", (reason: string) => {
          if (socket === next && !closing) scheduleReconnect(reason);
        });
        next.on("error", (payload: unknown) => {
          if (socket !== next) return;
          const retryable = Boolean(payload && typeof payload === "object" && (payload as { retryable?: unknown }).retryable);
          const message = describeProviderError(payload);
          if (retryable) {
            next.disconnect();
            scheduleReconnect(message);
          } else {
            report(`Sautech error: ${message}`);
          }
        });
        next.on("transcription_result", (payload: SautechResult) => {
          if (socket === next) onResult(payload);
        });
      }

      connect();

      return {
        async close() {
          if (closing) return;
          closing = true;
          if (reconnectTimer) clearTimeout(reconnectTimer);
          reconnectTimer = null;
          stopDrain();
          if (connected && socket) {
            if (pending.length) queue.push(new Uint8Array(pending.buffer, pending.byteOffset, pending.byteLength));
            pending = new Int16Array(0);
            // The end-of-stream flag goes on the last audio packet (or 100 ms of silence).
            const last = queue.pop() ?? new Uint8Array(CHUNK_SAMPLES * 2);
            while (queue.length) send(queue.shift()!);
            const done = new Promise<void>((resolve) => {
              terminal = resolve;
              setTimeout(resolve, CLOSE_DRAIN_TIMEOUT_MS).unref?.();
            });
            send(last, FINAL_FLAG);
            await done;
          }
          promotePartial();
          socket?.removeAllListeners();
          socket?.disconnect();
          socket = null;
          connected = false;
        },
        write(pcm) {
          if (closing) return;
          const merged = new Int16Array(pending.length + pcm.length);
          merged.set(pending);
          merged.set(pcm, pending.length);
          let offset = 0;
          while (offset + CHUNK_SAMPLES <= merged.length) {
            const chunk = merged.slice(offset, offset + CHUNK_SAMPLES);
            enqueue(new Uint8Array(chunk.buffer));
            offset += CHUNK_SAMPLES;
          }
          pending = merged.slice(offset);
        },
      };
    },
  };
}

function createOptionalTts(): SpeechSynthesizer {
  const openAi = readOpenAiCompatibleSpeechConfig();
  if (openAi) return createOpenAiCompatibleTts(openAi);
  return {
    async synthesize() {
      throw new Error("Spoken translation needs SPEECH_OPENAI_BASE_URL (OpenAI-compatible TTS) with SPEECH_PROVIDER=humain.");
    },
    supportsVoiceCloning: false,
  };
}

export function createHumainSpeechProvider(config: HumainSpeechConfig): SpeechProvider {
  return {
    asr: createSautechAsr(config),
    name: "humain",
    translator: createLlmTranslator(),
    tts: createOptionalTts(),
  };
}
