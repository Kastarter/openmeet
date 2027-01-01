import { otherTeamPrompt } from "@/app/join/other-team";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser, requireCurrentUser } from "@/lib/auth";
import { isGuestIdentityEmail } from "@/lib/guest-identity";

import { JoinPrejoin } from "./join-prejoin";
import { JoinShell } from "./join-shell";
import { JoinClosedCard, JoinMeetingNotFoundCard } from "./join-state-card";
import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "./meeting-lookup";
import { meetingPasscodePath } from "@/lib/meeting-passcode";

export const metadata: Metadata = {
  // Meeting titles stay out of page metadata; the body applies the real
  // visibility rules.
  title: "Ready to join? | OpenMeet",
};

interface JoinPageProps {
  searchParams: Promise<{
    invite?: string | string[];
    meeting?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function JoinPage({ searchParams }: JoinPageProps) {
  const params = await searchParams;
  const reference = normalizeJoinReference(firstValue(params.meeting));
  const inviteToken = firstValue(params.invite)?.trim() || null;

  if (!reference) {
    redirect("/join/meeting-id");
  }

  const currentUser = await getCurrentUser();

  if (!currentUser) {
    const query = new URLSearchParams({ meeting: reference });
    if (inviteToken) {
      query.set("invite", inviteToken);
    }
    redirect(`/join/guest?${query.toString()}`);
  }

  const meeting = await resolveJoinMeeting({
    inviteToken,
    reference,
    user: currentUser,
  });

  if (!meeting) {
    const prompt = await otherTeamPrompt(currentUser, reference, inviteToken);
    if (prompt) return prompt;
    return (
      <JoinShell>
        <JoinMeetingNotFoundCard />
      </JoinShell>
    );
  }

  // Re-assert the session policy now that the exact room is known: an
  // invite-scoped session may only ever reach its own meeting.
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

  if (meeting.passcodeRequired) redirect(meetingPasscodePath(meeting.slug));

  return (
    <JoinPrejoin
      displayName={user.name}
      durationMinutes={meeting.durationMinutes}
      isGuest={isGuestIdentityEmail(user.email)}
      isHost={meeting.isHost}
      lobbyEnabled={meeting.lobbyEnabled}
      meetingTitle={joinMeetingDisplayTitle(meeting)}
      organizerName={meeting.organizerName ?? ""}
      preferredLanguage={user.preferredLanguage === "ar" ? "ar" : "en"}
      scheduledAt={meeting.scheduledAt}
      slug={meeting.slug}
    />
  );
}
