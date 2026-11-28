import { createAgentOAuthClient } from "@/lib/agent-gateway/clients";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  agentCorsOptions,
  agentErrorResponse,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

function stringArray(value: unknown, label: string) {
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
    throw new AgentGatewayError(`${label} must be an array of strings.`);
  }
  return value as string[];
}

export async function POST(request: Request) {
  try {
    const registrationLimit = await consumeRateLimit({
      headers: request.headers,
      limit: 20,
      scope: "agent-client-registration",
      windowMs: 60 * 60_000,
    });
    if (!registrationLimit.allowed) {
      throw new AgentGatewayError(
        `Too many client registrations. Retry in ${registrationLimit.retryAfterSeconds} seconds.`,
        429,
        "rate_limited",
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/json")) {
      throw new AgentGatewayError(
        "Client registration requires application/json.",
        415,
        "unsupported_media_type",
      );
    }

    const text = await request.text();
    if (text.length > 32_768) {
      throw new AgentGatewayError("Registration metadata is too large.");
    }
    const parsedBody = JSON.parse(text) as unknown;
    if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
      throw new AgentGatewayError("Request body must be a JSON object.");
    }
    const body = parsedBody as Record<string, unknown>;
    const grantTypes = body.grant_types
      ? stringArray(body.grant_types, "grant_types")
      : ["authorization_code", "refresh_token"];
    const responseTypes = body.response_types
      ? stringArray(body.response_types, "response_types")
      : ["code"];
    // Registered clients are always public PKCE clients. A client that asks
    // for a secret-based method is registered as "none" (RFC 7591 section
    // 3.2.1 lets the server replace metadata) and reads that from the reply.
    if (
      !grantTypes.includes("authorization_code") ||
      !responseTypes.includes("code") ||
      grantTypes.some((value) => !["authorization_code", "refresh_token"].includes(value)) ||
      responseTypes.some((value) => value !== "code")
    ) {
      throw new AgentGatewayError(
        "Clients must use the authorization_code grant (optionally refresh_token) with response_type code and S256 PKCE.",
        400,
        "invalid_client_metadata",
      );
    }

    const client = await createAgentOAuthClient({
      name: body.client_name ?? "External agent",
      redirectUris: body.redirect_uris,
    });

    return agentJson(
      {
        client_id: client.clientId,
        client_id_issued_at: Math.floor(client.createdAt.getTime() / 1_000),
        client_name: client.name,
        grant_types: ["authorization_code", "refresh_token"],
        redirect_uris: client.redirectUris,
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      },
      { headers: AGENT_METADATA_CORS_HEADERS, status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return agentErrorResponse(
        new AgentGatewayError("Request body must be valid JSON."),
      );
    }
    return agentErrorResponse(error);
  }
}

export const OPTIONS = agentCorsOptions;
