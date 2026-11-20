import { AGENT_SCOPES } from "@/lib/agent-gateway/scopes";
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
      resource_name: "OpenMeet Agent Gateway",
      scopes_supported: AGENT_SCOPES,
    },
    { headers: AGENT_METADATA_CORS_HEADERS },
  );
}

export const OPTIONS = agentCorsOptions;
