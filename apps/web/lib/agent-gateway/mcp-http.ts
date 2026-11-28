import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { verifyAgentAccessToken } from "@/lib/agent-gateway/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { AGENT_NO_STORE_HEADERS } from "@/lib/agent-gateway/http";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";

/**
 * Browser-based MCP clients (the MCP Inspector in direct mode, web IDEs) call
 * the endpoint cross-origin. Access is by bearer token only, never cookies,
 * so a wildcard origin does not expose a session. WWW-Authenticate must be
 * readable or a browser client cannot discover OAuth.
 */
export const MCP_CORS_HEADERS = {
  "Access-Control-Allow-Headers":
    "Accept, Authorization, Content-Type, Last-Event-ID, Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version, Mcp-Session-Id, WWW-Authenticate",
  "Access-Control-Max-Age": "86400",
} as const;

const mcpAuthStorage = new AsyncLocalStorage<AuthInfo>();

/** The verified token of the MCP request being handled, if any. */
export function currentMcpAuth() {
  return mcpAuthStorage.getStore() ?? null;
}

type GatewayUrls = ReturnType<typeof getRequestAgentGatewayUrls>;

/** RFC 9728 path-specific metadata for the `/api/mcp` resource. */
export function mcpResourceMetadataUrl(urls: GatewayUrls) {
  const resourcePath = new URL(urls.resource).pathname;
  return new URL(`/.well-known/oauth-protected-resource${resourcePath}`, urls.issuer).toString();
}

function quoted(value: string) {
  return `"${value.replace(/["\\]/g, "'")}"`;
}

/**
 * RFC 6750 challenge. With no credentials at all there is no `error` (section
 * 3.1); MCP clients start OAuth discovery from `resource_metadata`.
 */
export function mcpBearerChallenge(
  urls: GatewayUrls,
  error?: { code: string; description: string },
) {
  const parts = [`realm="OpenMeet"`, `resource_metadata=${quoted(mcpResourceMetadataUrl(urls))}`];
  if (error) {
    parts.push(`error=${quoted(error.code)}`, `error_description=${quoted(error.description)}`);
  }
  return `Bearer ${parts.join(", ")}`;
}

export const MCP_AUTH_MESSAGES = {
  invalidToken:
    "The access token is invalid, expired or revoked. OAuth clients refresh or sign in again on their own; for a personal token, create a new one in Settings > Agent connections.",
  malformed: "Send the token as `Authorization: Bearer <token>`.",
  missing:
    "OpenMeet needs you to sign in. MCP clients that support OAuth open a browser to connect; otherwise send `Authorization: Bearer <token>` with a personal token from Settings > Agent connections.",
} as const;

function withHeaders(response: Response, headers: Record<string, string>) {
  const merged = new Headers(response.headers);
  for (const [name, value] of Object.entries(headers)) merged.set(name, value);
  return new Response(response.body, {
    headers: merged,
    status: response.status,
    statusText: response.statusText,
  });
}

function authError(urls: GatewayUrls, status: 401, code: string | null, description: string) {
  return new Response(
    JSON.stringify({
      error: code ?? "unauthorized",
      error_description: description,
      resource_metadata: mcpResourceMetadataUrl(urls),
    }),
    {
      headers: {
        ...AGENT_NO_STORE_HEADERS,
        ...MCP_CORS_HEADERS,
        "Content-Type": "application/json",
        "WWW-Authenticate": mcpBearerChallenge(
          urls,
          code ? { code, description } : undefined,
        ),
      },
      status,
    },
  );
}

/**
 * Bearer auth and CORS for the MCP route. It replaces mcp-handler's
 * `withMcpAuth`, which answered every failure with "Invalid token", logged
 * missing tokens as server errors and pointed `resource_metadata` at the raw
 * request host instead of the trusted gateway origin.
 */
export function withAgentMcpAuth(handler: (request: Request) => Promise<Response>) {
  return async (request: Request): Promise<Response> => {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: MCP_CORS_HEADERS, status: 204 });
    }

    const urls = getRequestAgentGatewayUrls(request);
    const header = request.headers.get("authorization")?.trim() ?? "";
    if (!header) return authError(urls, 401, null, MCP_AUTH_MESSAGES.missing);

    const match = /^Bearer\s+(\S+)$/i.exec(header);
    if (!match) return authError(urls, 401, "invalid_request", MCP_AUTH_MESSAGES.malformed);

    let authInfo: AuthInfo;
    try {
      authInfo = await verifyAgentAccessToken(request, match[1]);
    } catch (error) {
      if (error instanceof AgentGatewayError) {
        return authError(urls, 401, "invalid_token", MCP_AUTH_MESSAGES.invalidToken);
      }
      console.error("MCP access-token verification failed", error);
      return new Response(
        JSON.stringify({ error: "server_error", error_description: "The token could not be checked. Try again." }),
        { headers: { ...MCP_CORS_HEADERS, "Content-Type": "application/json" }, status: 503 },
      );
    }

    const response = await mcpAuthStorage.run(authInfo, () => {
      // mcp-handler hands `request.auth` to the transport as `authInfo`.
      (request as Request & { auth?: AuthInfo }).auth = authInfo;
      return handler(request);
    });
    return withHeaders(response, MCP_CORS_HEADERS);
  };
}
