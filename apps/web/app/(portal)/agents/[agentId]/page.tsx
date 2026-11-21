import type { Metadata } from "next";
import { AgentEditor } from "@/components/agents/agent-builder";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Agent",
};

export default async function AgentPage({ params }: { params: Promise<{ agentId: string }> }) {
  const [, { agentId }] = await Promise.all([requireCurrentUser(), params]);
  return <AgentEditor agentId={agentId} />;
}
