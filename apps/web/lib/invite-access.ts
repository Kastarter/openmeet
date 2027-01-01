import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface InvitedMeetingAccess {
  email: string;
  inviteId: string;
  meetingSlug: string;
}

/**
 * Extract the `?invite=<token>` value from a safe next-path like
 * `/m/<slug>?invite=<token>`. Returns null when absent or malformed.
 */
export function inviteTokenFromNext(nextPath: string): string | null {
  if (!nextPath || !nextPath.startsWith("/")) {
    return null;
  }

  const queryIndex = nextPath.indexOf("?");

  if (queryIndex === -1) {
    return null;
  }

  const params = new URLSearchParams(nextPath.slice(queryIndex + 1));
  const token = params.get("invite")?.trim();

  return token ? token : null;
}

/**
 * Resolve one emailed invite capability to its exact invite and meeting. The raw
 * token is used only for this lookup and is never copied into the session.
 */
export async function invitedMeetingAccessForNext(
  nextPath: string,
): Promise<InvitedMeetingAccess | null> {
  const token = inviteTokenFromNext(nextPath);

  if (!token) {
    return null;
  }

  // The path must be a meeting room, and the token must belong to an invite for
  // THAT exact meeting — so a token can only waive the code for its own link.
  const slugMatch = nextPath.match(/^\/m\/([^/?]+)/);

  if (!slugMatch) {
    return null;
  }

  let slug: string;
  try {
    slug = decodeURIComponent(slugMatch[1]);
  } catch {
    return null;
  }

  const invite = await prisma.meetingInvite.findFirst({
    select: {
      email: true,
      id: true,
      meeting: {
        select: { slug: true },
      },
    },
    where: {
      token,
      status: "invited",
      meeting: { slug, cancelledAt: null },
    },
  });

  return invite
    ? { email: invite.email.trim().toLowerCase(), inviteId: invite.id, meetingSlug: invite.meeting.slug }
    : null;
}

/**
 * Return the room slug for existing callers. New invite-scoped mutation paths
 * should use invitedMeetingAccessForNext so they can bind to one exact invite.
 */
export async function invitedMeetingSlugForNext(
  nextPath: string,
): Promise<string | null> {
  return (await invitedMeetingAccessForNext(nextPath))?.meetingSlug ?? null;
}

export async function hasValidInviteForNext(nextPath: string): Promise<boolean> {
  return (await invitedMeetingAccessForNext(nextPath)) !== null;
}

export function rsvpMeetingInviteWhereForUser(
  user: Pick<
    CurrentUser,
    | "email"
    | "invitedMeetingInviteId"
    | "invitedMeetingSlug"
    | "sessionScope"
  >,
  meeting: { id?: string; slug: string },
): Prisma.MeetingInviteWhereInput {
  const meetingWhere = {
    status: "invited",
    ...(meeting.id ? { meetingId: meeting.id } : {}),
    meeting: { slug: meeting.slug },
  };

  if (user.sessionScope === "invite") {
    if (
      !user.invitedMeetingInviteId
      || !user.invitedMeetingSlug
      || user.invitedMeetingSlug !== meeting.slug
    ) {
      return { id: { in: [] } };
    }

    return {
      ...meetingWhere,
      id: user.invitedMeetingInviteId,
    };
  }

  return {
    ...meetingWhere,
    email: {
      equals: user.email.trim().toLowerCase(),
      mode: "insensitive",
    },
  };
}
