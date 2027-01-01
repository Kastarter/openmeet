import { isMultiTenant } from "@/lib/identity-config";
import type { Metadata } from "next";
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
import { GuestConsentForm } from "./guest-consent-form";

export const metadata: Metadata = {
  title: "Before you join | OpenMeet",
};

interface GuestConsentPageProps {
  searchParams: Promise<{
    invite?: string | string[];
    meeting?: string | string[];
    name?: string | string[];
  }>;
}

export default async function GuestConsentPage({
  searchParams,
}: GuestConsentPageProps) {
  const params = await searchParams;
  const reference = normalizeJoinReference(firstSearchParam(params.meeting));
  const inviteToken = firstSearchParam(params.invite)?.trim() || null;
  const name = firstSearchParam(params.name)?.trim().slice(0, 80) ?? "";

  if (!reference) {
    redirect("/join/meeting-id");
  }

  if (name.length < 2) {
    redirect(
      `/join/guest/name${guestFunnelQuery({
        invite: inviteToken,
        meeting: reference,
      })}`,
    );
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

  // In production a guest needs either the shared team access code or a valid
  // emailed invite token; lib/auth owns that rule and this screen only collects
  // the input it will need.
  const invitePreauthorized = Boolean(inviteToken && meeting.isInvited);
  const requiresAccessCode =
    !isMultiTenant() && process.env.NODE_ENV === "production" && !invitePreauthorized;

  return (
    <JoinShell>
      <GuestConsentForm
        aiNotesEnabled={meeting.aiNotesEnabled}
        inviteToken={inviteToken}
        meetingSlug={meeting.slug}
        meetingSubtitle={
          meeting.canSeeDetails
            ? `${joinMeetingDisplayTitle(meeting)} · ${meeting.durationMinutes} minutes`
            : "Confirm before you enter the meeting."
        }
        name={name}
        recordingEnabled={meeting.recordingEnabled}
        requiresAccessCode={requiresAccessCode}
      />
    </JoinShell>
  );
}
