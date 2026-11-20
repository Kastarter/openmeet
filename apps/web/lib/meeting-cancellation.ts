interface CancellableMeeting {
  cancelledAt: Date | string | null;
  scheduledAt: Date | string | null;
}

function toTimestamp(value: Date | string | number) {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

export function canCancelMeeting(
  meeting: CancellableMeeting,
  now: Date | string | number = Date.now(),
) {
  if (meeting.cancelledAt || !meeting.scheduledAt) {
    return false;
  }

  const startsAt = toTimestamp(meeting.scheduledAt);
  const comparedAt = toTimestamp(now);

  return (
    Number.isFinite(startsAt) &&
    Number.isFinite(comparedAt) &&
    startsAt > comparedAt
  );
}
