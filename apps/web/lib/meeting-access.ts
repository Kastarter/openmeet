import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";

export type MeetingViewer = Pick<CurrentUser, "email" | "id" | "organizationId">;

/**
 * A link permits joining a call without an invitation. A workspace session
 * stays in its team, while a guest can only use the exact slug it joined.
 * This predicate never grants access to the private meeting record.
 */
export function callScopeWhere(
  user: Pick<CurrentUser, "organizationId" | "invitedMeetingSlug" | "sessionScope">,
  slug: string,
): Prisma.MeetingWhereInput {
  if (user.sessionScope === "invite" && slug && user.invitedMeetingSlug === slug) return { slug };
  if (user.sessionScope === "full" && user.organizationId) return { organizationId: user.organizationId, slug };
  return { id: { in: [] } };
}

/** An authenticated room id still needs the caller's session boundary.
 * This does not by itself grant participant, chat or file access. */
export function meetingSessionWhere(
  user: Pick<CurrentUser, "organizationId" | "invitedMeetingSlug" | "sessionScope">,
): Prisma.MeetingWhereInput {
  if (user.sessionScope === "full" && user.organizationId) return { organizationId: user.organizationId };
  if (user.sessionScope === "invite" && user.invitedMeetingSlug) return { slug: user.invitedMeetingSlug };
  return { id: { in: [] } };
}

/** Private in-room tools also support a signed, still-active email invitation.
 * Link guests never inherit these rights from possession of a room slug. */
export function participantMeetingByIdWhere(
  user: CurrentUser,
  meetingId: string,
): Prisma.MeetingWhereInput {
  if (user.sessionScope === "full") return visibleMeetingByIdWhere(user, meetingId);
  const { invitedMeetingInviteId, invitedMeetingSlug } = user;
  if (user.guest || !invitedMeetingInviteId || !invitedMeetingSlug) return { id: { in: [] } };
  return {
    id: meetingId,
    slug: invitedMeetingSlug,
    invites: {
      some: {
        email: { equals: user.email.trim().toLowerCase(), mode: "insensitive" },
        id: invitedMeetingInviteId,
        status: "invited",
      },
    },
  };
}

export function visibleMeetingWhereForUser(
  user: MeetingViewer,
): Prisma.MeetingWhereInput {
  if (!user.organizationId) return { id: { in: [] } };
  return {
    organizationId: user.organizationId,
    OR: [
      { organizerId: user.id },
      {
        invites: {
          some: {
            email: user.email,
            status: "invited",
          },
        },
      },
    ],
  };
}

export function visibleMeetingByIdWhere(
  user: MeetingViewer,
  meetingId: string,
): Prisma.MeetingWhereInput {
  return {
    AND: [{ id: meetingId }, visibleMeetingWhereForUser(user)],
  };
}

export function visibleMeetingBySlugWhere(
  user: MeetingViewer,
  slug: string,
): Prisma.MeetingWhereInput {
  return {
    AND: [{ slug }, visibleMeetingWhereForUser(user)],
  };
}

export function respondableMeetingByIdWhere(
  user: Pick<
    CurrentUser,
    | "email"
    | "id"
    | "organizationId"
    | "invitedMeetingInviteId"
    | "invitedMeetingSlug"
    | "sessionScope"
  >,
  meetingId: string,
): Prisma.MeetingWhereInput {
  if (user.sessionScope === "invite") {
    if (!user.invitedMeetingInviteId || !user.invitedMeetingSlug) {
      return {
        AND: [{ id: meetingId }, { id: { in: [] } }],
      };
    }

    return {
      AND: [
        { id: meetingId },
        { slug: user.invitedMeetingSlug },
        {
          invites: {
            some: { id: user.invitedMeetingInviteId, status: "invited" },
          },
        },
      ],
    };
  }

  if (!user.organizationId) return { id: { in: [] } };
  return {
    organizationId: user.organizationId,
    AND: [
      { id: meetingId },
      {
        OR: [
          { organizerId: user.id },
          {
            invites: {
              some: {
                email: {
                  equals: user.email.trim().toLowerCase(),
                  mode: "insensitive",
                },
              },
            },
          },
        ],
      },
    ],
  };
}
