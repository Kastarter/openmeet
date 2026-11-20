import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import {
  splitMeetingLifecycleGroups,
} from "@/lib/meeting-lifecycle.mjs";
import type { MeetingRsvpStatus } from "@/lib/meeting-rsvp";
import { prisma } from "@/lib/prisma";

export interface MeetingInviteSummary {
  email: string;
  id: string;
  isCoHost: boolean;
  name: string | null;
  optionality: "optional" | "required";
  respondedAt: string | null;
  rsvpStatus: MeetingRsvpStatus | null;
  status: string;
}

export interface MeetingSummary {
  agenda: string | null;
  aiActionItemCount: number;
  aiNotesUpdatedAt: string | null;
  aiNotesStatus: string | null;
  aiSummaryMd: string;
  canManageAiNotes: boolean;
  canManageMeeting: boolean;
  cancelledAt: string | null;
  createdAt: string;
  directRsvpEnabled: boolean;
  durationMinutes: number;
  endedAt: string | null;
  id: string;
  invites: MeetingInviteSummary[];
  lastActiveAt: string | null;
  meetingType: "regular" | "webinar";
  recordingCount: number;
  scheduledAt: string | null;
  scheduledTimeZone: string | null;
  slug: string;
  title: string;
  transcriptCreatedAt: string | null;
  version: number;
}

export interface ScheduledMeetingConfirmation {
  agenda: string | null;
  cancelledAt: string | null;
  createdAt: string;
  durationMinutes: number;
  id: string;
  invites: MeetingInviteSummary[];
  meetingType: "regular" | "webinar";
  scheduledAt: string;
  scheduledTimeZone: string | null;
  slug: string;
  title: string;
  version: number;
}

export interface MeetingSummaryGroups {
  allMeetings: MeetingSummary[];
  generatedAt: string;
  liveMeetings: MeetingSummary[];
  pastMeetings: MeetingSummary[];
  upcomingMeetings: MeetingSummary[];
}

export interface NotesMeetingSummary {
  aiActionItemCount: number;
  aiNotesStatus: string | null;
  aiNotesUpdatedAt: string | null;
  aiSummaryMd: string;
  createdAt: string;
  durationMinutes: number;
  id: string;
  latestRoughNoteUpdatedAt: string | null;
  organizerName: string | null;
  recordingCount: number;
  roughNoteCount: number;
  scheduledAt: string | null;
  slug: string;
  title: string;
  transcriptCreatedAt: string | null;
}

export interface LatestReadyNotesSummary {
  actionItemCount: number;
  actionItems: LatestReadyNotesActionItem[];
  createdAt: string;
  id: string;
  scheduledAt: string | null;
  slug: string;
  summaryMd: string;
  title: string;
  updatedAt: string;
}

export interface LatestReadyNotesActionItem {
  due?: string;
  item: string;
  owner?: string;
}

export function splitMeetingSummaries(
  summaries: MeetingSummary[],
  now = new Date(),
): MeetingSummaryGroups {
  const { liveMeetings, pastMeetings, upcomingMeetings } =
    splitMeetingLifecycleGroups(summaries, now);

  return {
    allMeetings: [
      ...liveMeetings.filter((meeting) => meeting.scheduledAt === null),
      ...upcomingMeetings,
      ...pastMeetings,
    ],
    generatedAt: now.toISOString(),
    liveMeetings,
    pastMeetings,
    upcomingMeetings,
  };
}

function normalizeActionItems(value: unknown): LatestReadyNotesActionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const record = item as Record<string, unknown>;
      const action = typeof record.item === "string" ? record.item.trim() : "";

      if (!action) {
        return null;
      }

      const owner = typeof record.owner === "string" ? record.owner.trim() : "";
      const due = typeof record.due === "string" ? record.due.trim() : "";

      return {
        item: action,
        ...(owner ? { owner } : {}),
        ...(due ? { due } : {}),
      };
    })
    .filter((item): item is LatestReadyNotesActionItem => item !== null);
}

function countActionItems(value: unknown) {
  return normalizeActionItems(value).length;
}

async function getVisibleMeetingWhere(
  userId: string,
): Promise<Prisma.MeetingWhereInput> {
  const user = await prisma.user.findUnique({
    select: { email: true },
    where: { id: userId },
  });

  if (!user) {
    return { organizerId: userId };
  }

  return {
    OR: [
      { organizerId: userId },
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

export async function getScheduledMeetingConfirmationForUser(
  userId: string,
  slug: string,
): Promise<ScheduledMeetingConfirmation | null> {
  const meeting = await prisma.meeting.findFirst({
    include: {
      invites: {
        orderBy: { email: "asc" },
        select: {
          email: true,
          id: true,
          isCoHost: true,
          name: true,
          optionality: true,
          respondedAt: true,
          rsvpStatus: true,
          status: true,
        },
      },
    },
    where: {
      cancelledAt: null,
      organizerId: userId,
      scheduledAt: {
        not: null,
      },
      slug,
    },
  });

  if (!meeting?.scheduledAt) {
    return null;
  }

  return {
    agenda: meeting.agenda,
    cancelledAt: meeting.cancelledAt?.toISOString() ?? null,
    createdAt: meeting.createdAt.toISOString(),
    durationMinutes: meeting.durationMinutes,
    id: meeting.id,
    invites: meeting.invites.map((invite) => ({
      email: invite.email,
      id: invite.id,
      isCoHost: invite.isCoHost,
      name: invite.name,
      optionality: invite.optionality,
      respondedAt: invite.respondedAt?.toISOString() ?? null,
      rsvpStatus: invite.rsvpStatus,
      status: invite.status,
    })),
    meetingType: meeting.meetingType,
    scheduledAt: meeting.scheduledAt.toISOString(),
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
    version: meeting.editVersion ?? 0,
  };
}

export async function getMeetingSummariesForUser(
  userId: string,
): Promise<MeetingSummaryGroups> {
  const now = new Date();
  const where = await getVisibleMeetingWhere(userId);
  const meetings = await prisma.meeting.findMany({
    include: {
      _count: {
        select: {
          recordings: true,
        },
      },
      calendarEvent: {
        select: { id: true },
      },
      enhancedNotes: {
        select: {
          actionItems: true,
          summaryMd: true,
          status: true,
          updatedAt: true,
        },
      },
      invites: {
        orderBy: { email: "asc" },
        select: {
          email: true,
          id: true,
          isCoHost: true,
          name: true,
          optionality: true,
          status: true,
        },
      },
      transcript: {
        select: {
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    where,
  });
  const managedMeetingIds = meetings
    .filter((meeting) => meeting.organizerId === userId)
    .map((meeting) => meeting.id);
  const managedInviteRsvps = managedMeetingIds.length > 0
    ? await prisma.meetingInvite.findMany({
        select: {
          id: true,
          respondedAt: true,
          rsvpStatus: true,
        },
        where: {
          meetingId: { in: managedMeetingIds },
        },
      })
    : [];
  const managedRsvpByInviteId = new Map(
    managedInviteRsvps.map((invite) => [invite.id, invite]),
  );

  const summaries: MeetingSummary[] = meetings.map((meeting) => {
    const canManageMeeting = meeting.organizerId === userId;

    return {
      agenda: meeting.agenda,
      aiActionItemCount: countActionItems(meeting.enhancedNotes?.actionItems),
      aiNotesUpdatedAt: meeting.enhancedNotes?.updatedAt.toISOString() ?? null,
      aiNotesStatus: meeting.enhancedNotes?.status ?? null,
      aiSummaryMd: meeting.enhancedNotes?.summaryMd ?? "",
      canManageAiNotes: canManageMeeting,
      canManageMeeting,
      cancelledAt: meeting.cancelledAt?.toISOString() ?? null,
      createdAt: meeting.createdAt.toISOString(),
      directRsvpEnabled: true,
      durationMinutes: meeting.durationMinutes,
      endedAt: meeting.endedAt?.toISOString() ?? null,
      id: meeting.id,
      invites: meeting.invites.map((invite) => {
        const rsvp = canManageMeeting
          ? managedRsvpByInviteId.get(invite.id)
          : undefined;

        return {
          email: invite.email,
          id: invite.id,
          isCoHost: invite.isCoHost,
          name: invite.name,
          optionality: invite.optionality,
          respondedAt: rsvp?.respondedAt?.toISOString() ?? null,
          rsvpStatus: rsvp?.rsvpStatus ?? null,
          status: invite.status,
        };
      }),
      lastActiveAt: meeting.lastActiveAt?.toISOString() ?? null,
      meetingType: meeting.meetingType,
      recordingCount: meeting._count.recordings,
      scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
      scheduledTimeZone: meeting.scheduledTimeZone,
      slug: meeting.slug,
      title: meeting.title,
      transcriptCreatedAt: meeting.transcript?.createdAt.toISOString() ?? null,
      version: meeting.editVersion ?? 0,
    };
  });

  return splitMeetingSummaries(summaries, now);
}

export async function getNotesMeetingSummariesForUser(
  userId: string,
): Promise<NotesMeetingSummary[]> {
  const where = await getVisibleMeetingWhere(userId);
  const meetings = await prisma.meeting.findMany({
    include: {
      _count: {
        select: {
          recordings: true,
        },
      },
      enhancedNotes: {
        select: {
          actionItems: true,
          summaryMd: true,
          status: true,
          updatedAt: true,
        },
      },
      notes: {
        orderBy: { updatedAt: "desc" },
        select: {
          contentMd: true,
          updatedAt: true,
        },
      },
      organizer: {
        select: {
          name: true,
        },
      },
      transcript: {
        select: {
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    where,
  });

  return meetings.flatMap((meeting): NotesMeetingSummary[] => {
      const roughNotes = meeting.notes.filter((note) => note.contentMd.trim());
      const hasNotes =
        meeting.enhancedNotes || roughNotes.length > 0 || meeting._count.recordings > 0;

      if (!hasNotes) {
        return [];
      }

      return [{
        aiActionItemCount: countActionItems(meeting.enhancedNotes?.actionItems),
        aiNotesStatus: meeting.enhancedNotes?.status ?? null,
        aiNotesUpdatedAt: meeting.enhancedNotes?.updatedAt.toISOString() ?? null,
        aiSummaryMd: meeting.enhancedNotes?.summaryMd ?? "",
        createdAt: meeting.createdAt.toISOString(),
        durationMinutes: meeting.durationMinutes,
        id: meeting.id,
        latestRoughNoteUpdatedAt:
          roughNotes[0]?.updatedAt.toISOString() ?? null,
        organizerName: meeting.organizer.name?.trim() || null,
        recordingCount: meeting._count.recordings,
        roughNoteCount: roughNotes.length,
        scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
        slug: meeting.slug,
        title: meeting.title,
        transcriptCreatedAt: meeting.transcript?.createdAt.toISOString() ?? null,
      }];
    });
}

export async function getLatestReadyNotesForUser(
  userId: string,
): Promise<LatestReadyNotesSummary | null> {
  const visibleWhere = await getVisibleMeetingWhere(userId);
  const meetings = await prisma.meeting.findMany({
    include: {
      enhancedNotes: {
        select: {
          actionItems: true,
          status: true,
          summaryMd: true,
          updatedAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 25,
    where: {
      AND: [
        visibleWhere,
        {
          enhancedNotes: {
            is: {
              status: "done",
            },
          },
        },
      ],
    },
  });

  const latest = meetings
    .filter((meeting) => meeting.enhancedNotes)
    .sort(
      (left, right) =>
        right.enhancedNotes!.updatedAt.getTime() -
        left.enhancedNotes!.updatedAt.getTime(),
    )[0];

  if (!latest?.enhancedNotes) {
    return null;
  }

  return {
    actionItemCount: countActionItems(latest.enhancedNotes.actionItems),
    actionItems: normalizeActionItems(latest.enhancedNotes.actionItems).slice(0, 3),
    createdAt: latest.createdAt.toISOString(),
    id: latest.id,
    scheduledAt: latest.scheduledAt?.toISOString() ?? null,
    slug: latest.slug,
    summaryMd: latest.enhancedNotes.summaryMd,
    title: latest.title,
    updatedAt: latest.enhancedNotes.updatedAt.toISOString(),
  };
}
