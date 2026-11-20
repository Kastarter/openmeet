import "server-only";

import {
  loadAgentPrincipal,
  readBearerToken,
  verifyAgentAccessToken,
} from "@/lib/agent-gateway/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  agentErrorResponse,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import {
  executeAgentTool,
  isAgentToolName,
} from "@/lib/agent-gateway/tools";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export async function handleAgentRestTool(request: Request, tool: string) {
  try {
    if (!isAgentToolName(tool)) {
      throw new AgentGatewayError("Unknown agent tool.", 404, "tool_not_found");
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/json")) {
      throw new AgentGatewayError(
        "Tool requests require application/json.",
        415,
        "unsupported_media_type",
      );
    }

    const text = await request.text();
    if (text.length > 128 * 1_024) {
      throw new AgentGatewayError("Tool arguments are too large.", 413, "payload_too_large");
    }
    const input = text ? (JSON.parse(text) as unknown) : {};
    const authInfo = await verifyAgentAccessToken(request, readBearerToken(request));
    const principal = await loadAgentPrincipal(authInfo);
    const result = await executeAgentTool({
      input,
      principal,
      tool,
      transport: "rest",
    });

    return agentJson(
      { data: result, ok: true, tool },
      { headers: AGENT_METADATA_CORS_HEADERS },
    );
  } catch (error) {
    const normalized =
      error instanceof SyntaxError
        ? new AgentGatewayError("Request body must be valid JSON.", 400, "invalid_json")
        : error;
    const response = agentErrorResponse(normalized);
    if (response.status === 401) {
      const urls = getRequestAgentGatewayUrls(request);
      response.headers.set(
        "WWW-Authenticate",
        `Bearer resource_metadata="${new URL("/.well-known/oauth-protected-resource", urls.issuer)}"`,
      );
    }
    for (const [name, value] of Object.entries(AGENT_METADATA_CORS_HEADERS)) {
      response.headers.set(name, value);
    }
    return response;
  }
}
