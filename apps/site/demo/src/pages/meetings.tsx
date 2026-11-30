// app/(portal)/meetings/page.tsx. Same props, read from the mock store.

import type { MeetingAccessDetails } from "@/components/meetings-shell";
import { MeetingsShell } from "@/components/meetings-shell";
import { currentUser } from "../mock/people";
import { directory, meetingGroups, scheduledConfirmation } from "../mock/domains/meetings-shapes";
import { getMeeting, meetingsSlice } from "../mock/domains/meetings-data";
import { personalRoomSettings } from "../mock/domains/meetings";
import type { PageProps } from "../routes";

export default function MeetingsPage({ searchParams }: PageProps) {
  const user = currentUser();
  const groups = meetingGroups();
  const scheduledSlug = searchParams.get("scheduled");
  const room = personalRoomSettings();
  const accessDetails = Object.fromEntries(
    [...groups.upcomingMeetings, ...groups.pastMeetings].map((summary): [string, MeetingAccessDetails] => {
      const meeting = getMeeting(summary.id);
      const event = meetingsSlice().calendarEvents.find((entry) => entry.meetingId === summary.id);
      return [
        summary.id,
        {
          isRecurring: Boolean(event?.recurrenceFreq),
          passcode: meeting?.passcodeRequired ? meeting.passcode : null,
          passcodeRequired: Boolean(meeting?.passcodeRequired),
          waitingRoomEnabled: Boolean(meeting?.lobbyEnabled),
        },
      ];
    }),
  );

  return (
    <MeetingsShell
      accessDetails={accessDetails}
      confirmation={scheduledSlug ? scheduledConfirmation(scheduledSlug) : null}
      currentUserId={user.id}
      directory={directory()}
      generatedAt={groups.generatedAt}
      pastMeetings={groups.pastMeetings}
      personalRoom={{
        passcode: room.requirePasscode ? room.passcode : null,
        requirePasscode: room.requirePasscode,
        waitingRoom: room.waitingRoom,
      }}
      personalRoomSlug={user.personalRoomSlug}
      rateLimitMessage={null}
      scheduleError={searchParams.get("schedule") === "invalid" ? "Choose a future time and add at least one invitee." : null}
      upcomingMeetings={groups.upcomingMeetings}
    />
  );
}
