import "server-only";

import type { AgentConnectionsPanelProps } from "@/components/settings/agent-connections-panel";
import type { CurrentUser } from "@/lib/auth";
import { getAgentToolCatalog } from "@/lib/agent-gateway/tools";
import { getAgentGatewayUrls, getRequestAgentOrigin } from "@/lib/agent-gateway/urls";
import { EN_DISPLAY_LOCALE, resolveDisplayTimeZone } from "@/lib/display-locale";
import { prisma } from "@/lib/prisma";

function formatDate(value: Date | null | undefined, timeZone: string) {
  if (!value) return "never";
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, { dateStyle: "medium", timeZone }).format(value);
}

/**
 * Everything the Agent Connections tab shows: URLs built from the request's
 * trusted origin (or BETTER_AUTH_URL), the tool catalog, and the OAuth apps
 * the person approved. Workspace agents' own grants are managed on /agents.
 */
export async function getAgentDeveloperSettings(user: CurrentUser): Promise<AgentConnectionsPanelProps> {
  const origin = await getRequestAgentOrigin();
  const [grants, profile] = await Promise.all([
    prisma.agentGrant.findMany({
      include: {
        accessTokens: { orderBy: { createdAt: "desc" }, select: { lastUsedAt: true }, take: 1 },
        agentClient: { select: { name: true } },
      },
      orderBy: { grantedAt: "desc" },
      where: {
        agentClient: { agent: null, revokedAt: null },
        delegatedUserId: user.id,
        revokedAt: null,
      },
    }),
    prisma.user.findUnique({ select: { timeZone: true }, where: { id: user.id } }),
  ]);
  const timeZone = resolveDisplayTimeZone(profile?.timeZone);
  return {
    authorizedApps: grants.map((grant) => ({
      grantId: grant.id,
      grantedLabel: formatDate(grant.grantedAt, timeZone),
      lastUsedLabel: formatDate(grant.accessTokens[0]?.lastUsedAt, timeZone),
      name: grant.agentClient.name,
      scopes: grant.scopes,
    })),
    openApiUrl: new URL("/api/agent/v1/openapi.json", origin).toString(),
    resourceUrl: getAgentGatewayUrls(origin).resource,
    restBaseUrl: new URL("/api/agent/v1", origin).toString(),
    tools: getAgentToolCatalog().map((tool) => ({
      description: tool.description,
      name: tool.name,
      scope: tool.scope,
      write: tool.write,
    })),
  };
}
