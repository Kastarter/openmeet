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
      authorization_endpoint: urls.authorizationEndpoint,
      code_challenge_methods_supported: ["S256"],
      grant_types_supported: ["authorization_code", "refresh_token", "client_credentials"],
      issuer: urls.issuer,
      registration_endpoint: urls.registrationEndpoint,
      revocation_endpoint: urls.revocationEndpoint,
      response_modes_supported: ["query"],
      response_types_supported: ["code"],
      scopes_supported: AGENT_SCOPES,
      token_endpoint: urls.tokenEndpoint,
      token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
      revocation_endpoint_auth_methods_supported: ["none"],
    },
    { headers: AGENT_METADATA_CORS_HEADERS },
  );
}

export const OPTIONS = agentCorsOptions;
