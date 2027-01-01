export const MEETING_EXPIRY_GRACE_MINUTES = 15;

function meetingStartTime(meeting) {
  return new Date(meeting.scheduledAt ?? meeting.createdAt).getTime();
}

function meetingActivityExpiryTime(meeting) {
  if (!meeting.lastActiveAt) {
    return Number.NEGATIVE_INFINITY;
  }

  const lastActiveAt = new Date(meeting.lastActiveAt).getTime();

  return Number.isFinite(lastActiveAt)
    ? lastActiveAt + MEETING_EXPIRY_GRACE_MINUTES * 60 * 1_000
    : Number.NEGATIVE_INFINITY;
}

export function getMeetingExpiryTime(meeting) {
  const plannedExpiryTime = meetingStartTime(meeting)
    + (meeting.durationMinutes + MEETING_EXPIRY_GRACE_MINUTES) * 60 * 1_000;

  return Math.max(plannedExpiryTime, meetingActivityExpiryTime(meeting));
}

export function getMeetingLifecycleStatus(meeting, now = new Date()) {
  if (meeting.cancelledAt) {
    return "cancelled";
  }

  if (meeting.endedAt) {
    return "ended";
  }

  const nowMs = now.getTime();
  if (nowMs > getMeetingExpiryTime(meeting)) {
    return "expired";
  }

  if (meeting.scheduledAt && nowMs < meetingStartTime(meeting)) {
    return "upcoming";
  }

  return "live";
}

export function isPersonalRoomMeeting(meeting) {
  if (meeting.isPersonalRoom) return true;
  return Boolean(meeting.organizer?.personalRoomSlug)
    && meeting.slug === meeting.organizer.personalRoomSlug;
}

/**
 * The lifecycle every join path uses (join page, waiting room knock, call
 * token). A personal room is a reusable link: idle expiry is not an end, so
 * it reads as "upcoming" (open, waiting for its next session) and is revived
 * on arrival. Explicit end or cancellation still closes it.
 */
export function getJoinLifecycleStatus(meeting, now = new Date()) {
  const lifecycle = getMeetingLifecycleStatus(meeting, now);
  return lifecycle === "expired" && isPersonalRoomMeeting(meeting) ? "upcoming" : lifecycle;
}

/**
 * Identifies one call session of a personal room. "End for all" bumps
 * `callGeneration`; a revival after idle expiry resets `createdAt` (the
 * generation stays), so both are part of the key.
 */
export function personalRoomSessionKey(meeting) {
  return `${meeting.callGeneration ?? 0}:${new Date(meeting.createdAt).getTime()}`;
}

export function isJoinLifecycleClosed(lifecycle) {
  return lifecycle === "cancelled" || lifecycle === "ended" || lifecycle === "expired";
}

export function isMeetingUpcoming(meeting, now = new Date()) {
  if (!meeting.scheduledAt) {
    return false;
  }

  const status = getMeetingLifecycleStatus(meeting, now);
  return status === "live" || status === "upcoming";
}

function meetingSortTime(meeting) {
  return new Date(meeting.scheduledAt ?? meeting.createdAt).getTime();
}

export function splitMeetingLifecycleGroups(meetings, now = new Date()) {
  const statusByMeetingId = new Map(
    meetings.map((meeting) => [
      meeting.id,
      getMeetingLifecycleStatus(meeting, now),
    ]),
  );
  const liveMeetings = meetings
    .filter((meeting) => statusByMeetingId.get(meeting.id) === "live")
    .sort((a, b) => meetingSortTime(b) - meetingSortTime(a));
  const upcomingMeetings = meetings
    .filter((meeting) => isMeetingUpcoming(meeting, now))
    .sort((a, b) => meetingSortTime(a) - meetingSortTime(b));
  const pastMeetings = meetings
    .filter((meeting) => {
      const status = statusByMeetingId.get(meeting.id);

      return status !== "live" && status !== "upcoming";
    })
    .sort((a, b) => meetingSortTime(b) - meetingSortTime(a));

  return { liveMeetings, pastMeetings, upcomingMeetings };
}

export function getServerAnchoredNow(
  serverGeneratedAt,
  initialMonotonicMs,
  currentMonotonicMs,
) {
  const serverGeneratedAtMs = new Date(serverGeneratedAt).getTime();
  const elapsedMs = currentMonotonicMs - initialMonotonicMs;

  return new Date(
    serverGeneratedAtMs
      + (Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0),
  );
}
