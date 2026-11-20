import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";

export function visibleMeetingWhereForUser(
  user: Pick<CurrentUser, "email" | "id">,
): Prisma.MeetingWhereInput {
  return {
    OR: [
      { organizerId: user.id },
      {
        invites: {
          some: {
            email: user.email,
          },
        },
      },
    ],
  };
}

export function visibleMeetingByIdWhere(
  user: Pick<CurrentUser, "email" | "id">,
  meetingId: string,
): Prisma.MeetingWhereInput {
  return {
    AND: [{ id: meetingId }, visibleMeetingWhereForUser(user)],
  };
}

export function visibleMeetingBySlugWhere(
  user: Pick<CurrentUser, "email" | "id">,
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
            some: { id: user.invitedMeetingInviteId },
          },
        },
      ],
    };
  }

  return {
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
