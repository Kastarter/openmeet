// app/(portal)/recordings/page.tsx. Recordings list; the demo has no video
// files, so playback shows "Not available in the demo".

import { RecordingsShell } from "@/components/recordings-shell";
import { viewer } from "../mock/people";
import { getMeeting, meetingsSlice } from "../mock/domains/meetings-data";
import { visibleMeetings } from "../mock/domains/meetings-shapes";

export default function RecordingsPage() {
  const visible = new Set(visibleMeetings().map((meeting) => meeting.id));
  const recordings = meetingsSlice()
    .recordings.filter((recording) => !recording.deletedAt && visible.has(recording.meetingId))
    .sort((left, right) => right.createdAt - left.createdAt)
    .flatMap((recording) => {
      const meeting = getMeeting(recording.meetingId);
      if (!meeting) return [];
      return [
        {
          canManage: meeting.organizerId === viewer.id,
          createdAt: new Date(recording.createdAt).toISOString(),
          durationSeconds: recording.durationSeconds,
          failureReason: null,
          hasTranscript: Boolean(meeting.transcript),
          id: recording.id,
          meetingId: meeting.id,
          meetingSlug: meeting.slug,
          meetingTitle: meeting.title,
          passwordProtected: recording.passwordProtected,
          scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt).toISOString() : null,
          sizeBytes: String(recording.sizeBytes),
          status: recording.status === "uploaded" ? ("ready" as const) : ("processing" as const),
        },
      ];
    });

  return <RecordingsShell recordings={recordings} />;
}
