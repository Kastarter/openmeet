import type { Metadata } from "next";
import type { MeetingAccessDetails } from "@/components/meetings-shell";
import { MeetingsShell } from "@/components/meetings-shell";
import { requireCurrentUser } from "@/lib/auth";
import { getCalendarDirectory } from "@/lib/calendar/access";
import {
  getMeetingSummariesForUser,
  getScheduledMeetingConfirmationForUser,
} from "@/lib/meeting-summaries";
import { prisma } from "@/lib/prisma";
import { RATE_LIMIT_MESSAGES, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";

export const metadata: Metadata = {
  title: "Meetings",
};

interface MeetingsPageProps {
  searchParams: Promise<{
    rateLimit?: string | string[];
    schedule?: string | string[];
    scheduled?: string | string[];
  }>;
}

function getRateLimitMessage(value: string | string[] | undefined) {
  const scope = getParam(value);

  if (scope === RATE_LIMIT_POLICIES.invites.scope) {
    return RATE_LIMIT_MESSAGES.invites;
  }

  if (scope === RATE_LIMIT_POLICIES.meetingCreation.scope) {
    return RATE_LIMIT_MESSAGES.meetingCreation;
  }

  return null;
}

function getParam(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

function getScheduleError(value: string | string[] | undefined) {
  return value === "invalid"
    ? "Choose a future time and add at least one invitee."
    : null;
}

/**
 * Access details (passcode, waiting room, recurrence) are not part of the shared
 * meeting summary projection, so they are read here for exactly the meetings the
 * ACL-scoped summary query already returned.
 */
async function getMeetingAccessDetails(meetingIds: string[]) {
  if (meetingIds.length === 0) {
    return {};
  }

  const meetings = await prisma.meeting.findMany({
    select: {
      calendarEvent: {
        select: {
          recurrenceFreq: true,
          recurrenceParentId: true,
        },
      },
      id: true,
      lobbyEnabled: true,
      passcode: true,
      passcodeRequired: true,
    },
    where: { id: { in: meetingIds } },
  });

  return Object.fromEntries(
    meetings.map((meeting): [string, MeetingAccessDetails] => [
      meeting.id,
      {
        isRecurring: Boolean(
          meeting.calendarEvent?.recurrenceFreq
          || meeting.calendarEvent?.recurrenceParentId,
        ),
        passcode: meeting.passcodeRequired ? meeting.passcode : null,
        passcodeRequired: meeting.passcodeRequired,
        waitingRoomEnabled: meeting.lobbyEnabled,
      },
    ]),
  );
}

export default async function MeetingsPage({ searchParams }: MeetingsPageProps) {
  const [user, params] = await Promise.all([
    requireCurrentUser(),
    searchParams,
  ]);
  const scheduledSlug = getParam(params.scheduled);
  const [meetingGroups, confirmation, directory, personalRoom] = await Promise.all([
    getMeetingSummariesForUser(user.id),
    scheduledSlug
      ? getScheduledMeetingConfirmationForUser(user.id, scheduledSlug)
      : Promise.resolve(null),
    getCalendarDirectory(user.id),
    prisma.user.findUnique({
      select: {
        personalRoomPasscode: true,
        personalRoomRequirePasscode: true,
        personalRoomWaitingRoom: true,
      },
      where: { id: user.id },
    }),
  ]);
  const { generatedAt, pastMeetings, upcomingMeetings } = meetingGroups;
  const accessDetails = await getMeetingAccessDetails(
    [...upcomingMeetings, ...pastMeetings].map((meeting) => meeting.id),
  );

  return (
    <MeetingsShell
      accessDetails={accessDetails}
      confirmation={confirmation}
      currentUserId={user.id}
      directory={directory}
      generatedAt={generatedAt}
      pastMeetings={pastMeetings}
      personalRoom={{
        passcode: personalRoom?.personalRoomRequirePasscode
          ? personalRoom.personalRoomPasscode
          : null,
        requirePasscode: personalRoom?.personalRoomRequirePasscode ?? false,
        waitingRoom: personalRoom?.personalRoomWaitingRoom ?? true,
      }}
      personalRoomSlug={user.personalRoomSlug}
      rateLimitMessage={getRateLimitMessage(params.rateLimit)}
      scheduleError={getScheduleError(params.schedule)}
      upcomingMeetings={upcomingMeetings}
    />
  );
}
