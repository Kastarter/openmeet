import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { CurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";

/**
 * Recording visibility reuses the meeting visibility helpers so every recording
 * route makes the same authorization decision as `/api/recordings/[id]/playback`
 * has always made: organizer or invited participant, and invite-scoped sessions
 * confined to the single room their link named. Soft-deleted rows are excluded
 * here so a delete removes playback, download, and listing in one place.
 */
export function visibleRecordingWhere(
  user: Pick<
    CurrentUser,
    "email" | "id" | "organizationId" | "invitedMeetingSlug" | "sessionScope"
  >,
  recordingId: string,
): Prisma.RecordingWhereInput {
  return {
    deletedAt: null,
    id: recordingId,
    meeting: {
      AND: [
        visibleMeetingWhereForUser(user),
        ...(user.sessionScope === "invite"
          ? [{ slug: user.invitedMeetingSlug ?? "__invalid_invite_scope__" }]
          : []),
      ],
    },
  };
}

/**
 * Managing a recording (delete, password, retry) is organizer-only. Invite-scoped
 * sessions are rejected outright because they are room-link capabilities, not
 * account sessions, even in the impossible case that the ids line up.
 */
export function manageableRecordingWhere(
  user: Pick<CurrentUser, "id" | "organizationId" | "sessionScope">,
  recordingId: string,
): Prisma.RecordingWhereInput {
  if (!user.organizationId || user.sessionScope === "invite") {
    return { id: recordingId, meeting: { id: { in: [] } } };
  }

  return {
    deletedAt: null,
    id: recordingId,
    meeting: { organizationId: user.organizationId, organizerId: user.id },
  };
}

export function normalizeRecordingId(value: string) {
  const recordingId = value.trim();

  if (!recordingId || recordingId.length > 200) {
    return null;
  }

  return recordingId;
}
