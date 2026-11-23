"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Dictation: record from the microphone, convert to 16 kHz mono WAV in the
 * browser, and transcribe on the server (`POST /api/speech/transcribe`). The
 * text goes back to the caller for editing; nothing is sent on its own.
 */

export type DictationPhase = "idle" | "starting" | "recording" | "transcribing";

export const DICTATION_MAX_SECONDS = 120;
const TARGET_SAMPLE_RATE = 16_000;

function writeAscii(view: DataView, offset: number, text: string) {
  for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index));
}

/** 16-bit PCM WAV from mono float samples. */
export function encodeWav(samples: Float32Array, sampleRate = TARGET_SAMPLE_RATE) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let index = 0; index < samples.length; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]));
    view.setInt16(44 + index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}

/** Decodes a MediaRecorder blob and resamples it to 16 kHz mono. */
async function toWav(blob: Blob) {
  const data = await blob.arrayBuffer();
  const decoder = new AudioContext();
  try {
    const decoded = await decoder.decodeAudioData(data);
    const length = Math.max(1, Math.ceil(decoded.duration * TARGET_SAMPLE_RATE));
    const offline = new OfflineAudioContext(1, length, TARGET_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const rendered = await offline.startRendering();
    return { durationSeconds: decoded.duration, wav: encodeWav(rendered.getChannelData(0)) };
  } finally {
    void decoder.close().catch(() => undefined);
  }
}

export class DictationError extends Error {}

function describeFailure(status: number, body: unknown) {
  const message =
    body && typeof body === "object" && typeof (body as { error?: unknown }).error === "string"
      ? (body as { error: string }).error
      : null;
  if (status === 429) return message ?? "Too many dictations in a row. Wait a moment and try again.";
  if (status === 503) return "Dictation is not set up on this server.";
  if (status === 413) return "That recording is too long. Keep dictation under two minutes.";
  return message ?? "Could not transcribe that. Try again.";
}

export function useDictation({
  language = "codeswitch",
  onTranscript,
}: {
  language?: string;
  onTranscript: (text: string) => void;
}) {
  const [phase, setPhase] = useState<DictationPhase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const discardRef = useRef(false);
  const startedAtRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const levelBuffer = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const release = useCallback(() => {
    analyserRef.current = null;
    const context = contextRef.current;
    contextRef.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => undefined);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }, []);

  useEffect(
    () => () => {
      discardRef.current = true;
      abortRef.current?.abort();
      try {
        recorderRef.current?.stop();
      } catch {
        // Already stopped.
      }
      release();
    },
    [release],
  );

  const transcribe = useCallback(
    async (blob: Blob) => {
      setPhase("transcribing");
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const { durationSeconds, wav } = await toWav(blob);
        if (durationSeconds < 0.3) throw new DictationError("That was too short to transcribe.");
        const response = await fetch(`/api/speech/transcribe?language=${encodeURIComponent(language)}`, {
          body: wav,
          headers: { "Content-Type": "audio/wav" },
          method: "POST",
          signal: controller.signal,
        });
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) throw new DictationError(describeFailure(response.status, body));
        const text =
          body && typeof body === "object" && typeof (body as { text?: unknown }).text === "string"
            ? (body as { text: string }).text.trim()
            : "";
        if (!text) throw new DictationError("No speech was heard. Try again a little closer to the mic.");
        onTranscriptRef.current(text);
      } catch (failure) {
        if (controller.signal.aborted) return;
        setError(failure instanceof DictationError ? failure.message : "Could not transcribe that. Try again.");
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setPhase("idle");
      }
    },
    [language],
  );

  const start = useCallback(async () => {
    if (phase !== "idle") return;
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record audio.");
      return;
    }
    setPhase("starting");
    discardRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
      });
      streamRef.current = stream;
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      contextRef.current = context;
      analyserRef.current = analyser;

      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        chunksRef.current = [];
        release();
        if (discardRef.current || !blob.size) {
          setPhase("idle");
          return;
        }
        void transcribe(blob);
      };
      recorderRef.current = recorder;
      recorder.start(250);
      startedAtRef.current = Date.now();
      setElapsed(0);
      setPhase("recording");
    } catch (failure) {
      release();
      setPhase("idle");
      const denied = failure instanceof DOMException && (failure.name === "NotAllowedError" || failure.name === "SecurityError");
      setError(
        denied
          ? "Microphone access is blocked. Allow it in the browser and try again."
          : "The microphone could not be started.",
      );
    }
  }, [phase, release, transcribe]);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  const cancel = useCallback(() => {
    discardRef.current = true;
    abortRef.current?.abort();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
    else {
      release();
      setPhase("idle");
    }
  }, [release]);

  // Elapsed clock and the hard length cap.
  useEffect(() => {
    if (phase !== "recording") return;
    const timer = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsed(seconds);
      if (seconds >= DICTATION_MAX_SECONDS) stop();
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase, stop]);

  /** 0..1 microphone level, read on animation frames without re-rendering. */
  const readLevel = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return 0;
    if (!levelBuffer.current || levelBuffer.current.length !== analyser.fftSize) {
      levelBuffer.current = new Uint8Array(analyser.fftSize);
    }
    analyser.getByteTimeDomainData(levelBuffer.current);
    let sum = 0;
    for (const value of levelBuffer.current) {
      const centered = (value - 128) / 128;
      sum += centered * centered;
    }
    return Math.min(1, Math.sqrt(sum / levelBuffer.current.length) * 4);
  }, []);

  return { cancel, clearError: () => setError(null), elapsed, error, phase, readLevel, start, stop };
}
