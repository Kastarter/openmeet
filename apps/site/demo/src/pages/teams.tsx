import { TeamsShell } from "@/components/teams-shell";
import { teamsView } from "../mock/domains/teams";

export default function TeamsPage() {
  return <TeamsShell initial={teamsView()} />;
}
