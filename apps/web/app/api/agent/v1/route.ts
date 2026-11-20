import {
  agentCorsOptions,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { getAgentToolCatalog } from "@/lib/agent-gateway/tools";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export const runtime = "nodejs";

export function GET(request: Request) {
  const urls = getRequestAgentGatewayUrls(request);
  return agentJson(
    {
      authentication: {
        issuer: urls.issuer,
        protectedResource: urls.resource,
        type: "oauth2",
      },
      invoke: new URL("/api/agent/v1/{tool}", urls.issuer).toString(),
      openapi: new URL("/api/agent/v1/openapi.json", urls.issuer).toString(),
      tools: getAgentToolCatalog(),
    },
    { headers: AGENT_METADATA_CORS_HEADERS },
  );
}

export const OPTIONS = agentCorsOptions;
