import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { rsvpMeetingInviteWhereForUser } from "@/lib/invite-access";
import type { MeetingCallRole } from "@/lib/livekit";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { prisma } from "@/lib/prisma";

/**
 * Who may join a meeting's call, and as what. This is the single decision the
 * LiveKit token and moderation routes share, and it mirrors what the Jitsi JWT
 * used to encode:
 *
 * - `/m/[slug]` is a bearer capability: any signed-in user holding the
 *   id + slug pair may join (invite-scoped sessions only their own slug).
 * - Organizer, or a webinar invite flagged co-host, is the host (room admin).
 * - Other webinar viewers are attendees and cannot publish media.
 * - With the waiting room on, a non-host needs an admitted admission request.
 *   Jitsi enforced this with its native lobby; the portal now enforces it by
 *   refusing the token until the host admits them.
 */

export type MeetingCallAccess =
  | {
      meetingId: string;
      ok: true;
      role: MeetingCallRole;
      slug: string;
    }
  | {
      error: "admission_denied" | "admission_required" | "ended" | "not_found";
      ok: false;
    };

export async function resolveMeetingCallAccess(
  user: CurrentUser,
  meetingId: string,
  slug: string,
): Promise<MeetingCallAccess> {
  if (user.sessionScope === "invite" && user.invitedMeetingSlug !== slug) {
    return { error: "not_found", ok: false };
  }

  const meeting = await prisma.meeting.findFirst({
    select: {
      admissionRequests: {
        orderBy: { requestedAt: "desc" },
        select: { status: true },
        take: 1,
        where: { requestedById: user.id },
      },
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      id: true,
      invites: {
        select: { isCoHost: true },
        take: 1,
        // Same matcher as the /m and webinar pages, so they never disagree
        // about who is co-host (invite sessions bind to their exact invite).
        where: rsvpMeetingInviteWhereForUser(user, { id: meetingId, slug }),
      },
      lastActiveAt: true,
      lobbyEnabled: true,
      meetingType: true,
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: { id: meetingId, slug },
  });

  if (!meeting) {
    return { error: "not_found", ok: false };
  }

  if (["cancelled", "ended", "expired"].includes(getMeetingLifecycleStatus(meeting))) {
    return { error: "ended", ok: false };
  }

  const isOrganizer = meeting.organizerId === user.id;
  const isCoHost =
    meeting.meetingType === "webinar" && meeting.invites[0]?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;

  if (!isHost && meeting.lobbyEnabled) {
    const admission = meeting.admissionRequests[0]?.status ?? null;

    if (admission === "denied") {
      return { error: "admission_denied", ok: false };
    }

    if (admission !== "admitted") {
      return { error: "admission_required", ok: false };
    }
  }

  return {
    meetingId: meeting.id,
    ok: true,
    role: isHost ? "host" : meeting.meetingType === "webinar" ? "attendee" : "participant",
    slug: meeting.slug,
  };
}
