import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  agentCorsOptions,
  agentErrorResponse,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { revokeAgentOAuthToken } from "@/lib/agent-gateway/oauth";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const limit = await consumeRateLimit({
      headers: request.headers,
      limit: 120,
      scope: "agent-token-revocation",
      windowMs: 60_000,
    });
    if (!limit.allowed) {
      throw new AgentGatewayError(
        `Too many revocation requests. Retry in ${limit.retryAfterSeconds} seconds.`,
        429,
        "rate_limited",
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
      throw new AgentGatewayError(
        "The revocation endpoint requires application/x-www-form-urlencoded.",
      );
    }
    const text = await request.text();
    if (text.length > 32_768) {
      throw new AgentGatewayError("Revocation request is too large.");
    }
    await revokeAgentOAuthToken(new URLSearchParams(text));

    return agentJson({}, { headers: AGENT_METADATA_CORS_HEADERS });
  } catch (error) {
    return agentErrorResponse(error);
  }
}

export const OPTIONS = agentCorsOptions;
