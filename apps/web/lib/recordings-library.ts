import "server-only";

import type { RecordingSummary } from "@/components/recordings-shell";
import type { CurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";

/**
 * The recordings library for one viewer, serialized for the client: the
 * /recordings page and GET /api/recordings both return exactly this.
 */
export async function getRecordingsLibraryForUser(
  user: Pick<CurrentUser, "email" | "id">,
): Promise<RecordingSummary[]> {
  const recordings = await prisma.recording.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      createdAt: true,
      durationSeconds: true,
      failedAt: true,
      failureReason: true,
      id: true,
      passwordHash: true,
      sizeBytes: true,
      status: true,
      meeting: {
        select: {
          id: true,
          organizerId: true,
          scheduledAt: true,
          slug: true,
          title: true,
          transcript: { select: { id: true } },
        },
      },
    },
    // Soft-deleted recordings stay in the table for ingest history but must
    // never surface again in any listing.
    where: { deletedAt: null, meeting: visibleMeetingWhereForUser(user) },
  });

  return recordings.map((recording) => ({
    canManage: recording.meeting.organizerId === user.id,
    createdAt: recording.createdAt.toISOString(),
    durationSeconds: recording.durationSeconds,
    // The reason is organizer-facing operational detail; participants only
    // learn that the recording could not be processed.
    failureReason:
      recording.meeting.organizerId === user.id
        ? recording.failureReason
        : null,
    hasTranscript: Boolean(recording.meeting.transcript),
    id: recording.id,
    meetingId: recording.meeting.id,
    meetingSlug: recording.meeting.slug,
    meetingTitle: recording.meeting.title,
    // Never ship the hash itself — the client only needs to know a gate exists.
    passwordProtected: recording.passwordHash !== null,
    scheduledAt: recording.meeting.scheduledAt?.toISOString() ?? null,
    sizeBytes: recording.sizeBytes.toString(),
    status: recording.failedAt
      ? ("failed" as const)
      : recording.status === "uploaded"
        ? ("ready" as const)
        : ("processing" as const),
  }));
}
