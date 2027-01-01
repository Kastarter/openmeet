import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { callScopeWhere } from "@/lib/meeting-access";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";
import { prisma } from "@/lib/prisma";

import { decideSpaceRole } from "./policy";
import type { SpaceRole } from "./shared";

export interface SpaceAccess {
  meeting: { id: string; organizationId: string; organizerId: string; slug: string; title: string };
  role: SpaceRole;
  user: CurrentUser;
}

/**
 * The viewer's role in a meeting's Space, or null (callers answer 404). The
 * slug is required: `/m/[slug]` is the bearer capability for people who are
 * not organizer or invitee, exactly as for the call.
 */
export async function resolveSpaceAccess(
  user: CurrentUser,
  meetingId: string,
  slug: string,
): Promise<SpaceAccess | null> {
  if (!meetingId || meetingId.length > 200 || !slug || slug.length > 200) return null;

  const meeting = await prisma.meeting.findFirst({
    select: {
      id: true,
      invites: {
        select: { id: true },
        take: 1,
        where: rsvpMeetingInviteWhereForUser(user, { id: meetingId, slug }),
      },
      organizationId: true,
      organizerId: true,
      slug: true,
      title: true,
    },
    where: { id: meetingId, ...callScopeWhere(user, slug) },
  });
  if (!meeting) return null;

  const sessionScope = user.sessionScope === "invite" ? "invite" : "full";
  const organizer = user.sessionScope === "full" && meeting.organizerId === user.id;
  const invitee = meeting.invites.length > 0;
  const scopeMatches = sessionScope === "full" ? true : user.invitedMeetingSlug === meeting.slug;
  // The call check is a database round trip; skip it when the answer cannot change the role.
  const needsCallCheck = !(organizer && sessionScope === "full") && !(invitee && sessionScope === "full");
  const callAccess = needsCallCheck && scopeMatches
    ? (await resolveMeetingCallAccess(user, meeting.id, meeting.slug)).ok
    : false;

  const role = decideSpaceRole({
    callAccess,
    guest: user.guest === true,
    invitee,
    organizer,
    scopeMatches,
    sessionScope,
  });
  if (!role) return null;

  return {
    meeting: { id: meeting.id, organizationId: meeting.organizationId, organizerId: meeting.organizerId, slug: meeting.slug, title: meeting.title },
    role,
    user,
  };
}
