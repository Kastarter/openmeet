// /m/[slug]: the meeting room. Mirrors apps/web/app/m/[slug]/page.tsx: the
// same role and lifecycle rules, MeetingEndedState for ended or cancelled
// meetings, otherwise MeetingRoomShell (pre-join, then the call) with props
// read from the mock store instead of Prisma.

import { notFound } from "next/navigation";
import type { AiActionItem, AiNotesPayload } from "@/components/ai-notes-types";
import { MeetingEndedState } from "@/components/meeting-ended-state";
import { MeetingRoomShell } from "@/components/meeting-room-shell";
import { buildNotesTemplateOptions, resolveNotesTemplateFromOptions } from "@/lib/ai/templates";
import { resolveAiNotesLanguage } from "@/lib/ai/notes-language";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { recordingPlaybackPath } from "@/lib/recording-playback.mjs";
import { findMeeting } from "../mock/domains/call";
import { meetingsSlice, type DemoMeeting } from "../mock/domains/meetings-data";
import { currentUser, people, viewer } from "../mock/people";
import type { PageProps } from "../routes";

const iso = (value: number | null | undefined) => (value ? new Date(value).toISOString() : null);

function lifecycleInput(meeting: DemoMeeting) {
  return {
    cancelledAt: iso(meeting.cancelledAt),
    createdAt: new Date(meeting.createdAt).toISOString(),
    durationMinutes: meeting.durationMinutes,
    endedAt: iso(meeting.endedAt),
    // A live meeting stays live while the visitor looks at it.
    lastActiveAt: meeting.live && !meeting.endedAt ? new Date().toISOString() : iso(meeting.lastActiveAt),
    scheduledAt: iso(meeting.scheduledAt),
  };
}

function organizerOf(meeting: DemoMeeting) {
  return Object.values(people).find((person) => person.id === meeting.organizerId) ?? viewer;
}

function actionItems(meeting: DemoMeeting): AiActionItem[] {
  return (meeting.notes?.actionItems ?? []).map((item) => ({
    item: item.item,
    ...(item.owner ? { owner: item.owner } : {}),
    ...(item.due ? { due: item.due } : {}),
  }));
}

export default function MeetingRoomPage({ params, searchParams }: PageProps) {
  const user = currentUser();
  const meeting = findMeeting(params.slug);
  if (!meeting) notFound();

  void searchParams;
  const viewerInvite = meeting.invites.find((entry) => entry.email === user.email) ?? null;
  const isOrganizer = meeting.organizerId === user.id;
  const isCoHost = meeting.meetingType === "webinar" && viewerInvite?.isCoHost === true;
  const isHost = isOrganizer || isCoHost;
  const isWebinarAttendee = meeting.meetingType === "webinar" && !isHost;
  const isParticipant = isOrganizer || viewerInvite !== null;
  const canOpenNotes = isParticipant;
  const lifecycleStatus = getMeetingLifecycleStatus(lifecycleInput(meeting));
  const canRespond = Boolean(
    !isOrganizer && viewerInvite && meeting.scheduledAt && !meeting.cancelledAt && !meeting.endedAt && lifecycleStatus === "upcoming",
  );

  if (lifecycleStatus === "cancelled" || lifecycleStatus === "ended" || lifecycleStatus === "expired") {
    return (
      <MeetingEndedState
        canMessageHost={!isOrganizer}
        canViewNotes={canOpenNotes}
        meeting={{ slug: meeting.slug, title: meeting.title }}
        status={lifecycleStatus === "cancelled" ? "cancelled" : "ended"}
        user={user}
      />
    );
  }

  const slice = meetingsSlice();
  const recordingRows = isParticipant
    ? slice.recordings.filter((recording) => recording.meetingId === meeting.id && !recording.deletedAt)
    : [];
  const uploaded = recordingRows.filter((recording) => recording.status === "uploaded");
  const templateOptions = buildNotesTemplateOptions([]);
  const notesTemplate = resolveNotesTemplateFromOptions(
    isParticipant ? meeting.notesTemplate : user.defaultNotesTemplate,
    templateOptions,
  ).key;
  const notes = meeting.notes;
  const organizer = organizerOf(meeting);
  const aiNotes: AiNotesPayload = {
    actionItems: isParticipant ? actionItems(meeting) : [],
    contentMd: isParticipant ? (notes?.contentMd ?? "") : "",
    editedAt: isParticipant ? iso(notes?.editedAt) : null,
    editedByName: isParticipant ? (notes?.editedByName ?? null) : null,
    error: isParticipant ? (notes?.error ?? null) : null,
    generatedTemplate:
      isParticipant && notes?.template ? resolveNotesTemplateFromOptions(notes.template, templateOptions).key : null,
    notesTemplate,
    preferredLanguage: resolveAiNotesLanguage(
      isParticipant && notes
        ? { actionItems: notes.actionItems, contentMd: notes.contentMd, language: notes.language, summaryMd: notes.summaryMd }
        : null,
      organizer.language,
    ),
    provider: isParticipant ? (notes?.provider ?? null) : null,
    status: isParticipant ? (notes?.status ?? null) : null,
    summaryMd: isParticipant ? (notes?.summaryMd ?? "") : "",
    transcriptCreatedAt: isParticipant ? iso(meeting.transcript?.createdAt) : null,
    transcriptProvider: isParticipant && meeting.transcript ? "openmeet-live" : null,
    transcriptText: isParticipant ? (meeting.transcript?.text ?? "") : "",
    updatedAt: isParticipant ? iso(notes?.updatedAt) : null,
    version: isParticipant ? (notes?.version ?? 0) : 0,
  };
  const roughNote = slice.roughNotes[meeting.id];

  return (
    <MeetingRoomShell
      aiNotes={aiNotes}
      attachments={[]}
      canManageAiNotes={isOrganizer}
      canOpenNotes={canOpenNotes}
      canPublishCaptions={isParticipant}
      isHost={isHost}
      isOrganizer={isOrganizer}
      meeting={{
        admissionStatus: null,
        agenda: meeting.agenda,
        durationMinutes: meeting.durationMinutes,
        id: meeting.id,
        lobbyEnabled: meeting.lobbyEnabled,
        meetingType: meeting.meetingType,
        organizerName: organizer.name,
        scheduledAt: iso(meeting.scheduledAt),
        slug: meeting.slug,
        title: meeting.title,
      }}
      note={{ contentMd: roughNote?.contentMd ?? "", updatedAt: iso(roughNote?.updatedAt) }}
      recordingStatus={{ ingestingCount: 0, totalCount: recordingRows.length, uploadedCount: uploaded.length }}
      recordings={uploaded.map((recording) => ({
        createdAt: new Date(recording.createdAt).toISOString(),
        durationSeconds: recording.durationSeconds,
        id: recording.id,
        playbackUrl: recordingPlaybackPath(recording.id),
        sizeBytes: String(recording.sizeBytes),
        status: recording.status,
      }))}
      rsvp={
        canRespond && viewerInvite
          ? { respondedAt: iso(viewerInvite.respondedAt), status: viewerInvite.rsvpStatus }
          : null
      }
      startWithAudioMuted={isWebinarAttendee}
      // The demo has no camera: video always starts off (the real page also
      // turns it off for ?audio=1 and webinar attendees).
      startWithVideoMuted
      templateOptions={templateOptions}
      user={user}
    />
  );
}
