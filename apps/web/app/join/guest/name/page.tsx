import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

import { JoinShell } from "../../join-shell";
import { JoinClosedCard, JoinMeetingNotFoundCard } from "../../join-state-card";
import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "../../meeting-lookup";
import { firstSearchParam, guestFunnelQuery } from "../guest-links";
import { GuestNameForm } from "./guest-name-form";

export const metadata: Metadata = {
  title: "Join as guest | OpenMeet",
};

interface GuestNamePageProps {
  searchParams: Promise<{
    invite?: string | string[];
    meeting?: string | string[];
    name?: string | string[];
  }>;
}

export default async function GuestNamePage({
  searchParams,
}: GuestNamePageProps) {
  const params = await searchParams;
  const reference = normalizeJoinReference(firstSearchParam(params.meeting));
  const inviteToken = firstSearchParam(params.invite)?.trim() || null;
  const initialName = firstSearchParam(params.name)?.trim().slice(0, 80) ?? "";

  if (!reference) {
    redirect("/join/meeting-id");
  }

  if (await getCurrentUser()) {
    redirect(
      `/join${guestFunnelQuery({ invite: inviteToken, meeting: reference })}`,
    );
  }

  const meeting = await resolveJoinMeeting({ inviteToken, reference });

  if (!meeting) {
    return (
      <JoinShell>
        <JoinMeetingNotFoundCard />
      </JoinShell>
    );
  }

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

  const subtitle = meeting.canSeeDetails
    ? `${joinMeetingDisplayTitle(meeting)} · ${meeting.durationMinutes} minutes`
    : "Your name is shown to everyone in the meeting.";

  return (
    <JoinShell
      footer={
        <Link
          className="text-sm font-medium text-foreground hover:text-primary"
          href={`/login?next=${encodeURIComponent(`/join?meeting=${meeting.slug}`)}`}
        >
          Sign in with your work account instead
        </Link>
      }
    >
      <GuestNameForm
        initialName={initialName}
        inviteToken={inviteToken}
        meetingSlug={meeting.slug}
        meetingSubtitle={subtitle}
      />
    </JoinShell>
  );
}
