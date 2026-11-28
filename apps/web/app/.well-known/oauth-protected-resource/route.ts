import { DELEGATED_AGENT_SCOPES } from "@/lib/agent-gateway/scopes";
import {
  agentCorsOptions,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export const runtime = "nodejs";

export function GET(request: Request) {
  const urls = getRequestAgentGatewayUrls(request);

  return agentJson(
    {
      authorization_servers: [urls.issuer],
      bearer_methods_supported: ["header"],
      resource: urls.resource,
      resource_documentation: new URL("/settings#agent-connections", urls.issuer).toString(),
      resource_name: "OpenMeet",
      // MCP clients ask for every listed scope when the 401 names none; the
      // registered-agent conversation scopes are useless to them.
      scopes_supported: DELEGATED_AGENT_SCOPES,
    },
    { headers: AGENT_METADATA_CORS_HEADERS },
  );
}

export const OPTIONS = agentCorsOptions;
