const FALLBACK_MEETING_TIME_ZONE = "UTC";

export function resolveMeetingDisplayTimeZone(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 100) {
    return FALLBACK_MEETING_TIME_ZONE;
  }

  const timeZone = value.trim();

  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(0);
    return timeZone;
  } catch {
    return FALLBACK_MEETING_TIME_ZONE;
  }
}

export function formatMeetingDisplayDate(value, scheduledTimeZone) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    timeZone: resolveMeetingDisplayTimeZone(scheduledTimeZone),
    timeZoneName: "short",
    year: "numeric",
  }).format(value);
}
