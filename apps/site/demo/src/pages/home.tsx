// app/(portal)/page.tsx: Home. Same props, read from the mock store.

import { DashboardShell } from "@/components/dashboard-shell";
import { currentUser } from "../mock/people";
import {
  directory,
  homeActionFeed,
  latestReadyNotes,
  meetingGroups,
  notesMeetingSummaries,
} from "../mock/domains/meetings-shapes";
import type { PageProps } from "../routes";

export default function HomePage({ searchParams }: PageProps) {
  const user = currentUser();
  const groups = meetingGroups();
  const schedule = searchParams.get("schedule");

  return (
    <DashboardShell
      actionFeed={homeActionFeed(groups)}
      currentUserId={user.id}
      directory={directory()}
      generatedAt={groups.generatedAt}
      latestNotes={notesMeetingSummaries()[0] ?? null}
      latestReadyNotes={latestReadyNotes()}
      liveMeetings={groups.liveMeetings}
      pastMeetings={groups.pastMeetings}
      rateLimitMessage={null}
      scheduleError={schedule === "invalid" ? "Choose a future time and add at least one invitee." : null}
      upcomingMeetings={groups.upcomingMeetings}
      user={user}
    />
  );
}
