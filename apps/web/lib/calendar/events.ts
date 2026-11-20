import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { requireCalendarMembership, requireEditableCalendarEvent } from "@/lib/calendar/access";
import { resolveCalendarAttendees } from "@/lib/calendar/attendees";
import {
  CalendarError,
  calendarBadRequest,
  calendarForbidden,
  calendarNotFound,
} from "@/lib/calendar/errors";
import { assertOrganizerCanInviteAttendees } from "@/lib/invite-ux";
import {
  expandCalendarEventOccurrences,
  formatRecurrenceRule,
  isRecurrenceInstanceDate,
  normalizeRecurrenceWeekdays,
  recurrenceInstanceKey,
} from "@/lib/calendar/recurrence.mjs";
import type {
  CalendarAttendeeRsvp,
  CalendarAttendeeStatusSummary,
  CalendarEventMutationInput,
  CalendarEventRsvpStatus,
  CalendarFeedEvent,
  CalendarMutationScope,
  CalendarWindow,
  CreateCalendarEventInput,
} from "@/lib/calendar/types";
import { validateRecurrenceConfiguration } from "@/lib/calendar/validation";
import { enqueueMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import {
  createMeetingWithInvites,
  MEETING_MUTATION_TRANSACTION_OPTIONS,
  prepareMeetingCreation,
} from "@/lib/meeting-creation";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import {
  lockMeetingLifecycle,
  updateOrganizedMeeting,
} from "@/lib/meeting-update";
import { createMatchedUserMeetingNotificationsBestEffort } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";
import {
  deleteSearchDocumentBestEffort,
  projectCalendarEventSearchDocumentBestEffort,
  projectMeetingSearchDocumentBestEffort,
} from "@/lib/search/projection";

const DAY_MS = 24 * 60 * 60 * 1_000;
const MAX_EVENT_DURATION_MS = 370 * DAY_MS;

const calendarLinkedMeetingSelect = {
  cancelledAt: true,
  createdAt: true,
  durationMinutes: true,
  editVersion: true,
  endedAt: true,
  id: true,
  lastActiveAt: true,
  scheduledAt: true,
  slug: true,
} satisfies Prisma.MeetingSelect;

const calendarFeedInclude = {
  acl: {
    select: { permission: true, userId: true },
  },
  attendees: {
    orderBy: { email: "asc" as const },
    select: {
      email: true,
      optionality: true,
      respondedAt: true,
      rsvpStatus: true,
      user: { select: { name: true } },
      userId: true,
    },
  },
  meeting: {
    select: calendarLinkedMeetingSelect,
  },
  owner: {
    select: { email: true, id: true, name: true },
  },
  recurrenceExceptions: {
    orderBy: [{ recurrenceInstanceDate: "asc" as const }, { id: "asc" as const }],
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
      visibility: true,
    },
  },
} satisfies Prisma.CalendarEventInclude;

type CalendarFeedRow = Prisma.CalendarEventGetPayload<{
  include: typeof calendarFeedInclude;
}>;

function canRsvpToLinkedMeeting(
  meeting: CalendarFeedRow["meeting"],
  now: Date,
) {
  return Boolean(
    meeting?.scheduledAt
      && !meeting.cancelledAt
      && !meeting.endedAt
      && getMeetingLifecycleStatus(meeting, now) === "upcoming"
  );
}

export interface CalendarActor {
  defaultNotesTemplate: string;
  email: string;
  id: string;
  organizationId?: string;
}

interface CalendarViewer {
  email: string;
  id: string;
  organizationId?: string;
}

function overlapsWindow(start: Date, end: Date, window: CalendarWindow) {
  return start.getTime() < window.end.getTime() && end.getTime() > window.start.getTime();
}

function linkedMeetingEnd(start: Date, durationMinutes: number) {
  return new Date(start.getTime() + durationMinutes * 60_000);
}

function validateEventDuration(startsAt: Date, endsAt: Date) {
  const durationMs = endsAt.getTime() - startsAt.getTime();

  if (durationMs <= 0) {
    throw calendarBadRequest("Event end must be after its start.");
  }

  if (durationMs > MAX_EVENT_DURATION_MS) {
    throw calendarBadRequest("Events cannot be longer than 370 days.");
  }

  return durationMs;
}

function linkedMeetingDurationMinutes(durationMs: number) {
  if (durationMs % 60_000 !== 0) {
    throw calendarBadRequest(
      "Linked meeting duration must be a whole number of minutes.",
    );
  }

  return durationMs / 60_000;
}

function attendeeSummary(
  attendees: CalendarFeedRow["attendees"],
): CalendarAttendeeStatusSummary {
  const summary: CalendarAttendeeStatusSummary = {
    accepted: 0,
    declined: 0,
    pending: 0,
    tentative: 0,
  };

  for (const attendee of attendees) {
    if (attendee.rsvpStatus) {
      summary[attendee.rsvpStatus] += 1;
    } else {
      summary.pending += 1;
    }
  }

  return summary;
}

function attendeeDtos(attendees: CalendarFeedRow["attendees"]): CalendarAttendeeRsvp[] {
  return attendees.map((attendee) => ({
    email: attendee.email,
    name: attendee.user?.name ?? null,
    optionality: attendee.optionality,
    respondedAt: attendee.respondedAt?.toISOString() ?? null,
    rsvpStatus: attendee.rsvpStatus,
  }));
}

function serializeCalendarOccurrence(
  parent: CalendarFeedRow,
  occurrence: ReturnType<typeof expandCalendarEventOccurrences<
    CalendarFeedRow,
    CalendarFeedRow["recurrenceExceptions"][number]
  >>[number],
  viewer: CalendarViewer,
): CalendarFeedEvent {
  const isOwner = parent.ownerId === viewer.id;
  const share = parent.acl.find((entry) => entry.userId === viewer.id);
  const viewerEmail = viewer.email.toLowerCase();
  const viewerAttendee = parent.attendees.find(
    (attendee) =>
      attendee.userId === viewer.id || attendee.email.toLowerCase() === viewerEmail,
  );
  const fullDetails =
    isOwner || Boolean(share) || Boolean(viewerAttendee) || parent.visibility === "org_details";
  const source = occurrence.event;
  const isRecurring = Boolean(parent.recurrenceFreq);
  const recurrenceInstanceDate = isRecurring
    ? occurrence.instanceDate.toISOString()
    : null;
  const recurrenceByWeekday = normalizeRecurrenceWeekdays(parent.recurrenceByWeekday);
  const viewerCanEdit = isOwner || share?.permission === "edit";
  const viewerCanEditSchedule = viewerCanEdit && (isOwner || !parent.meeting);
  const viewerCanDelete = viewerCanEdit && (isOwner || !parent.meeting);

  return {
    allDay: source.allDay,
    durationEditable: viewerCanEditSchedule,
    editable: viewerCanEdit,
    end: occurrence.end.toISOString(),
    extendedProps: {
      attendeeStatusSummary: fullDetails && isOwner
        ? attendeeSummary(parent.attendees)
        : null,
      attendees: fullDetails && isOwner ? attendeeDtos(parent.attendees) : [],
      description: fullDetails ? source.description : null,
      detailsVisibility: fullDetails ? "full" : "busy",
      eventId: parent.id,
      isOwner,
      isRecurring,
      kind: "calendar",
      location: fullDetails ? source.location : null,
      meetingId: fullDetails ? (parent.meeting?.id ?? null) : null,
      meetingPath: fullDetails && parent.meeting ? `/m/${parent.meeting.slug}` : null,
      meetingVersion:
        fullDetails && parent.meeting ? parent.meeting.editVersion ?? 0 : null,
      ownerEmail: fullDetails ? parent.owner.email : null,
      ownerId: parent.ownerId,
      ownerName: fullDetails ? parent.owner.name : null,
      recurrenceByWeekday: fullDetails && recurrenceByWeekday.length
        ? recurrenceByWeekday
        : null,
      recurrenceCount: fullDetails ? parent.recurrenceCount : null,
      recurrenceFreq: fullDetails ? parent.recurrenceFreq : null,
      recurrenceInstanceDate,
      recurrenceInterval: fullDetails ? parent.recurrenceInterval : 1,
      recurrenceRule: fullDetails ? formatRecurrenceRule(parent) : null,
      recurrenceUntil: fullDetails ? parent.recurrenceUntil?.toISOString() ?? null : null,
      seriesEndsAt: parent.endsAt.toISOString(),
      seriesStartsAt: parent.startsAt.toISOString(),
      visibility: parent.visibility,
      viewerCanDelete,
      viewerCanEdit,
      viewerCanEditSchedule,
      viewerCanRsvp: Boolean(viewerAttendee)
        && (!parent.meeting || canRsvpToLinkedMeeting(parent.meeting, new Date())),
      viewerRsvpStatus: viewerAttendee?.rsvpStatus ?? null,
    },
    id: isRecurring
      ? recurrenceInstanceKey(parent.id, occurrence.instanceDate)
      : parent.id,
    start: occurrence.start.toISOString(),
    startEditable: viewerCanEditSchedule,
    title: fullDetails ? source.title : "Busy",
  };
}

function serializeLegacyMeeting(
  meeting: {
    durationMinutes: number;
    editVersion: number | null;
    id: string;
    invites: { email: string }[];
    organizer: { email: string; id: string; name: string };
    organizerId: string;
    scheduledAt: Date | null;
    slug: string;
    title: string;
  },
  viewer: CalendarViewer,
): CalendarFeedEvent | null {
  if (!meeting.scheduledAt) {
    return null;
  }

  const fullDetails =
    meeting.organizerId === viewer.id ||
    meeting.invites.some((invite) => invite.email.toLowerCase() === viewer.email);
  const end = linkedMeetingEnd(meeting.scheduledAt, meeting.durationMinutes);

  return {
    allDay: false,
    durationEditable: false,
    editable: false,
    end: end.toISOString(),
    extendedProps: {
      attendeeStatusSummary: null,
      attendees: [],
      description: null,
      detailsVisibility: fullDetails ? "full" : "busy",
      eventId: meeting.id,
      isOwner: meeting.organizerId === viewer.id,
      isRecurring: false,
      kind: "legacy-meeting",
      location: null,
      meetingId: fullDetails ? meeting.id : null,
      meetingPath: fullDetails ? `/m/${meeting.slug}` : null,
      meetingVersion: fullDetails ? meeting.editVersion ?? 0 : null,
      ownerEmail: fullDetails ? meeting.organizer.email : null,
      ownerId: meeting.organizerId,
      ownerName: fullDetails ? meeting.organizer.name : null,
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInstanceDate: null,
      recurrenceInterval: 1,
      recurrenceRule: null,
      recurrenceUntil: null,
      seriesEndsAt: end.toISOString(),
      seriesStartsAt: meeting.scheduledAt.toISOString(),
      visibility: "legacy",
      viewerCanDelete: false,
      viewerCanEdit: false,
      viewerCanEditSchedule: false,
      viewerCanRsvp: false,
      viewerRsvpStatus: null,
    },
    id: `meeting:${meeting.id}`,
    start: meeting.scheduledAt.toISOString(),
    startEditable: false,
    title: fullDetails ? meeting.title : "Busy",
  };
}

export async function listCalendarEvents(
  viewer: CalendarViewer,
  window: CalendarWindow,
): Promise<CalendarFeedEvent[]> {
  const membership = await requireCalendarMembership(viewer.id);
  const viewerEmail = viewer.email.trim().toLowerCase();
  const [calendarEvents, legacyMeetings] = await Promise.all([
    prisma.calendarEvent.findMany({
      include: calendarFeedInclude,
      orderBy: [{ startsAt: "asc" }, { id: "asc" }],
      where: {
        AND: [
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
              { ownerId: viewer.id },
              { visibility: "org_busy" },
              { visibility: "org_details" },
              { acl: { some: { userId: viewer.id } } },
              {
                attendees: {
                  some: {
                    OR: [{ userId: viewer.id }, { email: viewerEmail }],
                  },
                },
              },
            ],
          },
        ],
        cancelledAt: null,
        organizationId: membership.organizationId,
        recurrenceParentId: null,
      },
    }),
    prisma.meeting.findMany({
      include: {
        invites: { select: { email: true } },
        organizer: { select: { email: true, id: true, name: true } },
      },
      orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
      where: {
        calendarEvent: { is: null },
        cancelledAt: null,
        organizer: {
          memberships: { some: { organizationId: membership.organizationId } },
        },
        scheduledAt: {
          gte: new Date(window.start.getTime() - DAY_MS),
          lt: window.end,
        },
      },
    }),
  ]);

  const events = calendarEvents.flatMap((event) =>
    expandCalendarEventOccurrences(
      event,
      event.recurrenceExceptions,
      window,
    ).map((occurrence) =>
      serializeCalendarOccurrence(event, occurrence, {
        email: viewerEmail,
        id: viewer.id,
      }),
    ),
  );

  for (const meeting of legacyMeetings) {
    const serialized = serializeLegacyMeeting(meeting, {
      email: viewerEmail,
      id: viewer.id,
    });

    if (
      serialized &&
      meeting.scheduledAt &&
      overlapsWindow(
        meeting.scheduledAt,
        linkedMeetingEnd(meeting.scheduledAt, meeting.durationMinutes),
        window,
      )
    ) {
      events.push(serialized);
    }
  }

  return events.sort(
    (left, right) =>
      new Date(left.start).getTime() - new Date(right.start).getTime() ||
      left.id.localeCompare(right.id),
  );
}

async function resolveEventParticipants(
  transaction: Prisma.TransactionClient,
  organizationId: string,
  actor: CalendarActor,
  input: CreateCalendarEventInput,
) {
  const coHostEmailSet = new Set(input.coHostEmails);
  const optionalAttendeeEmailSet = new Set(input.optionalAttendeeEmails);
  const attendeeEmails = input.attendeeEmails.filter(
    (email) => email !== actor.email.trim().toLowerCase(),
  );
  const sharedUserIds = input.shares
    .map((share) => share.userId)
    .filter((userId) => userId !== actor.id);
  const [attendees, sharedMemberships] = await Promise.all([
    resolveCalendarAttendees(transaction, organizationId, attendeeEmails),
    sharedUserIds.length > 0
      ? transaction.membership.findMany({
          select: { userId: true },
          where: { organizationId, userId: { in: sharedUserIds } },
        })
      : Promise.resolve([]),
  ]);
  const validShareIds = new Set(sharedMemberships.map(({ userId }) => userId));

  if (validShareIds.size !== new Set(sharedUserIds).size) {
    throw calendarForbidden("Events can only be shared with members of your organization.");
  }

  return {
    attendees: attendees.map((attendee) => ({
      email: attendee.email,
      optionality: optionalAttendeeEmailSet.has(attendee.email)
        ? ("optional" as const)
        : ("required" as const),
      status: "invited" as const,
      userId: attendee.userId,
    })),
    meetingParticipants: attendees.map((attendee) => ({
      email: attendee.email,
      isCoHost: coHostEmailSet.has(attendee.email),
      name: attendee.name ?? undefined,
      optionality: optionalAttendeeEmailSet.has(attendee.email)
        ? ("optional" as const)
        : ("required" as const),
    })),
    shares: input.shares
      .filter((share) => share.userId !== actor.id)
      .map((share) => ({
        permission: share.permission,
        userId: share.userId,
      })),
  };
}

export async function createCalendarEvent(
  actor: CalendarActor,
  input: CreateCalendarEventInput,
) {
  const durationMs = validateEventDuration(input.startsAt, input.endsAt);

  if (input.makeMeeting) {
    linkedMeetingDurationMinutes(durationMs);
    try {
      assertOrganizerCanInviteAttendees(
        actor.email,
        input.attendeeEmails.length,
      );
    } catch {
      throw calendarBadRequest(
        "Add a real email address to your account before inviting attendees.",
      );
    }
  }

  const meetingPreparation = input.makeMeeting
    ? await prepareMeetingCreation({
        defaultNotesTemplate: actor.defaultNotesTemplate,
        organizerId: actor.id,
        slugBase: input.title,
      })
    : null;

  const result = await prisma.$transaction(async (transaction) => {
    const membership = await requireCalendarMembership(
      actor.id,
      transaction,
      actor.organizationId,
    );
    const resolved = await resolveEventParticipants(
      transaction,
      membership.organizationId,
      actor,
      input,
    );
    const meeting = meetingPreparation
      ? await createMeetingWithInvites(transaction, {
          agenda: input.agenda,
          durationMinutes: linkedMeetingDurationMinutes(durationMs),
          meetingType: input.meetingType,
          notesTemplate: meetingPreparation.notesTemplate,
          organizerId: actor.id,
          participants: resolved.meetingParticipants,
          scheduledAt: input.startsAt,
          scheduledTimeZone: input.scheduledTimeZone,
          slug: meetingPreparation.slug,
          title: input.title,
        })
      : null;
    const event = await transaction.calendarEvent.create({
      select: { id: true },
      data: {
        acl: { create: resolved.shares },
        allDay: input.allDay,
        attendees: { create: resolved.attendees },
        description: input.description,
        endsAt: input.endsAt,
        location: input.location,
        meetingId: meeting?.id,
        organizationId: membership.organizationId,
        ownerId: actor.id,
        recurrenceByWeekday: input.recurrenceByWeekday ?? Prisma.DbNull,
        recurrenceCount: input.recurrenceCount,
        recurrenceFreq: input.recurrenceFreq,
        recurrenceInterval: input.recurrenceInterval,
        recurrenceRule: formatRecurrenceRule(input),
        recurrenceUntil: input.recurrenceUntil,
        scheduledTimeZone: input.scheduledTimeZone,
        startsAt: input.startsAt,
        title: input.title,
        visibility: input.visibility,
      },
    });
    if (!meeting) {
      await enqueueMeetingEmailOutboxJobs(transaction, {
        calendarEventId: event.id,
        kind: "event_confirmation",
        recipientEmails: [actor.email],
      });
    }
    await projectCalendarEventSearchDocumentBestEffort(transaction, event.id);

    return {
      eventId: event.id,
      meetingId: meeting?.id ?? null,
      meetingPath: meeting ? `/m/${meeting.slug}` : null,
      meetingSlug: meeting?.slug ?? null,
      notificationInput: meeting
        ? {
            meetingId: meeting.id,
            meetingSlug: meeting.slug,
            meetingTitle: meeting.title,
            recipientEmails: meeting.invites.map((invite) => invite.email),
            type: "meeting_invited" as const,
          }
        : null,
    };
  }, MEETING_MUTATION_TRANSACTION_OPTIONS);

  if (result.notificationInput) {
    await createMatchedUserMeetingNotificationsBestEffort(result.notificationInput);
  }

  return {
    eventId: result.eventId,
    meetingId: result.meetingId,
    meetingPath: result.meetingPath,
    meetingSlug: result.meetingSlug,
  };
}

function hasOccurrenceSeriesOnlyChanges(input: CalendarEventMutationInput) {
  return [
    "recurrenceByWeekday",
    "recurrenceCount",
    "recurrenceFreq",
    "recurrenceInterval",
    "recurrenceRule",
    "recurrenceUntil",
    "visibility",
  ].some((key) => key in input);
}

async function updateCalendarOccurrence(
  transaction: Prisma.TransactionClient,
  event: Awaited<ReturnType<typeof requireEditableCalendarEvent>>["event"],
  input: CalendarEventMutationInput,
) {
  const instanceDate = input.recurrenceInstanceDate;

  if (!event.recurrenceFreq || !instanceDate) {
    throw calendarBadRequest("This event is not a recurring series.");
  }
  if (!isRecurrenceInstanceDate(event, instanceDate)) {
    throw calendarBadRequest("recurrenceInstanceDate is not part of this series.");
  }
  if (hasOccurrenceSeriesOnlyChanges(input)) {
    throw calendarBadRequest(
      "Recurrence and visibility settings can only be changed for the entire series.",
    );
  }

  const existing = await transaction.calendarEvent.findFirst({
    where: {
      recurrenceInstanceDate: instanceDate,
      recurrenceParentId: event.id,
    },
  });
  const baseStart = existing?.startsAt ?? instanceDate;
  const baseEnd = existing?.endsAt ?? new Date(
    instanceDate.getTime() + event.endsAt.getTime() - event.startsAt.getTime(),
  );
  const startsAt = input.startsAt ?? baseStart;
  const endsAt = input.endsAt ?? baseEnd;

  validateEventDuration(startsAt, endsAt);

  const data = {
    allDay: input.allDay ?? existing?.allDay ?? event.allDay,
    cancelledAt: null,
    description: input.description !== undefined
      ? input.description
      : existing?.description ?? event.description,
    endsAt,
    location: input.location !== undefined
      ? input.location
      : existing?.location ?? event.location,
    startsAt,
    title: input.title ?? existing?.title ?? event.title,
    visibility: input.visibility ?? existing?.visibility ?? event.visibility,
  };
  const exception = await transaction.calendarEvent.upsert({
    create: {
      ...data,
      organizationId: event.organizationId,
      ownerId: event.ownerId,
      recurrenceInstanceDate: instanceDate,
      recurrenceParentId: event.id,
    },
    update: data,
    where: {
      recurrenceParentId_recurrenceInstanceDate: {
        recurrenceInstanceDate: instanceDate,
        recurrenceParentId: event.id,
      },
    },
  });
  await projectCalendarEventSearchDocumentBestEffort(transaction, exception.id);

  return {
    eventId: event.id,
    exceptionId: exception.id,
    meetingId: null,
    recurrenceInstanceDate: instanceDate.toISOString(),
    scope: "occurrence" as const,
  };
}

export async function updateCalendarEvent(
  viewerUserId: string,
  eventId: string,
  input: CalendarEventMutationInput,
  organizationId?: string,
) {
  return prisma.$transaction(async (transaction) => {
    const { event } = await requireEditableCalendarEvent(
      transaction,
      eventId,
      viewerUserId,
      organizationId,
    );

    if (event.meeting && event.meeting.organizerId !== viewerUserId) {
      const organizerOnlyFields = [
        "allDay",
        "endsAt",
        "recurrenceByWeekday",
        "recurrenceCount",
        "recurrenceFreq",
        "recurrenceInterval",
        "recurrenceRule",
        "recurrenceUntil",
        "scheduledTimeZone",
        "startsAt",
        "title",
      ] as const;
      const changesOrganizerOnlyField = organizerOnlyFields.some(
        (field) => field in input,
      );

      if (
        changesOrganizerOnlyField
        || input.scope !== "series"
        || input.recurrenceInstanceDate !== null
      ) {
        throw calendarForbidden(
          "Meeting editors can change only calendar description, location, and visibility. The organizer controls the title and schedule.",
        );
      }
    }

    if (input.scope === "occurrence") {
      return updateCalendarOccurrence(transaction, event, input);
    }

    const startsAt = input.startsAt ?? event.startsAt;
    const endsAt = input.endsAt ?? event.endsAt;
    const durationMs = validateEventDuration(startsAt, endsAt);
    const recurrenceFreq = input.recurrenceFreq !== undefined
      ? input.recurrenceFreq
      : event.recurrenceFreq;
    if (
      !recurrenceFreq &&
      (
        input.recurrenceByWeekday != null ||
        input.recurrenceCount != null ||
        input.recurrenceUntil != null ||
        (input.recurrenceInterval !== undefined && input.recurrenceInterval !== 1)
      )
    ) {
      throw calendarBadRequest("Recurrence details require recurrenceFreq.");
    }
    const recurrenceInterval = recurrenceFreq
      ? input.recurrenceInterval ?? event.recurrenceInterval
      : 1;
    const recurrenceByWeekday = recurrenceFreq === "weekly"
      ? input.recurrenceByWeekday !== undefined
        ? input.recurrenceByWeekday
        : normalizeRecurrenceWeekdays(event.recurrenceByWeekday)
      : null;
    const recurrenceUntil = recurrenceFreq
      ? input.recurrenceUntil !== undefined
        ? input.recurrenceUntil
        : event.recurrenceUntil
      : null;
    const recurrenceCount = recurrenceFreq
      ? input.recurrenceCount !== undefined
        ? input.recurrenceCount
        : event.recurrenceCount
      : null;

    validateRecurrenceConfiguration({
      recurrenceByWeekday,
      recurrenceCount,
      recurrenceFreq,
      recurrenceInterval,
      recurrenceUntil,
      startsAt,
    });

    const changesMeetingDerivedField =
      Boolean(event.meeting)
      && (
        "title" in input
        || "startsAt" in input
        || "endsAt" in input
        || "scheduledTimeZone" in input
      );

    if (event.meeting && changesMeetingDerivedField) {
      if (event.meeting.organizerId !== viewerUserId) {
        throw calendarForbidden(
          "Only the meeting organizer can change the title or schedule.",
        );
      }
      if (input.expectedMeetingVersion === undefined) {
        throw calendarBadRequest(
          "expectedMeetingVersion is required when changing a linked meeting.",
        );
      }

      if (event.meeting.cancelledAt) {
        throw new CalendarError("Cancelled meetings cannot be moved.", 409, "meeting_cancelled");
      }

      if (startsAt.getTime() <= Date.now()) {
        throw calendarBadRequest("Meetings must remain scheduled in the future.");
      }

      if (durationMs > DAY_MS) {
        throw calendarBadRequest("Meetings cannot be longer than 24 hours.");
      }
      if (input.scheduledTimeZone === null) {
        throw calendarBadRequest("Linked meetings require a valid time zone.");
      }

      await enforceRateLimit({
        ...RATE_LIMIT_POLICIES.meetingUpdates,
        client: transaction,
        userId: viewerUserId,
      });

      await updateOrganizedMeeting(transaction, {
        actorEmail: event.meeting.organizer.email,
        actorId: viewerUserId,
        agenda: event.meeting.agenda,
        durationMinutes: linkedMeetingDurationMinutes(durationMs),
        expectedVersion: input.expectedMeetingVersion,
        meetingId: event.meeting.id,
        scheduledAt: startsAt,
        scheduledTimeZone:
          input.scheduledTimeZone !== undefined
            ? input.scheduledTimeZone
            : event.meeting.scheduledTimeZone,
        synchronizeLinkedCalendarEvent: false,
        title: input.title ?? event.meeting.title,
      });
    }

    const recurrenceConfiguration = {
      recurrenceByWeekday,
      recurrenceCount,
      recurrenceFreq,
      recurrenceInterval,
      recurrenceUntil,
      startsAt,
      endsAt,
    };
    const changes: Partial<CalendarEventMutationInput> = { ...input };
    delete changes.expectedMeetingVersion;
    delete changes.recurrenceInstanceDate;
    delete changes.scope;

    await transaction.calendarEvent.update({
      data: {
        ...changes,
        recurrenceByWeekday: recurrenceByWeekday ?? Prisma.DbNull,
        recurrenceCount,
        recurrenceFreq,
        recurrenceInterval,
        recurrenceRule: formatRecurrenceRule(recurrenceConfiguration),
        recurrenceUntil,
      },
      where: { id: event.id },
    });
    await projectCalendarEventSearchDocumentBestEffort(transaction, event.id);

    if (!recurrenceFreq) {
      const removedExceptions = await transaction.calendarEvent.findMany({
        select: { id: true },
        where: { recurrenceParentId: event.id },
      });
      await transaction.calendarEvent.deleteMany({
        where: { recurrenceParentId: event.id },
      });
      for (const exception of removedExceptions) {
        await deleteSearchDocumentBestEffort(transaction, "event", exception.id);
      }
    }

    return {
      eventId: event.id,
      meetingId: event.meetingId,
      scope: "series" as const,
    };
  }, MEETING_MUTATION_TRANSACTION_OPTIONS);
}

async function cancelCalendarOccurrence(
  transaction: Prisma.TransactionClient,
  event: Awaited<ReturnType<typeof requireEditableCalendarEvent>>["event"],
  recurrenceInstanceDate: Date | null,
) {
  if (!event.recurrenceFreq || !recurrenceInstanceDate) {
    throw calendarBadRequest("This event is not a recurring series.");
  }
  if (!isRecurrenceInstanceDate(event, recurrenceInstanceDate)) {
    throw calendarBadRequest("recurrenceInstanceDate is not part of this series.");
  }

  const existing = await transaction.calendarEvent.findFirst({
    where: {
      recurrenceInstanceDate,
      recurrenceParentId: event.id,
    },
  });
  const startsAt = existing?.startsAt ?? recurrenceInstanceDate;
  const endsAt = existing?.endsAt ?? new Date(
    recurrenceInstanceDate.getTime() + event.endsAt.getTime() - event.startsAt.getTime(),
  );
  const cancelledAt = new Date();
  const exception = await transaction.calendarEvent.upsert({
    create: {
      allDay: existing?.allDay ?? event.allDay,
      cancelledAt,
      description: existing?.description ?? event.description,
      endsAt,
      location: existing?.location ?? event.location,
      organizationId: event.organizationId,
      ownerId: event.ownerId,
      recurrenceInstanceDate,
      recurrenceParentId: event.id,
      startsAt,
      title: existing?.title ?? event.title,
      visibility: existing?.visibility ?? event.visibility,
    },
    update: { cancelledAt },
    where: {
      recurrenceParentId_recurrenceInstanceDate: {
        recurrenceInstanceDate,
        recurrenceParentId: event.id,
      },
    },
  });
  await projectCalendarEventSearchDocumentBestEffort(transaction, exception.id);

  return {
    eventId: event.id,
    exceptionId: exception.id,
    meetingCancelled: false,
    recurrenceInstanceDate: recurrenceInstanceDate.toISOString(),
    scope: "occurrence" as const,
  };
}

export async function deleteCalendarEvent(
  viewerUserId: string,
  eventId: string,
  target: {
    recurrenceInstanceDate: Date | null;
    scope: CalendarMutationScope;
  },
  organizationId?: string,
) {
  return prisma.$transaction(async (transaction) => {
    const { event } = await requireEditableCalendarEvent(
      transaction,
      eventId,
      viewerUserId,
      organizationId,
    );

    if (event.meeting && event.meeting.organizerId !== viewerUserId) {
      throw calendarForbidden("Only the meeting organizer can delete this event.");
    }

    if (target.scope === "occurrence") {
      return cancelCalendarOccurrence(
        transaction,
        event,
        target.recurrenceInstanceDate,
      );
    }

    let meetingCancelled = false;

    if (event.meeting) {
      await lockMeetingLifecycle(transaction, event.meeting.id);
      const currentMeeting = await transaction.meeting.findUnique({
        select: {
          cancelledAt: true,
          editVersion: true,
          id: true,
          invites: { select: { email: true } },
          scheduledAt: true,
        },
        where: { id: event.meeting.id },
      });

      if (
        currentMeeting &&
        !currentMeeting.cancelledAt &&
        currentMeeting.scheduledAt &&
        currentMeeting.scheduledAt.getTime() > Date.now()
      ) {
        const cancelledAt = new Date();
        const currentVersion = currentMeeting.editVersion ?? 0;
        const cancellation = await transaction.meeting.updateMany({
          data: {
            cancelledAt,
            editVersion: currentVersion + 1,
          },
          where: {
            cancelledAt: null,
            id: currentMeeting.id,
            scheduledAt: { gt: cancelledAt },
            ...(currentVersion === 0
              ? { OR: [{ editVersion: null }, { editVersion: 0 }] }
              : { editVersion: currentVersion }),
          },
        });
        meetingCancelled = cancellation.count === 1;

        if (meetingCancelled) {
          await enqueueMeetingEmailOutboxJobs(transaction, {
            kind: "cancellation",
            meetingEditVersion: currentVersion + 1,
            meetingId: currentMeeting.id,
            recipientEmails: currentMeeting.invites.map((invite) => invite.email),
          });
        }
      }
    }

    const removedEventIds = await transaction.calendarEvent.findMany({
      select: { id: true },
      where: {
        OR: [{ id: event.id }, { recurrenceParentId: event.id }],
      },
    });
    await transaction.calendarEvent.delete({ where: { id: event.id } });
    for (const removedEvent of removedEventIds) {
      await deleteSearchDocumentBestEffort(transaction, "event", removedEvent.id);
    }
    if (meetingCancelled && event.meetingId) {
      await projectMeetingSearchDocumentBestEffort(transaction, event.meetingId);
    }

    return {
      eventId: event.id,
      meetingCancelled,
      scope: "series" as const,
    };
  }, MEETING_MUTATION_TRANSACTION_OPTIONS);
}

async function requireCalendarEventRsvpAttendee(
  transaction: Prisma.TransactionClient,
  viewer: CalendarViewer,
  eventId: string,
) {
  const membership = await requireCalendarMembership(
    viewer.id,
    transaction,
    viewer.organizationId,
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

  const seriesEventId = requestedEvent.recurrenceParentId ?? requestedEvent.id;
  const seriesEvent = await transaction.calendarEvent.findFirst({
    select: {
      id: true,
      meeting: { select: calendarLinkedMeetingSelect },
    },
    where: {
      id: seriesEventId,
      organizationId: membership.organizationId,
    },
  });

  if (!seriesEvent) {
    throw calendarNotFound();
  }

  const normalizedEmail = viewer.email.trim().toLowerCase();
  const attendee = await transaction.calendarEventAttendee.findFirst({
    select: { email: true, id: true, respondedAt: true, rsvpStatus: true },
    where: {
      eventId: seriesEvent.id,
      OR: [
        { userId: viewer.id },
        { email: { equals: normalizedEmail, mode: "insensitive" } },
      ],
    },
  });

  if (!attendee) {
    throw calendarForbidden("Only an event attendee can respond to this invitation.");
  }

  return { attendee, normalizedEmail, seriesEvent };
}

export async function inspectCalendarEventRsvp(
  viewer: CalendarViewer,
  eventId: string,
) {
  return prisma.$transaction(async (transaction) => {
    const { attendee, seriesEvent } = await requireCalendarEventRsvpAttendee(
      transaction,
      viewer,
      eventId,
    );

    return {
      currentRsvpStatus: attendee.rsvpStatus,
      eventId: seriesEvent.id,
      respondedAt: attendee.respondedAt?.toISOString() ?? null,
    };
  });
}

export async function updateCalendarEventRsvp(
  viewer: CalendarViewer,
  eventId: string,
  rsvpStatus: CalendarEventRsvpStatus,
) {
  return prisma.$transaction(async (transaction) => {
    const { attendee, normalizedEmail, seriesEvent } =
      await requireCalendarEventRsvpAttendee(transaction, viewer, eventId);

    const respondedAt = new Date();

    if (
      seriesEvent.meeting
      && !canRsvpToLinkedMeeting(seriesEvent.meeting, respondedAt)
    ) {
      throw new CalendarError(
        "RSVP is closed for this meeting.",
        409,
        "meeting_rsvp_closed",
      );
    }

    const update = await transaction.calendarEventAttendee.updateMany({
      data: { respondedAt, rsvpStatus },
      where: {
        eventId: seriesEvent.id,
        id: attendee.id,
        OR: [
          { userId: viewer.id },
          { email: { equals: normalizedEmail, mode: "insensitive" } },
        ],
      },
    });

    if (update.count !== 1) {
      throw calendarForbidden("The attendee response target changed. Refresh and try again.");
    }

    if (seriesEvent.meeting) {
      const inviteByAttendeeEmail = await transaction.meetingInvite.findFirst({
        select: { id: true },
        where: {
          email: { equals: attendee.email, mode: "insensitive" },
          meetingId: seriesEvent.meeting.id,
        },
      });
      const invite = inviteByAttendeeEmail
        ?? (attendee.email.trim().toLowerCase() !== normalizedEmail
          ? await transaction.meetingInvite.findFirst({
              select: { id: true },
              where: {
                email: { equals: normalizedEmail, mode: "insensitive" },
                meetingId: seriesEvent.meeting.id,
              },
            })
          : null);

      if (!invite) {
        throw calendarForbidden(
          "The linked meeting invitation could not be matched. Refresh and try again.",
        );
      }

      const inviteUpdate = await transaction.meetingInvite.updateMany({
        data: { respondedAt, rsvpStatus },
        where: {
          id: invite.id,
          meetingId: seriesEvent.meeting.id,
          meeting: {
            cancelledAt: null,
            endedAt: null,
            id: seriesEvent.meeting.id,
            scheduledAt: {
              equals: seriesEvent.meeting.scheduledAt,
              gt: respondedAt,
            },
          },
        },
      });

      if (inviteUpdate.count !== 1) {
        throw new CalendarError(
          "RSVP is closed for this meeting.",
          409,
          "meeting_rsvp_closed",
        );
      }
    }

    return {
      eventId: seriesEvent.id,
      meetingSlug: seriesEvent.meeting?.slug ?? null,
      respondedAt: respondedAt.toISOString(),
      rsvpStatus,
      scope: "series" as const,
    };
  });
}
