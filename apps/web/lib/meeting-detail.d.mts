import type { MeetingLifecycleStatus } from "./meeting-lifecycle.mjs";

type DateLike = Date | string;

export interface MeetingDetailRow {
  agenda: string | null;
  cancelledAt: DateLike | null;
  createdAt: DateLike;
  durationMinutes: number;
  editVersion: number | null;
  endedAt: DateLike | null;
  id: string;
  invites: {
    email: string;
    isCoHost: boolean;
    name: string | null;
    optionality: string | null;
    rsvpStatus: string | null;
  }[];
  lastActiveAt: DateLike | null;
  lobbyEnabled: boolean;
  meetingType: string;
  organizer: { email: string; id: string; name: string; personalRoomSlug: string | null };
  organizerId: string;
  scheduledAt: DateLike | null;
  scheduledTimeZone: string | null;
  slug: string;
  title: string;
}

export interface MeetingDetailDto {
  agenda: string | null;
  cancelledAt: string | null;
  durationMinutes: number;
  endedAt: string | null;
  endsAt: string;
  id: string;
  invites: { email: string; isCoHost: boolean; name: string | null; optionality: string; rsvpStatus: string | null }[];
  isPersonalRoom: boolean;
  lifecycle: MeetingLifecycleStatus;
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
  viewer: { isHost: boolean; isOrganizer: boolean; rsvpStatus: string | null };
}

export interface RecordingRow {
  contentType: string | null;
  createdAt: DateLike;
  deletedAt: DateLike | null;
  durationSeconds: number | null;
  failedAt: DateLike | null;
  id: string;
  passwordHash: string | null;
  sizeBytes: bigint | number | null;
  status: string;
}

export interface MeetingRecordingDto {
  contentType: string;
  createdAt: string;
  durationSeconds: number | null;
  id: string;
  passwordProtected: boolean;
  playbackPath: string;
  sizeBytes: number | null;
}

export interface MeetingNotesDto {
  actionItems: { done: boolean; due: string | null; id: string; owner: string | null; text: string }[];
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

export function isPlayableRecording(recording: Pick<RecordingRow, "deletedAt" | "failedAt" | "status">): boolean;

export function serializeMeetingDetail(
  meeting: MeetingDetailRow,
  viewer: { email: string; id: string },
  now?: Date,
): MeetingDetailDto;

export function serializeMeetingRecordings(recordings: RecordingRow[]): MeetingRecordingDto[];

export function serializeMeetingNotes(bundle: {
  actionItems: { done: boolean; due: string | null; id: string; owner: string | null; text: string }[];
  aiNotes: {
    actionItems: unknown;
    contentMd: string;
    error: string | null;
    language: string | null;
    status: string;
    summaryMd: string;
    updatedAt: string;
    version: number;
  } | null;
  meeting: { id: string; title: string };
  roughNote: { contentMd: string; updatedAt: string } | null;
  transcript: { provider: string; text: string; updatedAt: string } | null;
}): MeetingNotesDto;
