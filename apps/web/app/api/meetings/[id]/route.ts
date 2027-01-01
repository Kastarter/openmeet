import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { GuestOrganizerInviteError } from "@/lib/invite-ux";
import { syncMeetingMessagingRoomMembers } from "@/lib/messaging/meeting-room";
import { MEETING_MUTATION_TRANSACTION_OPTIONS } from "@/lib/meeting-creation";
import {
  MeetingUpdateCancelledError,
  MeetingUpdateConflictError,
  MeetingUpdateForbiddenError,
  MeetingUpdateNotFoundError,
  type OrganizedMeetingUpdateInput,
  parseMeetingUpdateInput,
  updateOrganizedMeeting,
} from "@/lib/meeting-update";
import { createMatchedUserMeetingNotificationsBestEffort } from "@/lib/notifications/service";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

const SERIALIZABLE_UPDATE_ATTEMPTS = 2;

type MeetingRouteContext = {
  params: Promise<{ id: string }>;
};

function isSerializableTransactionConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError
    && error.code === "P2034";
}

async function updateOrganizedMeetingWithRetry(
  input: OrganizedMeetingUpdateInput,
) {
  for (let attempt = 1; attempt <= SERIALIZABLE_UPDATE_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(
        (transaction) => updateOrganizedMeeting(transaction, input),
        {
          ...MEETING_MUTATION_TRANSACTION_OPTIONS,
          isolationLevel: "Serializable",
        },
      );
    } catch (error) {
      if (!isSerializableTransactionConflict(error)) {
        throw error;
      }
      if (attempt < SERIALIZABLE_UPDATE_ATTEMPTS) {
        continue;
      }

      const latest = await prisma.meeting.findUnique({
        select: {
          cancelledAt: true,
          editVersion: true,
          organizerId: true,
        },
        where: { id: input.meetingId, organizationId: input.organizationId },
      });
      if (!latest) {
        throw new MeetingUpdateNotFoundError();
      }
      if (latest.organizerId !== input.actorId) {
        throw new MeetingUpdateForbiddenError();
      }
      if (latest.cancelledAt) {
        throw new MeetingUpdateCancelledError();
      }
      throw new MeetingUpdateConflictError(latest.editVersion ?? 0);
    }
  }

  throw new Error("Meeting update retry loop exited unexpectedly.");
}

function serializeMeeting(
  meeting: Awaited<ReturnType<typeof updateOrganizedMeeting>>["meeting"],
  version: number,
) {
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
    scheduledAt: meeting.scheduledAt?.toISOString() ?? null,
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
    version,
  };
}

export async function PATCH(
  request: Request,
  { params }: MeetingRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { headers: NO_STORE_HEADERS, status: 401 },
    );
  }

  if (user.sessionScope === "invite") {
    return NextResponse.json(
      { error: "Full portal access is required." },
      { headers: NO_STORE_HEADERS, status: 403 },
    );
  }

  try {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.meetingUpdates,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return NextResponse.json(
        { error: RATE_LIMIT_MESSAGES.meetingUpdates },
        {
          headers: {
            ...NO_STORE_HEADERS,
            ...rateLimitResponseHeaders(error.result),
          },
          status: 429,
        },
      );
    }
    throw error;
  }

  const { id } = await params;
  const meetingAuthority = await prisma.meeting.findUnique({
    select: { organizerId: true },
    where: { id, organizationId: user.organizationId },
  });
  if (!meetingAuthority) {
    return NextResponse.json(
      { error: "Meeting not found." },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }
  if (meetingAuthority.organizerId !== user.id) {
    return NextResponse.json(
      { error: "Only the meeting organizer can edit this meeting." },
      { headers: NO_STORE_HEADERS, status: 403 },
    );
  }

  let input;
  try {
    input = parseMeetingUpdateInput(await request.json());
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Invalid meeting update.",
      },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  try {
    const result = await updateOrganizedMeetingWithRetry({
      actorEmail: user.email,
      actorId: user.id,
      organizationId: user.organizationId,
      agenda: input.agenda,
      desiredCoHostInviteeEmails: input.coHostInviteeEmails,
      desiredInviteeEmails: input.inviteeEmails,
      desiredOptionalInviteeEmails: input.optionalInviteeEmails,
      durationMinutes: input.durationMinutes,
      expectedVersion: input.expectedVersion,
      meetingId: id,
      meetingType: input.meetingType,
      scheduledAt: input.scheduledAt,
      scheduledTimeZone: input.scheduledTimeZone,
      synchronizeLinkedCalendarEvent: true,
      title: input.title,
    });

    if (
      result.addedInviteeEmails.length > 0 ||
      result.removedInviteeEmails.length > 0
    ) {
      await syncMeetingMessagingRoomMembers(result.meeting.id);
    }

    if (result.addedInviteeEmails.length > 0) {
      await createMatchedUserMeetingNotificationsBestEffort({
        meetingId: result.meeting.id,
        meetingSlug: result.meeting.slug,
        meetingTitle: result.meeting.title,
        recipientEmails: result.addedInviteeEmails,
        type: "meeting_invited",
      });
    }

    revalidatePath("/");
    revalidatePath("/meetings");
    revalidatePath("/calendar");
    revalidatePath("/notes");
    revalidatePath(`/m/${result.meeting.slug}`);
    revalidatePath(`/m/${result.meeting.slug}/notes`);

    return NextResponse.json(
      {
        meeting: serializeMeeting(result.meeting, result.version),
        noOp: result.noOp,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error) {
    if (error instanceof MeetingUpdateNotFoundError) {
      return NextResponse.json(
        { error: error.message },
        { headers: NO_STORE_HEADERS, status: 404 },
      );
    }
    if (error instanceof MeetingUpdateForbiddenError) {
      return NextResponse.json(
        { error: error.message },
        { headers: NO_STORE_HEADERS, status: 403 },
      );
    }
    if (error instanceof MeetingUpdateCancelledError) {
      return NextResponse.json(
        { error: error.message },
        { headers: NO_STORE_HEADERS, status: 409 },
      );
    }
    if (error instanceof MeetingUpdateConflictError) {
      return NextResponse.json(
        { currentVersion: error.currentVersion, error: error.message },
        { headers: NO_STORE_HEADERS, status: 409 },
      );
    }
    if (error instanceof GuestOrganizerInviteError) {
      return NextResponse.json(
        { error: error.message },
        { headers: NO_STORE_HEADERS, status: 400 },
      );
    }
    if (error instanceof RateLimitExceededError) {
      const message =
        error.result.scope === RATE_LIMIT_POLICIES.invites.scope
          ? RATE_LIMIT_MESSAGES.invites
          : RATE_LIMIT_MESSAGES.meetingUpdates;
      return NextResponse.json(
        { error: message },
        {
          headers: {
            ...NO_STORE_HEADERS,
            ...rateLimitResponseHeaders(error.result),
          },
          status: 429,
        },
      );
    }

    throw error;
  }
}
