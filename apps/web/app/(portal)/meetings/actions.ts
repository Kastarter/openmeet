"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  deleteSearchDocumentBestEffort,
  projectMeetingSearchDocumentBestEffort,
} from "@/lib/search/projection";
import { requireCurrentUser, requireWorkspaceActionUser } from "@/lib/auth";
import { isValidIanaTimeZone } from "@/lib/calendar/working-hours";
import { canCancelMeeting } from "@/lib/meeting-cancellation";
import { normalizeMeetingAgenda } from "@/lib/meeting-agenda";
import { enqueueMeetingEmailOutboxJobs } from "@/lib/meeting-email-outbox";
import { GuestOrganizerInviteError } from "@/lib/invite-ux";
import {
  createMatchedUserMeetingNotificationsBestEffort,
} from "@/lib/notifications/service";
import {
  createMeetingWithInvites,
  DEFAULT_MEETING_DURATION_MINUTES,
  MEETING_MUTATION_TRANSACTION_OPTIONS,
  prepareMeetingCreation,
  type MeetingParticipant,
} from "@/lib/meeting-creation";
import { RateLimitExceededError } from "@/lib/rate-limit";
import { lockMeetingLifecycle } from "@/lib/meeting-update";
import { syncPersonalRoomMeetingSettings } from "@/lib/personal-room";

const DEFAULT_DURATION_MINUTES = DEFAULT_MEETING_DURATION_MINUTES;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Passcodes are shared verbally and pasted into invitations, so keep them to a
// short unambiguous alphanumeric token that fits the VarChar(64) column.
const PASSCODE_PATTERN = /^[A-Za-z0-9]{4,32}$/;
const EXPLICIT_ISO_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const SCHEDULE_ERROR_PARAM = "schedule=invalid";
type ParsedParticipant = MeetingParticipant;

function readString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function parseDurationMinutes(value: string) {
  if (!value) {
    return DEFAULT_DURATION_MINUTES;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 24 * 60) {
    throw new Error("Duration must be a whole number between 1 and 1440 minutes.");
  }

  return parsed;
}

function parseScheduledInstant(value: string, timeZone: string) {
  if (!EXPLICIT_ISO_INSTANT_PATTERN.test(value)) {
    throw new Error("Scheduled time must include an explicit UTC offset.");
  }

  if (!isValidIanaTimeZone(timeZone)) {
    throw new Error("Scheduled time must include a valid IANA time zone.");
  }

  const scheduledAt = new Date(value);

  if (!Number.isFinite(scheduledAt.getTime())) {
    throw new Error("Scheduled time is invalid.");
  }

  return scheduledAt;
}

function parseParticipant(value: string): ParsedParticipant {
  const match = value.match(/^(.+?)<([^<>]+)>$/);
  const email = (match?.[2] ?? value).trim().toLowerCase();
  const name = match?.[1]?.trim().replace(/^"|"$/g, "");

  if (!EMAIL_PATTERN.test(email)) {
    throw new Error(`Invalid participant email: ${value}`);
  }

  return name ? { email, name } : { email };
}

function parseParticipants(value: string) {
  if (!value) {
    return [];
  }

  const seen = new Set<string>();
  const participants: ParsedParticipant[] = [];

  for (const entry of value.split(/[,;\n]+/)) {
    const trimmed = entry.trim();

    if (!trimmed) {
      continue;
    }

    const participant = parseParticipant(trimmed);

    if (seen.has(participant.email)) {
      continue;
    }

    seen.add(participant.email);
    participants.push(participant);
  }

  return participants;
}

function inviteAsAttendee(invite: {
  email: string;
  name?: string | null;
  token?: string | null;
}) {
  return {
    email: invite.email,
    name: invite.name,
    inviteToken: invite.token ?? null,
  };
}

function revalidateMeetingSurfaces() {
  revalidatePath("/");
  revalidatePath("/calendar");
  revalidatePath("/meetings");
  revalidatePath("/notes");
}

function getScheduleErrorPath(source: string) {
  return source === "dashboard"
    ? `/?${SCHEDULE_ERROR_PARAM}`
    : `/meetings?${SCHEDULE_ERROR_PARAM}`;
}

function redirectForRateLimit(error: unknown, source: string): never {
  if (error instanceof GuestOrganizerInviteError) {
    redirect(getScheduleErrorPath(source));
  }

  if (error instanceof RateLimitExceededError) {
    const basePath = source === "dashboard" ? "/" : "/meetings";
    redirect(`${basePath}?rateLimit=${encodeURIComponent(error.result.scope)}`);
  }

  throw error;
}

export async function startMeetingNowAction(formData: FormData) {
  const user = await requireWorkspaceActionUser(formData);
  const personalRoomSlug = readString(formData, "personalRoomSlug");
  const source = readString(formData, "source");

  if (personalRoomSlug && personalRoomSlug === user.personalRoomSlug) {
    redirect(`/m/${personalRoomSlug}`);
  }

  const { notesTemplate, slug } = await prepareMeetingCreation({
    defaultNotesTemplate: user.defaultNotesTemplate,
    organizerId: user.id,
  });

  try {
    await prisma.$transaction(async (transaction) => {
      await createMeetingWithInvites(transaction, {
        organizationId: user.organizationId,
        agenda: null,
        durationMinutes: DEFAULT_DURATION_MINUTES,
        notesTemplate,
        organizerId: user.id,
        participants: [],
        scheduledAt: null,
        scheduledTimeZone: null,
        slug,
        title: "Instant meeting",
      });
    }, MEETING_MUTATION_TRANSACTION_OPTIONS);
  } catch (error) {
    redirectForRateLimit(error, source);
  }

  revalidateMeetingSurfaces();
  redirect(`/m/${slug}`);
}

export async function createMeetingAction(formData: FormData) {
  const user = await requireWorkspaceActionUser(formData);
  const intent = readString(formData, "intent");
  const source = readString(formData, "source");
  const title = readString(formData, "title") || "Instant meeting";
  let scheduledAt: Date | null = null;
  let scheduledTimeZone: string | null = null;
  let agenda: string | null;
  let durationMinutes: number;
  let participants: ParsedParticipant[];

  try {
    agenda = normalizeMeetingAgenda(formData.get("agenda"));
    durationMinutes = parseDurationMinutes(readString(formData, "durationMinutes"));
    participants = parseParticipants(readString(formData, "participants"));

    if (intent === "schedule") {
      scheduledTimeZone = readString(formData, "scheduledTimeZone");
      scheduledAt = parseScheduledInstant(
        readString(formData, "scheduledAt"),
        scheduledTimeZone,
      );
    }
  } catch {
    redirect(getScheduleErrorPath(source));
  }

  const isFutureScheduledTime =
    scheduledAt !== null && scheduledAt.getTime() > Date.now();

  if (intent === "schedule" && !isFutureScheduledTime) {
    redirect(getScheduleErrorPath(source));
  }

  const { notesTemplate, slug } = await prepareMeetingCreation({
    defaultNotesTemplate: user.defaultNotesTemplate,
    organizerId: user.id,
    slugBase: title,
  });

  try {
    const meeting = await prisma.$transaction(async (transaction) => {
      return createMeetingWithInvites(transaction, {
        organizationId: user.organizationId,
        agenda,
        durationMinutes,
        notesTemplate,
        organizerId: user.id,
        participants,
        scheduledAt,
        scheduledTimeZone,
        slug,
        title,
      });
    }, MEETING_MUTATION_TRANSACTION_OPTIONS);
    await createMatchedUserMeetingNotificationsBestEffort({
      meetingId: meeting.id,
      meetingSlug: meeting.slug,
      meetingTitle: meeting.title,
      recipientEmails: meeting.invites.map((invite) => invite.email),
      type: "meeting_invited",
    });
  } catch (error) {
    redirectForRateLimit(error, source);
  }

  revalidateMeetingSurfaces();
  redirect(isFutureScheduledTime ? `/meetings?scheduled=${slug}` : `/m/${slug}`);
}

export async function cancelMeetingAction(meetingId: string) {
  const user = await requireCurrentUser();

  const notificationInput = await prisma.$transaction(async (transaction) => {
    await lockMeetingLifecycle(transaction, meetingId);
    const now = new Date();
    const meeting = await transaction.meeting.findFirst({
      include: {
        invites: {
          orderBy: { email: "asc" },
        },
      },
      where: {
        id: meetingId,
        organizationId: user.organizationId,
        organizerId: user.id,
      },
    });

    if (!meeting || !canCancelMeeting(meeting, now)) {
      return null;
    }

    const currentVersion = meeting.editVersion ?? 0;
    const cancellation = await transaction.meeting.updateMany({
      data: {
        cancelledAt: now,
        editVersion: currentVersion + 1,
      },
      where: {
        cancelledAt: null,
        id: meeting.id,
        organizationId: user.organizationId,
        organizerId: user.id,
        scheduledAt: {
          gt: now,
        },
        ...(currentVersion === 0
          ? { OR: [{ editVersion: null }, { editVersion: 0 }] }
          : { editVersion: currentVersion }),
      },
    });

    if (cancellation.count === 0) {
      return null;
    }

    const cancelledMeeting = await transaction.meeting.findFirst({
      include: {
        invites: {
          orderBy: { email: "asc" },
        },
      },
      where: {
        cancelledAt: { not: null },
        id: meeting.id,
        organizationId: user.organizationId,
        organizerId: user.id,
      },
    });

    if (!cancelledMeeting) {
      return null;
    }

    const linkedCalendarEvents = await transaction.calendarEvent.findMany({
      select: {
        id: true,
        recurrenceExceptions: { select: { id: true } },
      },
      where: { meetingId: cancelledMeeting.id },
    });
    await transaction.calendarEvent.deleteMany({
      where: { meetingId: cancelledMeeting.id },
    });
    for (const event of linkedCalendarEvents) {
      await deleteSearchDocumentBestEffort(transaction, "event", event.id);
      for (const exception of event.recurrenceExceptions) {
        await deleteSearchDocumentBestEffort(transaction, "event", exception.id);
      }
    }
    await projectMeetingSearchDocumentBestEffort(transaction, cancelledMeeting.id);

    const attendees = cancelledMeeting.invites.map(inviteAsAttendee);

    if (attendees.length === 0) {
      return null;
    }

    await enqueueMeetingEmailOutboxJobs(transaction, {
      kind: "cancellation",
      meetingEditVersion: cancelledMeeting.editVersion ?? currentVersion + 1,
      meetingId: cancelledMeeting.id,
      recipientEmails: attendees.map((attendee) => attendee.email),
    });

    return {
      meetingId: cancelledMeeting.id,
      meetingSlug: cancelledMeeting.slug,
      meetingTitle: cancelledMeeting.title,
      recipientEmails: attendees.map((attendee) => attendee.email),
      type: "meeting_cancelled" as const,
    };
  }, MEETING_MUTATION_TRANSACTION_OPTIONS);

  if (notificationInput) {
    await createMatchedUserMeetingNotificationsBestEffort(notificationInput);
  }

  revalidateMeetingSurfaces();
}

export async function deleteMeetingAction(meetingId: string) {
  await cancelMeetingAction(meetingId);
}

function generatePasscode() {
  const digits = new Uint32Array(6);
  crypto.getRandomValues(digits);

  return Array.from(digits, (value) => (value % 10).toString()).join("");
}

function normalizePasscode(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  if (!PASSCODE_PATTERN.test(trimmed)) {
    throw new Error("Passcodes must be 4-32 letters or numbers.");
  }

  return trimmed;
}

/**
 * Persists the meeting passcode chosen in the schedule/edit form. Meeting
 * creation and editing stay owned by the calendar/meeting APIs; this action
 * only applies the passcode columns afterwards, and only for the organizer.
 */
export async function setMeetingPasscodeAction(input: {
  meetingId: string;
  passcode: string | null;
  passcodeRequired: boolean;
}) {
  const user = await requireCurrentUser();

  const passcodeRequired = input.passcodeRequired === true;
  const normalized = normalizePasscode(input.passcode);
  const passcode = passcodeRequired ? normalized ?? generatePasscode() : normalized;

  const updated = await prisma.meeting.updateMany({
    data: {
      passcode,
      passcodeRequired,
    },
    where: {
      id: input.meetingId,
      organizationId: user.organizationId,
      organizerId: user.id,
    },
  });

  if (updated.count === 0) {
    throw new Error("Only the meeting organizer can change the passcode.");
  }

  revalidateMeetingSurfaces();

  return { passcode, passcodeRequired };
}

/**
 * Personal Meeting Room settings live on each membership so every future personal
 * room session inherits them. Returns the persisted state so the dialog can
 * render a freshly generated passcode without a second round trip.
 */
export async function updatePersonalRoomSettingsAction(input: {
  personalRoomSlug: string;
  passcode?: string | null;
  regeneratePasscode?: boolean;
  requirePasscode: boolean;
  waitingRoom: boolean;
}) {
  const user = await requireCurrentUser();

  if (input.personalRoomSlug !== user.personalRoomSlug) redirect("/meetings");
  const requirePasscode = input.requirePasscode === true;
  const waitingRoom = input.waitingRoom === true;
  const requested = input.regeneratePasscode
    ? generatePasscode()
    : normalizePasscode(input.passcode);
  const passcode = requirePasscode ? requested ?? generatePasscode() : requested;

  await prisma.membership.update({
    data: {
      personalRoomPasscode: passcode,
      personalRoomRequirePasscode: requirePasscode,
      personalRoomWaitingRoom: waitingRoom,
    },
    where: {
      organizationId_userId: { organizationId: user.organizationId, userId: user.id },
      deactivatedAt: null,
    },
  });
  await syncPersonalRoomMeetingSettings(user.id, user.organizationId, user.personalRoomSlug, { passcode, requirePasscode, waitingRoom });

  revalidatePath("/meetings");
  revalidatePath("/settings");

  return { passcode, requirePasscode, waitingRoom };
}
