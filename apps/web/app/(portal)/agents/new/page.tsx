import type { Metadata } from "next";
import { AgentCreateForm } from "@/components/agents/agent-builder";
import { ConnectAgentFlow } from "@/components/agents/connect-agent-flow";
import { getRequestAgentOrigin } from "@/lib/agent-gateway/urls";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "New agent",
};

/** Bring-your-own agents are the default; `?kind=nocode` opens the no-code builder. */
export default async function NewAgentPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const [, query, origin] = await Promise.all([requireCurrentUser(), searchParams, getRequestAgentOrigin()]);
  return query.kind === "nocode" ? <AgentCreateForm /> : <ConnectAgentFlow origin={origin} />;
}
