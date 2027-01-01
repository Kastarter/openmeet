import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { GUEST_EMAIL_SUFFIX } from "@/lib/guest-identity";
import { enqueueMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { enforceRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";

export class MeetingInviteNotFoundError extends Error {
  constructor() {
    super("Meeting not found.");
    this.name = "MeetingInviteNotFoundError";
  }
}

export class MeetingInviteClosedError extends Error {
  constructor() {
    super("This meeting is no longer live.");
    this.name = "MeetingInviteClosedError";
  }
}

export class MeetingInviteOrganizationRequiredError extends Error {
  constructor() {
    super("An active organization membership is required.");
    this.name = "MeetingInviteOrganizationRequiredError";
  }
}

export class MeetingInviteColleagueNotFoundError extends Error {
  constructor() {
    super("That colleague is unavailable.");
    this.name = "MeetingInviteColleagueNotFoundError";
  }
}

export async function inviteOrganizationColleagueToLiveMeeting(
  transaction: Prisma.TransactionClient,
  input: {
    actorId: string;
    organizationId: string;
    colleagueId: string;
    meetingId: string;
  },
) {
  const meeting = await transaction.meeting.findFirst({
    select: {
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      editVersion: true,
      endedAt: true,
      id: true,
      lastActiveAt: true,
      organizerId: true,
      scheduledAt: true,
      slug: true,
      title: true,
    },
    where: {
      id: input.meetingId,
      organizationId: input.organizationId,
      organizerId: input.actorId,
    },
  });

  if (!meeting) {
    throw new MeetingInviteNotFoundError();
  }

  if (getMeetingLifecycleStatus(meeting) !== "live") {
    throw new MeetingInviteClosedError();
  }

  const actorMembership = await transaction.membership.findFirst({
    select: { organizationId: true },
    where: { deactivatedAt: null, organizationId: input.organizationId, userId: input.actorId },
  });

  if (!actorMembership) {
    throw new MeetingInviteOrganizationRequiredError();
  }

  const invitee = await transaction.user.findFirst({
    select: { email: true, id: true, name: true },
    where: {
      deactivatedAt: null,
      email: { not: { endsWith: GUEST_EMAIL_SUFFIX } },
      id: { equals: input.colleagueId, not: input.actorId },
      memberships: {
        some: { deactivatedAt: null, organizationId: actorMembership.organizationId },
      },
    },
  });

  if (!invitee) {
    throw new MeetingInviteColleagueNotFoundError();
  }

  const createdInvite = await transaction.meetingInvite.createMany({
    data: {
      email: invitee.email,
      meetingId: meeting.id,
      name: invitee.name,
      optionality: "required",
      token: randomUUID(),
    },
    skipDuplicates: true,
  });

  if (createdInvite.count === 0) {
    return {
      created: false,
      invitee,
      meeting: {
        id: meeting.id,
        slug: meeting.slug,
        title: meeting.title,
      },
    };
  }

  await enforceRateLimit({
    ...RATE_LIMIT_POLICIES.invites,
    client: transaction,
    cost: 1,
    userId: input.actorId,
  });

  await enqueueMeetingEmailOutboxJobs(transaction, {
    kind: "invite",
    meetingEditVersion: meeting.editVersion ?? 0,
    meetingId: meeting.id,
    recipientEmails: [invitee.email],
  });
  await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);

  return {
    created: true,
    invitee,
    meeting: {
      id: meeting.id,
      slug: meeting.slug,
      title: meeting.title,
    },
  };
}
