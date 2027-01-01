import "server-only";

import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { isMultiTenant } from "@/lib/identity-config";
import { getJoinLifecycleStatus, isJoinLifecycleClosed } from "@/lib/meeting-lifecycle.mjs";
import { prisma } from "@/lib/prisma";
import { workspaceSessionIsCurrent } from "@/lib/workspaces/membership";
import type { CollabClaims } from "./token";

/** A socket may outlive the sign-in that opened it. The signed grant proves
 * the original role. Recheck the mutable facts without trusting the client. */
export async function canKeepSpaceConnection(claims: CollabClaims) {
  const { meetingId, organizationId, role, sessionId, spaceId, userId } = claims;
  if (!isMultiTenant()) return !organizationId && !sessionId;
  if (!organizationId || !userId || !meetingId || !spaceId) return false;
  if (sessionId) {
    if (!(await workspaceSessionIsCurrent({ id: userId, organizationId, sessionId }))) return false;
  } else if (role !== "comment") {
    return false;
  }

  const user = await prisma.user.findUnique({
    select: { email: true },
    where: { id: userId, deactivatedAt: null },
  });
  if (!user || isGuestIdentityEmail(user.email) !== !sessionId) return false;

  const meeting = await prisma.meeting.findUnique({
    select: {
      admissionRequests: {
        orderBy: { requestedAt: "desc" },
        select: { status: true },
        take: 1,
        where: { requestedById: userId },
      },
      cancelledAt: true,
      createdAt: true,
      durationMinutes: true,
      endedAt: true,
      invites: { select: { id: true }, take: 1, where: { email: user.email, status: "invited" } },
      isPersonalRoom: true,
      lastActiveAt: true,
      lobbyEnabled: true,
      organizerId: true,
      scheduledAt: true,
      slug: true,
    },
    where: { id: meetingId, organizationId, space: { id: spaceId } },
  });
  if (!meeting) return false;
  if (sessionId && (meeting.organizerId === userId || meeting.invites.length > 0)) return true;
  return !isJoinLifecycleClosed(getJoinLifecycleStatus(meeting)) &&
    (!meeting.lobbyEnabled || meeting.admissionRequests[0]?.status === "admitted");
}
