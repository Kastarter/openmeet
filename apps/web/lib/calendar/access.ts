import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { calendarForbidden, calendarNotFound } from "@/lib/calendar/errors";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";

type MembershipClient = Pick<Prisma.TransactionClient, "membership">;

export async function getCalendarMembership(
  userId: string,
  client: MembershipClient = prisma,
  organizationId?: string,
) {
  return client.membership.findFirst({
    orderBy: { createdAt: "asc" },
    select: {
      organization: {
        select: { id: true, name: true, slug: true },
      },
      organizationId: true,
      role: true,
      userId: true,
    },
    where: {
      ...(organizationId ? { organizationId } : {}),
      userId,
    },
  });
}

export async function requireCalendarMembership(
  userId: string,
  client: MembershipClient = prisma,
  organizationId?: string,
) {
  const membership = await getCalendarMembership(userId, client, organizationId);

  if (!membership) {
    throw calendarForbidden("Calendar access requires an organization membership.");
  }

  return membership;
}

export async function getCalendarDirectory(
  viewerUserId: string,
  organizationId?: string,
): Promise<CalendarDirectoryUser[]> {
  const membership = await requireCalendarMembership(
    viewerUserId,
    prisma,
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
      user: {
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
  organizationId?: string,
) {
  const membership = await requireCalendarMembership(
    viewerUserId,
    transaction,
    organizationId,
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
