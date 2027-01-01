import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import {
  parseLobbyEnabled,
  type MeetingAdmissionStatus,
} from "@/lib/meeting-admission";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import { callScopeWhere, visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { setMeetingLobbyEnabled } from "@/lib/meeting-lobby";
import {
  getJoinLifecycleStatus,
  getMeetingLifecycleStatus,
  isJoinLifecycleClosed,
  isPersonalRoomMeeting,
} from "@/lib/meeting-lifecycle.mjs";
import { reviveIdlePersonalRoomMeeting } from "@/lib/personal-room";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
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
  organizer: { personalRoomSlug: string | null };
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
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
) {
  return !user.guest && (
    (user.sessionScope === "full" && meeting.organizerId === user.id) ||
    (meeting.meetingType === "webinar" && meeting.invites[0]?.isCoHost === true)
  );
}

/**
 * Same lifecycle rule as the join page and the call token route: an idle
 * personal room is a reusable link, not a closed meeting.
 */
function isMeetingAdmissionClosed(meeting: MeetingAccess) {
  return isJoinLifecycleClosed(getJoinLifecycleStatus(meeting));
}

/**
 * A knock on an idle personal room starts its next session window, which
 * applies the owner's saved waiting room setting. Returns whether the waiting
 * room is on after that.
 */
async function reviveIdlePersonalRoom(meeting: MeetingAccess) {
  if (
    isPersonalRoomMeeting(meeting)
    && getMeetingLifecycleStatus(meeting) === "expired"
    && (await reviveIdlePersonalRoomMeeting(meeting.id))
  ) {
    const fresh = await prisma.meeting.findUnique({
      select: { lobbyEnabled: true },
      where: { id: meeting.id },
    });
    return fresh?.lobbyEnabled ?? false;
  }
  return meeting.lobbyEnabled;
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
    return { id: meetingId, ...callScopeWhere(user, slug) };
  }

  return visibleMeetingByIdWhere(user, meetingId);
}

async function getVisibleMeeting(
  meetingId: string,
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
  slug: string | null = null,
) {
  const meeting = await prisma.meeting.findFirst({
    select: {
      ...meetingPasscodeSelect,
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
          : { email: user.email, status: "invited" },
      },
      lobbyEnabled: true,
      lastActiveAt: true,
      meetingType: true,
      isPersonalRoom: true,
      organizer: { select: { personalRoomSlug: true } },
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: meetingLookupWhere(meetingId, user, slug),
  });
  if (!meeting || await needsMeetingPasscode(meeting, user)) return null;
  return meeting;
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

  if (isMeetingHost(meeting, user)) {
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

  if (isMeetingHost(meeting, user)) {
    return jsonError("Hosts do not need admission.", 403);
  }

  if (isMeetingAdmissionClosed(meeting)) {
    return jsonError("Admission is closed for this meeting.", 409);
  }

  if (!(await reviveIdlePersonalRoom(meeting))) {
    return jsonError("The waiting room is not enabled for this meeting.", 409);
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

  if (!isMeetingHost(meeting, user)) {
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

  // Turning it on admits everyone already in the call; turning it off denies
  // the requests still waiting.
  const result = await setMeetingLobbyEnabled({
    actorId: user.id,
    lobbyEnabled,
    meetingId: meeting.id,
    slug: meeting.slug,
  });

  revalidatePath(`/m/${meeting.slug}`);

  return NextResponse.json(result, { headers: NO_STORE_HEADERS });
}
