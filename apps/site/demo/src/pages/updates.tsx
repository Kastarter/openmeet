// app/(portal)/updates/page.tsx. Copied markup: the server page renders the
// header and feed directly.

import { HomeActionFeed } from "@/components/home-action-feed";
import { PageChrome } from "@/components/connect/app-layout";
import { homeActionFeed, meetingGroups } from "../mock/domains/meetings-shapes";

export default function UpdatesPage() {
  const groups = meetingGroups();

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Updates</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Everything that needs your attention across meetings, notes, and notifications.
            </p>
          </div>
        }
      />
      <HomeActionFeed cards={homeActionFeed(groups)} generatedAt={groups.generatedAt} showHeading={false} />
    </div>
  );
}
