import "server-only";

import type { SpeechLanguage } from "./protocol";
import { createLlmTranslator } from "./translate";
import {
  SPEECH_SAMPLE_RATE,
  type AsrSession,
  type AsrSessionOptions,
  type SpeechProvider,
  type SpeechSynthesizer,
  type StreamingAsr,
} from "./types";
import { createVadSegmenter, pcmToWav, wavToPcm } from "./vad";

/**
 * Self-hosted speech through OpenAI-compatible HTTP APIs:
 * - ASR: POST {base}/audio/transcriptions (faster-whisper-server / speaches,
 *   whisper.cpp server, mlx-whisper). These are batch APIs, so the agent cuts
 *   utterances with a local energy VAD and re-transcribes the growing buffer
 *   for interim captions.
 * - TTS: POST {base}/audio/speech returning WAV (Kokoro-FastAPI,
 *   openedai-speech with Piper, ...).
 * - Translation: the shared LLM interface.
 */

export interface OpenAiCompatibleSpeechConfig {
  apiKey?: string;
  asrBaseUrl: string;
  asrModel: string;
  /** Interim re-transcription period; 0 disables interim captions. */
  interimMs: number;
  timeoutMs: number;
  ttsBaseUrl: string;
  ttsModel: string;
  voices: Record<SpeechLanguage, string>;
}

export function readOpenAiCompatibleSpeechConfig(
  env: NodeJS.ProcessEnv = process.env,
): OpenAiCompatibleSpeechConfig | null {
  const base = env.SPEECH_OPENAI_BASE_URL?.trim();
  if (!base) return null;
  const interim = Number(env.SPEECH_OPENAI_INTERIM_MS ?? 1200);
  return {
    apiKey: env.SPEECH_OPENAI_API_KEY?.trim() || undefined,
    asrBaseUrl: base.replace(/\/+$/u, ""),
    asrModel: env.SPEECH_OPENAI_ASR_MODEL?.trim() || "whisper-1",
    interimMs: Number.isFinite(interim) && interim >= 0 ? interim : 1200,
    timeoutMs: 20_000,
    ttsBaseUrl: (env.SPEECH_OPENAI_TTS_BASE_URL?.trim() || base).replace(/\/+$/u, ""),
    ttsModel: env.SPEECH_OPENAI_TTS_MODEL?.trim() || "tts-1",
    voices: {
      ar: env.SPEECH_OPENAI_TTS_VOICE_AR?.trim() || "ar",
      en: env.SPEECH_OPENAI_TTS_VOICE_EN?.trim() || "alloy",
    },
  };
}

/** Whisper reports languages as codes or English names. */
export function mapWhisperLanguage(value: unknown, fallback: SpeechLanguage): SpeechLanguage {
  if (typeof value !== "string") return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized.startsWith("ar")) return "ar";
  if (normalized.startsWith("en")) return "en";
  return fallback;
}

function authHeaders(config: OpenAiCompatibleSpeechConfig): Record<string, string> {
  return config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {};
}

export async function transcribeUtterance(
  config: OpenAiCompatibleSpeechConfig,
  pcm: Int16Array,
  language: SpeechLanguage | null,
  fetchImpl: typeof fetch = fetch,
) {
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(pcmToWav(pcm, SPEECH_SAMPLE_RATE))], { type: "audio/wav" }),
    "utterance.wav",
  );
  form.append("model", config.asrModel);
  form.append("response_format", "verbose_json");
  if (language) form.append("language", language);

  const response = await fetchImpl(`${config.asrBaseUrl}/audio/transcriptions`, {
    body: form,
    headers: authHeaders(config),
    method: "POST",
    signal: AbortSignal.timeout(config.timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Speech recognition failed with HTTP ${response.status}.`);
  }
  const body = (await response.json()) as { language?: unknown; text?: unknown };
  return {
    language: mapWhisperLanguage(body.language, language ?? "en"),
    text: typeof body.text === "string" ? body.text.trim() : "",
  };
}

/** Whisper's well-known hallucinations on silence or noise. */
const HALLUCINATIONS = new Set([
  "",
  ".",
  "you",
  "thank you.",
  "thanks for watching!",
  "شكرا",
  "شكرا.",
  "اشتركوا في القناة",
]);

function isHallucination(text: string) {
  return HALLUCINATIONS.has(text.trim().toLowerCase());
}

export function createOpenAiCompatibleAsr(
  config: OpenAiCompatibleSpeechConfig,
  fetchImpl: typeof fetch = fetch,
): StreamingAsr {
  return {
    open(options: AsrSessionOptions): AsrSession {
      let utteranceCounter = 0;
      let currentId = "";
      let interimInFlight = false;
      const finalized = new Set<string>();
      let finalChain = Promise.resolve();
      const sessionId = Math.random().toString(36).slice(2, 8);

      const vad = createVadSegmenter({
        interimMs: config.interimMs || 1_000_000,
        onProgress: config.interimMs
          ? (pcm, startedAt) => {
              if (interimInFlight) return;
              interimInFlight = true;
              const id = currentId;
              transcribeUtterance(config, pcm, options.language, fetchImpl)
                .then((result) => {
                  if (finalized.has(id) || !result.text || isHallucination(result.text)) return;
                  options.onEvent({ final: false, id, language: result.language, startedAt, text: result.text });
                })
                .catch(() => undefined)
                .finally(() => {
                  interimInFlight = false;
                });
            }
          : undefined,
        onSpeechStart: () => {
          utteranceCounter += 1;
          currentId = `${sessionId}-${utteranceCounter}`;
        },
        onUtterance: (pcm, startedAt) => {
          const id = currentId;
          // Finals are emitted in order even when a later request returns first.
          const pendingResult = transcribeUtterance(config, pcm, options.language, fetchImpl);
          finalChain = finalChain.then(async () => {
            try {
              const result = await pendingResult;
              finalized.add(id);
              if (!result.text || isHallucination(result.text)) return;
              options.onEvent({ final: true, id, language: result.language, startedAt, text: result.text });
            } catch (error) {
              finalized.add(id);
              options.onError(error instanceof Error ? error : new Error(String(error)));
            }
          });
        },
      });

      return {
        async close() {
          vad.flush();
          await finalChain;
        },
        write(pcm) {
          vad.write(pcm);
        },
      };
    },
  };
}

export function createOpenAiCompatibleTts(
  config: OpenAiCompatibleSpeechConfig,
  fetchImpl: typeof fetch = fetch,
): SpeechSynthesizer {
  return {
    async synthesize({ language, text }) {
      const response = await fetchImpl(`${config.ttsBaseUrl}/audio/speech`, {
        body: JSON.stringify({
          input: text,
          model: config.ttsModel,
          response_format: "wav",
          voice: config.voices[language],
        }),
        headers: { ...authHeaders(config), "Content-Type": "application/json" },
        method: "POST",
        signal: AbortSignal.timeout(config.timeoutMs),
      });
      if (!response.ok) {
        throw new Error(`Speech synthesis failed with HTTP ${response.status}.`);
      }
      return wavToPcm(new Uint8Array(await response.arrayBuffer()));
    },
    supportsVoiceCloning: false,
  };
}

export function createOpenAiCompatibleSpeechProvider(
  config: OpenAiCompatibleSpeechConfig,
): SpeechProvider {
  return {
    asr: createOpenAiCompatibleAsr(config),
    name: "openai-compatible",
    translator: createLlmTranslator(),
    tts: createOpenAiCompatibleTts(config),
  };
}
