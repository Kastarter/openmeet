import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { mintJitsiToken } from "@/lib/jitsi";
import {
  getMeetingLifecycleStatus,
  MEETING_EXPIRY_GRACE_MINUTES,
} from "@/lib/meeting-lifecycle.mjs";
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
// invite bearer could mint caption-subscribe tokens or heartbeat arbitrary
// meetings from leaked id+slug pairs.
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
  const includeCaptionToken = url.searchParams.get("captionToken") === "1";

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
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      invites: {
        select: { id: true, isCoHost: true },
        take: 1,
        where: {
          email: {
            equals: user.email,
            mode: "insensitive",
          },
        },
      },
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      organizerId: true,
      scheduledAt: true,
    },
    where: { id, slug },
  });

  if (!meeting) {
    return NextResponse.json(
      { error: "Meeting not found" },
      { headers: NO_STORE_HEADERS, status: 404 },
    );
  }

  const isOrganizer = meeting.organizerId === user.id;
  const isCoHost =
    meeting.meetingType === "webinar" && meeting.invites[0]?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;
  let captionToken: string | null = null;

  if (
    includeCaptionToken &&
    !["cancelled", "ended", "expired"].includes(
      getMeetingLifecycleStatus(meeting),
    )
  ) {
    captionToken = await mintJitsiToken({
      canPublishCaptions:
        isOrganizer || meeting.invites.length > 0,
      canSubscribeCaptions: true,
      isModerator: isHost,
      lobbyEnabled: meeting.lobbyEnabled,
      room: slug,
      user,
    });
  }

  return NextResponse.json({
    ...(includeCaptionToken ? { captionToken } : {}),
    endedAt: meeting.endedAt?.toISOString() ?? null,
  }, { headers: NO_STORE_HEADERS });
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
      where: { id, slug },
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
