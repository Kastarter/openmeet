import type { Metadata } from "next";
import { AgentsDirectory } from "@/components/agents/agents-directory";
import { requireCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Agents & apps",
};

export default async function AgentsPage() {
  await requireCurrentUser();
  return <AgentsDirectory />;
}
