import type { Metadata } from "next";
import { AgentEditor } from "@/components/agents/agent-builder";
import { getRequestAgentOrigin } from "@/lib/agent-gateway/urls";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Agent",
};

export default async function AgentPage({ params }: { params: Promise<{ agentId: string }> }) {
  const [, { agentId }, origin] = await Promise.all([requireCurrentUser(), params, getRequestAgentOrigin()]);
  return <AgentEditor agentId={agentId} origin={origin} />;
}
