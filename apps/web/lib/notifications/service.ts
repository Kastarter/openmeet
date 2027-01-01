import "server-only";
import { activeMembership, type WorkspaceActor } from "@/lib/workspaces/membership";

import type { Prisma } from "@/generated/prisma/client";
import {
  expandCalendarEventOccurrences,
  recurrenceInstanceKey,
} from "@/lib/calendar/recurrence.mjs";
import { prisma } from "@/lib/prisma";
import { enqueueNotificationEmailOutboxJob } from "@/lib/meeting-email-outbox";
import { messagePermalinkPath } from "@/lib/messaging/permalink";
import { pushNotificationsBestEffort } from "@/lib/push/service";
import {
  isNotificationType,
  normalizeNotificationEmail,
  normalizeNotificationHref,
  notificationDedupeKey,
  truncateNotificationText,
  type NotificationType,
} from "@/lib/notifications/contracts.mjs";

const STARTING_SOON_WINDOW_MS = 15 * 60 * 1_000;
const NOTIFICATION_LIST_LIMIT_MAX = 50;
const startingSoonRecurrenceScanSelect = {
  cancelledAt: true,
  endsAt: true,
  id: true,
  recurrenceByWeekday: true,
  recurrenceCount: true,
  recurrenceExceptions: {
    select: {
      cancelledAt: true,
      endsAt: true,
      recurrenceInstanceDate: true,
      startsAt: true,
    },
  },
  recurrenceFreq: true,
  recurrenceInterval: true,
  recurrenceUntil: true,
  startsAt: true,
} satisfies Prisma.CalendarEventSelect;

type StartingSoonRecurrenceScanRow = Prisma.CalendarEventGetPayload<{
  select: typeof startingSoonRecurrenceScanSelect;
}>;

type NotificationTransaction = Pick<
  Prisma.TransactionClient,
  "meeting" | "membership" | "meetingEmailOutbox" | "notification" | "user"
>;

interface CreateNotificationInput {
  organizationId: string;
  body: string;
  dedupeKey: string;
  href: string;
  meta?: Prisma.InputJsonValue;
  title: string;
  type: NotificationType;
  userId: string;
}

export interface MatchedUserMeetingNotificationInput {
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
  recipientEmails: string[];
  type: "meeting_cancelled" | "meeting_invited";
}

export interface ParticipantJoinedNotificationInput {
  /**
   * A personal room's call session (`personalRoomSessionKey`); each session
   * may notify once. Null for ordinary meetings, which notify once ever.
   */
  callSessionKey?: string | null;
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
  participantNames: string[];
  recipient: {
    id: string;
    preferredLanguage: string;
  };
}

export interface AiNotesReadyNotificationInput {
  generationJobId: string;
  meetingId: string;
  meetingSlug: string;
  meetingTitle: string;
  organizer: {
    email: string;
    emailNotificationsEnabled: boolean;
    id: string;
  };
}

export async function createNotification(
  transaction: NotificationTransaction,
  input: CreateNotificationInput,
) {
  if (!isNotificationType(input.type)) {
    throw new TypeError("Unsupported notification type.");
  }

  // An invitation can name an external email. Only an active member may
  // receive the corresponding in-app notification, push or reminder.
  if (!(await activeMembership({ id: input.userId, organizationId: input.organizationId }, transaction))) {
    return null;
  }

  const data = {
    organizationId: input.organizationId,
    body: truncateNotificationText(input.body, 500),
    dedupeKey: truncateNotificationText(input.dedupeKey, 255),
    href: normalizeNotificationHref(input.href),
    meta: input.meta,
    title: truncateNotificationText(input.title, 160),
    type: input.type,
    userId: input.userId,
  } satisfies Prisma.NotificationCreateManyInput;
  const result = await transaction.notification.createMany({
    data: [data],
    skipDuplicates: true,
  });

  if (result.count === 0) {
    return null;
  }

  return transaction.notification.findUniqueOrThrow({
    where: { dedupeKey: data.dedupeKey },
  });
}

export async function createMatchedUserMeetingNotifications(
  transaction: NotificationTransaction,
  {
    meetingId,
    meetingSlug,
    meetingTitle,
    recipientEmails,
    type,
  }: MatchedUserMeetingNotificationInput,
) {
  const emails = [
    ...new Set(recipientEmails.map(normalizeNotificationEmail).filter(Boolean)),
  ];

  if (emails.length === 0) {
    return 0;
  }

  const { organizationId } = await transaction.meeting.findUniqueOrThrow({
    select: { organizationId: true },
    where: { id: meetingId },
  });
  const recipients = await transaction.user.findMany({
    select: { id: true },
    where: {
      memberships: { some: { deactivatedAt: null, organizationId } },
      OR: emails.map((email) => ({
        email: { equals: email, mode: "insensitive" as const },
      })),
    },
  });
  const title =
    type === "meeting_invited"
      ? `Invitation: ${meetingTitle}`
      : `Cancelled: ${meetingTitle}`;
  const body =
    type === "meeting_invited"
      ? "You were invited to a meeting."
      : "This meeting has been cancelled.";
  const href = type === "meeting_invited" ? `/m/${meetingSlug}` : "/meetings";
  const created = await Promise.all(
    recipients.map((recipient) =>
      createNotification(transaction, {
        organizationId,
        body,
        dedupeKey: notificationDedupeKey(type, meetingId, recipient.id),
        href,
        meta: { meetingId },
        title,
        type,
        userId: recipient.id,
      }),
    ),
  );

  return created.filter(Boolean).length;
}

export async function createMatchedUserMeetingNotificationsBestEffort(
  input: MatchedUserMeetingNotificationInput,
) {
  try {
    return await prisma.$transaction((transaction) =>
      createMatchedUserMeetingNotifications(transaction, input),
    );
  } catch (error) {
    console.error(
      `Could not create ${input.type} notifications for meeting ${input.meetingId}:`,
      error,
    );
    return 0;
  }
}

const PARTICIPANT_JOINED_COPY = {
  ar: {
    body: (participantName: string, participantCount: number) =>
      participantCount === 1
        ? `انضم ${participantName} إلى الاجتماع.`
        : `انضم ${participantName} و${participantCount - 1} آخرون إلى الاجتماع.`,
    title: (meetingTitle: string) => `انضم مشارك: ${meetingTitle}`,
  },
  en: {
    body: (participantName: string, participantCount: number) =>
      participantCount === 1
        ? `${participantName} joined the meeting.`
        : `${participantName} and ${participantCount - 1} others joined the meeting.`,
    title: (meetingTitle: string) => `Participant joined: ${meetingTitle}`,
  },
} as const;

export async function createParticipantJoinedNotification(
  transaction: NotificationTransaction,
  {
    callSessionKey = null,
    meetingId,
    meetingSlug,
    meetingTitle,
    participantNames,
    recipient,
  }: ParticipantJoinedNotificationInput,
) {
  const { organizationId } = await transaction.meeting.findUniqueOrThrow({
    select: { organizationId: true },
    where: { id: meetingId },
  });
  const type = "meeting_participant_joined" as const;
  const isArabic = recipient.preferredLanguage === "ar";
  const copy = isArabic ? PARTICIPANT_JOINED_COPY.ar : PARTICIPANT_JOINED_COPY.en;
  const participantName = participantNames[0] || (isArabic ? "مشارك" : "A participant");
  const participantCount = Math.max(1, participantNames.length);

  return createNotification(transaction, {
    organizationId,
    body: copy.body(participantName, participantCount),
    // Per call session: a personal room is one reusable meeting row, so a key
    // on the meeting alone notified for its first session ever and never again.
    dedupeKey: notificationDedupeKey(
      type,
      callSessionKey ? `${meetingId}:${callSessionKey}` : meetingId,
      recipient.id,
    ),
    href: `/m/${meetingSlug}`,
    meta: { meetingId, participantCount },
    title: copy.title(meetingTitle),
    type,
    userId: recipient.id,
  });
}

/** Notes regenerated within this window count as the same meeting session. */
const AI_NOTES_READY_SESSION_MS = 3 * 60 * 60_000;

export async function createAiNotesReadyNotification(
  transaction: NotificationTransaction & Pick<Prisma.TransactionClient, "$executeRaw">,
  {
    generationJobId,
    meetingId,
    meetingSlug,
    meetingTitle,
    organizer,
  }: AiNotesReadyNotificationInput,
) {
  const { organizationId } = await transaction.meeting.findUniqueOrThrow({
    select: { organizationId: true },
    where: { id: meetingId },
  });
  const type = "ai_notes_ready" as const;
  // Notes are regenerated whenever the transcript changes (people rejoin, the
  // call ends, the captions agent leaves), each as a new generation job. Tell
  // the organizer once per meeting session, not once per regeneration: skip if
  // this meeting already announced notes to them recently. The lock makes two
  // finalizations racing at call end agree.
  await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ai_notes_ready:${meetingId}:${organizer.id}`}))`;
  const announced = await transaction.notification.findFirst({
    select: { id: true },
    where: {
      createdAt: { gte: new Date(Date.now() - AI_NOTES_READY_SESSION_MS) },
      meta: { equals: meetingId, path: ["meetingId"] },
      organizationId,
      type,
      userId: organizer.id,
    },
  });
  if (announced) return null;
  const notification = await createNotification(transaction, {
    organizationId,
    body: "Your AI-generated meeting notes are ready to review.",
    dedupeKey: notificationDedupeKey(type, generationJobId, organizer.id),
    href: `/m/${meetingSlug}/notes`,
    meta: { generationJobId, meetingId },
    title: `AI notes ready: ${meetingTitle}`,
    type,
    userId: organizer.id,
  });

  if (notification && organizer.emailNotificationsEnabled) {
    await enqueueNotificationEmailOutboxJob(transaction, {
      meetingId,
      notificationId: notification.id,
      recipientEmail: organizer.email,
      type,
    });
  }

  return notification;
}

export async function createAiNotesReadyNotificationBestEffort(
  input: AiNotesReadyNotificationInput,
) {
  try {
    return await prisma.$transaction((transaction) =>
      createAiNotesReadyNotification(transaction, input),
    );
  } catch (error) {
    console.error(
      `Could not create AI-notes-ready notification for generation ${input.generationJobId}:`,
      error,
    );
    return null;
  }
}

export async function createMentionNotifications(
  transaction: NotificationTransaction,
  {
    actorId,
    actorName,
    organizationId,
    messageId,
    roomId,
    targets,
    text,
  }: {
    actorId: string;
    actorName: string;
    organizationId: string;
    messageId: string;
    roomId: string;
    targets: Array<{ id: string }>;
    text: string;
  },
) {
  const type = "mention" as const;
  const body = truncateNotificationText(text, 180) || "Open the conversation to view it.";
  const href = messagePermalinkPath(roomId, messageId);
  const created = await Promise.all(
    targets
      .filter((target) => target.id !== actorId)
      .map((target) =>
        createNotification(transaction, {
          organizationId,
          body,
          dedupeKey: notificationDedupeKey(type, messageId, target.id),
          href,
          meta: { actorId, messageId, roomId },
          title: `${actorName} mentioned you`,
          type,
          userId: target.id,
        }),
      ),
  );

  return created.filter(Boolean).length;
}

/**
 * "<caller> is calling you" for the other people in a direct message when a
 * call starts there. Pushed to their phones right after the commit.
 */
export async function createCallInviteNotificationsBestEffort({
  actor,
  meeting,
  mode,
  recipientIds,
  roomId,
}: {
  actor: { id: string; name: string; organizationId: string };
  meeting: { href: string; id: string };
  mode: "audio" | "video";
  recipientIds: string[];
  roomId: string;
}) {
  const type = "call_invite" as const;
  const recipients = [...new Set(recipientIds)].filter((id) => id && id !== actor.id);
  if (recipients.length === 0) return 0;
  try {
    const created = await prisma.$transaction((transaction) =>
      Promise.all(
        recipients.map((userId) =>
          createNotification(transaction, {
            organizationId: actor.organizationId,
            body: mode === "audio" ? "Audio call. Tap to join." : "Video call. Tap to join.",
            dedupeKey: notificationDedupeKey(type, meeting.id, userId),
            href: meeting.href,
            meta: { actorId: actor.id, meetingId: meeting.id, mode, roomId },
            title: `${actor.name} is calling you`,
            type,
            userId,
          }),
        ),
      ),
    );
    const keys = created.flatMap((row) => (row?.dedupeKey ? [row.dedupeKey] : []));
    await pushNotificationsBestEffort(keys);
    return keys.length;
  } catch (error) {
    console.error(`Could not create call invite notifications for meeting ${meeting.id}:`, error);
    return 0;
  }
}

export async function createStartingSoonNotifications({
  limit = 100,
  now = new Date(),
}: {
  limit?: number;
  now?: Date;
} = {}) {
  const safeLimit = Math.min(Math.max(limit, 1), 500);
  const windowEnd = new Date(now.getTime() + STARTING_SOON_WINDOW_MS);
  const expansionWindowEnd = new Date(windowEnd.getTime() + 1);
  const [meetings, oneOffCalendarEvents] = await Promise.all([
    prisma.meeting.findMany({
      orderBy: { scheduledAt: "asc" },
      select: { id: true },
      take: safeLimit,
      where: {
        cancelledAt: null,
        endedAt: null,
        scheduledAt: {
          gte: now,
          lte: windowEnd,
        },
      },
    }),
    prisma.calendarEvent.findMany({
      orderBy: { startsAt: "asc" },
      select: { id: true },
      take: safeLimit,
      where: {
        cancelledAt: null,
        meetingId: null,
        recurrenceFreq: null,
        recurrenceParentId: null,
        startsAt: { gte: now, lte: windowEnd },
      },
    }),
  ]);
  const recurringCalendarEvents: { id: string }[] = [];
  const recurrenceScanPageSize = Math.min(Math.max(safeLimit, 50), 500);
  let recurrenceCursor: string | null = null;

  // A fixed `take` on recurring parents would permanently starve newer series when
  // old, inactive series sort first. Scan in bounded pages, but only retain the
  // first `safeLimit` parents that actually expand into this 15-minute window.
  while (recurringCalendarEvents.length < safeLimit) {
    const page: StartingSoonRecurrenceScanRow[] = await prisma.calendarEvent.findMany({
      orderBy: { id: "asc" },
      select: startingSoonRecurrenceScanSelect,
      skip: recurrenceCursor ? 1 : 0,
      take: recurrenceScanPageSize,
      where: {
        cancelledAt: null,
        meetingId: null,
        recurrenceFreq: { not: null },
        recurrenceParentId: null,
        startsAt: { lte: windowEnd },
      },
      ...(recurrenceCursor ? { cursor: { id: recurrenceCursor } } : {}),
    });

    for (const event of page) {
      const hasStartingOccurrence = expandCalendarEventOccurrences(
        event,
        event.recurrenceExceptions,
        { end: expansionWindowEnd, start: now },
      ).some(
        (occurrence) =>
          occurrence.start.getTime() >= now.getTime() &&
          occurrence.start.getTime() <= windowEnd.getTime(),
      );

      if (hasStartingOccurrence) {
        recurringCalendarEvents.push({ id: event.id });
        if (recurringCalendarEvents.length >= safeLimit) {
          break;
        }
      }
    }

    const last = page.at(-1);
    if (!last || page.length < recurrenceScanPageSize) {
      break;
    }
    recurrenceCursor = last.id;
  }
  const calendarCandidates = [
    ...oneOffCalendarEvents,
    ...recurringCalendarEvents,
  ];
  let created = 0;
  let emailsEnqueued = 0;
  let calendarOccurrences = 0;
  // Filled inside each transaction; pushed once all of them committed.
  const createdDedupeKeys: string[] = [];

  for (const candidate of meetings) {
    const result = await prisma.$transaction(async (transaction) => {
      const meeting = await transaction.meeting.findFirst({
        include: {
          invites: { select: { email: true }, where: { status: "invited" } },
          organizer: {
            select: {
              email: true,
              emailNotificationsEnabled: true,
              id: true,
            },
          },
        },
        where: {
          cancelledAt: null,
          endedAt: null,
          id: candidate.id,
          scheduledAt: {
            gte: now,
            lte: windowEnd,
          },
        },
      });

      if (!meeting) {
        return { created: 0, emailsEnqueued: 0 };
      }

      const invitedEmails = [
        ...new Set(
          meeting.invites
            .map((invite) => normalizeNotificationEmail(invite.email))
            .filter(Boolean),
        ),
      ];
      const invitedUsers = invitedEmails.length
        ? await transaction.user.findMany({
            select: {
              email: true,
              emailNotificationsEnabled: true,
              id: true,
            },
            where: {
              memberships: { some: { deactivatedAt: null, organizationId: meeting.organizationId } },
              OR: invitedEmails.map((email) => ({
                email: { equals: email, mode: "insensitive" as const },
              })),
            },
          })
        : [];
      const recipients = new Map(
        [meeting.organizer, ...invitedUsers].map((recipient) => [recipient.id, recipient]),
      );
      let transactionCreated = 0;
      let transactionEmailsEnqueued = 0;

      for (const recipient of recipients.values()) {
        const type = "meeting_starting_soon" as const;
        const notification = await createNotification(transaction, {
          organizationId: meeting.organizationId,
          body: "Your meeting starts within 15 minutes.",
          dedupeKey: notificationDedupeKey(type, meeting.id, recipient.id),
          href: `/m/${meeting.slug}`,
          meta: { meetingId: meeting.id, scheduledAt: meeting.scheduledAt?.toISOString() },
          title: `Starting soon: ${meeting.title}`,
          type,
          userId: recipient.id,
        });

        if (!notification) {
          continue;
        }

        transactionCreated += 1;
        if (notification.dedupeKey) createdDedupeKeys.push(notification.dedupeKey);

        if (recipient.emailNotificationsEnabled) {
          await enqueueNotificationEmailOutboxJob(transaction, {
            meetingId: meeting.id,
            notificationId: notification.id,
            recipientEmail: recipient.email,
            type,
          });
          transactionEmailsEnqueued += 1;
        }
      }

      return {
        created: transactionCreated,
        emailsEnqueued: transactionEmailsEnqueued,
      };
    });

    created += result.created;
    emailsEnqueued += result.emailsEnqueued;
  }

  for (const candidate of calendarCandidates) {
    const result = await prisma.$transaction(async (transaction) => {
      const event = await transaction.calendarEvent.findFirst({
        include: {
          attendees: {
            orderBy: { email: "asc" },
            select: {
              email: true,
              rsvpStatus: true,
              status: true,
              userId: true,
            },
          },
          owner: {
            select: {
              email: true,
              emailNotificationsEnabled: true,
              id: true,
            },
          },
          recurrenceExceptions: {
            orderBy: [{ recurrenceInstanceDate: "asc" }, { id: "asc" }],
            select: {
              allDay: true,
              cancelledAt: true,
              description: true,
              endsAt: true,
              id: true,
              location: true,
              recurrenceInstanceDate: true,
              startsAt: true,
              title: true,
            },
          },
        },
        where: {
          cancelledAt: null,
          id: candidate.id,
          meetingId: null,
          recurrenceParentId: null,
          startsAt: { lte: windowEnd },
        },
      });

      if (!event) {
        return { created: 0, emailsEnqueued: 0, occurrences: 0 };
      }

      const occurrences = expandCalendarEventOccurrences(
        event,
        event.recurrenceExceptions,
        { end: expansionWindowEnd, start: now },
      ).filter(
        (occurrence) =>
          occurrence.start.getTime() >= now.getTime() &&
          occurrence.start.getTime() <= windowEnd.getTime(),
      );

      if (occurrences.length === 0) {
        return { created: 0, emailsEnqueued: 0, occurrences: 0 };
      }

      const attendeeEmails = [
        ...new Set(
          event.attendees
            .filter(
              (attendee) =>
                (attendee.rsvpStatus ??
                  (attendee.status === "declined" ? "declined" : null)) !==
                "declined",
            )
            .map((attendee) => normalizeNotificationEmail(attendee.email))
            .filter(Boolean),
        ),
      ];
      const attendeeUserIds = [
        ...new Set(
          event.attendees
            .filter(
              (attendee) =>
                (attendee.rsvpStatus ??
                  (attendee.status === "declined" ? "declined" : null)) !==
                  "declined" &&
                attendee.userId,
            )
            .map((attendee) => attendee.userId as string),
        ),
      ];
      const attendeeUsers = attendeeEmails.length || attendeeUserIds.length
        ? await transaction.user.findMany({
            select: {
              email: true,
              emailNotificationsEnabled: true,
              id: true,
            },
            where: {
              memberships: { some: { deactivatedAt: null, organizationId: event.organizationId } },
              OR: [
                ...(attendeeUserIds.length ? [{ id: { in: attendeeUserIds } }] : []),
                ...attendeeEmails.map((email) => ({
                  email: { equals: email, mode: "insensitive" as const },
                })),
              ],
            },
          })
        : [];
      const recipients = new Map(
        [event.owner, ...attendeeUsers].map((recipient) => [recipient.id, recipient]),
      );
      let transactionCreated = 0;
      let transactionEmailsEnqueued = 0;

      for (const occurrence of occurrences) {
        const occurrenceKey = recurrenceInstanceKey(event.id, occurrence.instanceDate);

        for (const recipient of recipients.values()) {
          const type = "meeting_starting_soon" as const;
          const notification = await createNotification(transaction, {
            organizationId: event.organizationId,
            body: "Your calendar event starts within 15 minutes.",
            dedupeKey: notificationDedupeKey(type, occurrenceKey, recipient.id),
            href: "/calendar",
            meta: {
              calendarEventId: event.id,
              recurrenceInstanceDate: occurrence.instanceDate.toISOString(),
              startsAt: occurrence.start.toISOString(),
            },
            title: `Starting soon: ${occurrence.event.title}`,
            type,
            userId: recipient.id,
          });

          if (!notification) {
            continue;
          }

          transactionCreated += 1;
          if (notification.dedupeKey) createdDedupeKeys.push(notification.dedupeKey);

          if (recipient.emailNotificationsEnabled) {
            await enqueueNotificationEmailOutboxJob(transaction, {
              calendarEventId: event.id,
              notificationId: notification.id,
              recipientEmail: recipient.email,
              type,
            });
            transactionEmailsEnqueued += 1;
          }
        }
      }

      return {
        created: transactionCreated,
        emailsEnqueued: transactionEmailsEnqueued,
        occurrences: occurrences.length,
      };
    });

    created += result.created;
    emailsEnqueued += result.emailsEnqueued;
    calendarOccurrences += result.occurrences;
  }

  await pushNotificationsBestEffort(createdDedupeKeys);

  return {
    calendarEvents: calendarCandidates.length,
    calendarOccurrences,
    created,
    emailsEnqueued,
    meetings: meetings.length,
  };
}

interface NotificationCursor {
  createdAt: Date;
  id: string;
}

function encodeCursor(cursor: NotificationCursor) {
  return Buffer.from(`${cursor.createdAt.toISOString()}\n${cursor.id}`, "utf8").toString(
    "base64url",
  );
}

export function decodeNotificationCursor(value: string | null): NotificationCursor | null {
  if (!value || value.length > 512) {
    return null;
  }

  try {
    const [createdAtValue, id, ...extra] = Buffer.from(value, "base64url")
      .toString("utf8")
      .split("\n");
    const createdAt = new Date(createdAtValue);

    if (!id || id.length > 200 || extra.length > 0 || Number.isNaN(createdAt.getTime())) {
      return null;
    }

    return { createdAt, id };
  } catch {
    return null;
  }
}

export async function listNotificationsForUser(
  { id: userId, organizationId }: WorkspaceActor,
  {
    cursor,
    limit = 20,
  }: {
    cursor: NotificationCursor | null;
    limit?: number;
  },
) {
  const pageSize = Math.min(Math.max(Math.trunc(limit), 1), NOTIFICATION_LIST_LIMIT_MAX);
  const [rows, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        body: true,
        createdAt: true,
        href: true,
        id: true,
        meta: true,
        readAt: true,
        title: true,
        type: true,
      },
      take: pageSize + 1,
      where: {
        userId,
        organizationId,
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                { createdAt: cursor.createdAt, id: { lt: cursor.id } },
              ],
            }
          : {}),
      },
    }),
    prisma.notification.count({ where: { readAt: null, organizationId, userId } }),
  ]);
  const hasMore = rows.length > pageSize;
  const notifications = hasMore ? rows.slice(0, pageSize) : rows;
  const last = notifications.at(-1);
  // Only the actor's display name and avatar path leave the server; the rest
  // of `meta` stays internal.
  const actorIdOf = (meta: unknown) =>
    meta && typeof meta === "object" && "actorId" in meta && typeof meta.actorId === "string"
      ? meta.actorId
      : null;
  const actorIds = [
    ...new Set(notifications.map((row) => actorIdOf(row.meta)).filter((id): id is string => Boolean(id))),
  ];
  const actors = actorIds.length
    ? await prisma.user.findMany({
        select: { id: true, image: true, name: true },
        where: { id: { in: actorIds }, memberships: { some: { deactivatedAt: null, organizationId } } },
      })
    : [];
  const actorById = new Map(actors.map((actor) => [actor.id, actor]));

  return {
    nextCursor: hasMore && last ? encodeCursor(last) : null,
    notifications: notifications.map(({ meta, ...notification }) => {
      const actor = actorById.get(actorIdOf(meta) ?? "");
      return {
        ...notification,
        actor: actor ? { image: actor.image, name: actor.name } : null,
        createdAt: notification.createdAt.toISOString(),
        readAt: notification.readAt?.toISOString() ?? null,
      };
    }),
    unreadCount,
  };
}

/**
 * Removes only the caller's notifications in the current workspace.
 */
export async function clearNotificationsForUser({ id: userId, organizationId }: WorkspaceActor) {
  const result = await prisma.notification.deleteMany({ where: { organizationId, userId } });

  return result.count;
}

export async function markNotificationsRead(
  { id: userId, organizationId }: WorkspaceActor,
  input: { all: true } | { ids: string[] },
) {
  const result = await prisma.notification.updateMany({
    data: { readAt: new Date() },
    where: {
      readAt: null,
      organizationId,
      userId,
      ...("ids" in input ? { id: { in: input.ids } } : {}),
    },
  });

  return result.count;
}
