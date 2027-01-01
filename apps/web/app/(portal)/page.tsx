import { DashboardShell } from "@/components/dashboard-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getCalendarDirectory } from "@/lib/calendar/access";
import { getHomeActionFeedForUser } from "@/lib/home-action-feed";
import {
  getLatestReadyNotesForUser,
  getMeetingSummariesForUser,
  getNotesMeetingSummariesForUser,
} from "@/lib/meeting-summaries";
import { RATE_LIMIT_MESSAGES, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";

interface HomeProps {
  searchParams: Promise<{
    rateLimit?: string | string[];
    schedule?: string | string[];
  }>;
}

function getScheduleError(value: string | string[] | undefined) {
  return value === "invalid"
    ? "Choose a future time and add at least one invitee."
    : null;
}

function getRateLimitMessage(value: string | string[] | undefined) {
  if (value === RATE_LIMIT_POLICIES.invites.scope) {
    return RATE_LIMIT_MESSAGES.invites;
  }

  if (value === RATE_LIMIT_POLICIES.meetingCreation.scope) {
    return RATE_LIMIT_MESSAGES.meetingCreation;
  }

  return null;
}

export default async function Home({ searchParams }: HomeProps) {
  const [user, params] = await Promise.all([
    requireCurrentUser(),
    searchParams,
  ]);
  const [meetingGroups, latestReadyNotes, notesMeetings, directory] = await Promise.all([
    getMeetingSummariesForUser(user),
    getLatestReadyNotesForUser(user),
    getNotesMeetingSummariesForUser(user),
    getCalendarDirectory(user.id, user.organizationId),
  ]);
  const { generatedAt, liveMeetings, pastMeetings, upcomingMeetings } =
    meetingGroups;
  const actionFeed = await getHomeActionFeedForUser({
    directory,
    latestReadyNotes,
    meetingGroups,
    user,
  });

  return (
    <DashboardShell
      actionFeed={actionFeed}
      currentUserId={user.id}
      directory={directory}
      generatedAt={generatedAt}
      latestNotes={notesMeetings[0] ?? null}
      latestReadyNotes={latestReadyNotes}
      liveMeetings={liveMeetings}
      pastMeetings={pastMeetings}
      rateLimitMessage={getRateLimitMessage(params.rateLimit)}
      scheduleError={getScheduleError(params.schedule)}
      upcomingMeetings={upcomingMeetings}
      user={user}
    />
  );
}
