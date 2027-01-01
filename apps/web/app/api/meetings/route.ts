import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import type { MeetingType } from "@/lib/calendar/types";
import {
  createMeetingWithInvites,
  DEFAULT_MEETING_DURATION_MINUTES,
  MEETING_MUTATION_TRANSACTION_OPTIONS,
  prepareMeetingCreation,
  type MeetingParticipant,
} from "@/lib/meeting-creation";
import { GuestOrganizerInviteError } from "@/lib/invite-ux";
import { normalizeMeetingAgenda } from "@/lib/meeting-agenda";
import { createMatchedUserMeetingNotificationsBestEffort } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";
import {
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const DEFAULT_DURATION_MINUTES = DEFAULT_MEETING_DURATION_MINUTES;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPLICIT_ISO_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;

interface CreateMeetingBody {
  agenda?: unknown;
  coHostParticipantEmails?: unknown;
  durationMinutes?: unknown;
  meetingType?: unknown;
  optionalParticipantEmails?: unknown;
  participants?: unknown;
  scheduledAt?: unknown;
  scheduledTimeZone?: unknown;
  title?: unknown;
}

type ParsedParticipant = MeetingParticipant;

function parseMeetingType(value: unknown): MeetingType {
  if (value == null || value === "") {
    return "regular";
  }

  if (value === "regular" || value === "webinar") {
    return value;
  }

  throw new Error("meetingType must be regular or webinar.");
}

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseDurationMinutes(value: unknown) {
  if (value == null || value === "") {
    return DEFAULT_DURATION_MINUTES;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 24 * 60) {
    throw new Error("Duration must be a whole number between 1 and 1440 minutes.");
  }

  return parsed;
}

function isValidIanaTimeZone(value: string) {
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

function parseScheduledInstant(value: string, timeZone: string) {
  if (!EXPLICIT_ISO_INSTANT_PATTERN.test(value)) {
    throw new Error("scheduledAt must be an ISO date-time with an explicit offset or Z.");
  }

  if (!isValidIanaTimeZone(timeZone)) {
    throw new Error("scheduledTimeZone must be a valid IANA time zone.");
  }

  const scheduledAt = new Date(value);

  if (!Number.isFinite(scheduledAt.getTime())) {
    throw new Error("scheduledAt is invalid.");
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

function parseParticipants(value: unknown) {
  const rawEntries = Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : readString(value).split(/[,;\n]+/);
  const seen = new Set<string>();
  const participants: ParsedParticipant[] = [];

  for (const entry of rawEntries) {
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

function serializeMeeting(meeting: {
  agenda: string | null;
  createdAt: Date;
  durationMinutes: number;
  id: string;
  meetingType: MeetingType;
  scheduledAt: Date | null;
  scheduledTimeZone: string | null;
  slug: string;
  title: string;
}) {
  return {
    agenda: meeting.agenda,
    createdAt: meeting.createdAt.toISOString(),
    durationMinutes: meeting.durationMinutes,
    id: meeting.id,
    meetingType: meeting.meetingType,
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
  };
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.sessionScope === "invite") {
    return NextResponse.json({ error: "Full portal access is required." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as CreateMeetingBody;
  const title = readString(body.title) || "Instant meeting";
  const scheduledAtValue = readString(body.scheduledAt);
  const scheduledTimeZoneValue = readString(body.scheduledTimeZone);
  let scheduledAt: Date | null = null;
  let scheduledTimeZone: string | null = null;
  let agenda: string | null;
  let durationMinutes: number;
  let meetingType: MeetingType;
  let participants: ParsedParticipant[];

  try {
    agenda = normalizeMeetingAgenda(body.agenda ?? null);
    durationMinutes = parseDurationMinutes(body.durationMinutes);
    meetingType = parseMeetingType(body.meetingType);
    participants = parseParticipants(body.participants);
    const optionalParticipantEmailSet = new Set(
      parseParticipants(body.optionalParticipantEmails).map(
        (participant) => participant.email,
      ),
    );
    const coHostParticipantEmailSet = new Set(
      parseParticipants(body.coHostParticipantEmails).map(
        (participant) => participant.email,
      ),
    );
    const unknownOptionalParticipantEmail = [...optionalParticipantEmailSet].find(
      (email) => !participants.some((participant) => participant.email === email),
    );
    if (unknownOptionalParticipantEmail) {
      throw new Error(
        "optionalParticipantEmails must be a subset of participants.",
      );
    }
    const unknownCoHostParticipantEmail = [...coHostParticipantEmailSet].find(
      (email) => !participants.some((participant) => participant.email === email),
    );
    if (unknownCoHostParticipantEmail) {
      throw new Error(
        "coHostParticipantEmails must be a subset of participants.",
      );
    }
    const optionalCoHostParticipantEmail = [...coHostParticipantEmailSet].find(
      (email) => optionalParticipantEmailSet.has(email),
    );
    if (optionalCoHostParticipantEmail) {
      throw new Error("Co-hosts cannot be optional participants.");
    }
    if (meetingType !== "webinar" && coHostParticipantEmailSet.size > 0) {
      throw new Error("Co-hosts are only supported in webinars.");
    }
    participants = participants.map((participant) => ({
      ...participant,
      isCoHost: coHostParticipantEmailSet.has(participant.email),
      optionality: optionalParticipantEmailSet.has(participant.email)
        ? "optional"
        : "required",
    }));

    if (scheduledAtValue) {
      scheduledAt = parseScheduledInstant(scheduledAtValue, scheduledTimeZoneValue);
      scheduledTimeZone = scheduledTimeZoneValue;
    } else if (scheduledTimeZoneValue) {
      throw new Error("scheduledTimeZone requires scheduledAt.");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid participant.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (scheduledAt && (!Number.isFinite(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now())) {
    return NextResponse.json(
      { error: "Scheduled meetings must start in the future." },
      { status: 400 },
    );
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
        meetingType,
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

    return NextResponse.json({ meeting: serializeMeeting(meeting) }, { status: 201 });
  } catch (error) {
    if (error instanceof GuestOrganizerInviteError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof RateLimitExceededError) {
      const message =
        error.result.scope === RATE_LIMIT_POLICIES.invites.scope
          ? RATE_LIMIT_MESSAGES.invites
          : RATE_LIMIT_MESSAGES.meetingCreation;

      return NextResponse.json(
        { error: message },
        {
          headers: rateLimitResponseHeaders(error.result),
          status: 429,
        },
      );
    }

    throw error;
  }
}
