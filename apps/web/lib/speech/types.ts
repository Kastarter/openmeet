import type { SpeechLanguage } from "./protocol";

/**
 * Speech provider contract used by the meeting agent. One provider supplies
 * streaming speech recognition, translation and speech synthesis. Each part is
 * independent so a deployment can mix them later (for example self-hosted ASR
 * with a hosted TTS).
 *
 * Audio is 16-bit signed little-endian mono PCM throughout.
 */

export const SPEECH_SAMPLE_RATE = 16_000;

export interface AsrEvent {
  /** Final segments are stable; interim ones are replaced by the next event with the same id. */
  final: boolean;
  /** Stable per utterance within one session. */
  id: string;
  /** Detected or configured language, mapped to ar/en. */
  language: SpeechLanguage;
  /** Epoch ms of the first audio in this utterance. */
  startedAt: number;
  text: string;
}

export interface AsrSessionOptions {
  /** Language the speaker chose, or null to detect per utterance. */
  language: SpeechLanguage | null;
  onError: (error: Error) => void;
  onEvent: (event: AsrEvent) => void;
}

export interface AsrSession {
  /** Feed 16 kHz mono PCM. Never blocks; providers buffer internally. */
  write(pcm: Int16Array): void;
  /** Flush pending audio and finish. */
  close(): Promise<void>;
}

export interface StreamingAsr {
  open(options: AsrSessionOptions): AsrSession;
}

export interface SpeechTranslator {
  translate(input: {
    context?: string;
    from: SpeechLanguage;
    text: string;
    to: SpeechLanguage;
  }): Promise<string>;
}

export interface SynthesizedSpeech {
  pcm: Int16Array;
  sampleRate: number;
}

export interface SpeechSynthesizer {
  synthesize(input: {
    language: SpeechLanguage;
    /**
     * Voice cloning hook. No provider implements it yet; a provider that can
     * clone a speaker's voice reads the speaker id here. Others ignore it.
     */
    speakerId?: string;
    text: string;
  }): Promise<SynthesizedSpeech>;
  readonly supportsVoiceCloning: boolean;
}

export interface SpeechProvider {
  asr: StreamingAsr;
  name: string;
  translator: SpeechTranslator;
  tts: SpeechSynthesizer;
}
