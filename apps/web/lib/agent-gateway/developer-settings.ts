import "server-only";

import type { AgentConnectionsPanelProps } from "@/components/settings/agent-connections-panel";
import type { WorkspaceUser } from "@/lib/auth";
import { isPersonalTokenClient } from "@/lib/agent-gateway/personal-tokens";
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
export async function getAgentDeveloperSettings(user: WorkspaceUser): Promise<AgentConnectionsPanelProps> {
  const origin = await getRequestAgentOrigin();
  const [grants, profile] = await Promise.all([
    prisma.agentGrant.findMany({
      include: {
        accessTokens: {
          orderBy: { createdAt: "desc" },
          select: { expiresAt: true, lastUsedAt: true },
          take: 1,
        },
        agentClient: {
          select: { agent: { select: { id: true } }, createdById: true, name: true, redirectUris: true },
        },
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
  const now = Date.now();
  return {
    authorizedApps: grants.map((grant) => {
      const latest = grant.accessTokens[0];
      const personal = isPersonalTokenClient(grant.agentClient);
      return {
        grantId: grant.id,
        grantedLabel: formatDate(grant.grantedAt, timeZone),
        lastUsedLabel: formatDate(latest?.lastUsedAt, timeZone),
        name: grant.agentClient.name,
        personalToken: personal
          ? {
              expired: !latest || latest.expiresAt.getTime() <= now,
              expiresLabel: formatDate(latest?.expiresAt, timeZone),
            }
          : null,
        scopes: grant.scopes,
      };
    }),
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
