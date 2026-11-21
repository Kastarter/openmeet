import "server-only";

import { z } from "zod";

import type { VoiceSessionDto } from "@/lib/voice/contracts";
import {
  VoiceProviderError,
  type VoiceProvider,
  type VoiceSessionRequest,
} from "@/lib/voice/types";

/**
 * HUMAIN voice agent (LiveKit Agents on livekit.sanad.ink).
 *
 * Protocol, verified by probing the live service (Nov 2026):
 * - POST HUMAIN_AGENT_TOKEN_URL with `Authorization: Bearer <key>:<secret>` and
 *   `{ identity, roomName, agentName, roomMetadata }` returns
 *   `{ token, url, identity, roomName }`.
 * - `agentName` is required for dispatch: without it the token carries no
 *   `roomConfig.agents` entry and no agent ever joins. `name` is ignored.
 * - `roomMetadata` is merged into the room metadata. The agent honours
 *   `voice`, `tts_mode` and `system_prompt`, and reports what it applied as
 *   `{ requested, effective: { ..., ignored_metadata } }` in the room metadata.
 *   `instructions`, `prompt`, `persona`, `language`, `greeting` and
 *   participant attributes are ignored.
 */

const DEFAULT_TIMEOUT_SECONDS = 20;

const tokenResponseSchema = z.object({
  roomName: z.string().min(1),
  token: z.string().min(1),
  url: z.string().url(),
});

function readConfig() {
  const tokenUrl = process.env.HUMAIN_AGENT_TOKEN_URL?.trim();
  const clientKey = process.env.HUMAIN_AGENT_CLIENT_KEY?.trim();
  const clientSecret = process.env.HUMAIN_AGENT_CLIENT_SECRET?.trim();
  const agentName = process.env.HUMAIN_AGENT_NAME?.trim();
  if (!tokenUrl || !clientKey || !clientSecret || !agentName) return null;

  const timeoutSeconds = Number(process.env.HUMAIN_AGENT_REQUEST_TIMEOUT_SECONDS);
  return {
    agentName,
    clientKey,
    clientSecret,
    timeoutMs:
      (Number.isFinite(timeoutSeconds) && timeoutSeconds > 0
        ? Math.min(timeoutSeconds, 60)
        : DEFAULT_TIMEOUT_SECONDS) * 1_000,
    tokenUrl,
    ttsMode: process.env.HUMAIN_AGENT_TTS_MODE?.trim() || undefined,
    voice: process.env.HUMAIN_AGENT_VOICE?.trim() || undefined,
  };
}

/** LiveKit clients connect over WebSockets; the service answers with https. */
function toWebSocketUrl(raw: string) {
  const url = new URL(raw);
  if (url.protocol === "https:") url.protocol = "wss:";
  else if (url.protocol === "http:") url.protocol = "ws:";
  if (url.protocol !== "wss:" && url.protocol !== "ws:") {
    throw new VoiceProviderError("The voice service returned an invalid address.");
  }
  return url.toString().replace(/\/$/, "");
}

async function createSession(request: VoiceSessionRequest): Promise<VoiceSessionDto> {
  const config = readConfig();
  if (!config) throw new VoiceProviderError("Voice is not configured.", 503);

  const roomMetadata: Record<string, string> = { system_prompt: request.systemPrompt };
  if (config.voice) roomMetadata.voice = config.voice;
  if (config.ttsMode) roomMetadata.tts_mode = config.ttsMode;

  let response: Response;
  try {
    response = await fetch(config.tokenUrl, {
      body: JSON.stringify({
        agentName: config.agentName,
        identity: request.identity,
        roomMetadata,
        roomName: request.roomName,
      }),
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${config.clientKey}:${config.clientSecret}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      signal: AbortSignal.timeout(config.timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    console.error("[voice] HUMAIN token request failed", timedOut ? "timeout" : error);
    throw new VoiceProviderError(
      timedOut
        ? "The voice service took too long to answer. Try again."
        : "Could not reach the voice service. Try again.",
      timedOut ? 504 : 502,
    );
  }

  if (!response.ok) {
    // Never log the body verbatim: some services echo request headers.
    console.error("[voice] HUMAIN token request rejected", response.status);
    throw new VoiceProviderError("The voice service refused the session. Try again later.");
  }

  const parsed = tokenResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    console.error("[voice] HUMAIN token response had an unexpected shape");
    throw new VoiceProviderError("The voice service returned an unexpected answer.");
  }

  return {
    roomName: parsed.data.roomName,
    token: parsed.data.token,
    url: toWebSocketUrl(parsed.data.url),
  };
}

export const humainVoiceProvider: VoiceProvider = {
  createSession,
  id: "humain",
  isConfigured: () => readConfig() !== null,
};
