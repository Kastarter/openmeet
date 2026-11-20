import {
  agentCorsOptions,
  agentJson,
  AGENT_METADATA_CORS_HEADERS,
} from "@/lib/agent-gateway/http";
import { getAgentOpenApiDocument } from "@/lib/agent-gateway/openapi";
import { getRequestAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export const runtime = "nodejs";

export function GET(request: Request) {
  const urls = getRequestAgentGatewayUrls(request);
  return agentJson(getAgentOpenApiDocument(urls.issuer), {
    headers: AGENT_METADATA_CORS_HEADERS,
  });
}

export const OPTIONS = agentCorsOptions;
