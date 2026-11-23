/**
 * Energy-based utterance segmenter for batch speech recognizers (OpenAI-style
 * /audio/transcriptions servers have no streaming mode). Pure and synchronous
 * so it can be unit tested without audio hardware.
 *
 * Input is 16 kHz mono PCM in any chunk size. It reports:
 * - `onSpeechStart` when an utterance begins,
 * - `onProgress` with the audio so far, at most every `interimMs` (for interim captions),
 * - `onUtterance` with the full utterance once the speaker pauses, or at `maxUtteranceMs`.
 *
 * Endpointing adapts to the utterance length. Whisper is unreliable on clips
 * under a second or two and has no context across clips, so a short utterance
 * needs a longer pause before it is cut (people hesitate mid-sentence), while
 * a long one is cut at a shorter pause to keep captions moving.
 */

export interface VadOptions {
  /** Absolute RMS floor (0..32767) below which audio always counts as silence. */
  minRms?: number;
  interimMs?: number;
  maxUtteranceMs?: number;
  minSpeechMs?: number;
  onProgress?: (pcm: Int16Array, startedAt: number) => void;
  onSpeechStart?: (startedAt: number) => void;
  onUtterance: (pcm: Int16Array, startedAt: number) => void;
  /** Clock for tests. */
  now?: () => number;
  preRollMs?: number;
  sampleRate?: number;
  /** Pause that ends a normal utterance. Short ones wait 400 ms more; long ones half as long. */
  silenceMs?: number;
}

const SHORT_UTTERANCE_MS = 1_500;
const SHORT_EXTRA_SILENCE_MS = 400;
const LONG_UTTERANCE_MS = 10_000;

const FRAME_MS = 20;

function concat(chunks: Int16Array[], total: number) {
  const out = new Int16Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function rms(frame: Int16Array) {
  let sum = 0;
  for (let i = 0; i < frame.length; i += 1) sum += frame[i] * frame[i];
  return Math.sqrt(sum / Math.max(1, frame.length));
}

export function createVadSegmenter(options: VadOptions) {
  const sampleRate = options.sampleRate ?? 16_000;
  const frameSamples = (sampleRate * FRAME_MS) / 1000;
  const silenceMs = options.silenceMs ?? 800;
  const silenceFrames = Math.ceil(silenceMs / FRAME_MS);
  const shortSilenceFrames = Math.ceil((silenceMs + SHORT_EXTRA_SILENCE_MS) / FRAME_MS);
  const longSilenceFrames = Math.max(Math.ceil(300 / FRAME_MS), Math.ceil(silenceMs / 2 / FRAME_MS));
  const shortFrames = SHORT_UTTERANCE_MS / FRAME_MS;
  const longFrames = LONG_UTTERANCE_MS / FRAME_MS;
  const minSpeechFrames = Math.ceil((options.minSpeechMs ?? 250) / FRAME_MS);
  const maxFrames = Math.ceil((options.maxUtteranceMs ?? 20_000) / FRAME_MS);
  const preRollFrames = Math.ceil((options.preRollMs ?? 300) / FRAME_MS);
  const interimFrames = Math.ceil((options.interimMs ?? 1_200) / FRAME_MS);
  const minRms = options.minRms ?? 350;
  const now = options.now ?? Date.now;

  let pending = new Int16Array(0);
  let noiseFloor = minRms / 2;
  let preRoll: Int16Array[] = [];
  let speech: Int16Array[] = [];
  let speechSamples = 0;
  let speechFrames = 0;
  let voicedFrames = 0;
  let quietFrames = 0;
  let framesSinceProgress = 0;
  let startedAt = 0;
  let inSpeech = false;

  function reset() {
    speech = [];
    speechSamples = 0;
    speechFrames = 0;
    voicedFrames = 0;
    quietFrames = 0;
    framesSinceProgress = 0;
    inSpeech = false;
  }

  function finish() {
    if (inSpeech && voicedFrames >= minSpeechFrames) {
      options.onUtterance(concat(speech, speechSamples), startedAt);
    }
    reset();
  }

  function pushFrame(frame: Int16Array) {
    const level = rms(frame);
    const threshold = Math.max(minRms, noiseFloor * 3);
    const voiced = level > threshold;

    if (!inSpeech) {
      // Track the room's noise floor only while nobody is talking.
      noiseFloor = noiseFloor * 0.95 + Math.min(level, minRms * 4) * 0.05;
      preRoll.push(frame);
      if (preRoll.length > preRollFrames) preRoll.shift();
      if (!voiced) return;

      inSpeech = true;
      startedAt = now() - preRoll.length * FRAME_MS;
      speech = [...preRoll];
      speechSamples = speech.reduce((total, item) => total + item.length, 0);
      speechFrames = speech.length;
      preRoll = [];
      voicedFrames = 1;
      options.onSpeechStart?.(startedAt);
      return;
    }

    speech.push(frame);
    speechSamples += frame.length;
    speechFrames += 1;
    framesSinceProgress += 1;
    if (voiced) {
      voicedFrames += 1;
      quietFrames = 0;
    } else {
      quietFrames += 1;
    }

    const spokenFrames = speechFrames - quietFrames;
    const neededQuiet =
      spokenFrames < shortFrames ? shortSilenceFrames : spokenFrames >= longFrames ? longSilenceFrames : silenceFrames;
    if (quietFrames >= neededQuiet || speechFrames >= maxFrames) {
      finish();
      return;
    }

    if (options.onProgress && framesSinceProgress >= interimFrames && voicedFrames >= minSpeechFrames) {
      framesSinceProgress = 0;
      options.onProgress(concat(speech, speechSamples), startedAt);
    }
  }

  return {
    /** Feed PCM of any length. */
    write(pcm: Int16Array) {
      const merged = new Int16Array(pending.length + pcm.length);
      merged.set(pending);
      merged.set(pcm, pending.length);
      let offset = 0;
      while (offset + frameSamples <= merged.length) {
        pushFrame(merged.slice(offset, offset + frameSamples));
        offset += frameSamples;
      }
      pending = merged.slice(offset);
    },
    /** End of stream: emit any utterance in progress. */
    flush() {
      finish();
    },
    get speaking() {
      return inSpeech;
    },
  };
}

/** Wraps 16-bit mono PCM in a WAV container. */
export function pcmToWav(pcm: Int16Array, sampleRate = 16_000) {
  const dataBytes = pcm.length * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataBytes, 40);
  Buffer.from(pcm.buffer, pcm.byteOffset, dataBytes).copy(buffer, 44);
  return buffer;
}

/** Reads mono or stereo 16-bit PCM WAV; returns mono samples and rate. */
export function wavToPcm(wav: Uint8Array): { pcm: Int16Array; sampleRate: number } {
  const view = Buffer.from(wav.buffer, wav.byteOffset, wav.byteLength);
  if (view.toString("ascii", 0, 4) !== "RIFF" || view.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error("Not a WAV file.");
  }
  let offset = 12;
  let channels = 1;
  let sampleRate = 16_000;
  let bits = 16;
  while (offset + 8 <= view.length) {
    const id = view.toString("ascii", offset, offset + 4);
    const size = view.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === "fmt ") {
      channels = view.readUInt16LE(body + 2);
      sampleRate = view.readUInt32LE(body + 4);
      bits = view.readUInt16LE(body + 14);
    } else if (id === "data") {
      if (bits !== 16) throw new Error("Only 16-bit WAV is supported.");
      const end = Math.min(view.length, body + (size === 0xffffffff || size === 0 ? view.length : size));
      const frames = Math.floor((end - body) / (2 * channels));
      const pcm = new Int16Array(frames);
      for (let i = 0; i < frames; i += 1) {
        let total = 0;
        for (let c = 0; c < channels; c += 1) total += view.readInt16LE(body + (i * channels + c) * 2);
        pcm[i] = Math.round(total / channels);
      }
      return { pcm, sampleRate };
    }
    offset = body + size + (size % 2);
  }
  throw new Error("WAV has no data chunk.");
}

/** Linear resampler for TTS output. Good enough for speech. */
export function resamplePcm(pcm: Int16Array, from: number, to: number) {
  if (from === to) return pcm;
  const length = Math.floor((pcm.length * to) / from);
  const out = new Int16Array(length);
  const ratio = from / to;
  for (let i = 0; i < length; i += 1) {
    const position = i * ratio;
    const index = Math.floor(position);
    const fraction = position - index;
    const a = pcm[index] ?? 0;
    const b = pcm[index + 1] ?? a;
    out[i] = Math.round(a + (b - a) * fraction);
  }
  return out;
}
