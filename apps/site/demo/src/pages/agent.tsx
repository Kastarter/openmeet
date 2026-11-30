// /agents/:agentId: the builder (or the overview for non-editors), loading the
// agent from /api/agents/:id.
import { AgentEditor } from "@/components/agents/agent-builder";
import type { PageProps } from "../routes";
import { GATEWAY_ORIGIN } from "../mock/domains/settings";

export default function AgentPage({ params }: PageProps) {
  return <AgentEditor agentId={params.agentId} origin={GATEWAY_ORIGIN} />;
}
