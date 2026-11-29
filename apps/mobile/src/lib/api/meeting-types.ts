/**
 * Response shapes of the meeting routes the app uses (apps/web/app/api/meetings/**,
 * lib/meeting-detail.mjs, lib/meeting-admission.ts).
 */
import type { Presence, RsvpStatus } from "./types";

export type MeetingLifecycle = "cancelled" | "ended" | "expired" | "live" | "upcoming";

export interface MeetingInvitee {
  email: string;
  isCoHost: boolean;
  name: string | null;
  optionality: string;
  rsvpStatus: RsvpStatus | null;
}

/** `GET /api/meetings/[id]/detail` (organizer and invitees). */
export interface MeetingDetail {
  agenda: string | null;
  cancelledAt: string | null;
  durationMinutes: number;
  endedAt: string | null;
  endsAt: string;
  id: string;
  invites: MeetingInvitee[];
  isPersonalRoom: boolean;
  lifecycle: MeetingLifecycle;
  lobbyEnabled: boolean;
  meetingType: string;
  organizer: { email: string; id: string; name: string };
  path: string;
  scheduledAt: string | null;
  scheduledTimeZone: string | null;
  slug: string;
  startsAt: string;
  title: string;
  version: number;
  viewer: { isHost: boolean; isOrganizer: boolean; rsvpStatus: RsvpStatus | null };
}

export interface MeetingRecording {
  contentType: string;
  createdAt: string;
  durationSeconds: number | null;
  id: string;
  passwordProtected: boolean;
  playbackPath: string;
  sizeBytes: number | null;
}

export interface MeetingDetailResponse {
  meeting: MeetingDetail;
  recordings: MeetingRecording[];
}

export interface ActionItem {
  done: boolean;
  due: string | null;
  id: string;
  owner: string | null;
  text: string;
}

/** `GET /api/meetings/[id]/notes`. */
export interface MeetingNotes {
  actionItems: ActionItem[];
  aiNotes: {
    contentMd: string;
    error: string | null;
    language: string | null;
    status: string;
    summaryMd: string;
    updatedAt: string;
    version: number;
  } | null;
  meetingId: string;
  roughNote: { contentMd: string; updatedAt: string } | null;
  title: string;
  transcript: { provider: string; text: string; updatedAt: string } | null;
}

/** `GET /api/messaging/directory?q=`. */
export interface DirectoryPerson {
  email: string;
  id: string;
  name: string;
  presence: Presence;
  username: string | null;
}

export interface DirectoryResponse {
  data: { people: DirectoryPerson[] };
  ok: true;
}

/** `POST /api/calendar/events` with `makeMeeting: true`. */
export interface CreateCalendarEventResponse {
  event: { eventId: string; meetingId: string | null; meetingPath: string | null; meetingSlug: string | null };
}

export interface AdmissionRequestDto {
  decidedAt: string | null;
  id: string;
  requestedAt: string;
  status: "waiting" | "admitted" | "denied";
}

/** Host view of `GET /api/meetings/[id]/admission`. */
export interface AdmissionQueue {
  lobbyEnabled: boolean;
  requests: { id: string; requestedAt: string; requestedBy: { email: string | null; name: string | null } }[];
}

/** Participant view of `GET /api/meetings/[id]/admission?slug=`. */
export interface AdmissionStatusResponse {
  lobbyEnabled: boolean;
  request: AdmissionRequestDto | null;
}

/** `GET /api/meetings/[id]/live-captions?slug=`. */
export interface LiveCaptionsState {
  available: boolean;
  provider: string | null;
  requested: boolean;
}

/** `GET /api/meetings/[id]/status?slug=`. */
export interface MeetingStatus {
  callGeneration: number;
  endedAt: string | null;
}

/** `POST /api/meetings/[id]/room`: the meeting's chat room. */
export interface MeetingRoomResponse {
  roomId: string;
  scoped: boolean;
  selfRcUserId: string;
}

/** `GET /api/meetings/[id]/recording?slug=`. */
export interface RecordingState {
  active: { id: string; source: string; startedAt: string; startedByName: string | null } | null;
  canRecord: boolean;
}
