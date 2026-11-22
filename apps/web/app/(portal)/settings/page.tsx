import type { Metadata } from "next";
import { SettingsShell } from "@/components/settings-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getNotesTemplateOptionsForUser } from "@/lib/ai/templates.server";
import { getAgentDeveloperSettings } from "@/lib/agent-gateway/developer-settings";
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
  const agentConnections = await getAgentDeveloperSettings(user);

  return (
    <SettingsShell
      agentConnections={agentConnections}
      customTemplates={customTemplates}
      user={{
        ...user,
        calendarWorkingHours: preferences?.calendarWorkingHours ?? null,
      }}
    />
  );
}
