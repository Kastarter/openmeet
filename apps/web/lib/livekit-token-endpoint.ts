import "server-only";

/**
 * Hosted LiveKit with a token endpoint (HUMAIN's managed LiveKit) instead of a
 * LiveKit server we hold the API secret for. Turned on with
 * LIVEKIT_TOKEN_PROVIDER=humain-endpoint.
 *
 * The endpoint mints a join token for any identity and room name we ask for
 * (publish, subscribe and data, never roomAdmin). We have no server API there,
 * so room creation, deletion, moderation and listing are unavailable; every
 * OpenMeet access check still runs before we ask for a token. `agentName`
 * dispatches HUMAIN's voice agent and is sent only when a host asked for it
 * (lib/livekit-hosted-rooms.ts).
 *
 * HUMAIN_VOICE_AGENT_TOKEN_URL  POST endpoint
 * HUMAIN_VOICE_AGENT_KEY / _SECRET  sent as "Authorization: Bearer KEY:SECRET"
 * HUMAIN_VOICE_AGENT_URL        LiveKit URL clients connect to (wss://...)
 */

export type LiveKitTokenProvider = "local" | "humain-endpoint";

export function liveKitTokenProvider(): LiveKitTokenProvider {
  return process.env.LIVEKIT_TOKEN_PROVIDER?.trim().toLowerCase() === "humain-endpoint"
    ? "humain-endpoint"
    : "local";
}

export function isHostedLiveKit() {
  return liveKitTokenProvider() === "humain-endpoint";
}

interface EndpointConfig {
  key: string;
  secret: string;
  tokenUrl: string;
  url: string | null;
}

export function hostedLiveKitConfig(): EndpointConfig | null {
  const tokenUrl = process.env.HUMAIN_VOICE_AGENT_TOKEN_URL?.trim();
  const key = process.env.HUMAIN_VOICE_AGENT_KEY?.trim();
  const secret = process.env.HUMAIN_VOICE_AGENT_SECRET?.trim();
  if (!tokenUrl || !key || !secret) return null;
  return { key, secret, tokenUrl, url: process.env.HUMAIN_VOICE_AGENT_URL?.trim() || null };
}

function toWebSocketUrl(value: string) {
  return value.replace(/^http(s?):\/\//i, (_match, secure: string) => `ws${secure}://`).replace(/\/+$/, "");
}

export class HostedLiveKitTokenError extends Error {
  constructor(status: number) {
    super(`The hosted LiveKit token endpoint answered ${status}.`);
    this.name = "HostedLiveKitTokenError";
  }
}

/** Asks the hosted endpoint for a join token. Throws when it is not configured or refuses. */
export async function requestHostedLiveKitToken(input: {
  /** Only for the HUMAIN voice agent test participant; dispatches on room creation. */
  agent?: { name: string; roomMetadata: Record<string, string> };
  attributes?: Record<string, string>;
  identity: string;
  participantName?: string;
  roomName: string;
}) {
  const config = hostedLiveKitConfig();
  if (!config) return null;
  const response = await fetch(config.tokenUrl, {
    body: JSON.stringify({
      attributes: input.attributes,
      identity: input.identity,
      participantName: input.participantName,
      roomName: input.roomName,
      ...(input.agent ? { agentName: input.agent.name, roomMetadata: input.agent.roomMetadata } : {}),
    }),
    headers: {
      Authorization: `Bearer ${config.key}:${config.secret}`,
      "Content-Type": "application/json",
    },
    method: "POST",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new HostedLiveKitTokenError(response.status);
  const body = (await response.json()) as { token?: unknown; url?: unknown };
  if (typeof body.token !== "string" || !body.token) throw new HostedLiveKitTokenError(502);
  const url = typeof body.url === "string" && body.url ? body.url : config.url;
  if (!url) throw new HostedLiveKitTokenError(502);
  return { token: body.token, url: toWebSocketUrl(url) };
}
