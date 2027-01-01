import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  inviteOrganizationColleagueToLiveMeeting,
  MeetingInviteClosedError,
  MeetingInviteColleagueNotFoundError,
  MeetingInviteNotFoundError,
  MeetingInviteOrganizationRequiredError,
} from "@/lib/meeting-invite";
import { syncMeetingMessagingRoomMembers } from "@/lib/messaging/meeting-room";
import { MEETING_MUTATION_TRANSACTION_OPTIONS } from "@/lib/meeting-creation";
import { createMatchedUserMeetingNotificationsBestEffort } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";
import {
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

type MeetingInviteRouteContext = {
  params: Promise<{ id: string }>;
};

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

const MAX_COLLEAGUE_ID_LENGTH = 200;

function jsonError(error: string, status: number, headers: HeadersInit = {}) {
  return NextResponse.json(
    { error },
    {
      headers: { ...NO_STORE_HEADERS, ...headers },
      status,
    },
  );
}

function parseColleagueId(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Request body must contain a colleagueId.");
  }

  const record = body as Record<string, unknown>;
  if (Object.keys(record).length !== 1 || typeof record.colleagueId !== "string") {
    throw new Error("Request body must contain a colleagueId.");
  }

  const colleagueId = record.colleagueId.trim();
  if (!colleagueId || colleagueId.length > MAX_COLLEAGUE_ID_LENGTH) {
    throw new Error("colleagueId must be a valid colleague ID.");
  }

  return colleagueId;
}

export async function POST(
  request: Request,
  { params }: MeetingInviteRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  if (user.sessionScope === "invite") {
    return jsonError("Full portal access is required.", 403);
  }

  let colleagueId: string;

  try {
    colleagueId = parseColleagueId(await request.json());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request body.";
    return jsonError(message, 400);
  }

  try {
    const { id } = await params;
    const result = await prisma.$transaction(
      (transaction) =>
        inviteOrganizationColleagueToLiveMeeting(transaction, {
          actorId: user.id,
          organizationId: user.organizationId,
          colleagueId,
          meetingId: id,
        }),
      MEETING_MUTATION_TRANSACTION_OPTIONS,
    );

    await syncMeetingMessagingRoomMembers(result.meeting.id);

    if (result.created) {
      await createMatchedUserMeetingNotificationsBestEffort({
        meetingId: result.meeting.id,
        meetingSlug: result.meeting.slug,
        meetingTitle: result.meeting.title,
        recipientEmails: [result.invitee.email],
        type: "meeting_invited",
      });
    }

    revalidatePath("/meetings");
    revalidatePath(`/m/${result.meeting.slug}`);

    return NextResponse.json(
      {
        created: result.created,
        invitee: {
          email: result.invitee.email,
          id: result.invitee.id,
          name: result.invitee.name,
        },
      },
      {
        headers: NO_STORE_HEADERS,
        status: result.created ? 201 : 200,
      },
    );
  } catch (error) {
    if (error instanceof MeetingInviteNotFoundError) {
      return jsonError("Meeting not found.", 404);
    }

    if (error instanceof MeetingInviteOrganizationRequiredError) {
      return jsonError(
        "An active organization membership is required.",
        403,
      );
    }

    if (error instanceof MeetingInviteColleagueNotFoundError) {
      return jsonError("That colleague is unavailable.", 404);
    }

    if (error instanceof MeetingInviteClosedError) {
      return jsonError("This meeting is no longer live.", 409);
    }

    if (error instanceof RateLimitExceededError) {
      return jsonError(
        RATE_LIMIT_MESSAGES.invites,
        429,
        rateLimitResponseHeaders(error.result),
      );
    }

    console.error("In-meeting colleague invite failed", error);
    return jsonError(
      "The invitation could not be sent. Please try again.",
      500,
    );
  }
}
