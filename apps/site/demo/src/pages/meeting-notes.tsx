// app/m/[slug]/notes/page.tsx: the notes page renders its own AppLayout
// (it is outside the (portal) group), with the post-meeting feedback prompt
// when it arrives with ?feedback=1.

import { MeetingNotesPageShell } from "@/components/meeting-notes-page-shell";
import { AppLayout } from "@/components/connect/app-layout";
import { PostMeetingFeedback } from "@/components/post-meeting-feedback";
import { buildNotesTemplateOptions, resolveNotesTemplateFromOptions } from "@/lib/ai/templates";
import { resolveAiNotesLanguage } from "@/lib/ai/notes-language";
import { recordingPlaybackPath } from "@/lib/recording-playback.mjs";
import { notFound } from "next/navigation";
import { currentUser, personById, viewer } from "../mock/people";
import { getMeeting, isVisibleToViewer, meetingsSlice } from "../mock/domains/meetings-data";
import { meetingActionItems, openActionItemCount } from "../mock/domains/meetings-shapes";
import type { PageProps } from "../routes";

export default function MeetingNotesPage({ params, searchParams }: PageProps) {
  const user = currentUser();
  const meeting = getMeeting(params.slug);
  if (!meeting || !isVisibleToViewer(meeting)) notFound();

  const notes = meeting.notes;
  const transcript = meeting.transcript;
  const rough = meetingsSlice().roughNotes[meeting.id]?.contentMd ?? "";
  const feedbackRequested = searchParams.get("feedback") === "1";
  const feedbackGiven = meetingsSlice().feedback.includes(meeting.id);
  const templateOptions = buildNotesTemplateOptions([]);
  const notesTemplate = resolveNotesTemplateFromOptions(meeting.notesTemplate, templateOptions).key;
  const generatedTemplate = notes?.template ? resolveNotesTemplateFromOptions(notes.template, templateOptions).key : null;
  const recordings = meetingsSlice()
    .recordings.filter((recording) => recording.meetingId === meeting.id && !recording.deletedAt && recording.status === "uploaded")
    .map((recording) => ({
      createdAt: new Date(recording.createdAt).toISOString(),
      durationSeconds: recording.durationSeconds,
      id: recording.id,
      playbackUrl: recordingPlaybackPath(recording.id),
      sizeBytes: String(recording.sizeBytes),
      status: "uploaded",
    }));

  return (
    <>
      {feedbackRequested && !feedbackGiven ? (
        <PostMeetingFeedback meetingId={meeting.id} meetingSlug={meeting.slug} meetingTitle={meeting.title} />
      ) : null}
      <AppLayout isAdmin user={user}>
        <MeetingNotesPageShell
          actionItems={meetingActionItems(meeting.id)}
          aiNotes={{
            actionItems: notes?.actionItems ?? [],
            contentMd: notes?.contentMd ?? "",
            editedAt: notes?.editedAt ? new Date(notes.editedAt).toISOString() : null,
            editedByName: notes?.editedByName ?? null,
            error: notes?.error ?? null,
            generatedTemplate,
            notesTemplate,
            preferredLanguage: resolveAiNotesLanguage(
              notes ? { actionItems: notes.actionItems, contentMd: notes.contentMd, language: notes.language, summaryMd: notes.summaryMd } : null,
              "en",
            ),
            provider: notes?.provider ?? null,
            status: notes?.status ?? null,
            summaryMd: notes?.summaryMd ?? "",
            transcriptCreatedAt: transcript ? new Date(transcript.createdAt).toISOString() : null,
            transcriptProvider: transcript ? "openmeet-live" : null,
            transcriptText: transcript?.text ?? "",
            updatedAt: notes ? new Date(notes.updatedAt).toISOString() : null,
            version: notes?.version ?? 0,
          }}
          canManageAiNotes={meeting.organizerId === viewer.id}
          freshness={{
            notes: notes
              ? {
                  sourceRevision: notes.sourceRevision,
                  status: notes.status,
                  updatedAt: new Date(notes.updatedAt).toISOString(),
                  version: notes.version,
                }
              : null,
            transcript: transcript
              ? { revision: transcript.revision, updatedAt: new Date(transcript.updatedAt).toISOString() }
              : null,
          }}
          hasRoughNotes={Boolean(rough.trim())}
          meeting={{
            createdAt: new Date(meeting.createdAt).toISOString(),
            durationMinutes: meeting.durationMinutes,
            id: meeting.id,
            organizerName: personById(meeting.organizerId)?.name ?? "",
            scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt).toISOString() : null,
            slug: meeting.slug,
            title: meeting.title,
          }}
          recordings={recordings}
          roughNotes={rough}
          templateOptions={templateOptions}
          todoCount={openActionItemCount()}
          transcript={{
            createdAt: transcript ? new Date(transcript.createdAt).toISOString() : null,
            provider: transcript ? "openmeet-live" : null,
            segments: transcript ? (JSON.parse(JSON.stringify(transcript.segments)) as unknown[]) : null,
            text: transcript?.text ?? "",
          }}
          user={user}
        />
      </AppLayout>
    </>
  );
}
