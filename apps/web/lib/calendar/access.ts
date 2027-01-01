import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { calendarForbidden, calendarNotFound } from "@/lib/calendar/errors";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";
import { activeMembership } from "@/lib/workspaces/membership";

type MembershipClient = Pick<Prisma.TransactionClient, "membership">;

/** Availability-only calendar entries may appear in the feed, but never
 * authorize details or search snippets. Series exceptions inherit this ACL. */
export function calendarDetailsWhere(viewer: { id: string; email: string }): Prisma.CalendarEventWhereInput {
  return {
    OR: [
      { ownerId: viewer.id },
      { visibility: "org_details" },
      { acl: { some: { userId: viewer.id } } },
      { attendees: { some: { OR: [{ userId: viewer.id }, { email: viewer.email.trim().toLowerCase() }] } } },
    ],
  };
}

export async function requireCalendarMembership(
  userId: string,
  organizationId: string,
  client: MembershipClient = prisma,
) {
  const membership = await activeMembership({ id: userId, organizationId }, client);

  if (!membership) {
    throw calendarForbidden("Calendar access requires an organization membership.");
  }

  return membership;
}

export async function getCalendarDirectory(
  viewerUserId: string,
  organizationId: string,
): Promise<CalendarDirectoryUser[]> {
  const membership = await requireCalendarMembership(
    viewerUserId,
    organizationId,
  );
  const memberships = await prisma.membership.findMany({
    orderBy: [{ user: { name: "asc" } }, { user: { email: "asc" } }],
    select: {
      user: {
        select: { email: true, id: true, name: true },
      },
    },
    where: {
      organizationId: membership.organizationId,
      deactivatedAt: null,
      user: {
        deactivatedAt: null,
        email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      },
    },
  });

  return memberships.map(({ user }) => user);
}

export async function requireEditableCalendarEvent(
  transaction: Prisma.TransactionClient,
  eventId: string,
  viewerUserId: string,
  organizationId: string,
) {
  const membership = await requireCalendarMembership(
    viewerUserId,
    organizationId,
    transaction,
  );
  const requestedEvent = await transaction.calendarEvent.findFirst({
    select: { id: true, recurrenceParentId: true },
    where: {
      id: eventId,
      organizationId: membership.organizationId,
    },
  });

  if (!requestedEvent) {
    throw calendarNotFound();
  }

  const event = await transaction.calendarEvent.findFirst({
    include: {
      acl: {
        select: { permission: true, userId: true },
        where: { userId: viewerUserId },
      },
      attendees: {
        orderBy: { email: "asc" },
      },
      meeting: {
        include: {
          invites: { orderBy: { email: "asc" } },
          organizer: { select: { email: true } },
        },
      },
    },
    where: {
      id: requestedEvent.recurrenceParentId ?? requestedEvent.id,
      organizationId: membership.organizationId,
    },
  });

  if (!event) {
    throw calendarNotFound();
  }

  const editable =
    event.ownerId === viewerUserId ||
    event.acl.some((share) => share.permission === "edit");

  if (!editable) {
    throw calendarForbidden("Only the owner or an editor can change this event.");
  }

  return { event, membership };
}
