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
import { isNoiseTranscript } from "./transcript-filter";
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
 *
 * Accuracy measures (see scripts/speech-accuracy.mjs for the numbers):
 * - Each speaker session keeps its own language. A detection outside ar/en, or
 *   a low-confidence switch, is re-run with the language forced and the more
 *   likely reading wins, so a short fragment no longer comes back as Spanish
 *   or as romanized Arabic.
 * - The speaker's recent captions in that language go out as `prompt`, so a
 *   sentence split by a pause keeps its context (SPEECH_OPENAI_PROMPT=0 turns
 *   this off and saves a request per final).
 * - Interims are skipped while another request for the speaker is in flight,
 *   so they never queue in front of a final.
 * - Fillers ("Hmm.") and Whisper's stock hallucinations ("Thank you." on
 *   silence, subtitle credits) are dropped, using the segment confidence when
 *   the server reports it.
 */

export interface OpenAiCompatibleSpeechConfig {
  apiKey?: string;
  asrBaseUrl: string;
  asrModel: string;
  /** Interim re-transcription period; 0 disables interim captions. */
  interimMs: number;
  /** Below this detection probability a language switch is double-checked. */
  languageConfidence: number;
  /** Send the speaker's recent captions as the Whisper prompt. */
  prompt: boolean;
  /** VAD pause (ms) that ends an utterance. */
  silenceMs: number;
  timeoutMs: number;
  ttsBaseUrl: string;
  ttsModel: string;
  voices: Record<SpeechLanguage, string>;
}

function numberSetting(value: string | undefined, fallback: number, min: number, max: number) {
  const parsed = Number(value);
  return value?.trim() && Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
}

export function readOpenAiCompatibleSpeechConfig(
  env: NodeJS.ProcessEnv = process.env,
): OpenAiCompatibleSpeechConfig | null {
  const base = env.SPEECH_OPENAI_BASE_URL?.trim();
  if (!base) return null;
  return {
    apiKey: env.SPEECH_OPENAI_API_KEY?.trim() || undefined,
    asrBaseUrl: base.replace(/\/+$/u, ""),
    asrModel: env.SPEECH_OPENAI_ASR_MODEL?.trim() || "whisper-1",
    interimMs: numberSetting(env.SPEECH_OPENAI_INTERIM_MS, 1200, 0, 60_000),
    languageConfidence: numberSetting(env.SPEECH_OPENAI_LANGUAGE_CONFIDENCE, 0.7, 0, 1),
    prompt: env.SPEECH_OPENAI_PROMPT?.trim() !== "0",
    silenceMs: numberSetting(env.SPEECH_VAD_SILENCE_MS, 600, 200, 3000),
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
  return detectedSpeechLanguage(value) ?? fallback;
}

/** ar/en from a Whisper language code or name, or null for anything else. */
export function detectedSpeechLanguage(value: unknown): SpeechLanguage | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "ar" || normalized.startsWith("arab")) return "ar";
  if (normalized === "en" || normalized.startsWith("engl")) return "en";
  return null;
}

/** Languages Whisper confuses with Arabic speech; they share its script. */
const ARABIC_SCRIPT_LANGUAGES = new Set(["fa", "persian", "ur", "urdu", "ps", "pashto", "ug", "uyghur", "sd", "sindhi"]);

function authHeaders(config: OpenAiCompatibleSpeechConfig): Record<string, string> {
  return config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {};
}

interface WhisperSegment {
  avg_logprob?: unknown;
  compression_ratio?: unknown;
  no_speech_prob?: unknown;
  text?: unknown;
}

export interface UtteranceTranscript {
  /** Mean segment log probability, when the server reports segments. */
  avgLogprob: number | null;
  /** ar/en, or null when the server detected another language. */
  language: SpeechLanguage | null;
  /** Detection probability, when the server reports it (forced languages report 1). */
  probability: number | null;
  rawLanguage: string;
  text: string;
}

function finiteNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Keeps the segments Whisper itself was confident were speech. A segment is
 * dropped when it repeats itself (compression ratio > 2.4) or when Whisper
 * rated it probably silence and decoded it with low confidence.
 */
export function confidentSegments(segments: WhisperSegment[]) {
  return segments.filter((segment) => {
    const compression = finiteNumber(segment.compression_ratio);
    const noSpeech = finiteNumber(segment.no_speech_prob);
    const logprob = finiteNumber(segment.avg_logprob);
    if (compression !== null && compression > 2.4) return false;
    if (noSpeech !== null && logprob !== null && noSpeech > 0.5 && logprob < -0.7) return false;
    return true;
  });
}

export async function transcribeUtterance(
  config: OpenAiCompatibleSpeechConfig,
  pcm: Int16Array,
  request: { language: SpeechLanguage | null; prompt?: string },
  fetchImpl: typeof fetch = fetch,
): Promise<UtteranceTranscript> {
  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(pcmToWav(pcm, SPEECH_SAMPLE_RATE))], { type: "audio/wav" }),
    "utterance.wav",
  );
  form.append("model", config.asrModel);
  form.append("response_format", "verbose_json");
  if (request.language) form.append("language", request.language);
  if (request.prompt) form.append("prompt", request.prompt);

  const response = await fetchImpl(`${config.asrBaseUrl}/audio/transcriptions`, {
    body: form,
    headers: authHeaders(config),
    method: "POST",
    signal: AbortSignal.timeout(config.timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`Speech recognition failed with HTTP ${response.status}.`);
  }
  const body = (await response.json()) as {
    language?: unknown;
    language_probability?: unknown;
    segments?: unknown;
    text?: unknown;
  };
  const rawLanguage = typeof body.language === "string" ? body.language.trim().toLowerCase() : "";
  let text = typeof body.text === "string" ? body.text.trim() : "";
  let avgLogprob: number | null = null;
  if (Array.isArray(body.segments) && body.segments.length) {
    const segments = body.segments as WhisperSegment[];
    const kept = confidentSegments(segments);
    if (kept.length !== segments.length) {
      text = kept.map((segment) => (typeof segment.text === "string" ? segment.text : "")).join("").trim();
    }
    const logprobs = kept.map((segment) => finiteNumber(segment.avg_logprob)).filter((value) => value !== null);
    if (logprobs.length) avgLogprob = logprobs.reduce((sum, value) => sum + value, 0) / logprobs.length;
  }
  return {
    avgLogprob,
    language: request.language ?? detectedSpeechLanguage(rawLanguage),
    probability: request.language ? 1 : finiteNumber(body.language_probability),
    rawLanguage,
    text,
  };
}

/** Last few captions in one language, as a Whisper prompt (it reads ~220 tokens). */
export function promptFromHistory(history: Array<{ language: SpeechLanguage; text: string }>, language: SpeechLanguage | null) {
  if (!language) return undefined;
  let prompt = "";
  for (let index = history.length - 1; index >= 0 && prompt.length < 200; index -= 1) {
    const item = history[index];
    if (item.language !== language) break;
    prompt = prompt ? `${item.text} ${prompt}` : item.text;
  }
  return prompt ? prompt.slice(-240) : undefined;
}

type Transcribe = (pcm: Int16Array, language: SpeechLanguage | null, prompt?: string) => Promise<UtteranceTranscript>;

/** Letters from scripts nobody in an ar/en meeting writes: a sign of a garbage decode. */
const FOREIGN_SCRIPT = /[\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Devanagari}\p{Script=Hebrew}\p{Script=Greek}\p{Script=Thai}]/u;

/** Mean log probability under -1 is Whisper guessing, not reading. */
export function isUnreliableTranscript(result: Pick<UtteranceTranscript, "avgLogprob" | "text">) {
  return (result.avgLogprob !== null && result.avgLogprob < -1) || FOREIGN_SCRIPT.test(result.text);
}

function otherLanguage(language: SpeechLanguage): SpeechLanguage {
  return language === "ar" ? "en" : "ar";
}

function better<T extends UtteranceTranscript>(a: T, b: T) {
  const aBad = isUnreliableTranscript(a);
  const bBad = isUnreliableTranscript(b);
  if (aBad !== bBad) return aBad ? b : a;
  if (a.avgLogprob === null || b.avgLogprob === null) return a;
  return b.avgLogprob > a.avgLogprob ? b : a;
}

/**
 * Picks the language and text for one final utterance.
 *
 * - A fixed speaker language is forced, with the speaker's recent captions as
 *   the prompt.
 * - Otherwise Whisper detects, without a prompt: a prompt in the wrong
 *   language makes Whisper decode garbage. When the language matches the
 *   speaker's last caption, it decodes again with the prompt and the more
 *   likely reading wins (one extra request per final). Another language is re-run as
 *   Arabic when it shares the Arabic script (Persian, Urdu), else as the
 *   speaker's current language or English.
 * - An unreliable reading, or a low-confidence switch away from the speaker's
 *   current language, is re-run in the other candidate language and the more
 *   likely reading wins. If both are unreliable the utterance is dropped.
 */
export async function recognizeFinal(
  transcribe: Transcribe,
  pcm: Int16Array,
  state: { fixed: SpeechLanguage | null; current: SpeechLanguage | null; threshold: number },
  promptFor: (language: SpeechLanguage | null) => string | undefined,
): Promise<UtteranceTranscript & { language: SpeechLanguage }> {
  const empty = (language: SpeechLanguage) => ({ avgLogprob: null, language, probability: null, rawLanguage: language, text: "" });
  const forced = async (language: SpeechLanguage, prompt?: string) => ({
    ...(await transcribe(pcm, language, prompt)),
    language,
  });

  if (state.fixed) {
    const prompt = promptFor(state.fixed);
    const result = await forced(state.fixed, prompt);
    if (!isUnreliableTranscript(result)) return result;
    // A stale prompt can derail decoding; retry clean once.
    const retry = prompt ? await forced(state.fixed) : result;
    return isUnreliableTranscript(retry) ? empty(state.fixed) : retry;
  }

  const detected = await transcribe(pcm, null);
  if (!detected.language) {
    const language: SpeechLanguage = ARABIC_SCRIPT_LANGUAGES.has(detected.rawLanguage) ? "ar" : (state.current ?? "en");
    const result = await forced(language);
    return isUnreliableTranscript(result) ? empty(language) : result;
  }
  const first = { ...detected, language: detected.language };
  const unreliable = isUnreliableTranscript(first);
  const confident = detected.probability === null || detected.probability >= state.threshold;
  const switched = state.current !== null && first.language !== state.current;
  if (!unreliable && (confident || !switched)) {
    // Same language as before: decode again with the speaker's recent captions
    // as context and keep the more likely reading.
    const prompt = promptFor(first.language);
    if (!prompt) return first;
    return better(first, await forced(first.language, prompt));
  }

  const alternative = await forced(switched ? state.current! : otherLanguage(first.language));
  const winner = better(first, alternative);
  return isUnreliableTranscript(winner) ? empty(winner.language) : winner;
}

export function createOpenAiCompatibleAsr(
  config: OpenAiCompatibleSpeechConfig,
  fetchImpl: typeof fetch = fetch,
): StreamingAsr {
  return {
    open(options: AsrSessionOptions): AsrSession {
      let utteranceCounter = 0;
      let currentId = "";
      let inFlight = 0;
      let current: SpeechLanguage | null = options.language;
      const history: Array<{ language: SpeechLanguage; text: string }> = [];
      const finalized = new Set<string>();
      let finalChain = Promise.resolve();
      const sessionId = Math.random().toString(36).slice(2, 8);

      const transcribe: Transcribe = async (pcm, language, prompt) => {
        inFlight += 1;
        try {
          return await transcribeUtterance(config, pcm, { language, prompt }, fetchImpl);
        } finally {
          inFlight -= 1;
        }
      };
      const promptFor = (language: SpeechLanguage | null) =>
        config.prompt ? promptFromHistory(history, language) : undefined;
      const audioMs = (pcm: Int16Array) => (pcm.length / SPEECH_SAMPLE_RATE) * 1000;

      const vad = createVadSegmenter({
        interimMs: config.interimMs || 1_000_000,
        onProgress: config.interimMs
          ? (pcm, startedAt) => {
              // Never queue an interim in front of a final on a one-at-a-time server.
              if (inFlight > 0) return;
              const id = currentId;
              const fixed = options.language;
              transcribe(pcm, fixed, fixed ? promptFor(fixed) : undefined)
                .then((result) => {
                  if (finalized.has(id) || !result.language || isUnreliableTranscript(result)) return;
                  if (isNoiseTranscript(result.text, result.avgLogprob, audioMs(pcm))) return;
                  options.onEvent({ final: false, id, language: result.language, startedAt, text: result.text });
                })
                .catch(() => undefined);
            }
          : undefined,
        onSpeechStart: () => {
          utteranceCounter += 1;
          currentId = `${sessionId}-${utteranceCounter}`;
        },
        onUtterance: (pcm, startedAt) => {
          const id = currentId;
          // Finals run in order, so each one's prompt includes the one before.
          finalChain = finalChain.then(async () => {
            try {
              const result = await recognizeFinal(
                transcribe,
                pcm,
                { current, fixed: options.language, threshold: config.languageConfidence },
                promptFor,
              );
              finalized.add(id);
              if (isNoiseTranscript(result.text, result.avgLogprob, audioMs(pcm))) return;
              current = result.language;
              history.push({ language: result.language, text: result.text });
              if (history.length > 8) history.shift();
              options.onEvent({ final: true, id, language: result.language, startedAt, text: result.text });
            } catch (error) {
              finalized.add(id);
              options.onError(error instanceof Error ? error : new Error(String(error)));
            }
          });
        },
        silenceMs: config.silenceMs,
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
