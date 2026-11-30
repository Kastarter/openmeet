// /settings/agents: app/(portal)/settings/agents/page.tsx maps the gateway's
// clients, grants and audit rows to labels, then renders AgentsShell.
import { AgentsShell } from "@/app/(portal)/settings/agents/agents-shell";
import type { PageProps } from "../routes";
import { agentSettingsProps } from "../mock/domains/settings";
import { agentTools } from "../mock/domains/settings-tools";

export default function AgentSettingsPage({ searchParams }: PageProps) {
  return <AgentsShell {...agentSettingsProps(searchParams, agentTools())} />;
}
