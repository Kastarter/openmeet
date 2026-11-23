import "server-only";

import { randomUUID } from "node:crypto";

import { readOpenAiCompatibleSpeechConfig } from "./openai-compatible";

/**
 * One-shot transcription of a short recording (dictation). Separate from the
 * streaming caption providers: the meeting agent never uses this.
 *
 *   HUMAIN_STT_URL + HUMAIN_STT_API_KEY  HUMAIN HTTP STT: POST multipart
 *       file=<wav>, ?language=codeswitch|en|ar, NDJSON lines with a
 *       "transcription" field.
 *   SPEECH_OPENAI_BASE_URL               any OpenAI-compatible
 *       /audio/transcriptions server (also the fallback when HUMAIN fails).
 */

export type TranscribeLanguage = "ar" | "codeswitch" | "en";

const TIMEOUT_MS = 40_000;

function humainConfig() {
  const url = process.env.HUMAIN_STT_URL?.trim();
  const apiKey = process.env.HUMAIN_STT_API_KEY?.trim();
  return url && apiKey ? { apiKey, url } : null;
}

export function isTranscriptionConfigured() {
  return Boolean(humainConfig() || readOpenAiCompatibleSpeechConfig());
}

function wavBlob(wav: Uint8Array) {
  return new Blob([new Uint8Array(wav)], { type: "audio/wav" });
}

async function transcribeHumain(
  config: { apiKey: string; url: string },
  wav: Uint8Array,
  language: TranscribeLanguage,
  signal: AbortSignal,
) {
  const url = new URL(config.url);
  url.searchParams.set("id", randomUUID());
  url.searchParams.set("language", language);
  const form = new FormData();
  form.append("file", wavBlob(wav), "dictation.wav");
  const response = await fetch(url, {
    body: form,
    headers: { "x-api-key": config.apiKey },
    method: "POST",
    signal,
  });
  if (!response.ok) throw new Error(`HUMAIN STT answered HTTP ${response.status}.`);
  const body = await response.text();
  const parts: string[] = [];
  for (const line of body.split(/\r?\n/u)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const value = JSON.parse(trimmed) as { transcription?: unknown };
      if (typeof value.transcription === "string" && value.transcription.trim()) parts.push(value.transcription.trim());
    } catch {
      // Not JSON (keep-alive or a plain-text line); ignore.
    }
  }
  return parts.join(" ").replace(/\s+/gu, " ").trim();
}

async function transcribeOpenAiCompatible(wav: Uint8Array, language: TranscribeLanguage, signal: AbortSignal) {
  const config = readOpenAiCompatibleSpeechConfig();
  if (!config) throw new Error("No transcription provider is configured.");
  const form = new FormData();
  form.append("file", wavBlob(wav), "dictation.wav");
  form.append("model", config.asrModel);
  form.append("response_format", "json");
  if (language !== "codeswitch") form.append("language", language);
  const response = await fetch(`${config.asrBaseUrl}/audio/transcriptions`, {
    body: form,
    headers: config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : undefined,
    method: "POST",
    signal,
  });
  if (!response.ok) throw new Error(`Speech recognition answered HTTP ${response.status}.`);
  const body = (await response.json()) as { text?: unknown };
  return typeof body.text === "string" ? body.text.trim() : "";
}

export async function transcribeFile(
  wav: Uint8Array,
  options: { language?: TranscribeLanguage; signal?: AbortSignal } = {},
): Promise<{ provider: "humain" | "openai-compatible"; text: string }> {
  const language = options.language ?? "codeswitch";
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  const humain = humainConfig();
  if (humain) {
    try {
      return { provider: "humain", text: await transcribeHumain(humain, wav, language, signal) };
    } catch (error) {
      if (signal.aborted || !readOpenAiCompatibleSpeechConfig()) throw error;
      console.warn("HUMAIN STT failed; using the OpenAI-compatible speech server", error);
    }
  }
  return { provider: "openai-compatible", text: await transcribeOpenAiCompatible(wav, language, signal) };
}
