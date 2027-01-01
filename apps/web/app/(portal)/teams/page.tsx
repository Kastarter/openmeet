import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TeamsShell } from "@/components/teams-shell";
import { requireCurrentUser } from "@/lib/auth";
import { isMultiTenant } from "@/lib/identity-config";
import { getTeamsView } from "@/lib/workspaces/service";

export const metadata: Metadata = { title: "Teams" };

export default async function TeamsPage() {
  if (!isMultiTenant()) notFound();
  const user = await requireCurrentUser();
  return <TeamsShell initial={await getTeamsView(user)} />;
}
