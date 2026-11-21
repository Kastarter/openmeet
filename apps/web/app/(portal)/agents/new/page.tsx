import type { Metadata } from "next";
import { AgentCreateForm } from "@/components/agents/agent-builder";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "New agent",
};

export default async function NewAgentPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const [, query] = await Promise.all([requireCurrentUser(), searchParams]);
  return <AgentCreateForm initialKind={query.kind === "webhook" ? "webhook" : "nocode"} />;
}
