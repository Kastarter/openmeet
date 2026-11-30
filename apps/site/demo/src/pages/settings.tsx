// /settings: app/(portal)/settings/page.tsx reads the user, their custom
// notes templates and the agent gateway settings, then renders SettingsShell.
import { SettingsShell } from "@/components/settings-shell";
import { currentUser } from "../mock/people";
import { settingsPageProps } from "../mock/domains/settings";
import { agentTools } from "../mock/domains/settings-tools";

export default function SettingsPage() {
  const props = settingsPageProps(currentUser(), agentTools());
  return <SettingsShell {...(props as unknown as Parameters<typeof SettingsShell>[0])} />;
}
