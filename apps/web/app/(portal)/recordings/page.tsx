import type { Metadata } from "next";
import { RecordingsShell } from "@/components/recordings-shell";
import { requireCurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Recordings",
};

export default async function RecordingsPage() {
  const user = await requireCurrentUser();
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

  return (
    <RecordingsShell
      recordings={recordings.map((recording) => ({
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
      }))}
    />
  );
}
