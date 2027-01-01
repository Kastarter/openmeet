import { callScopeWhere } from "@/lib/meeting-access";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { MEETING_EXPIRY_GRACE_MINUTES } from "@/lib/meeting-lifecycle.mjs";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type MeetingStatusRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

// Invite-scoped sessions are confined to their exact invited room, matching
// the /m/[slug] page and the meeting preview endpoint. Without this check an
// invite bearer could observe or heartbeat arbitrary meetings from leaked id+slug pairs.
function inviteScopeViolation(
  user: { sessionScope?: "full" | "invite"; invitedMeetingSlug?: string | null },
  slug: string,
) {
  return user.sessionScope === "invite" && user.invitedMeetingSlug !== slug;
}

export async function GET(
  request: Request,
  { params }: MeetingStatusRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { headers: NO_STORE_HEADERS, status: 401 },
    );
  }

  const url = new URL(request.url);
  const slug = url.searchParams.get("slug")?.trim();

  if (!slug) {
    return NextResponse.json(
      { error: "Meeting slug is required" },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  if (inviteScopeViolation(user, slug)) {
    return NextResponse.json(
      { error: "Meeting not found" },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }

  const { id } = await params;
  // Room links are intentional signed-in bearer capabilities. Requiring both
  // opaque values lets link-only attendees observe closure without granting
  // access to notes, transcripts, recordings, or any meeting mutation.
  const meeting = await prisma.meeting.findFirst({
    select: {
      ...meetingPasscodeSelect,
      id: true,
      organizerId: true,
      callGeneration: true,
      endedAt: true,
    },
    where: { id, ...callScopeWhere(user, slug) },
  });

  if (!meeting || await needsMeetingPasscode(meeting, user)) {
    return NextResponse.json(
      { error: "Meeting not found" },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }

  return NextResponse.json(
    {
      // A personal room's session ended when this moved past the client's.
      callGeneration: meeting.callGeneration,
      endedAt: meeting.endedAt?.toISOString() ?? null,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(
  request: Request,
  { params }: MeetingStatusRouteContext,
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { headers: NO_STORE_HEADERS, status: 401 },
    );
  }

  const slug = new URL(request.url).searchParams.get("slug")?.trim();

  if (!slug) {
    return NextResponse.json(
      { error: "Meeting slug is required" },
      { headers: NO_STORE_HEADERS, status: 400 },
    );
  }

  if (inviteScopeViolation(user, slug)) {
    return NextResponse.json(
      { error: "Meeting not found" },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }

  const { id } = await params;
  const gate = await prisma.meeting.findFirst({
    select: { ...meetingPasscodeSelect, id: true, organizerId: true },
    where: { id, ...callScopeWhere(user, slug) },
  });
  if (!gate || await needsMeetingPasscode(gate, user)) {
    return NextResponse.json(
      { error: "Meeting not found" },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }
  const now = new Date();
  // A rendered room sends a bounded heartbeat so planned expiry cannot close a
  // genuinely active call. One atomic predicate evaluates the prior lifecycle
  // against this server timestamp, preventing a late callback from reopening an
  // already-expired room. The opaque id + slug pair grants no notes access.
  const heartbeatCount = await prisma.$executeRaw`
    UPDATE "Meeting" AS meeting
    SET "lastActiveAt" = ${now}
    WHERE meeting."id" = ${id}
      AND meeting."slug" = ${slug}
      AND (${user.sessionScope === "invite"} OR meeting."organizationId" = ${user.organizationId})
      AND meeting."cancelledAt" IS NULL
      AND meeting."endedAt" IS NULL
      AND ${now} <= GREATEST(
        COALESCE(meeting."scheduledAt", meeting."createdAt")
          + (meeting."durationMinutes" + ${MEETING_EXPIRY_GRACE_MINUTES})
            * INTERVAL '1 minute',
        COALESCE(
          meeting."lastActiveAt"
            + ${MEETING_EXPIRY_GRACE_MINUTES} * INTERVAL '1 minute',
          '-infinity'::timestamptz
        )
      )
  `;

  if (heartbeatCount === 0) {
    const meeting = await prisma.meeting.findFirst({
      select: { endedAt: true },
      where: { id, ...callScopeWhere(user, slug) },
    });

    if (!meeting) {
      return NextResponse.json(
        { error: "Meeting not found" },
        { headers: NO_STORE_HEADERS, status: 404 },
      );
    }

    return NextResponse.json(
      { endedAt: meeting.endedAt?.toISOString() ?? null },
      { headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    { endedAt: null },
    { headers: NO_STORE_HEADERS },
  );
}
