import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card } from "@openmeet/ui";
import { AuthLinkButton } from "@/components/connect/auth-link-button";
import { Clock, UserRound, Video } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";

import { JoinShell } from "../join-shell";
import { JoinClosedCard, JoinMeetingNotFoundCard } from "../join-state-card";
import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "../meeting-lookup";
import { firstSearchParam, guestFunnelQuery } from "./guest-links";

export const metadata: Metadata = {
  title: "Join as guest | OpenMeet",
};

interface GuestEntryPageProps {
  searchParams: Promise<{
    invite?: string | string[];
    meeting?: string | string[];
    next?: string | string[];
  }>;
}

/**
 * Sign-in pages link here with `?next=/m/<slug>` (and maybe `?invite=`), not
 * `?meeting=`. Without this the guest landed on "Enter a meeting ID" and had
 * to paste the link they had just opened.
 */
function meetingFromNext(next: string | undefined) {
  if (!next?.startsWith("/m/")) return { invite: null, meeting: null };
  const url = new URL(next, "http://openmeet.local");
  const slug = url.pathname.match(/^\/m\/([^/]+)\/?$/)?.[1];
  return {
    invite: url.searchParams.get("invite")?.trim() || null,
    meeting: slug ? decodeURIComponent(slug) : null,
  };
}

const firstValue = firstSearchParam;

export default async function JoinAsGuestPage({
  searchParams,
}: GuestEntryPageProps) {
  const params = await searchParams;
  const fromNext = meetingFromNext(firstValue(params.next));
  const reference = normalizeJoinReference(firstValue(params.meeting) ?? fromNext.meeting);
  const inviteToken = firstValue(params.invite)?.trim() || fromNext.invite;

  if (!reference) {
    redirect("/join/meeting-id");
  }

  // A session already exists: the guest funnel has nothing left to do.
  if (await getCurrentUser()) {
    redirect(
      `/join${guestFunnelQuery({ invite: inviteToken, meeting: reference })}`,
    );
  }

  const meeting = await resolveJoinMeeting({
    inviteToken,
    reference,
  });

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

  const scheduled = meeting.scheduledAt ? new Date(meeting.scheduledAt) : null;
  const nextQuery = guestFunnelQuery({
    invite: inviteToken,
    meeting: meeting.slug,
  });

  return (
    <JoinShell
      footer={
        <p className="max-w-md text-center text-sm text-secondary-foreground">
          Guests join without an OpenMeet account. Your name is shown to everyone in
          the meeting.
        </p>
      }
    >
      <Card className="w-full max-w-md">
        <Card.Header>
          <Card.Title className="text-xl font-semibold tracking-tight">
            {meeting.canSeeDetails
              ? joinMeetingDisplayTitle(meeting)
              : "You've been invited to a meeting"}
          </Card.Title>
          <Card.Description>
            {meeting.canSeeDetails
              ? "You've been invited to join this meeting."
              : "Sign in or continue as a guest to see the meeting details."}
          </Card.Description>
        </Card.Header>
        <Card.Content className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            {meeting.organizerName ? (
              <div className="flex items-center gap-2.5 text-sm text-secondary-foreground">
                <UserRound className="size-4 shrink-0" />
                Hosted by {meeting.organizerName}
              </div>
            ) : null}
            <div className="flex items-center gap-2.5 text-sm text-secondary-foreground">
              <Clock className="size-4 shrink-0" />
              {scheduled
                ? `${new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeStyle: "short",
                    timeZone: "UTC",
                  }).format(scheduled)} UTC`
                : "Available now"}
              {" · "}
              {meeting.durationMinutes} minutes
            </div>
            <div className="flex items-center gap-2.5 text-sm text-secondary-foreground">
              <Video className="size-4 shrink-0" />
              {meeting.lobbyEnabled
                ? "The host admits guests from a waiting room."
                : "You can join as soon as you are ready."}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <AuthLinkButton
              appearance="solid"
              href={`/join/guest/name${nextQuery}`}
              size="lg"
              startIcon={<UserRound />}
              variant="primary"
            >
              Join as guest
            </AuthLinkButton>
            <AuthLinkButton
              appearance="outline"
              href={`/login?next=${encodeURIComponent(
                `/join?meeting=${meeting.slug}`,
              )}`}
              size="lg"
              variant="secondary"
            >
              Sign in instead
            </AuthLinkButton>
          </div>
        </Card.Content>
      </Card>
    </JoinShell>
  );
}
