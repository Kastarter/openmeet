// /agents/new: bring-your-own (webhook) agents by default; ?kind=nocode opens
// the no-code builder. `origin` is the gateway origin agents call back to.
import { AgentCreateForm } from "@/components/agents/agent-builder";
import { ConnectAgentFlow } from "@/components/agents/connect-agent-flow";
import type { PageProps } from "../routes";
import { GATEWAY_ORIGIN } from "../mock/domains/settings";

export default function NewAgentPage({ searchParams }: PageProps) {
  return searchParams.get("kind") === "nocode" ? <AgentCreateForm /> : <ConnectAgentFlow origin={GATEWAY_ORIGIN} />;
}
