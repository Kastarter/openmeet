import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { serializeActionItem } from "@/lib/action-items";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";

/**
 * Loads the participant-visible notes bundle for one meeting. Rough notes stay
 * private to the requesting employee; shared AI notes, transcript, and action
 * items use the same organizer/invite ACL as the portal notes page.
 */
export async function getMeetingNotesForUser(
  user: Pick<CurrentUser, "email" | "id" | "organizationId">,
  meetingId: string,
) {
  const meeting = await prisma.meeting.findFirst({
    select: {
      actionItems: {
        orderBy: [{ done: "asc" }, { updatedAt: "desc" }],
        where: { dismissedAt: null },
      },
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      enhancedNotes: {
        select: {
          actionItems: true,
          contentMd: true,
          editedAt: true,
          error: true,
          language: true,
          provider: true,
          status: true,
          summaryMd: true,
          template: true,
          updatedAt: true,
          version: true,
        },
      },
      id: true,
      invites: {
        orderBy: { email: "asc" },
        select: { email: true, name: true, status: true },
      },
      notes: {
        orderBy: { updatedAt: "desc" },
        select: { contentMd: true, updatedAt: true },
        take: 1,
        where: { userId: user.id },
      },
      organizer: { select: { email: true, id: true, name: true } },
      scheduledAt: true,
      scheduledTimeZone: true,
      slug: true,
      title: true,
      transcript: {
        select: {
          createdAt: true,
          provider: true,
          revision: true,
          segments: true,
          text: true,
          updatedAt: true,
        },
      },
    },
    where: visibleMeetingByIdWhere(user, meetingId),
  });

  if (!meeting) {
    return null;
  }

  const roughNote = meeting.notes[0] ?? null;

  return {
    actionItems: meeting.actionItems.map(serializeActionItem),
    aiNotes: meeting.enhancedNotes
      ? {
          actionItems: meeting.enhancedNotes.actionItems,
          contentMd: meeting.enhancedNotes.contentMd,
          editedAt: meeting.enhancedNotes.editedAt?.toISOString() ?? null,
          error: meeting.enhancedNotes.error,
          language: meeting.enhancedNotes.language,
          provider: meeting.enhancedNotes.provider,
          status: meeting.enhancedNotes.status,
          summaryMd: meeting.enhancedNotes.summaryMd,
          template: meeting.enhancedNotes.template,
          updatedAt: meeting.enhancedNotes.updatedAt.toISOString(),
          version: meeting.enhancedNotes.version,
        }
      : null,
    meeting: {
      cancelledAt: meeting.cancelledAt?.toISOString() ?? null,
      createdAt: meeting.createdAt.toISOString(),
      durationMinutes: meeting.durationMinutes,
      id: meeting.id,
      invites: meeting.invites,
      organizer: meeting.organizer,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      scheduledTimeZone: meeting.scheduledTimeZone,
      slug: meeting.slug,
      title: meeting.title,
    },
    roughNote: roughNote
      ? {
          contentMd: roughNote.contentMd,
          updatedAt: roughNote.updatedAt.toISOString(),
        }
      : null,
    transcript: meeting.transcript
      ? {
          createdAt: meeting.transcript.createdAt.toISOString(),
          provider: meeting.transcript.provider,
          revision: meeting.transcript.revision,
          segments: meeting.transcript.segments,
          text: meeting.transcript.text,
          updatedAt: meeting.transcript.updatedAt.toISOString(),
        }
      : null,
  };
}
