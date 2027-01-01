import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { readBoundedBytes } from "@/lib/http/request";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";
import { isTranscriptionConfigured, transcribeFile, TranscriptionError } from "@/lib/speech/transcribe";

export const runtime = "nodejs";

/** 2 minutes of 16 kHz mono 16-bit PCM is 3.84 MB; allow some headroom. */
const MAX_WAV_BYTES = 4 * 1024 * 1024 + 44;
const TIMEOUT_MS = 45_000;
const LANGUAGES = new Set(["codeswitch", "en", "ar"]);
const DICTATION_POLICY = { limit: 30, scope: "speech-dictation", windowMs: 10 * 60_000 } as const;
const NO_STORE = { "Cache-Control": "no-store" } as const;

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, { headers: { ...NO_STORE, ...headers }, status });
}

/** Checks the RIFF/WAVE header for 16-bit PCM mono at 16 kHz. */
function isDictationWav(bytes: Uint8Array) {
  if (bytes.byteLength < 44) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  return (
    tag(0) === "RIFF" &&
    tag(8) === "WAVE" &&
    tag(12) === "fmt " &&
    view.getUint16(20, true) === 1 &&
    view.getUint16(22, true) === 1 &&
    view.getUint32(24, true) === 16_000 &&
    view.getUint16(34, true) === 16
  );
}

/**
 * Dictation: transcribes one short recording (16 kHz mono WAV) with the
 * configured speech provider and returns the text. Nothing is stored.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.sessionScope !== "full") return json({ error: "Sign in to use dictation." }, 401);
  if (!isTranscriptionConfigured()) return json({ error: "Dictation is not set up on this server." }, 503);

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_WAV_BYTES) return json({ error: "That recording is too long." }, 413);

  const limit = await consumeRateLimit({ ...DICTATION_POLICY, headers: request.headers, userId: user.id });
  if (!limit.allowed) {
    return json(
      { error: "Too many dictations in a row. Wait a moment and try again.", retryAfterSeconds: limit.retryAfterSeconds },
      429,
      rateLimitResponseHeaders(limit),
    );
  }

  const bytes = await readBoundedBytes(request, MAX_WAV_BYTES);
  if (bytes === null) return json({ error: "That recording is too long." }, 413);
  if (!isDictationWav(bytes)) return json({ error: "Send 16 kHz mono 16-bit WAV audio." }, 415);

  const requested = new URL(request.url).searchParams.get("language") ?? "codeswitch";
  const language = LANGUAGES.has(requested) ? requested : "codeswitch";

  try {
    const result = await transcribeFile(bytes, {
      language: language as "ar" | "codeswitch" | "en",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    // Which provider answered (not a secret); useful to ops and e2e.
    const provider = result.provider;
    return json({ text: result.text.trim() }, 200, { "X-Transcription-Provider": provider });
  } catch (error) {
    if (request.signal.aborted) return json({ error: "Cancelled." }, 499);
    // TranscriptionError messages are written for people (lib/speech/transcribe.ts).
    if (error instanceof TranscriptionError) {
      const status =
        error.code === "not_configured" ? 503 : error.code === "unsupported_audio" ? 415 : error.code === "too_long" ? 413 : 502;
      if (status === 502) console.error("Dictation transcription failed", error);
      return json({ error: error.message }, status);
    }
    console.error("Dictation transcription failed", error);
    return json({ error: "Could not transcribe that. Try again." }, 502);
  }
}
