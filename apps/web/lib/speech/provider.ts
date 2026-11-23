import "server-only";

import { createAwsSpeechProvider } from "./aws";
import { createHumainSpeechProvider, readHumainSpeechConfig } from "./humain";
import {
  createOpenAiCompatibleSpeechProvider,
  readOpenAiCompatibleSpeechConfig,
} from "./openai-compatible";
import type { SpeechProvider } from "./types";

/**
 * Speech provider selection for live captions and translation.
 *
 *   SPEECH_PROVIDER=            (unset or "off") live captions are unavailable
 *   SPEECH_PROVIDER=aws         Amazon Transcribe + Polly, standard AWS credentials
 *   SPEECH_PROVIDER=openai-compatible
 *                               SPEECH_OPENAI_BASE_URL (+ _API_KEY, _ASR_MODEL,
 *                               _TTS_BASE_URL, _TTS_MODEL, _TTS_VOICE_AR/_EN,
 *                               _INTERIM_MS, _PROMPT, _LANGUAGE_CONFIDENCE,
 *                               SPEECH_VAD_SILENCE_MS)
 *   SPEECH_PROVIDER=humain      HUMAIN Sautech realtime ASR: SAUTECH_ASR_API_KEY
 *                               (+ _ENDPOINT, _PATH, _ORIGIN, _LANGUAGE,
 *                               _DIARIZATION). Spoken translation uses the
 *                               OpenAI-compatible TTS when SPEECH_OPENAI_BASE_URL is set.
 *
 * Translation always goes through lib/ai/llm (fast tier).
 */

export function speechProviderName() {
  const name = process.env.SPEECH_PROVIDER?.trim().toLowerCase() ?? "";
  return name === "off" ? "" : name;
}

/** True when live captions can run. Never throws. */
export function isSpeechConfigured() {
  switch (speechProviderName()) {
    case "aws":
      return true;
    case "openai-compatible":
      return Boolean(readOpenAiCompatibleSpeechConfig());
    case "humain":
      return Boolean(readHumainSpeechConfig());
    default:
      return false;
  }
}

let cached: SpeechProvider | null = null;

export function getSpeechProvider(): SpeechProvider {
  if (cached) return cached;
  const name = speechProviderName();
  switch (name) {
    case "aws":
      cached = createAwsSpeechProvider();
      break;
    case "openai-compatible": {
      const config = readOpenAiCompatibleSpeechConfig();
      if (!config) throw new Error("SPEECH_OPENAI_BASE_URL is required for SPEECH_PROVIDER=openai-compatible.");
      cached = createOpenAiCompatibleSpeechProvider(config);
      break;
    }
    case "humain": {
      const config = readHumainSpeechConfig();
      if (!config) throw new Error("SAUTECH_ASR_API_KEY is required for SPEECH_PROVIDER=humain.");
      cached = createHumainSpeechProvider(config);
      break;
    }
    default:
      throw new Error(name ? `Unsupported SPEECH_PROVIDER: ${name}.` : "SPEECH_PROVIDER is not set.");
  }
  return cached;
}
