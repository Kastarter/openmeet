export type MeetingLifecycleStatus =
  | "cancelled"
  | "ended"
  | "expired"
  | "live"
  | "upcoming";

export interface MeetingLifecycleInput {
  cancelledAt: Date | string | null;
  createdAt: Date | string;
  durationMinutes: number;
  endedAt: Date | string | null;
  lastActiveAt?: Date | string | null;
  scheduledAt: Date | string | null;
}

export interface MeetingLifecycleSummaryInput extends MeetingLifecycleInput {
  id: string;
}

export interface MeetingLifecycleGroups<
  Meeting extends MeetingLifecycleSummaryInput,
> {
  liveMeetings: Meeting[];
  pastMeetings: Meeting[];
  upcomingMeetings: Meeting[];
}

export const MEETING_EXPIRY_GRACE_MINUTES: 15;

export function getMeetingExpiryTime(
  meeting: MeetingLifecycleInput,
): number;

export function getMeetingLifecycleStatus(
  meeting: MeetingLifecycleInput,
  now?: Date,
): MeetingLifecycleStatus;

export function isMeetingUpcoming(
  meeting: MeetingLifecycleInput,
  now?: Date,
): boolean;

export function splitMeetingLifecycleGroups<
  Meeting extends MeetingLifecycleSummaryInput,
>(
  meetings: Meeting[],
  now?: Date,
): MeetingLifecycleGroups<Meeting>;

export function getServerAnchoredNow(
  serverGeneratedAt: string,
  initialMonotonicMs: number,
  currentMonotonicMs: number,
): Date;
