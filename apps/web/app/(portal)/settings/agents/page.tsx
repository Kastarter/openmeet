import type { Metadata } from "next";
import {
  AgentsShell,
  type AgentToolRow,
} from "@/app/(portal)/settings/agents/agents-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getAgentManagementData } from "@/lib/agent-gateway/clients";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { AGENT_SCOPE_DETAILS, type AgentScope } from "@/lib/agent-gateway/scopes";
import { getAgentToolCatalog } from "@/lib/agent-gateway/tools";
import { getAgentGatewayUrls, getConfiguredAgentOrigin } from "@/lib/agent-gateway/urls";
import { EN_DISPLAY_LOCALE, resolveDisplayTimeZone } from "@/lib/display-locale";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Agent Connections",
};

interface AgentSettingsPageProps {
  searchParams: Promise<{ error?: string; status?: string }>;
}

function formatDate(value: Date | null | undefined, timeZone: string) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat(EN_DISPLAY_LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(value);
}

export default async function AgentSettingsPage({
  searchParams,
}: AgentSettingsPageProps) {
  const user = await requireCurrentUser();
  const [{ error: errorCode, status }, profile] = await Promise.all([
    searchParams,
    prisma.user.findUnique({
      select: { timeZone: true },
      where: { id: user.id },
    }),
  ]);
  const timeZone = resolveDisplayTimeZone(profile?.timeZone);
  const portalOrigin = getConfiguredAgentOrigin();
  const urls = getAgentGatewayUrls(portalOrigin);
  const restBaseUrl = new URL("/api/agent/v1", portalOrigin).toString();
  const openApiUrl = new URL("/api/agent/v1/openapi.json", portalOrigin).toString();
  const tools: AgentToolRow[] = getAgentToolCatalog().map((tool) => ({
    description: tool.description,
    name: tool.name,
    scope: tool.scope,
    write: tool.write,
  }));

  let data: Awaited<ReturnType<typeof getAgentManagementData>> | null = null;
  let eligibilityError: string | null = null;

  try {
    data = await getAgentManagementData(user);
  } catch (error) {
    eligibilityError =
      error instanceof AgentGatewayError
        ? error.message
        : "Agent connections are unavailable for this account.";
  }

  return (
    <AgentsShell
      audits={
        data
          ? data.audits.map((audit) => ({
              agentName: audit.agentClient.name,
              argsHashPrefix: `${audit.argsHash.slice(0, 12)}…`,
              createdAtLabel: formatDate(audit.createdAt, timeZone),
              id: audit.id,
              outcome: audit.outcome,
              tool: audit.tool,
              transport: audit.transport.toUpperCase(),
            }))
          : null
      }
      clients={
        data
          ? data.clients.map((client) => ({
              clientId: client.clientId,
              id: client.id,
              name: client.name,
              redirectUris: client.redirectUris,
              revoked: client.revokedAt !== null,
            }))
          : null
      }
      eligibilityError={eligibilityError}
      errorCode={errorCode ?? null}
      grants={
        data
          ? data.grants.map((grant) => ({
              active: !grant.revokedAt && !grant.agentClient.revokedAt,
              clientName: grant.agentClient.name,
              grantedLabel: formatDate(grant.grantedAt, timeZone),
              id: grant.id,
              lastUsedLabel: formatDate(grant.accessTokens[0]?.lastUsedAt, timeZone),
              scopeLabels: grant.scopes.map(
                (scope) => AGENT_SCOPE_DETAILS[scope as AgentScope]?.label ?? scope,
              ),
            }))
          : null
      }
      openApiUrl={openApiUrl}
      resourceUrl={urls.resource}
      restBaseUrl={restBaseUrl}
      status={status ?? null}
      tools={tools}
    />
  );
}
