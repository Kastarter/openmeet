import { otherTeamPrompt } from "@/app/join/other-team";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { JoinShell } from "@/app/join/join-shell";
import {
  JoinClosedCard,
  JoinMeetingNotFoundCard,
} from "@/app/join/join-state-card";
import {
  isJoinMeetingClosed,
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "@/app/join/meeting-lookup";

export const metadata: Metadata = {
  // A short link is a bearer capability; never put the meeting name in metadata.
  title: "Join a meeting | OpenMeet",
};

interface ShortLinkPageProps {
  params: Promise<{ linkId: string }>;
  searchParams: Promise<{ invite?: string | string[] }>;
}

/**
 * Resolves Meeting.shortLinkId server-side, then hands off to the join funnel.
 * There is no client-side "looking up your meeting" spinner because the lookup
 * is a single database read on the server.
 */
export default async function JoinByShortLinkPage({
  params,
  searchParams,
}: ShortLinkPageProps) {
  const [{ linkId }, query] = await Promise.all([params, searchParams]);
  const reference = normalizeJoinReference(linkId);
  const inviteToken =
    (Array.isArray(query.invite) ? query.invite[0] : query.invite)?.trim() || null;

  if (!reference) {
    return (
      <JoinShell>
        <JoinMeetingNotFoundCard />
      </JoinShell>
    );
  }

  const user = await getCurrentUser();
  const meeting = await resolveJoinMeeting({ inviteToken, reference, user });

  if (!meeting) {
    const prompt = await otherTeamPrompt(user, reference, inviteToken);
    if (prompt) return prompt;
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

  const destination = new URLSearchParams({ meeting: meeting.slug });
  if (inviteToken) {
    destination.set("invite", inviteToken);
  }

  // /join owns the signed-in vs guest decision, so the short link only has to
  // resolve the meeting.
  redirect(`/join?${destination.toString()}`);
}
