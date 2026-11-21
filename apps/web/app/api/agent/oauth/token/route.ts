import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  agentCorsOptions,
  agentErrorResponse,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { exchangeAgentOAuthToken } from "@/lib/agent-gateway/oauth";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** client_secret_basic for confidential agent clients. */
function readBasicClientAuth(request: Request) {
  const match = /^Basic\s+(.+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) return null;
  const decoded = Buffer.from(match[1], "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator <= 0) return null;
  try {
    return {
      clientId: decodeURIComponent(decoded.slice(0, separator)),
      clientSecret: decodeURIComponent(decoded.slice(separator + 1)),
    };
  } catch {
    // Malformed percent-encoding is a client error, not a server error.
    throw new AgentGatewayError("Client authentication failed.", 401, "invalid_client");
  }
}

export async function POST(request: Request) {
  try {
    const tokenLimit = await consumeRateLimit({
      headers: request.headers,
      limit: 120,
      scope: "agent-token-exchange",
      windowMs: 60_000,
    });
    if (!tokenLimit.allowed) {
      throw new AgentGatewayError(
        `Too many token requests. Retry in ${tokenLimit.retryAfterSeconds} seconds.`,
        429,
        "rate_limited",
      );
    }
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/x-www-form-urlencoded")) {
      throw new AgentGatewayError(
        "The token endpoint requires application/x-www-form-urlencoded.",
      );
    }
    const text = await request.text();
    if (text.length > 32_768) {
      throw new AgentGatewayError("Token request is too large.");
    }
    const token = await exchangeAgentOAuthToken(
      new URLSearchParams(text),
      getRequestAgentGatewayUrls(request),
      readBasicClientAuth(request),
    );

    return agentJson(token, { headers: AGENT_METADATA_CORS_HEADERS });
  } catch (error) {
    return agentErrorResponse(error);
  }
}

export const OPTIONS = agentCorsOptions;
