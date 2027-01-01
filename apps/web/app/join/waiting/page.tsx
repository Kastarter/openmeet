import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser, requireCurrentUser } from "@/lib/auth";

import { meetingPasscodePath } from "@/lib/meeting-passcode";
import { JoinShell } from "../join-shell";
import { JoinClosedCard, JoinMeetingNotFoundCard } from "../join-state-card";
import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "../meeting-lookup";
import { WaitingRoom } from "./waiting-room";

export const metadata: Metadata = {
  title: "Waiting to be admitted | OpenMeet",
};

interface WaitingPageProps {
  searchParams: Promise<{
    meeting?: string | string[];
  }>;
}

export default async function WaitingRoomPage({ searchParams }: WaitingPageProps) {
  const params = await searchParams;
  const rawMeeting = Array.isArray(params.meeting)
    ? params.meeting[0]
    : params.meeting;
  const reference = normalizeJoinReference(rawMeeting);

  if (!reference) {
    redirect("/join/meeting-id");
  }

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect(`/join/guest?meeting=${encodeURIComponent(reference)}`);
  }

  const meeting = await resolveJoinMeeting({ reference, user: currentUser });

  if (!meeting) {
    return (
      <JoinShell>
        <JoinMeetingNotFoundCard />
      </JoinShell>
    );
  }

  const user = await requireCurrentUser({
    allowInviteScopeForSlug: meeting.slug,
  });

  if (isJoinMeetingClosed(meeting)) {
    return (
      <JoinShell>
        <JoinClosedCard
          lifecycle={meeting.lifecycle}
          title={joinMeetingDisplayTitle(meeting)}
        />
      </JoinShell>
    );
  }

  // Nobody waits for a room that is not holding anyone, and a host never waits
  // for themselves.
  if (meeting.passcodeRequired) redirect(meetingPasscodePath(meeting.slug));

  if (!meeting.lobbyEnabled || meeting.isHost) {
    redirect(`/m/${encodeURIComponent(meeting.slug)}`);
  }

  return (
    <JoinShell>
      <WaitingRoom
        displayName={user.name}
        meetingId={meeting.id}
        meetingTitle={joinMeetingDisplayTitle(meeting)}
        slug={meeting.slug}
      />
    </JoinShell>
  );
}
