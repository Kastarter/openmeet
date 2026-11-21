import "server-only";

import { PollyClient, SynthesizeSpeechCommand } from "@aws-sdk/client-polly";
import {
  StartStreamTranscriptionCommand,
  TranscribeStreamingClient,
  type AudioStream,
} from "@aws-sdk/client-transcribe-streaming";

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

/**
 * Amazon Transcribe streaming + Bedrock translation (through lib/ai/llm) +
 * Amazon Polly neural voices. Uses the standard AWS credential chain.
 *
 * Arabic streaming locales are ar-SA (Gulf) and ar-AE; both accept Modern
 * Standard Arabic. With no fixed speaker language the session uses streaming
 * language identification over en-US and the configured Arabic locale.
 *
 * IAM: transcribe:StartStreamTranscription and polly:SynthesizeSpeech.
 */

export interface AwsSpeechConfig {
  arabicLocale: string;
  region: string;
  voices: Record<SpeechLanguage, string>;
}

export function readAwsSpeechConfig(env: NodeJS.ProcessEnv = process.env): AwsSpeechConfig {
  return {
    arabicLocale: env.SPEECH_AWS_ARABIC_LOCALE?.trim() || "ar-SA",
    region: env.SPEECH_AWS_REGION?.trim() || env.AWS_REGION?.trim() || "us-east-1",
    voices: {
      ar: env.SPEECH_AWS_VOICE_AR?.trim() || "Hala",
      en: env.SPEECH_AWS_VOICE_EN?.trim() || "Joanna",
    },
  };
}

function localeFor(language: SpeechLanguage, config: AwsSpeechConfig) {
  return language === "ar" ? config.arabicLocale : "en-US";
}

function languageFromLocale(locale: string | undefined, fallback: SpeechLanguage): SpeechLanguage {
  if (locale?.startsWith("ar")) return "ar";
  if (locale?.startsWith("en")) return "en";
  return fallback;
}

/** Push-to-pull bridge between `write()` and the SDK's async audio iterator. */
function createAudioQueue() {
  const chunks: Uint8Array[] = [];
  let wake: (() => void) | null = null;
  let closed = false;

  return {
    close() {
      closed = true;
      wake?.();
    },
    push(chunk: Uint8Array) {
      if (closed) return;
      chunks.push(chunk);
      wake?.();
    },
    async *iterate(): AsyncGenerator<AudioStream> {
      while (true) {
        const chunk = chunks.shift();
        if (chunk) {
          yield { AudioEvent: { AudioChunk: chunk } };
          continue;
        }
        if (closed) return;
        await new Promise<void>((resolve) => {
          wake = resolve;
        });
        wake = null;
      }
    },
  };
}

function createTranscribeAsr(config: AwsSpeechConfig): StreamingAsr {
  const client = new TranscribeStreamingClient({ region: config.region });

  return {
    open(options: AsrSessionOptions): AsrSession {
      const queue = createAudioQueue();
      const streamStartedAt = Date.now();
      const fallback = options.language ?? "en";
      let pendingBytes: Uint8Array[] = [];
      let pendingLength = 0;

      const done = (async () => {
        const response = await client.send(
          new StartStreamTranscriptionCommand({
            AudioStream: queue.iterate(),
            MediaEncoding: "pcm",
            MediaSampleRateHertz: SPEECH_SAMPLE_RATE,
            ...(options.language
              ? { LanguageCode: localeFor(options.language, config) as never }
              : {
                  IdentifyLanguage: true,
                  LanguageOptions: `en-US,${config.arabicLocale}`,
                  PreferredLanguage: "en-US" as never,
                }),
          }),
        );

        for await (const event of response.TranscriptResultStream ?? []) {
          for (const result of event.TranscriptEvent?.Transcript?.Results ?? []) {
            const text = result.Alternatives?.[0]?.Transcript?.trim();
            if (!text || !result.ResultId) continue;
            options.onEvent({
              final: !result.IsPartial,
              id: result.ResultId,
              language: languageFromLocale(result.LanguageCode, fallback),
              startedAt: streamStartedAt + Math.round((result.StartTime ?? 0) * 1000),
              text,
            });
          }
        }
      })().catch((error: unknown) => {
        options.onError(error instanceof Error ? error : new Error(String(error)));
      });

      return {
        async close() {
          queue.close();
          await done;
        },
        write(pcm) {
          // Transcribe prefers 50-200 ms chunks; LiveKit frames are 10 ms.
          const bytes = new Uint8Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength));
          pendingBytes.push(bytes);
          pendingLength += bytes.length;
          if (pendingLength >= 3200) {
            const merged = new Uint8Array(pendingLength);
            let offset = 0;
            for (const part of pendingBytes) {
              merged.set(part, offset);
              offset += part.length;
            }
            pendingBytes = [];
            pendingLength = 0;
            queue.push(merged);
          }
        },
      };
    },
  };
}

function createPollyTts(config: AwsSpeechConfig): SpeechSynthesizer {
  const client = new PollyClient({ region: config.region });

  return {
    async synthesize({ language, text }) {
      const response = await client.send(
        new SynthesizeSpeechCommand({
          Engine: "neural",
          LanguageCode: (language === "ar" ? "ar-AE" : "en-US") as never,
          OutputFormat: "pcm",
          SampleRate: String(SPEECH_SAMPLE_RATE),
          Text: text,
          VoiceId: config.voices[language] as never,
        }),
      );
      const bytes = await response.AudioStream?.transformToByteArray();
      if (!bytes) throw new Error("Speech synthesis returned no audio.");
      const copy = bytes.slice();
      return {
        pcm: new Int16Array(copy.buffer, 0, Math.floor(copy.byteLength / 2)),
        sampleRate: SPEECH_SAMPLE_RATE,
      };
    },
    supportsVoiceCloning: false,
  };
}

export function createAwsSpeechProvider(config = readAwsSpeechConfig()): SpeechProvider {
  return {
    asr: createTranscribeAsr(config),
    name: "aws",
    translator: createLlmTranslator(),
    tts: createPollyTts(config),
  };
}
