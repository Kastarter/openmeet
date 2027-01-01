import { callScopeWhere } from "@/lib/meeting-access";
import { getCurrentUser } from "@/lib/auth";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { meetingPasscodeSelect, needsMeetingPasscode } from "@/lib/meeting-passcode";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
  Pragma: "no-cache",
} as const;

function previewJson(body: unknown, status = 200) {
  return Response.json(body, {
    headers: NO_STORE_HEADERS,
    status,
  });
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return previewJson({ error: "authentication_required", ok: false }, 401);
  }

  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  if (!slug || slug.length > 200) {
    return previewJson({ error: "meeting_not_found", ok: false }, 404);
  }

  // Invite-scoped sessions are bearer sessions for one meeting only. Full
  // sessions mirror the /m/[slug] link-holder policy and may preview any valid
  // meeting link without exposing membership or invite details.
  if (
    user.sessionScope === "invite" &&
    user.invitedMeetingSlug !== slug
  ) {
    return previewJson({ error: "meeting_not_found", ok: false }, 404);
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      cancelledAt: true,
      ...meetingPasscodeSelect,
      organizerId: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      lastActiveAt: true,
      scheduledAt: true,
      slug: true,
      title: true,
    },
    where: callScopeWhere(user, slug),
  });
  if (!meeting || await needsMeetingPasscode(meeting, user)) {
    return previewJson({ error: "meeting_not_found", ok: false }, 404);
  }

  const lifecycle = getMeetingLifecycleStatus(meeting);
  const state =
    lifecycle === "live"
      ? "live"
      : lifecycle === "upcoming"
        ? "upcoming"
        : "ended";

  const startsAt = meeting.scheduledAt ?? meeting.createdAt;
  const endedAt =
    state === "ended" ? (meeting.endedAt ?? meeting.lastActiveAt ?? null) : null;

  return previewJson({
    data: {
      endedAt: endedAt && endedAt > startsAt ? endedAt.toISOString() : null,
      // With the slug (the link-holder capability) the id lets native clients
      // ask for a call token (`/api/meetings/[id]/livekit/token`).
      id: meeting.id,
      // The current presence seam is one meeting-level heartbeat, not one row
      // per participant, so a numeric count would be fabricated.
      participantCount: null,
      slug: meeting.slug,
      startsAt: startsAt.toISOString(),
      state,
      title: meeting.title,
    },
    ok: true,
  });
}
