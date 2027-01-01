import type { Metadata } from "next";
import { getCalendarDirectory } from "@/lib/calendar/access";
import { getHomeActionFeedForUser } from "@/lib/home-action-feed";
import {
  getLatestReadyNotesForUser,
  getMeetingSummariesForUser,
} from "@/lib/meeting-summaries";
import { requireCurrentUser } from "@/lib/auth";
import { HomeActionFeed } from "@/components/home-action-feed";
import { PageChrome } from "@/components/connect/app-layout";

export const metadata: Metadata = {
  title: "Updates",
};

export default async function UpdatesPage() {
  const user = await requireCurrentUser();
  const [meetingGroups, latestReadyNotes, directory] = await Promise.all([
    getMeetingSummariesForUser(user),
    getLatestReadyNotesForUser(user),
    getCalendarDirectory(user.id, user.organizationId),
  ]);
  const actionFeed = await getHomeActionFeedForUser({
    directory,
    latestReadyNotes,
    meetingGroups,
    user,
  });

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Title in the page header like Meetings and Settings, not under a
          small "OpenMeet" bar. */}
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Updates
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Everything that needs your attention across meetings, notes, and
              notifications.
            </p>
          </div>
        }
      />
      {/* The page already carries the h1 and the review count, so the feed
          renders as a bare list here instead of repeating its own section
          heading. */}
      <HomeActionFeed
        cards={actionFeed}
        generatedAt={meetingGroups.generatedAt}
        showHeading={false}
      />
    </div>
  );
}
