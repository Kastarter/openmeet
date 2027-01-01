import { callScopeWhere } from "@/lib/meeting-access";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isPersonalRoomMeeting, personalRoomSessionKey } from "@/lib/meeting-lifecycle.mjs";
import { createParticipantJoinedNotification } from "@/lib/notifications/service";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;
const MAX_MEETING_SLUG_LENGTH = 512;
const MAX_PARTICIPANT_NAME_LENGTH = 120;
const MAX_PARTICIPANT_NAMES = 20;

type ParticipantJoinedRouteContext = {
  params: Promise<{ id: string }>;
};

interface ParticipantJoinedInput {
  meetingSlug: string;
  participantNames: string[];
}

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { headers: NO_STORE_HEADERS, status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseParticipantJoinedInput(value: unknown): ParticipantJoinedInput {
  if (!isRecord(value)) {
    throw new Error("Participant notification must be an object.");
  }

  const keys = Object.keys(value);
  if (
    keys.length !== 2 ||
    !keys.includes("meetingSlug") ||
    !keys.includes("participantNames") ||
    typeof value.meetingSlug !== "string" ||
    !Array.isArray(value.participantNames)
  ) {
    throw new Error("Participant notification has an invalid shape.");
  }

  const meetingSlug = value.meetingSlug.trim();
  if (!meetingSlug || meetingSlug.length > MAX_MEETING_SLUG_LENGTH) {
    throw new Error("Meeting slug is invalid.");
  }

  const participantNames = [
    ...new Set(
      value.participantNames.map((name) => {
        if (typeof name !== "string") {
          throw new Error("Participant names must be strings.");
        }

        const normalized = name.trim();
        if (!normalized || normalized.length > MAX_PARTICIPANT_NAME_LENGTH) {
          throw new Error("Participant name is invalid.");
        }

        return normalized;
      }),
    ),
  ];
  if (!participantNames.length || participantNames.length > MAX_PARTICIPANT_NAMES) {
    throw new Error("Participant names are invalid.");
  }

  return { meetingSlug, participantNames };
}

function inviteScopeViolation(
  user: { sessionScope?: "full" | "invite"; invitedMeetingSlug?: string | null },
  slug: string,
) {
  return user.sessionScope === "invite" && user.invitedMeetingSlug !== slug;
}

export async function POST(
  request: Request,
  { params }: ParticipantJoinedRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id: rawMeetingId } = await params;
  const meetingId = rawMeetingId.trim();
  if (!meetingId || meetingId.length > 200) {
    return jsonError("Meeting not found", 404);
  }

  let input: ParticipantJoinedInput;
  try {
    input = parseParticipantJoinedInput(await request.json());
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Participant notification could not be read.",
      400,
    );
  }

  if (inviteScopeViolation(user, input.meetingSlug)) {
    return jsonError("Meeting not found", 404);
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      callGeneration: true,
      ...meetingPasscodeSelect,
      organizerId: true,
      createdAt: true,
      id: true,
      isPersonalRoom: true,
      organizer: { select: { personalRoomSlug: true } },
      slug: true,
      title: true,
    },
    where: {
      cancelledAt: null,
      endedAt: null,
      id: meetingId,
      ...callScopeWhere(user, input.meetingSlug),
    },
  });
  if (!meeting || await needsMeetingPasscode(meeting, user)) {
    return jsonError("Meeting not found", 404);
  }

  try {
    const notification = await prisma.$transaction((transaction) =>
      createParticipantJoinedNotification(transaction, {
        // A personal room is one reusable row: notify once per call session.
        callSessionKey: isPersonalRoomMeeting(meeting) ? personalRoomSessionKey(meeting) : null,
        meetingId: meeting.id,
        meetingSlug: meeting.slug,
        meetingTitle: meeting.title,
        participantNames: input.participantNames,
        recipient: {
          id: user.id,
          preferredLanguage: user.preferredLanguage,
        },
      }),
    );

    return NextResponse.json(
      { created: Boolean(notification) },
      { headers: NO_STORE_HEADERS, status: notification ? 201 : 200 },
    );
  } catch (error) {
    console.error(`Could not persist participant-joined notification for meeting ${meeting.id}:`, error);
    return jsonError("Participant notification could not be saved.", 500);
  }
}
