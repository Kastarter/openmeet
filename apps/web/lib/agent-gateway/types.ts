import type { getAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export type ReturnTypeOfAgentGatewayUrls = ReturnType<typeof getAgentGatewayUrls>;

export type AgentTransport = "mcp" | "rest";

export interface AgentPrincipal {
  agentClientDatabaseId: string;
  clientId: string;
  defaultNotesTemplate: string;
  email: string;
  grantId: string;
  name: string;
  organizationId: string;
  scopes: string[];
  tokenId: string;
  userId: string;
}
