import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import {
  parseLobbyEnabled,
  type MeetingAdmissionStatus,
} from "@/lib/meeting-admission";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { listMeetingCallIdentities } from "@/lib/livekit";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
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
  "Cache-Control": "private, no-store",
} as const;

type MeetingAdmissionRouteContext = {
  params: Promise<{ id: string }>;
};

type MeetingAccess = {
  cancelledAt: Date | null;
  createdAt: Date;
  durationMinutes: number;
  endedAt: Date | null;
  id: string;
  lastActiveAt: Date | null;
  lobbyEnabled: boolean;
  meetingType: "regular" | "webinar";
  organizerId: string;
  scheduledAt: Date | null;
  slug: string;
  invites: Array<{ isCoHost: boolean }>;
};

function jsonError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error },
    { headers: { ...NO_STORE_HEADERS, ...headers }, status },
  );
}

function normalizedMeetingId(value: string) {
  const meetingId = value.trim();
  return meetingId && meetingId.length <= 200 ? meetingId : null;
}

function isMeetingHost(
  meeting: MeetingAccess,
  userId: string,
) {
  return (
    meeting.organizerId === userId ||
    (meeting.meetingType === "webinar" && meeting.invites[0]?.isCoHost === true)
  );
}

function isMeetingAdmissionClosed(meeting: MeetingAccess) {
  return ["cancelled", "ended", "expired"].includes(
    getMeetingLifecycleStatus(meeting),
  );
}

function isWaitingRequestConflict(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
  );
}

function requestSlug(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  return slug && slug.length <= 200 ? slug : null;
}

/**
 * Organizers and invitees see the meeting by id. Anyone else who holds the
 * room link (`/m/[slug]` is a bearer capability) passes the slug too, so a
 * link-only guest can knock on the waiting room, as the Jitsi lobby allowed.
 * Invite-scoped sessions stay bound to their own meeting.
 */
function meetingLookupWhere(
  meetingId: string,
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
  slug: string | null,
) {
  if (slug && (user.sessionScope !== "invite" || user.invitedMeetingSlug === slug)) {
    return { id: meetingId, slug };
  }

  return visibleMeetingByIdWhere(user, meetingId);
}

async function getVisibleMeeting(
  meetingId: string,
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
  slug: string | null = null,
) {
  return prisma.meeting.findFirst({
    select: {
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      invites: {
        select: { isCoHost: true },
        take: 1,
        where: slug
          ? rsvpMeetingInviteWhereForUser(user, { id: meetingId, slug })
          : { email: user.email },
      },
      lobbyEnabled: true,
      lastActiveAt: true,
      meetingType: true,
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: meetingLookupWhere(meetingId, user, slug),
  });
}

function serializeAdmission(
  request: {
    decidedAt: Date | null;
    id: string;
    requestedAt: Date;
    status: MeetingAdmissionStatus;
  } | null,
) {
  if (!request) {
    return null;
  }

  return {
    decidedAt: request.decidedAt?.toISOString() ?? null,
    id: request.id,
    requestedAt: request.requestedAt.toISOString(),
    status: request.status,
  };
}

export async function GET(
  httpRequest: Request,
  { params }: MeetingAdmissionRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return jsonError("Meeting not found", 404);
  }

  const meeting = await getVisibleMeeting(meetingId, user, requestSlug(httpRequest));
  if (!meeting) {
    return jsonError("Meeting not found", 404);
  }

  if (isMeetingHost(meeting, user.id)) {
    const requests = await prisma.meetingAdmissionRequest.findMany({
      orderBy: { requestedAt: "asc" },
      select: {
        id: true,
        requestedAt: true,
        requestedBy: {
          select: {
            email: true,
            name: true,
          },
        },
      },
      where: {
        meetingId: meeting.id,
        status: "waiting",
      },
    });

    return NextResponse.json(
      {
        lobbyEnabled: meeting.lobbyEnabled,
        requests: requests.map((request) => ({
          id: request.id,
          requestedAt: request.requestedAt.toISOString(),
          requestedBy: request.requestedBy,
        })),
      },
      { headers: NO_STORE_HEADERS },
    );
  }

  const request = await prisma.meetingAdmissionRequest.findFirst({
    orderBy: { requestedAt: "desc" },
    select: {
      decidedAt: true,
      id: true,
      requestedAt: true,
      status: true,
    },
    where: {
      meetingId: meeting.id,
      requestedById: user.id,
    },
  });

  return NextResponse.json(
    {
      lobbyEnabled: meeting.lobbyEnabled,
      request: serializeAdmission(request),
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(
  request: Request,
  { params }: MeetingAdmissionRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return jsonError("Meeting not found", 404);
  }

  const meeting = await getVisibleMeeting(meetingId, user, requestSlug(request));
  if (!meeting) {
    return jsonError("Meeting not found", 404);
  }

  if (isMeetingHost(meeting, user.id)) {
    return jsonError("Hosts do not need admission.", 403);
  }

  if (!meeting.lobbyEnabled) {
    return jsonError("The waiting room is not enabled for this meeting.", 409);
  }

  if (isMeetingAdmissionClosed(meeting)) {
    return jsonError("Admission is closed for this meeting.", 409);
  }

  try {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.meetingAdmission,
      headers: request.headers,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return jsonError(
        RATE_LIMIT_MESSAGES.meetingAdmission,
        429,
        rateLimitResponseHeaders(error.result),
      );
    }
    throw error;
  }

  const existingRequest = await prisma.meetingAdmissionRequest.findFirst({
    orderBy: { requestedAt: "desc" },
    select: {
      decidedAt: true,
      id: true,
      requestedAt: true,
      status: true,
    },
    where: {
      meetingId: meeting.id,
      requestedById: user.id,
      status: "waiting",
    },
  });

  if (existingRequest) {
    return NextResponse.json(
      { request: serializeAdmission(existingRequest) },
      { headers: NO_STORE_HEADERS },
    );
  }

  let admissionRequest;
  try {
    admissionRequest = await prisma.meetingAdmissionRequest.create({
      data: {
        meetingId: meeting.id,
        requestedById: user.id,
      },
      select: {
        decidedAt: true,
        id: true,
        requestedAt: true,
        status: true,
      },
    });
  } catch (error) {
    if (!isWaitingRequestConflict(error)) {
      throw error;
    }

    const concurrentRequest = await prisma.meetingAdmissionRequest.findFirst({
      orderBy: { requestedAt: "desc" },
      select: {
        decidedAt: true,
        id: true,
        requestedAt: true,
        status: true,
      },
      where: {
        meetingId: meeting.id,
        requestedById: user.id,
        status: "waiting",
      },
    });

    if (!concurrentRequest) {
      throw error;
    }

    return NextResponse.json(
      { request: serializeAdmission(concurrentRequest) },
      { headers: NO_STORE_HEADERS },
    );
  }

  revalidatePath(`/m/${meeting.slug}`);

  return NextResponse.json(
    { request: serializeAdmission(admissionRequest) },
    { headers: NO_STORE_HEADERS, status: 201 },
  );
}

async function admitPeopleAlreadyInCall(
  meetingId: string,
  slug: string,
  hostId: string,
  decidedAt: Date,
) {
  const identities = [...(await listMeetingCallIdentities(slug))].filter((id) => id !== hostId);
  if (identities.length === 0) return;

  const users = await prisma.user.findMany({ select: { id: true }, where: { id: { in: identities } } });
  for (const { id } of users) {
    const latest = await prisma.meetingAdmissionRequest.findFirst({
      orderBy: { requestedAt: "desc" },
      select: { status: true },
      where: { meetingId, requestedById: id },
    });
    if (latest?.status === "admitted") continue;
    await prisma.meetingAdmissionRequest.create({
      data: {
        decidedAt,
        decidedById: hostId,
        meetingId,
        requestedAt: decidedAt,
        requestedById: id,
        status: "admitted",
      },
    });
  }
}

export async function PATCH(
  request: Request,
  { params }: MeetingAdmissionRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return jsonError("Meeting not found", 404);
  }

  const meeting = await getVisibleMeeting(meetingId, user);
  if (!meeting) {
    return jsonError("Meeting not found", 404);
  }

  if (!isMeetingHost(meeting, user.id)) {
    return jsonError("Only a meeting host can change the waiting room.", 403);
  }

  if (isMeetingAdmissionClosed(meeting)) {
    return jsonError("Admission is closed for this meeting.", 409);
  }

  let lobbyEnabled: boolean;
  try {
    lobbyEnabled = parseLobbyEnabled(await request.json());
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Waiting room settings could not be read.",
      400,
    );
  }

  const decidedAt = new Date();
  const result = await prisma.$transaction(async (transaction) => {
    const updatedMeeting = await transaction.meeting.update({
      data: { lobbyEnabled },
      select: { lobbyEnabled: true },
      where: { id: meeting.id },
    });

    const deniedWaitingCount = lobbyEnabled
      ? 0
      : (
          await transaction.meetingAdmissionRequest.updateMany({
            data: {
              decidedAt,
              decidedById: user.id,
              status: "denied",
            },
            where: {
              meetingId: meeting.id,
              status: "waiting",
            },
          })
        ).count;

    return { deniedWaitingCount, lobbyEnabled: updatedMeeting.lobbyEnabled };
  });

  if (result.lobbyEnabled) {
    // People already in the call were let in before the waiting room existed;
    // record that, so a refresh or reconnect does not send them to wait.
    await admitPeopleAlreadyInCall(meeting.id, meeting.slug, user.id, decidedAt).catch((error) => {
      console.error("[meeting-admission] could not admit people already in the call", {
        error,
        meetingId: meeting.id,
      });
    });
  }

  revalidatePath(`/m/${meeting.slug}`);

  return NextResponse.json(result, { headers: NO_STORE_HEADERS });
}
