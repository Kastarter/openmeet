import "server-only";

import crypto from "node:crypto";
import { io, type Socket } from "socket.io-client";

import {
  createOpenAiCompatibleTts,
  readOpenAiCompatibleSpeechConfig,
  recognizeFinal,
  transcribeUtterance,
  type OpenAiCompatibleSpeechConfig,
} from "./openai-compatible";
import type { SpeechLanguage } from "./protocol";
import { createLlmTranslator } from "./translate";
import { isNoiseTranscript, languageFromScript } from "./transcript-filter";
import { createVadSegmenter, pcmToWav } from "./vad";
import type {
  AsrEvent,
  AsrSession,
  AsrSessionOptions,
  SpeechProvider,
  SpeechSynthesizer,
  StreamingAsr,
} from "./types";

/**
 * HUMAIN Voice speech recognition (Arabic, English and Arabic/English
 * code-switching), one API key (`HUMAIN_STT_API_KEY`) for both endpoints on
 * the host of `HUMAIN_STT_URL` (default https://api.voice.humain.com):
 *
 * Realtime (live captions): socket.io at `/realtime/socket.io/`, header
 * `x-api-key`, websocket transport only. Verified live on 2026-11-22.
 * - client emits `audio_stream` with a binary packet: 16 bytes of stream UUID,
 *   one flags byte (bit 0 start of stream, bit 1 end of stream, bit 2
 *   diarization), one language byte (0 ar, 1 en, 2 codeswitch, 255 auto), then
 *   raw 16 kHz mono PCM16LE. We send 100 ms chunks.
 * - server emits `transcription_result` `{id, seq, transcription, is_final,
 *   is_speech_final, words}`. `transcription` is the current utterance so far
 *   and is revised as it grows; `is_speech_final` ends the utterance (the
 *   server endpoints about 1 s after the speaker stops) and the next result
 *   starts empty. `is_final` with empty text answers the end-of-stream flag.
 *   `error` is `{id, code, message, retryable}`.
 * - The end-of-stream flag must ride on a packet with audio: an empty packet
 *   is rejected with VALIDATION_FILE_CORRUPT.
 * - Each stream needs its own physical connection (`forceNew`), and a burst of
 *   packets at stream start is rejected, so audio queued while connecting
 *   drains one chunk every 50 ms.
 * - Arabic comes back with diacritics on some words and not others; they are
 *   stripped so captions read consistently.
 *
 * HTTP (one-shot, dictation): POST `HUMAIN_STT_URL?id=<uuid>&language=` with
 * multipart `file` (16 kHz mono WAV) and `x-api-key`; the reply is NDJSON
 * lines with a `transcription` field (see `transcribeHumainFile`).
 *
 * Failover: a speaker whose realtime stream is not up within 4 s switches
 * (with the audio queued so far) to utterance mode: a local VAD cuts
 * utterances and each one goes to the HTTP endpoint, with interim captions
 * from the growing utterance. An utterance the HTTP endpoint cannot answer is
 * transcribed by the self-hosted Whisper server when SPEECH_OPENAI_BASE_URL is
 * set. The session switches back when the realtime stream reconnects. Some
 * networks get HTTP 404 for every path on the API host (an office Wi-Fi did,
 * while a phone hotspot worked), so the Whisper tier is what keeps captions
 * running there. HUMAIN_STT_MODE=http skips the realtime stream entirely.
 *
 * HUMAIN Voice speech synthesis is not wired: the voice API's documented
 * surface is recognition. Translated speech uses the OpenAI-compatible TTS
 * when SPEECH_OPENAI_BASE_URL is set; otherwise captions and text translation
 * work and spoken translation is unavailable.
 */

const SAMPLE_RATE = 16_000;
const CHUNK_SAMPLES = SAMPLE_RATE / 10;
const START_FLAG = 1 << 0;
const FINAL_FLAG = 1 << 1;
const DIARIZATION_FLAG = 1 << 2;
const DRAIN_INTERVAL_MS = 50;
const MAX_QUEUED_CHUNKS = 160;
const CLOSE_DRAIN_TIMEOUT_MS = 5_000;
const FAILOVER_MS = 4_000;
const ARABIC_DIACRITICS = /[\u064B-\u0652\u0670]/gu;

export type HumainLanguage = "ar" | "en" | "codeswitch" | "auto";

export interface HumainVoiceConfig {
  apiKey: string;
  diarization: boolean;
  /** One-shot HTTP recognition endpoint. */
  httpUrl: string;
  language: HumainLanguage;
  origin: string;
  socketPath: string;
  socketUrl: string;
  timeoutMs: number;
}

export const DEFAULT_HUMAIN_STT_URL = "https://api.voice.humain.com/realtime/http/stt";

export function readHumainVoiceConfig(env: NodeJS.ProcessEnv = process.env): HumainVoiceConfig | null {
  const apiKey = env.HUMAIN_STT_API_KEY?.trim();
  if (!apiKey) return null;
  let httpUrl = env.HUMAIN_STT_URL?.trim() || DEFAULT_HUMAIN_STT_URL;
  let origin: string;
  try {
    origin = new URL(httpUrl).origin;
  } catch {
    httpUrl = DEFAULT_HUMAIN_STT_URL;
    origin = new URL(httpUrl).origin;
  }
  const language = (env.HUMAIN_STT_LANGUAGE?.trim().toLowerCase() || "codeswitch") as HumainLanguage;
  return {
    apiKey,
    diarization: env.HUMAIN_STT_DIARIZATION?.trim() === "1",
    httpUrl,
    language: ["ar", "en", "codeswitch", "auto"].includes(language) ? language : "codeswitch",
    origin,
    socketPath: "/realtime/socket.io/",
    socketUrl: origin,
    timeoutMs: 15_000,
  };
}

export function humainLanguageId(language: HumainLanguage | SpeechLanguage) {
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

export function buildHumainPacket(streamId: string, flags: number, languageId: number, pcm: Uint8Array) {
  return Buffer.concat([Buffer.from(streamId.replaceAll("-", ""), "hex"), Buffer.from([flags, languageId]), pcm]);
}

export interface HumainResult {
  detected_language?: unknown;
  id?: unknown;
  is_final?: unknown;
  is_speech_final?: unknown;
  is_stream_final?: unknown;
  language?: unknown;
  language_id?: unknown;
  transcription?: unknown;
}

/** Language of a result: an explicit field when the server sends one, else the text's script. */
export function humainResultLanguage(payload: HumainResult, text: string, fallback: SpeechLanguage): SpeechLanguage {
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

// HUMAIN's realtime stream sometimes writes the definite article with a hamza
// ("ألخميس" for "الخميس"). Real words that start with "أل" are mostly the
// أفعال plural pattern (ألوان, ألعاب) or the few below, so leave those alone.
const HAMZA_ARTICLE = /(^|[\s،.؟!])أل(\p{Script=Arabic}{3,})/gu;
const REAL_HAMZA_LAM_WORD = /^(?:.ا.|ف.*|م|ما|مان.*|يس|قى|سن.*|ياف|ذي|تي|ست)$/u;

function fixHamzaArticle(text: string) {
  return text.replace(HAMZA_ARTICLE, (match, lead: string, rest: string) =>
    REAL_HAMZA_LAM_WORD.test(rest) ? match : `${lead}ال${rest}`,
  );
}

export function cleanHumainText(value: unknown) {
  return typeof value === "string"
    ? fixHamzaArticle(value.replace(ARABIC_DIACRITICS, "")).replace(/\s+/gu, " ").trim()
    : "";
}

/** The parts of a socket.io client socket the session uses; tests pass a fake. */
export type HumainSocket = Pick<Socket, "connected" | "disconnect" | "emit" | "on" | "removeAllListeners">;

export type CreateHumainSocket = (config: HumainVoiceConfig) => HumainSocket;

function defaultSocket(config: HumainVoiceConfig): HumainSocket {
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
    return (
      [typeof code === "string" ? code : null, typeof message === "string" ? message : null].filter(Boolean).join(": ") ||
      "HUMAIN Voice realtime error"
    );
  }
  return "HUMAIN Voice realtime error";
}

interface RealtimeHooks {
  onDown?: () => void;
  onUp?: () => void;
}

interface RealtimeSession extends AsrSession {
  /** While inactive, audio is not sent or queued (another recognizer has it). */
  setActive(active: boolean): void;
  /** Hands over audio queued while connecting, as 16 kHz PCM. */
  takeQueued(): Int16Array;
}

function openRealtimeSession(
  config: HumainVoiceConfig,
  createSocket: CreateHumainSocket,
  options: AsrSessionOptions,
  hooks: RealtimeHooks = {},
): RealtimeSession {
  const languageId = humainLanguageId(options.language ?? config.language);
  const fallbackLanguage: SpeechLanguage = options.language ?? "en";
  const sessionId = crypto.randomUUID().slice(0, 8);
  let socket: HumainSocket | null = null;
  let streamId = crypto.randomUUID();
  let firstPacket = true;
  let connected = false;
  let closing = false;
  let active = true;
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
    socket?.emit("audio_stream", buildHumainPacket(streamId, flags(extra), languageId, chunk));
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

  function startDrain() {
    if (queue.length && !drainTimer) {
      drainOne();
      drainTimer = setInterval(drainOne, DRAIN_INTERVAL_MS);
    }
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

  function onResult(payload: HumainResult) {
    if (typeof payload?.id === "string" && payload.id !== streamId) return;
    const text = cleanHumainText(payload?.transcription);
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
      language: humainResultLanguage(payload, text, partial?.language ?? fallbackLanguage),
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
    const wasUp = connected;
    connected = false;
    promotePartial();
    attempts += 1;
    if (attempts === 1 || attempts % 10 === 0) report(`HUMAIN Voice connection lost (${reason}); reconnecting.`);
    if (wasUp || attempts === 1) hooks.onDown?.();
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
    streamId = crypto.randomUUID();
    firstPacket = true;
    const next = createSocket(config);
    socket = next;
    next.on("connect", () => {
      if (socket !== next) return;
      connected = true;
      attempts = 0;
      if (dropped) {
        report(`Skipped ${(dropped / 10).toFixed(1)} s of audio while connecting to HUMAIN Voice.`);
        dropped = 0;
      }
      hooks.onUp?.();
      startDrain();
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
        report(`HUMAIN Voice error: ${message}`);
      }
    });
    next.on("transcription_result", (payload: HumainResult) => {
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
      if (connected && socket && active) {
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
    setActive(value) {
      if (value === active) return;
      active = value;
      if (!active) {
        stopDrain();
        promotePartial();
        queue.length = 0;
        pending = new Int16Array(0);
        return;
      }
      // Start a fresh stream so the server does not see a gap mid-utterance.
      if (connected) {
        streamId = crypto.randomUUID();
        firstPacket = true;
      }
    },
    takeQueued() {
      const total = queue.reduce((sum, chunk) => sum + chunk.byteLength / 2, 0) + pending.length;
      const out = new Int16Array(total);
      let offset = 0;
      for (const chunk of queue) {
        out.set(new Int16Array(chunk.buffer, chunk.byteOffset, chunk.byteLength / 2), offset);
        offset += chunk.byteLength / 2;
      }
      out.set(pending, offset);
      queue.length = 0;
      pending = new Int16Array(0);
      return out;
    },
    write(pcm) {
      if (closing || !active) return;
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
}

export interface HumainAsrOptions {
  createSocket?: CreateHumainSocket;
  /** Recognizer used while HUMAIN Voice is unreachable. */
  fallback?: StreamingAsr | null;
  failoverMs?: number;
  onSwitch?: (to: "humain" | "fallback") => void;
}

/** HUMAIN Voice realtime recognition, one stream per speaker, with optional failover. */
export function createHumainVoiceAsr(config: HumainVoiceConfig, asrOptions: HumainAsrOptions = {}): StreamingAsr {
  const createSocket = asrOptions.createSocket ?? defaultSocket;
  const failoverMs = asrOptions.failoverMs ?? FAILOVER_MS;
  return {
    open(options: AsrSessionOptions): AsrSession {
      let fallback: AsrSession | null = null;
      let failoverTimer: ReturnType<typeof setTimeout> | null = null;
      let closed = false;

      const armFailover = () => {
        if (!asrOptions.fallback || fallback || failoverTimer || closed) return;
        failoverTimer = setTimeout(() => {
          failoverTimer = null;
          if (closed || fallback || !asrOptions.fallback) return;
          const queued = realtime.takeQueued();
          realtime.setActive(false);
          fallback = asrOptions.fallback.open(options);
          if (queued.length) fallback.write(queued);
          asrOptions.onSwitch?.("fallback");
          options.onError(new Error("HUMAIN Voice realtime is unreachable; using per-utterance recognition until it is back."));
        }, failoverMs);
      };
      const disarm = () => {
        if (failoverTimer) clearTimeout(failoverTimer);
        failoverTimer = null;
      };

      const realtime = openRealtimeSession(config, createSocket, options, {
        onDown: armFailover,
        onUp: () => {
          disarm();
          if (!fallback) return;
          const previous = fallback;
          fallback = null;
          realtime.setActive(true);
          asrOptions.onSwitch?.("humain");
          void previous.close().catch(() => undefined);
        },
      });
      armFailover();

      return {
        async close() {
          closed = true;
          disarm();
          await Promise.all([realtime.close(), fallback?.close()]);
        },
        write(pcm) {
          if (fallback) fallback.write(pcm);
          else realtime.write(pcm);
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

/**
 * Utterance mode: local VAD, HUMAIN Voice HTTP per utterance (and for interim
 * captions), Whisper for an utterance HUMAIN cannot answer.
 */
export function createHumainUtteranceAsr(
  config: HumainVoiceConfig,
  whisper: OpenAiCompatibleSpeechConfig | null,
  fetchImpl: typeof fetch = fetch,
): StreamingAsr {
  return {
    open(options: AsrSessionOptions): AsrSession {
      const sessionId = crypto.randomUUID().slice(0, 8);
      const language: HumainLanguage = options.language ?? config.language;
      let utterance = 0;
      let currentId = "";
      let inFlight = 0;
      let current: SpeechLanguage | null = options.language;
      const finalized = new Set<string>();
      let chain = Promise.resolve();
      const audioMs = (pcm: Int16Array) => (pcm.length / SAMPLE_RATE) * 1000;
      // After a failed HTTP call, go straight to Whisper for 30 s instead of
      // paying for another failure on every utterance.
      let httpFailedAt = 0;
      const http = async (pcm: Int16Array) => {
        if (whisper && Date.now() - httpFailedAt < 30_000) throw new Error("HUMAIN Voice HTTP recently failed.");
        inFlight += 1;
        try {
          return await transcribeHumainFile(config, pcmToWav(pcm, SAMPLE_RATE), language, AbortSignal.timeout(20_000), fetchImpl);
        } catch (error) {
          httpFailedAt = Date.now();
          throw error;
        } finally {
          inFlight -= 1;
        }
      };
      const interim = async (pcm: Int16Array) => {
        try {
          const text = await http(pcm);
          return { language: labelOf(text), text };
        } catch (error) {
          if (!whisper) throw error;
          inFlight += 1;
          try {
            const result = await transcribeUtterance(whisper, pcm, { language: options.language }, fetchImpl);
            if (!result.language) return null;
            return { language: result.language, text: result.text };
          } finally {
            inFlight -= 1;
          }
        }
      };
      const labelOf = (text: string) => options.language ?? languageFromScript(text) ?? current ?? "en";

      const interimMs = whisper ? whisper.interimMs : 1_200;
      const vad = createVadSegmenter({
        interimMs: interimMs || 1_000_000,
        onProgress: (pcm, startedAt) => {
          if (!interimMs || inFlight > 0) return;
          const id = currentId;
          interim(pcm)
            .then((result) => {
              if (!result || finalized.has(id) || isNoiseTranscript(result.text, null, audioMs(pcm))) return;
              options.onEvent({ final: false, id, language: result.language, startedAt, text: result.text });
            })
            .catch(() => undefined);
        },
        onSpeechStart: () => {
          utterance += 1;
          currentId = `${sessionId}-u${utterance}`;
        },
        onUtterance: (pcm, startedAt) => {
          const id = currentId;
          chain = chain.then(async () => {
            let text = "";
            let label: SpeechLanguage | null = null;
            try {
              text = await http(pcm);
              label = labelOf(text);
            } catch (error) {
              if (!whisper) {
                finalized.add(id);
                options.onError(error instanceof Error ? error : new Error(String(error)));
                return;
              }
              try {
                const result = await recognizeFinal(
                  (audio, forced, prompt) => transcribeUtterance(whisper, audio, { language: forced, prompt }, fetchImpl),
                  pcm,
                  { current, fixed: options.language, threshold: whisper.languageConfidence },
                  () => undefined,
                );
                text = result.text;
                label = result.language;
              } catch (fallbackError) {
                finalized.add(id);
                options.onError(fallbackError instanceof Error ? fallbackError : new Error(String(fallbackError)));
                return;
              }
            }
            finalized.add(id);
            if (!label || isNoiseTranscript(text, null, audioMs(pcm))) return;
            current = label;
            options.onEvent({ final: true, id, language: label, startedAt, text });
          });
        },
        silenceMs: whisper?.silenceMs ?? 600,
      });

      return {
        async close() {
          vad.flush();
          await chain;
        },
        write(pcm) {
          vad.write(pcm);
        },
      };
    },
  };
}

export function createHumainSpeechProvider(config: HumainVoiceConfig): SpeechProvider {
  const openAi = readOpenAiCompatibleSpeechConfig();
  const utteranceMode = createHumainUtteranceAsr(config, openAi);
  return {
    asr:
      process.env.HUMAIN_STT_MODE?.trim().toLowerCase() === "http"
        ? utteranceMode
        : createHumainVoiceAsr(config, { fallback: utteranceMode }),
    name: "humain",
    translator: createLlmTranslator(),
    tts: createOptionalTts(),
  };
}

/**
 * One-shot HTTP recognition of a WAV file. Reads the NDJSON reply as it
 * streams and joins the `transcription` of each `seq` (a later line with the
 * same `seq` revises it).
 */
export async function transcribeHumainFile(
  config: HumainVoiceConfig,
  wav: Uint8Array,
  language: HumainLanguage,
  signal: AbortSignal,
  fetchImpl: typeof fetch = fetch,
) {
  const url = new URL(config.httpUrl);
  url.searchParams.set("id", crypto.randomUUID());
  url.searchParams.set("language", language);
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(wav)], { type: "audio/wav" }), "audio.wav");
  const response = await fetchImpl(url, {
    body: form,
    headers: { "x-api-key": config.apiKey },
    method: "POST",
    signal,
  });
  if (!response.ok || !response.body) throw new Error(`HUMAIN Voice answered HTTP ${response.status}.`);
  const parts = new Map<string, string>();
  let unnumbered = 0;
  const decoder = new TextDecoder();
  let buffered = "";
  const take = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const value = JSON.parse(trimmed) as { seq?: unknown; transcription?: unknown };
      const text = cleanHumainText(value.transcription);
      if (!text) return;
      const key = typeof value.seq === "number" ? `seq:${value.seq}` : `line:${(unnumbered += 1)}`;
      parts.set(key, text);
    } catch {
      // Keep-alive or a non-JSON line.
    }
  };
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    buffered += decoder.decode(chunk, { stream: true });
    const lines = buffered.split(/\r?\n/u);
    buffered = lines.pop() ?? "";
    lines.forEach(take);
  }
  take(buffered + decoder.decode());
  return [...parts.values()].join(" ").replace(/\s+/gu, " ").trim();
}
