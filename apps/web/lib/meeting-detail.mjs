import { getJoinLifecycleStatus, isPersonalRoomMeeting } from "./meeting-lifecycle.mjs";

/**
 * JSON views of one meeting for native clients (the mobile app), which cannot
 * read the server-rendered meeting and notes pages. The caller has already
 * checked that the viewer is the organizer or an invitee; these functions only
 * shape rows and never widen what that check allows.
 */

function iso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

/** Uploaded, not deleted, not failed: the recordings a person can play. */
export function isPlayableRecording(recording) {
  return recording.status === "uploaded" && !recording.deletedAt && !recording.failedAt;
}

/**
 * @param {object} meeting Meeting row with organizer, invites and recordings.
 * @param {{ email: string, id: string }} viewer
 * @param {Date} [now]
 */
export function serializeMeetingDetail(meeting, viewer, now = new Date()) {
  const viewerEmail = viewer.email.trim().toLowerCase();
  const isOrganizer = meeting.organizerId === viewer.id;
  const viewerInvite = meeting.invites.find((invite) => invite.email.trim().toLowerCase() === viewerEmail) ?? null;
  const isHost = isOrganizer || Boolean(meeting.meetingType === "webinar" && viewerInvite?.isCoHost);
  const start = meeting.scheduledAt ?? meeting.createdAt;
  const end = new Date(new Date(start).getTime() + meeting.durationMinutes * 60_000);

  return {
    agenda: meeting.agenda ?? null,
    cancelledAt: iso(meeting.cancelledAt),
    durationMinutes: meeting.durationMinutes,
    endedAt: iso(meeting.endedAt),
    endsAt: end.toISOString(),
    id: meeting.id,
    invites: meeting.invites.map((invite) => ({
      email: invite.email,
      isCoHost: Boolean(invite.isCoHost),
      name: invite.name ?? null,
      optionality: invite.optionality ?? "required",
      rsvpStatus: invite.rsvpStatus ?? null,
    })),
    isPersonalRoom: isPersonalRoomMeeting(meeting),
    lifecycle: getJoinLifecycleStatus(meeting, now),
    lobbyEnabled: Boolean(meeting.lobbyEnabled),
    meetingType: meeting.meetingType ?? "regular",
    organizer: {
      email: meeting.organizer.email,
      id: meeting.organizer.id,
      name: meeting.organizer.name,
    },
    path: `/m/${meeting.slug}`,
    scheduledAt: iso(meeting.scheduledAt),
    scheduledTimeZone: meeting.scheduledTimeZone ?? null,
    slug: meeting.slug,
    startsAt: iso(start),
    title: meeting.title,
    version: meeting.editVersion ?? 0,
    viewer: {
      isHost,
      isOrganizer,
      rsvpStatus: viewerInvite?.rsvpStatus ?? null,
    },
  };
}

/** Playable recordings, oldest first, with the path a player streams from. */
export function serializeMeetingRecordings(recordings) {
  return recordings
    .filter(isPlayableRecording)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((recording) => ({
      contentType: recording.contentType ?? "video/mp4",
      createdAt: iso(recording.createdAt),
      durationSeconds: recording.durationSeconds ?? null,
      id: recording.id,
      passwordProtected: Boolean(recording.passwordHash),
      playbackPath: `/api/recordings/${encodeURIComponent(recording.id)}/playback`,
      sizeBytes: recording.sizeBytes === null || recording.sizeBytes === undefined ? null : Number(recording.sizeBytes),
    }));
}

/**
 * The notes bundle from `getMeetingNotesForUser`, trimmed for a phone: the
 * transcript keeps its text and drops raw segments (they can be megabytes).
 */
export function serializeMeetingNotes(bundle) {
  const aiNotes = bundle.aiNotes;
  return {
    actionItems: bundle.actionItems.length
      ? bundle.actionItems.map((item) => ({
          done: Boolean(item.done),
          due: item.due ?? null,
          id: item.id,
          owner: item.owner ?? null,
          text: item.text,
        }))
      : notesActionItems(aiNotes?.actionItems),
    aiNotes: aiNotes
      ? {
          contentMd: aiNotes.contentMd ?? "",
          error: aiNotes.error ?? null,
          language: aiNotes.language ?? null,
          status: aiNotes.status,
          summaryMd: aiNotes.summaryMd ?? "",
          updatedAt: aiNotes.updatedAt,
          version: aiNotes.version,
        }
      : null,
    meetingId: bundle.meeting.id,
    roughNote: bundle.roughNote,
    title: bundle.meeting.title,
    transcript: bundle.transcript
      ? {
          provider: bundle.transcript.provider,
          text: bundle.transcript.text ?? "",
          updatedAt: bundle.transcript.updatedAt,
        }
      : null,
  };
}

/** AI notes keep action items as JSON `[{item, owner?, due?}]` until they are tracked as rows. */
function notesActionItems(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") return [];
    const text = typeof entry.item === "string" ? entry.item.trim() : "";
    if (!text) return [];
    return [{
      done: false,
      due: typeof entry.due === "string" && entry.due.trim() ? entry.due.trim() : null,
      id: `notes-${index}`,
      owner: typeof entry.owner === "string" && entry.owner.trim() ? entry.owner.trim() : null,
      text,
    }];
  });
}
