import "server-only";

import { AgentGatewayError } from "@/lib/agent-gateway/errors";

export const AGENT_NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  Pragma: "no-cache",
} as const;

export const AGENT_METADATA_CORS_HEADERS = {
  "Access-Control-Allow-Headers": "Authorization, Content-Type, MCP-Protocol-Version",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Origin": "*",
} as const;

export function agentJson(
  body: unknown,
  init: ResponseInit = {},
) {
  return Response.json(body, {
    ...init,
    headers: {
      ...AGENT_NO_STORE_HEADERS,
      ...init.headers,
    },
  });
}

export function agentErrorResponse(error: unknown) {
  const gatewayError =
    error instanceof AgentGatewayError
      ? error
      : new AgentGatewayError(
          "The agent gateway could not complete the request.",
          500,
          "server_error",
        );

  if (!(error instanceof AgentGatewayError)) {
    console.error("Agent gateway request failed", error);
  }

  return agentJson(
    {
      error: gatewayError.code,
      error_description: gatewayError.message,
    },
    { headers: AGENT_METADATA_CORS_HEADERS, status: gatewayError.status },
  );
}

export function agentCorsOptions() {
  return new Response(null, {
    headers: AGENT_METADATA_CORS_HEADERS,
    status: 204,
  });
}
