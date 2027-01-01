import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { AttendeeOptionality, MeetingType } from "@/lib/calendar/types";
import { resolveDefaultNotesTemplateIdentifier } from "@/lib/ai/templates.server";
import { normalizeMeetingAgenda } from "@/lib/meeting-agenda";
import {
  assertOrganizerCanInviteAttendees,
  planMeetingCreationEmailRecipients,
} from "@/lib/invite-ux";
import { enqueueMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import { createUniqueMeetingSlug } from "@/lib/meeting-slugs";
import { enforceRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";
import { projectMeetingSearchDocumentBestEffort } from "@/lib/search/projection";

export const DEFAULT_MEETING_DURATION_MINUTES = 30;

export const MEETING_MUTATION_TRANSACTION_OPTIONS = {
  maxWait: 5_000,
  timeout: 30_000,
} as const;

export interface MeetingParticipant {
  email: string;
  isCoHost?: boolean;
  name?: string;
  optionality?: AttendeeOptionality;
}

export async function prepareMeetingCreation({
  defaultNotesTemplate,
  organizerId,
  slugBase,
}: {
  defaultNotesTemplate: string;
  organizerId: string;
  slugBase?: string;
}) {
  const [notesTemplate, slug] = await Promise.all([
    resolveDefaultNotesTemplateIdentifier(defaultNotesTemplate, organizerId),
    createUniqueMeetingSlug(slugBase),
  ]);

  return { notesTemplate, slug };
}

export async function createMeetingWithInvites(
  transaction: Prisma.TransactionClient,
  {
    agenda,
    durationMinutes,
    meetingType,
    notesTemplate,
    organizationId,
    organizerId,
    participants,
    scheduledAt,
    scheduledTimeZone,
    slug,
    title,
  }: {
    agenda: string | null;
    durationMinutes: number;
    meetingType?: MeetingType;
    notesTemplate: string;
    organizationId: string;
    organizerId: string;
    participants: MeetingParticipant[];
    scheduledAt: Date | null;
    scheduledTimeZone: string | null;
    slug: string;
    title: string;
  },
) {
  const normalizedAgenda = normalizeMeetingAgenda(agenda);
  const organizer = await transaction.user.findUniqueOrThrow({
    select: { email: true },
    where: {
      id: organizerId,
      deactivatedAt: null,
      memberships: { some: { deactivatedAt: null, organizationId } },
    },
  });
  assertOrganizerCanInviteAttendees(organizer.email, participants.length);
  const emailPlan = planMeetingCreationEmailRecipients(
    organizer.email,
    participants.map((participant) => participant.email),
  );
  const participantsByEmail = new Map(
    participants.map((participant) => [
      participant.email.trim().toLowerCase(),
      participant,
    ]),
  );
  const inviteParticipants = emailPlan.inviteRecipientEmails.map(
    (email) => participantsByEmail.get(email)!,
  );

  await enforceRateLimit({
    ...RATE_LIMIT_POLICIES.meetingCreation,
    client: transaction,
    userId: organizerId,
  });

  if (inviteParticipants.length > 0) {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.invites,
      client: transaction,
      cost: inviteParticipants.length,
      userId: organizerId,
    });
  }

  const meeting = await transaction.meeting.create({
    include: { invites: true },
    data: {
      agenda: normalizedAgenda,
      durationMinutes,
      invites: {
        create: inviteParticipants.map((participant) => ({
          email: participant.email,
          isCoHost: participant.isCoHost ?? false,
          name: participant.name,
          optionality: participant.optionality ?? "required",
          token: randomUUID(),
        })),
      },
      ...(meetingType ? { meetingType } : {}),
      notesTemplate,
      organizationId,
      organizerId,
      scheduledAt,
      scheduledTimeZone,
      slug,
      title,
    },
  });

  await enqueueMeetingEmailOutboxJobs(transaction, {
    kind: "invite",
    meetingEditVersion: meeting.editVersion ?? 0,
    meetingId: meeting.id,
    recipientEmails: meeting.invites.map((invite) => invite.email),
  });
  if (scheduledAt) {
    await enqueueMeetingEmailOutboxJobs(transaction, {
      kind: "meeting_confirmation",
      meetingEditVersion: meeting.editVersion ?? 0,
      meetingId: meeting.id,
      recipientEmails: emailPlan.confirmationRecipientEmails,
    });
  }
  await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);

  return meeting;
}
