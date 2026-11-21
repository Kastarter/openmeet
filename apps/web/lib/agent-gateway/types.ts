import type { getAgentGatewayUrls } from "@/lib/agent-gateway/urls";

export type ReturnTypeOfAgentGatewayUrls = ReturnType<typeof getAgentGatewayUrls>;

/** "agent" marks calls made by OpenMeet-run agents on behalf of the person who invoked them. */
export type AgentTransport = "agent" | "mcp" | "rest" | "webhook";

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
