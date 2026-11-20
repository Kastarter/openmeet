export const MEETING_RSVP_STATUSES = [
  "accepted",
  "declined",
  "tentative",
] as const;

export type MeetingRsvpStatus = (typeof MEETING_RSVP_STATUSES)[number];

export function isMeetingRsvpStatus(value: unknown): value is MeetingRsvpStatus {
  return (
    typeof value === "string"
    && MEETING_RSVP_STATUSES.some((status) => status === value)
  );
}

export function parseMeetingRsvpBody(value: unknown): MeetingRsvpStatus | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const body = value as Record<string, unknown>;

  if (Object.keys(body).length !== 1 || !isMeetingRsvpStatus(body.rsvpStatus)) {
    return null;
  }

  return body.rsvpStatus;
}
