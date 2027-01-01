import "server-only";

import { requireCalendarMembership } from "@/lib/calendar/access";
import { calendarBadRequest, calendarForbidden } from "@/lib/calendar/errors";
import { expandCalendarEventOccurrences } from "@/lib/calendar/recurrence.mjs";
import type {
  AuthorizedFreeBusyWindow,
  FreeBusyBlock,
  UserFreeBusy,
} from "@/lib/calendar/types";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1_000;
const MAX_FREE_BUSY_USERS = 101;
const MAX_FREE_BUSY_WINDOW_MS = 370 * DAY_MS;
const MAX_MEETING_ID_LENGTH = 191;

function normalizeExcludedMeetingId(value: string | undefined) {
  if (value == null) {
    return null;
  }

  const meetingId = value.trim();
  if (!meetingId || meetingId.length > MAX_MEETING_ID_LENGTH) {
    throw calendarBadRequest("excludeMeetingId must be a valid meeting id.");
  }

  return meetingId;
}

function mergeBusyBlocks(blocks: FreeBusyBlock[]) {
  const sorted = [...blocks].sort(
    (left, right) =>
      new Date(left.start).getTime() - new Date(right.start).getTime() ||
      new Date(left.end).getTime() - new Date(right.end).getTime(),
  );
  const merged: FreeBusyBlock[] = [];

  for (const block of sorted) {
    const previous = merged.at(-1);

    if (
      previous &&
      previous.allDay === block.allDay &&
      new Date(block.start).getTime() <= new Date(previous.end).getTime()
    ) {
      if (new Date(block.end).getTime() > new Date(previous.end).getTime()) {
        previous.end = block.end;
      }
      continue;
    }

    merged.push({ ...block });
  }

  return merged;
}

function addBusy(
  blocksByUser: Map<string, FreeBusyBlock[]>,
  userId: string,
  block: FreeBusyBlock,
) {
  blocksByUser.get(userId)?.push(block);
}

/**
 * Returns redacted busy intervals for organization members. The caller supplies
 * the authenticated viewer in the window so route and future agent adapters use
 * the same authorization-aware seam without exposing event details.
 */
export async function getFreeBusy(
  userIds: string[],
  window: AuthorizedFreeBusyWindow,
): Promise<UserFreeBusy[]> {
  const uniqueUserIds = [...new Set(userIds.map((userId) => userId.trim()).filter(Boolean))];
  const durationMs = window.end.getTime() - window.start.getTime();
  const excludeMeetingId = normalizeExcludedMeetingId(window.excludeMeetingId);

  if (
    !Number.isFinite(window.start.getTime()) ||
    !Number.isFinite(window.end.getTime()) ||
    durationMs <= 0 ||
    durationMs > MAX_FREE_BUSY_WINDOW_MS
  ) {
    throw calendarBadRequest("Free/busy window must be positive and at most 370 days.");
  }

  if (uniqueUserIds.length > MAX_FREE_BUSY_USERS) {
    throw calendarBadRequest(
      `Free/busy supports at most ${MAX_FREE_BUSY_USERS} users per request.`,
    );
  }

  const viewerMembership = await requireCalendarMembership(window.viewerUserId, window.organizationId);
  const excludedMeeting = excludeMeetingId
    ? await prisma.meeting.findFirst({
        select: {
          calendarEvent: { select: { id: true } },
          id: true,
        },
        where: {
          id: excludeMeetingId,
          organizationId: viewerMembership.organizationId,
          organizerId: window.viewerUserId,
        },
      })
    : null;

  if (excludeMeetingId && !excludedMeeting) {
    throw calendarForbidden(
      "Only the meeting organizer can exclude it from availability.",
    );
  }

  if (uniqueUserIds.length === 0) {
    return [];
  }

  const targetMemberships = await prisma.membership.findMany({
    select: {
      user: { select: { email: true, id: true } },
      userId: true,
    },
    where: {
      organizationId: viewerMembership.organizationId,
      deactivatedAt: null,
      user: { deactivatedAt: null },
      userId: { in: uniqueUserIds },
    },
  });

  if (targetMemberships.length !== uniqueUserIds.length) {
    throw calendarForbidden(
      "Free/busy can only be read for members of your organization.",
    );
  }

  const targetEmailToId = new Map(
    targetMemberships.map(({ user }) => [user.email.toLowerCase(), user.id]),
  );
  const targetIds = new Set(targetMemberships.map(({ userId }) => userId));
  const targetEmails = [...targetEmailToId.keys()];
  const [events, meetings] = await Promise.all([
    prisma.calendarEvent.findMany({
      select: {
        allDay: true,
        attendees: {
          select: {
            email: true,
            rsvpStatus: true,
            status: true,
            userId: true,
          },
        },
        cancelledAt: true,
        endsAt: true,
        ownerId: true,
        recurrenceByWeekday: true,
        recurrenceCount: true,
        recurrenceExceptions: {
          orderBy: [{ recurrenceInstanceDate: "asc" }, { id: "asc" }],
          select: {
            allDay: true,
            cancelledAt: true,
            endsAt: true,
            id: true,
            recurrenceInstanceDate: true,
            startsAt: true,
          },
        },
        recurrenceFreq: true,
        recurrenceInterval: true,
        recurrenceUntil: true,
        startsAt: true,
      },
      where: {
        AND: [
          ...(excludedMeeting?.calendarEvent
            ? [{ id: { not: excludedMeeting.calendarEvent.id } }]
            : []),
          {
            OR: [
              {
                endsAt: { gt: window.start },
                recurrenceFreq: null,
                startsAt: { lt: window.end },
              },
              {
                recurrenceFreq: { not: null },
                startsAt: { lt: window.end },
              },
            ],
          },
          {
            OR: [
              { ownerId: { in: uniqueUserIds } },
              {
                attendees: {
                  some: {
                    OR: [
                      { userId: { in: uniqueUserIds } },
                      { email: { in: targetEmails } },
                    ],
                  },
                },
              },
            ],
          },
        ],
        cancelledAt: null,
        organizationId: viewerMembership.organizationId,
        recurrenceParentId: null,
      },
    }),
    prisma.meeting.findMany({
      select: {
        durationMinutes: true,
        invites: {
          select: { email: true, status: true },
          where: { status: { not: "declined" } },
        },
        organizerId: true,
        scheduledAt: true,
      },
      where: {
        calendarEvent: { is: null },
        cancelledAt: null,
        ...(excludedMeeting ? { id: { not: excludedMeeting.id } } : {}),
        organizationId: viewerMembership.organizationId,
        scheduledAt: {
          gte: new Date(window.start.getTime() - DAY_MS),
          lt: window.end,
        },
        OR: [
          { organizerId: { in: uniqueUserIds } },
          {
            invites: {
              some: {
                email: { in: targetEmails },
                status: { not: "declined" },
              },
            },
          },
        ],
      },
    }),
  ]);
  const blocksByUser = new Map(
    uniqueUserIds.map((userId) => [userId, [] as FreeBusyBlock[]]),
  );

  for (const event of events) {
    const occurrences = expandCalendarEventOccurrences(
      event,
      event.recurrenceExceptions,
      window,
    );

    for (const occurrence of occurrences) {
      const block = {
        allDay: occurrence.event.allDay,
        end: occurrence.end.toISOString(),
        start: occurrence.start.toISOString(),
      };

      if (targetIds.has(event.ownerId)) {
        addBusy(blocksByUser, event.ownerId, block);
      }

      const attendeeUserIds = new Set<string>();
      for (const attendee of event.attendees) {
        const effectiveRsvp = attendee.rsvpStatus ??
          (attendee.status === "declined" ? "declined" : null);
        if (effectiveRsvp === "declined") {
          continue;
        }

        const userId =
          (attendee.userId && targetIds.has(attendee.userId)
            ? attendee.userId
            : targetEmailToId.get(attendee.email.toLowerCase())) ?? null;

        if (userId && !attendeeUserIds.has(userId)) {
          attendeeUserIds.add(userId);
          addBusy(blocksByUser, userId, block);
        }
      }
    }
  }

  for (const meeting of meetings) {
    if (!meeting.scheduledAt) {
      continue;
    }

    const end = new Date(
      meeting.scheduledAt.getTime() + meeting.durationMinutes * 60_000,
    );

    if (end.getTime() <= window.start.getTime()) {
      continue;
    }

    const block = {
      allDay: false,
      end: end.toISOString(),
      start: meeting.scheduledAt.toISOString(),
    };

    if (targetIds.has(meeting.organizerId)) {
      addBusy(blocksByUser, meeting.organizerId, block);
    }

    const attendeeUserIds = new Set<string>();
    for (const invite of meeting.invites) {
      const userId = targetEmailToId.get(invite.email.toLowerCase());
      if (userId && !attendeeUserIds.has(userId)) {
        attendeeUserIds.add(userId);
        addBusy(blocksByUser, userId, block);
      }
    }
  }

  return uniqueUserIds.map((userId) => ({
    busy: mergeBusyBlocks(blocksByUser.get(userId) ?? []),
    userId,
  }));
}
