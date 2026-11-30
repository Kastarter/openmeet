// /agents: the server page only checks the session and renders the directory,
// which loads agents from /api/agents (src/mock/domains/agents.ts).
import { AgentsDirectory } from "@/components/agents/agents-directory";

export default function AgentsPage() {
  return <AgentsDirectory />;
}
