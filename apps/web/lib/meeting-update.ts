import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { resolveCalendarAttendees } from "@/lib/calendar/attendees";
import type { MeetingType } from "@/lib/calendar/types";
import { assertOrganizerCanInviteAttendees } from "@/lib/invite-ux";
import { normalizeMeetingAgenda } from "@/lib/meeting-agenda";
import { enqueueMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import { enforceRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";
import {
  projectCalendarEventSearchDocumentBestEffort,
  projectMeetingSearchDocumentBestEffort,
} from "@/lib/search/projection";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPLICIT_ISO_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const MAX_INVITEES = 100;

export interface MeetingUpdateRequest {
  agenda: string | null;
  coHostInviteeEmails?: string[];
  durationMinutes: number;
  expectedVersion: number;
  inviteeEmails: string[];
  meetingType?: MeetingType;
  optionalInviteeEmails?: string[];
  scheduledAt: Date;
  scheduledTimeZone: string;
  title: string;
}

export interface OrganizedMeetingUpdateInput {
  actorEmail: string;
  actorId: string;
  organizationId: string;
  agenda: string | null;
  desiredCoHostInviteeEmails?: string[];
  desiredInviteeEmails?: string[];
  desiredOptionalInviteeEmails?: string[];
  durationMinutes: number;
  expectedVersion: number;
  meetingId: string;
  meetingType?: MeetingType;
  scheduledAt: Date;
  scheduledTimeZone: string | null;
  synchronizeLinkedCalendarEvent: boolean;
  title: string;
}

export class MeetingUpdateNotFoundError extends Error {
  constructor() {
    super("Meeting not found.");
    this.name = "MeetingUpdateNotFoundError";
  }
}

export class MeetingUpdateForbiddenError extends Error {
  constructor() {
    super("Only the meeting organizer can edit this meeting.");
    this.name = "MeetingUpdateForbiddenError";
  }
}

export class MeetingUpdateCancelledError extends Error {
  constructor() {
    super("Cancelled meetings cannot be edited.");
    this.name = "MeetingUpdateCancelledError";
  }
}

export class MeetingUpdateConflictError extends Error {
  readonly currentVersion: number;

  constructor(currentVersion: number) {
    super("This meeting changed since you opened it. Refresh and try again.");
    this.currentVersion = currentVersion;
    this.name = "MeetingUpdateConflictError";
  }
}

function recordValue(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Request body must be a JSON object.");
  }

  return value as Record<string, unknown>;
}

function validTimeZone(value: string) {
  if (!value || value.length > 100) {
    return false;
  }

  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return true;
  } catch {
    return false;
  }
}

function normalizeEmails(value: unknown, fieldName = "inviteeEmails") {
  if (!Array.isArray(value)) {
    throw new Error(`${fieldName} must be an array of email addresses.`);
  }
  if (value.length > MAX_INVITEES) {
    throw new Error(`Meetings support at most ${MAX_INVITEES} invitees.`);
  }
  if (value.some((entry) => typeof entry !== "string")) {
    throw new Error(`${fieldName} must be an array of email addresses.`);
  }

  const emails = [
    ...new Set(
      value
        .map((entry) => (entry as string).trim().toLowerCase())
        .filter(Boolean),
    ),
  ];

  if (emails.length > MAX_INVITEES) {
    throw new Error(`Meetings support at most ${MAX_INVITEES} invitees.`);
  }

  const invalid = emails.find((email) => !EMAIL_PATTERN.test(email));
  if (invalid) {
    throw new Error(`Invalid invitee email: ${invalid}`);
  }

  return emails;
}

function meetingTypeValue(value: unknown): MeetingType | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === "regular" || value === "webinar") {
    return value;
  }

  throw new Error("meetingType must be regular or webinar.");
}

export function parseMeetingUpdateInput(value: unknown): MeetingUpdateRequest {
  const body = recordValue(value);
  if ("organizerId" in body) {
    throw new Error("organizerId is not accepted.");
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    throw new Error("Meeting title is required.");
  }
  if (title.length > 200) {
    throw new Error("Meeting title cannot exceed 200 characters.");
  }

  const expectedVersion = body.expectedVersion;
  if (!Number.isSafeInteger(expectedVersion) || (expectedVersion as number) < 0) {
    throw new Error("expectedVersion must be a non-negative integer.");
  }

  const durationMinutes = body.durationMinutes;
  if (
    !Number.isSafeInteger(durationMinutes)
    || (durationMinutes as number) < 1
    || (durationMinutes as number) > 1_440
  ) {
    throw new Error("Duration must be a whole number between 1 and 1440 minutes.");
  }

  const scheduledTimeZone =
    typeof body.scheduledTimeZone === "string"
      ? body.scheduledTimeZone.trim()
      : "";
  if (!validTimeZone(scheduledTimeZone)) {
    throw new Error("scheduledTimeZone must be a valid IANA time zone.");
  }

  const scheduledAtValue =
    typeof body.scheduledAt === "string" ? body.scheduledAt.trim() : "";
  if (!EXPLICIT_ISO_INSTANT_PATTERN.test(scheduledAtValue)) {
    throw new Error("scheduledAt must be an ISO date-time with an explicit offset or Z.");
  }
  const scheduledAt = new Date(scheduledAtValue);
  if (!Number.isFinite(scheduledAt.getTime())) {
    throw new Error("scheduledAt is invalid.");
  }
  if (scheduledAt.getTime() <= Date.now()) {
    throw new Error("Meeting start must be in the future.");
  }

  const inviteeEmails = normalizeEmails(body.inviteeEmails);
  const optionalInviteeEmails =
    body.optionalInviteeEmails === undefined
      ? undefined
      : normalizeEmails(body.optionalInviteeEmails, "optionalInviteeEmails");
  const coHostInviteeEmails =
    body.coHostInviteeEmails === undefined
      ? undefined
      : normalizeEmails(body.coHostInviteeEmails, "coHostInviteeEmails");
  const meetingType = meetingTypeValue(body.meetingType);
  const unknownOptionalInviteeEmail = optionalInviteeEmails?.find(
    (email) => !inviteeEmails.includes(email),
  );
  if (unknownOptionalInviteeEmail) {
    throw new Error("optionalInviteeEmails must be a subset of inviteeEmails.");
  }
  const unknownCoHostInviteeEmail = coHostInviteeEmails?.find(
    (email) => !inviteeEmails.includes(email),
  );
  if (unknownCoHostInviteeEmail) {
    throw new Error("coHostInviteeEmails must be a subset of inviteeEmails.");
  }
  const optionalCoHostInviteeEmail = coHostInviteeEmails?.find((email) =>
    optionalInviteeEmails?.includes(email),
  );
  if (optionalCoHostInviteeEmail) {
    throw new Error("Co-hosts cannot be optional attendees.");
  }

  return {
    agenda: normalizeMeetingAgenda(body.agenda ?? null),
    ...(coHostInviteeEmails ? { coHostInviteeEmails } : {}),
    durationMinutes: durationMinutes as number,
    expectedVersion: expectedVersion as number,
    inviteeEmails,
    ...(meetingType ? { meetingType } : {}),
    optionalInviteeEmails,
    scheduledAt,
    scheduledTimeZone,
    title,
  };
}

export async function lockMeetingLifecycle(
  transaction: Prisma.TransactionClient,
  meetingId: string,
) {
  await transaction.$queryRaw`
    SELECT pg_advisory_xact_lock(
      hashtextextended(${`meeting-lifecycle:${meetingId}`}, 0)
    )::text
  `;
}

function normalizedEmail(value: string) {
  return value.trim().toLowerCase();
}

function versionPredicate(expectedVersion: number): Prisma.MeetingWhereInput {
  return expectedVersion === 0
    ? { OR: [{ editVersion: null }, { editVersion: 0 }] }
    : { editVersion: expectedVersion };
}

export async function updateOrganizedMeeting(
  transaction: Prisma.TransactionClient,
  input: OrganizedMeetingUpdateInput,
) {
  await lockMeetingLifecycle(transaction, input.meetingId);

  const meeting = await transaction.meeting.findUnique({
    include: {
      calendarEvent: {
        include: {
          attendees: {
            orderBy: { email: "asc" },
          },
        },
      },
      invites: {
        orderBy: { email: "asc" },
      },
      organizer: {
        select: { email: true, name: true },
      },
    },
    where: { id: input.meetingId, organizationId: input.organizationId },
  });

  if (!meeting) {
    throw new MeetingUpdateNotFoundError();
  }
  if (meeting.organizerId !== input.actorId) {
    throw new MeetingUpdateForbiddenError();
  }
  if (meeting.cancelledAt) {
    throw new MeetingUpdateCancelledError();
  }

  const currentVersion = meeting.editVersion ?? 0;
  if (currentVersion !== input.expectedVersion) {
    throw new MeetingUpdateConflictError(currentVersion);
  }

  const organizerEmail = normalizedEmail(meeting.organizer.email);
  const desiredInviteeEmails = input.desiredInviteeEmails === undefined
    ? meeting.invites.map((invite) => normalizedEmail(invite.email))
    : normalizeEmails(input.desiredInviteeEmails)
        .filter((email) => email !== organizerEmail)
        .sort();

  if (desiredInviteeEmails.length > MAX_INVITEES) {
    throw new Error(`Meetings support at most ${MAX_INVITEES} invitees.`);
  }
  const currentInvitesByEmail = new Map(
    meeting.invites.map((invite) => [normalizedEmail(invite.email), invite]),
  );
  const desiredEmailSet = new Set(desiredInviteeEmails);
  const normalizedAgenda = normalizeMeetingAgenda(input.agenda);
  const meetingType = input.meetingType ?? meeting.meetingType;
  const desiredOptionalInviteeEmails =
    input.desiredOptionalInviteeEmails === undefined
      ? meeting.invites
          .map((invite) => ({
            email: normalizedEmail(invite.email),
            optionality: invite.optionality,
          }))
          .filter((invite) => invite.optionality === "optional")
          .map((invite) => invite.email)
          .filter((email) => desiredEmailSet.has(email))
      : normalizeEmails(
          input.desiredOptionalInviteeEmails,
          "desiredOptionalInviteeEmails",
        );
  const unknownOptionalInviteeEmail = desiredOptionalInviteeEmails.find(
    (email) => !desiredEmailSet.has(email),
  );
  if (unknownOptionalInviteeEmail) {
    throw new Error(
      "desiredOptionalInviteeEmails must be a subset of desiredInviteeEmails.",
    );
  }
  const desiredOptionalInviteeEmailSet = new Set(desiredOptionalInviteeEmails);
  const requestedCoHostInviteeEmails =
    input.desiredCoHostInviteeEmails === undefined
      ? meeting.invites
          .filter((invite) => invite.isCoHost)
          .map((invite) => normalizedEmail(invite.email))
          .filter((email) => desiredEmailSet.has(email))
      : normalizeEmails(
          input.desiredCoHostInviteeEmails,
          "desiredCoHostInviteeEmails",
        );
  const unknownCoHostInviteeEmail = requestedCoHostInviteeEmails.find(
    (email) => !desiredEmailSet.has(email),
  );
  if (unknownCoHostInviteeEmail) {
    throw new Error(
      "desiredCoHostInviteeEmails must be a subset of desiredInviteeEmails.",
    );
  }
  const optionalCoHostInviteeEmail = requestedCoHostInviteeEmails.find((email) =>
    desiredOptionalInviteeEmailSet.has(email),
  );
  if (optionalCoHostInviteeEmail) {
    throw new Error("Co-hosts cannot be optional attendees.");
  }
  if (meetingType !== "webinar" && requestedCoHostInviteeEmails.length > 0) {
    throw new Error("Co-hosts are only supported in webinars.");
  }
  const desiredCoHostInviteeEmailSet = new Set(
    meetingType === "webinar" ? requestedCoHostInviteeEmails : [],
  );
  const retained = desiredInviteeEmails
    .map((email) => currentInvitesByEmail.get(email))
    .filter((invite): invite is NonNullable<typeof invite> => Boolean(invite));
  const addedEmails = desiredInviteeEmails.filter(
    (email) => !currentInvitesByEmail.has(email),
  );
  const removedInvites = meeting.invites.filter(
    (invite) => !desiredEmailSet.has(normalizedEmail(invite.email)),
  );
  const optionalityUpdates = retained.filter(
    (invite) =>
      invite.optionality
      !== (desiredOptionalInviteeEmailSet.has(normalizedEmail(invite.email))
        ? "optional"
        : "required"),
  );
  const coHostUpdates = retained.filter(
    (invite) =>
      invite.isCoHost
      !== desiredCoHostInviteeEmailSet.has(normalizedEmail(invite.email)),
  );

  const materialChanged =
    meeting.title !== input.title
    || meeting.agenda !== normalizedAgenda
    || meeting.scheduledAt?.getTime() !== input.scheduledAt.getTime()
    || meeting.scheduledTimeZone !== input.scheduledTimeZone
    || meeting.durationMinutes !== input.durationMinutes
    || meeting.meetingType !== meetingType;
  const inviteesChanged =
    addedEmails.length > 0
    || coHostUpdates.length > 0
    || optionalityUpdates.length > 0
    || removedInvites.length > 0;

  if (!materialChanged && !inviteesChanged) {
    return {
      addedInviteeEmails: [] as string[],
      meeting,
      noOp: true,
      removedInviteeEmails: [] as string[],
      version: currentVersion,
    };
  }

  if (addedEmails.length > 0) {
    assertOrganizerCanInviteAttendees(input.actorEmail, addedEmails.length);
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.invites,
      client: transaction,
      cost: addedEmails.length,
      userId: input.actorId,
    });
  }

  const nextVersion = currentVersion + 1;
  const update = await transaction.meeting.updateMany({
    data: {
      agenda: normalizedAgenda,
      durationMinutes: input.durationMinutes,
      editVersion: nextVersion,
      meetingType,
      scheduledAt: input.scheduledAt,
      scheduledTimeZone: input.scheduledTimeZone,
      title: input.title,
    },
    where: {
      cancelledAt: null,
      id: meeting.id,
      organizationId: input.organizationId,
      organizerId: input.actorId,
      ...versionPredicate(input.expectedVersion),
    },
  });

  if (update.count !== 1) {
    const latest = await transaction.meeting.findUnique({
      select: { editVersion: true },
      where: { id: meeting.id },
    });
    throw new MeetingUpdateConflictError(latest?.editVersion ?? 0);
  }

  let resolvedAdditions: Array<{
    email: string;
    isCoHost: boolean;
    name: string | null;
    optionality: "optional" | "required";
    userId: string | null;
  }> = addedEmails.map((email) => ({
    email,
    isCoHost: desiredCoHostInviteeEmailSet.has(email),
    name: null,
    optionality: desiredOptionalInviteeEmailSet.has(email)
      ? "optional"
      : "required",
    userId: null,
  }));

  if (meeting.calendarEvent && addedEmails.length > 0) {
    resolvedAdditions = (await resolveCalendarAttendees(
      transaction,
      meeting.calendarEvent.organizationId,
      addedEmails,
    )).map((invitee) => ({
      ...invitee,
      isCoHost: desiredCoHostInviteeEmailSet.has(
        normalizedEmail(invitee.email),
      ),
      optionality: desiredOptionalInviteeEmailSet.has(
        normalizedEmail(invitee.email),
      )
        ? "optional"
        : "required",
    }));
  }

  if (addedEmails.length > 0) {
    await transaction.meetingInvite.createMany({
      data: resolvedAdditions.map((invitee) => ({
        email: invitee.email,
        isCoHost: invitee.isCoHost,
        meetingId: meeting.id,
        name: invitee.name,
        optionality: invitee.optionality,
        token: randomUUID(),
      })),
      skipDuplicates: true,
    });
  }

  if (removedInvites.length > 0) {
    await transaction.meetingInvite.deleteMany({
      where: { id: { in: removedInvites.map((invite) => invite.id) } },
    });
  }

  if (optionalityUpdates.length > 0) {
    await Promise.all(
      optionalityUpdates.map((invite) =>
        transaction.meetingInvite.update({
          data: {
            optionality: desiredOptionalInviteeEmailSet.has(
              normalizedEmail(invite.email),
            )
              ? "optional"
              : "required",
          },
          where: { id: invite.id },
        }),
      ),
    );
  }
  if (coHostUpdates.length > 0) {
    await Promise.all(
      coHostUpdates.map((invite) =>
        transaction.meetingInvite.update({
          data: {
            isCoHost: desiredCoHostInviteeEmailSet.has(
              normalizedEmail(invite.email),
            ),
          },
          where: { id: invite.id },
        }),
      ),
    );
  }

  if (input.synchronizeLinkedCalendarEvent && meeting.calendarEvent) {
    const eventId = meeting.calendarEvent.id;
    await transaction.calendarEvent.update({
      data: {
        endsAt: new Date(
          input.scheduledAt.getTime() + input.durationMinutes * 60_000,
        ),
        scheduledTimeZone: input.scheduledTimeZone,
        startsAt: input.scheduledAt,
        title: input.title,
      },
      where: { id: eventId },
    });

    if (removedInvites.length > 0) {
      await transaction.calendarEventAttendee.deleteMany({
        where: {
          eventId,
          OR: removedInvites.map((invite) => ({
            email: {
              equals: normalizedEmail(invite.email),
              mode: "insensitive",
            },
          })),
        },
      });
    }
    if (resolvedAdditions.length > 0) {
      await transaction.calendarEventAttendee.createMany({
        data: resolvedAdditions.map((invitee) => ({
          email: invitee.email,
          eventId,
          optionality: invitee.optionality,
          userId: invitee.userId,
        })),
        skipDuplicates: true,
      });
    }
    if (optionalityUpdates.length > 0) {
      await Promise.all(
        optionalityUpdates.map((invite) =>
          transaction.calendarEventAttendee.updateMany({
            data: {
              optionality: desiredOptionalInviteeEmailSet.has(
                normalizedEmail(invite.email),
              )
                ? "optional"
                : "required",
            },
            where: {
              email: {
                equals: normalizedEmail(invite.email),
                mode: "insensitive",
              },
              eventId,
            },
          }),
        ),
      );
    }
  }

  if (addedEmails.length > 0) {
    await enqueueMeetingEmailOutboxJobs(transaction, {
      kind: "invite",
      meetingEditVersion: nextVersion,
      meetingId: meeting.id,
      recipientEmails: addedEmails,
    });
  }
  if (removedInvites.length > 0) {
    await enqueueMeetingEmailOutboxJobs(transaction, {
      kind: "cancellation",
      meetingEditVersion: nextVersion,
      meetingId: meeting.id,
      recipientEmails: removedInvites.map((invite) => invite.email),
    });
  }
  const retainedInviteesToNotify = materialChanged
    ? retained
    : [...new Map(
        [...coHostUpdates, ...optionalityUpdates].map((invite) => [
          invite.id,
          invite,
        ]),
      ).values()];
  if (retainedInviteesToNotify.length > 0) {
    await enqueueMeetingEmailOutboxJobs(transaction, {
      deliveryKind: "update",
      kind: "invite",
      meetingEditVersion: nextVersion,
      meetingId: meeting.id,
      recipientEmails: retainedInviteesToNotify.map((invite) => invite.email),
    });
  }

  await projectMeetingSearchDocumentBestEffort(transaction, meeting.id);
  if (meeting.calendarEvent && input.synchronizeLinkedCalendarEvent) {
    await projectCalendarEventSearchDocumentBestEffort(
      transaction,
      meeting.calendarEvent.id,
    );
  }

  const updatedMeeting = await transaction.meeting.findUniqueOrThrow({
    include: {
      invites: {
        orderBy: { email: "asc" },
      },
    },
    where: { id: meeting.id },
  });

  return {
    addedInviteeEmails: addedEmails,
    meeting: updatedMeeting,
    noOp: false,
    removedInviteeEmails: removedInvites.map((invite) => invite.email),
    version: nextVersion,
  };
}
