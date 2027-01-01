import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { parseAdmissionDecision } from "@/lib/meeting-admission";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { getJoinLifecycleStatus, isJoinLifecycleClosed } from "@/lib/meeting-lifecycle.mjs";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

type MeetingAdmissionDecisionRouteContext = {
  params: Promise<{ id: string; requestId: string }>;
};

function jsonError(error: string, status: number) {
  return NextResponse.json(
    { error },
    { headers: NO_STORE_HEADERS, status },
  );
}

function normalizedId(value: string) {
  const id = value.trim();
  return id && id.length <= 200 ? id : null;
}

export async function PATCH(
  request: Request,
  { params }: MeetingAdmissionDecisionRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id: rawMeetingId, requestId: rawRequestId } = await params;
  const meetingId = normalizedId(rawMeetingId);
  const requestId = normalizedId(rawRequestId);
  if (!meetingId || !requestId) {
    return jsonError("Meeting admission request not found", 404);
  }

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
        where: { email: user.email, status: "invited" },
      },
      meetingType: true,
      lastActiveAt: true,
      isPersonalRoom: true,
      organizer: { select: { personalRoomSlug: true } },
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: visibleMeetingByIdWhere(user, meetingId),
  });
  if (!meeting || await needsMeetingPasscode(meeting, user)) {
    return jsonError("Meeting not found", 404);
  }

  const isHost =
    meeting.organizerId === user.id ||
    (meeting.meetingType === "webinar" && meeting.invites[0]?.isCoHost === true);
  if (!isHost) {
    return jsonError("Only a meeting host can decide admission.", 403);
  }

  // Same rule as the knock and call token routes (idle personal room = open).
  if (isJoinLifecycleClosed(getJoinLifecycleStatus(meeting))) {
    return jsonError("Admission is closed for this meeting.", 409);
  }

  let status: "admitted" | "denied";
  try {
    status = parseAdmissionDecision(await request.json());
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Admission decision could not be read.",
      400,
    );
  }

  const decidedAt = new Date();
  const result = await prisma.meetingAdmissionRequest.updateMany({
    data: {
      decidedAt,
      decidedById: user.id,
      status,
    },
    where: {
      id: requestId,
      meetingId: meeting.id,
      status: "waiting",
    },
  });
  if (result.count === 0) {
    return jsonError("This admission request has already been decided.", 409);
  }

  revalidatePath(`/m/${meeting.slug}`);

  return NextResponse.json(
    { decidedAt: decidedAt.toISOString(), requestId, status },
    { headers: NO_STORE_HEADERS },
  );
}
