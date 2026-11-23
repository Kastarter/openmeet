import "server-only";

import {
  actionItemBelongsToUser,
  getVisibleActionItemsForUser,
} from "@/lib/action-items";
import type { CurrentUser } from "@/lib/auth";
import type { CalendarDirectoryUser } from "@/lib/calendar/types";
import type { MeetingRsvpStatus } from "@/lib/meeting-rsvp";
import type {
  LatestReadyNotesSummary,
  MeetingSummary,
  MeetingSummaryGroups,
} from "@/lib/meeting-summaries";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { listNotificationsForUser } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";

const ACTION_FEED_LIMIT = 8;
const ACTION_FEED_RECENT_DAYS = 14;
const STARTING_SOON_WINDOW_MS = 90 * 60 * 1_000;

export type HomeActionKind =
  | "action-item"
  | "conflict"
  | "invite"
  | "meeting"
  | "notes"
  | "notification"
  | "recording";

export interface HomeActionFeedAction {
  href: string;
  label: string;
  rsvp?: {
    meetingId: string;
    status: MeetingRsvpStatus;
  };
}

export interface HomeActionFeedCard {
  actions: HomeActionFeedAction[];
  body: string;
  id: string;
  kind: HomeActionKind;
  priority: number;
  timestamp: string;
  title: string;
}

interface HomeActionFeedInput {
  directory: CalendarDirectoryUser[];
  latestReadyNotes: LatestReadyNotesSummary | null;
  meetingGroups: MeetingSummaryGroups;
  user: Pick<CurrentUser, "email" | "id" | "name">;
}

function isNameUniqueInDirectory(
  directory: CalendarDirectoryUser[],
  user: Pick<CurrentUser, "id" | "name">,
) {
  const normalizedName = user.name.trim().toLocaleLowerCase();

  if (!normalizedName) {
    return false;
  }

  return directory.filter(
    (person) => person.name.trim().toLocaleLowerCase() === normalizedName,
  ).length === 1;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Due dates are free text from meeting notes ("Nov 24", "2026-12-01").
 * `new Date("Nov 24")` is Nov 24, 2001 in V8, which made every year-less date
 * overdue, so a missing year is taken from `now`.
 */
function parseDueDate(value: string | null, now: Date) {
  if (!value) {
    return null;
  }

  const withYear = /\b\d{4}\b/.test(value) ? value : `${value} ${now.getUTCFullYear()}`;
  const date = new Date(withYear);
  return Number.isFinite(date.getTime()) ? date : null;
}

function createMeetingCard(
  meeting: MeetingSummary,
  now: Date,
): HomeActionFeedCard | null {
  if (meeting.cancelledAt || meeting.endedAt) {
    return null;
  }

  if (meeting.lastActiveAt) {
    return {
      actions: [{ href: `/m/${meeting.slug}`, label: "Join" }],
      body: "This meeting is live now.",
      id: `meeting-live:${meeting.id}`,
      kind: "meeting",
      priority: 95,
      timestamp: meeting.lastActiveAt,
      title: `Join now: ${meeting.title}`,
    };
  }

  if (!meeting.scheduledAt) {
    return null;
  }

  const startsAt = new Date(meeting.scheduledAt);
  const startsInMs = startsAt.getTime() - now.getTime();

  if (startsInMs < 0 || startsInMs > STARTING_SOON_WINDOW_MS) {
    return null;
  }

  return {
    actions: [{ href: `/m/${meeting.slug}`, label: "Join" }],
    body: "This meeting starts within the next 90 minutes.",
    id: `meeting-soon:${meeting.id}`,
    kind: "meeting",
    priority: 90,
    timestamp: meeting.scheduledAt,
    title: `Starting soon: ${meeting.title}`,
  };
}

function createConflictCards(
  meetings: Array<{
    durationMinutes: number;
    id: string;
    scheduledAt: Date;
    slug: string;
    title: string;
  }>,
): HomeActionFeedCard[] {
  const cards: HomeActionFeedCard[] = [];
  const sortedMeetings = [...meetings].sort(
    (left, right) => left.scheduledAt.getTime() - right.scheduledAt.getTime(),
  );

  for (let index = 0; index < sortedMeetings.length; index += 1) {
    const meeting = sortedMeetings[index];
    const meetingEndsAt =
      meeting.scheduledAt.getTime() + meeting.durationMinutes * 60 * 1_000;

    for (let nextIndex = index + 1; nextIndex < sortedMeetings.length; nextIndex += 1) {
      const candidate = sortedMeetings[nextIndex];

      if (candidate.scheduledAt.getTime() >= meetingEndsAt) {
        break;
      }

      cards.push({
        actions: [
          { href: `/m/${meeting.slug}`, label: "Open first" },
          { href: `/m/${candidate.slug}`, label: "Open second" },
        ],
        body: `${meeting.title} overlaps with ${candidate.title}.`,
        id: `conflict:${meeting.id}:${candidate.id}`,
        kind: "conflict",
        priority: 100,
        timestamp: candidate.scheduledAt.toISOString(),
        title: "Resolve a scheduling conflict",
      });
    }
  }

  return cards;
}

function actionItemCard(
  item: Awaited<ReturnType<typeof getVisibleActionItemsForUser>>[number],
  now: Date,
  allowDisplayName: boolean,
  user: Pick<CurrentUser, "email" | "name">,
): HomeActionFeedCard | null {
  if (
    item.done
    || !actionItemBelongsToUser(item.owner, user, allowDisplayName)
  ) {
    return null;
  }

  const dueDate = parseDueDate(item.due, now);
  // A date-only due date is overdue once that whole day has passed.
  const overdue = dueDate !== null && dueDate.getTime() + DAY_MS < now.getTime();
  const dueCopy = item.due
    ? overdue
      ? `Due date has passed: ${item.due}.`
      : `Due ${item.due}.`
    : null;

  return {
    actions: [{ href: "/todos", label: "Open tasks" }],
    body: dueCopy ? `${dueCopy} From ${item.meeting.title}.` : `From ${item.meeting.title}.`,
    id: `action-item:${item.id}`,
    kind: "action-item",
    priority: overdue ? 80 : 58,
    timestamp: (dueDate ?? new Date(item.updatedAt)).toISOString(),
    title: overdue ? `Overdue: ${item.text}` : item.text,
  };
}

export async function getHomeActionFeedForUser({
  directory,
  latestReadyNotes,
  meetingGroups,
  user,
}: HomeActionFeedInput): Promise<HomeActionFeedCard[]> {
  const now = new Date(meetingGroups.generatedAt);
  const recentThreshold = new Date(
    now.getTime() - ACTION_FEED_RECENT_DAYS * 24 * 60 * 60 * 1_000,
  );
  const visibleMeetingWhere = visibleMeetingWhereForUser(user);
  const [
    acceptedMeetings,
    actionItems,
    pendingInvites,
    recordings,
    notificationPage,
  ] = await Promise.all([
    prisma.meeting.findMany({
      select: {
        durationMinutes: true,
        id: true,
        scheduledAt: true,
        slug: true,
        title: true,
      },
      where: {
        cancelledAt: null,
        endedAt: null,
        scheduledAt: { gte: now },
        OR: [
          { organizerId: user.id },
          {
            invites: {
              some: { email: user.email, rsvpStatus: "accepted" },
            },
          },
        ],
      },
    }),
    getVisibleActionItemsForUser(user),
    prisma.meetingInvite.findMany({
      orderBy: { meeting: { scheduledAt: "asc" } },
      select: {
        id: true,
        meeting: {
          select: {
            id: true,
            scheduledAt: true,
            slug: true,
            title: true,
          },
        },
      },
      take: ACTION_FEED_LIMIT,
      where: {
        email: user.email,
        meeting: {
          cancelledAt: null,
          endedAt: null,
          scheduledAt: { gt: now },
        },
        rsvpStatus: null,
      },
    }),
    prisma.recording.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        createdAt: true,
        id: true,
        meeting: {
          select: {
            slug: true,
            title: true,
          },
        },
      },
      take: ACTION_FEED_LIMIT,
      where: {
        createdAt: { gte: recentThreshold },
        meeting: visibleMeetingWhere,
        status: "uploaded",
      },
    }),
    listNotificationsForUser(user.id, { cursor: null, limit: ACTION_FEED_LIMIT }),
  ]);
  const cards: HomeActionFeedCard[] = [];
  const allowDisplayName = isNameUniqueInDirectory(directory, user);

  for (const meeting of meetingGroups.liveMeetings) {
    const card = createMeetingCard(meeting, now);
    if (card) cards.push(card);
  }

  for (const meeting of meetingGroups.upcomingMeetings) {
    const card = createMeetingCard(meeting, now);
    if (card) cards.push(card);
  }

  for (const invite of pendingInvites) {
    if (!invite.meeting.scheduledAt) {
      continue;
    }

    const href = `/m/${invite.meeting.slug}`;
    cards.push({
      actions: [
        {
          href,
          label: "Accept",
          rsvp: { meetingId: invite.meeting.id, status: "accepted" },
        },
        {
          href,
          label: "Tentative",
          rsvp: { meetingId: invite.meeting.id, status: "tentative" },
        },
        {
          href,
          label: "Decline",
          rsvp: { meetingId: invite.meeting.id, status: "declined" },
        },
      ],
      body: "Your response is needed before the meeting starts.",
      id: `invite:${invite.id}`,
      kind: "invite",
      priority: 85,
      timestamp: invite.meeting.scheduledAt.toISOString(),
      title: `RSVP: ${invite.meeting.title}`,
    });
  }

  if (latestReadyNotes) {
    cards.push({
      actions: [{ href: `/m/${latestReadyNotes.slug}/notes`, label: "Review notes" }],
      body: latestReadyNotes.actionItemCount > 0
        ? `${latestReadyNotes.actionItemCount} action item${latestReadyNotes.actionItemCount === 1 ? "" : "s"} surfaced.`
        : "AI notes are ready to review.",
      id: `notes:${latestReadyNotes.id}`,
      kind: "notes",
      priority: 68,
      timestamp: latestReadyNotes.updatedAt,
      title: `Notes ready: ${latestReadyNotes.title}`,
    });
  }

  for (const item of actionItems) {
    const card = actionItemCard(item, now, allowDisplayName, user);
    if (card) cards.push(card);
  }

  for (const recording of recordings) {
    cards.push({
      actions: [{ href: `/m/${recording.meeting.slug}#recordings`, label: "Open recording" }],
      body: `The recording for ${recording.meeting.title} is ready to watch.`,
      id: `recording:${recording.id}`,
      kind: "recording",
      priority: 62,
      timestamp: recording.createdAt.toISOString(),
      title: "Recording ready",
    });
  }

  for (const notification of notificationPage.notifications) {
    if (notification.readAt) {
      continue;
    }

    cards.push({
      actions: [{ href: notification.href, label: "Open" }],
      body: notification.body,
      id: `notification:${notification.id}`,
      kind: "notification",
      priority: 64,
      timestamp: notification.createdAt,
      title: notification.title,
    });
  }

  cards.push(
    ...createConflictCards(
      acceptedMeetings.flatMap((meeting) =>
        meeting.scheduledAt
          ? [{ ...meeting, scheduledAt: meeting.scheduledAt }]
          : [],
      ),
    ),
  );

  return cards
    .sort((left, right) => {
      const priorityDelta = right.priority - left.priority;

      if (priorityDelta !== 0) {
        return priorityDelta;
      }

      const timestampDelta =
        new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime();

      return timestampDelta !== 0
        ? timestampDelta
        : left.id.localeCompare(right.id);
    })
    .slice(0, ACTION_FEED_LIMIT);
}
