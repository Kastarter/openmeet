import type { Metadata } from "next";
import { SettingsShell } from "@/components/settings-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getNotesTemplateOptionsForUser } from "@/lib/ai/templates.server";
import { getAgentToolCatalog } from "@/lib/agent-gateway/tools";
import {
  getAgentGatewayUrls,
  getConfiguredAgentOrigin,
} from "@/lib/agent-gateway/urls";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await requireCurrentUser();
  const [customTemplates, preferences] = await Promise.all([
    getNotesTemplateOptionsForUser(user.id),
    prisma.user.findUnique({
      select: { calendarWorkingHours: true },
      where: { id: user.id },
    }),
  ]);

  // Agent Connections is a tab in Settings and a standalone route; both read
  // the same server-derived gateway URLs and tool catalog so they cannot drift.
  const portalOrigin = getConfiguredAgentOrigin();

  return (
    <SettingsShell
      agentConnections={{
        openApiUrl: new URL(
          "/api/agent/v1/openapi.json",
          portalOrigin,
        ).toString(),
        resourceUrl: getAgentGatewayUrls(portalOrigin).resource,
        restBaseUrl: new URL("/api/agent/v1", portalOrigin).toString(),
        tools: getAgentToolCatalog().map((tool) => ({
          description: tool.description,
          name: tool.name,
          scope: tool.scope,
          write: tool.write,
        })),
      }}
      customTemplates={customTemplates}
      user={{
        ...user,
        calendarWorkingHours: preferences?.calendarWorkingHours ?? null,
      }}
    />
  );
}
