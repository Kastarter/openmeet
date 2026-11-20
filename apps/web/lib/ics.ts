import "server-only";

import {
  buildStandaloneEventDateLines,
  buildStandaloneEventRrule,
  foldIcsLine,
  formatIcsUtcDate,
} from "@/lib/ics-core.mjs";

const DEFAULT_DURATION_MINUTES = 30;

export interface CalendarAttendee {
  email: string;
  name?: string | null;
  optionality?: "optional" | "required";
  // Per-recipient invite token; when present the emailed join link carries it
  // so an invited person is pre-authorized past the team access code.
  inviteToken?: string | null;
}

export interface CalendarMeeting {
  attachments?: Array<{ filename: string }>;
  agenda?: string | null;
  durationMinutes?: number | null;
  editVersion?: number | null;
  id: string;
  location?: string | null;
  meetingType?: "regular" | "webinar";
  passcode?: string | null;
  passcodeRequired?: boolean;
  scheduledAt?: Date | null;
  scheduledTimeZone?: string | null;
  slug: string;
  title: string;
}

export interface StandaloneCalendarEvent {
  allDay?: boolean;
  description?: string | null;
  endsAt: Date;
  id: string;
  location?: string | null;
  recurrenceByWeekday?: unknown;
  recurrenceCount?: number | null;
  recurrenceFreq?: "daily" | "monthly" | "weekly" | null;
  recurrenceInterval?: number | null;
  recurrenceUntil?: Date | null;
  scheduledTimeZone?: string | null;
  startsAt: Date;
  title: string;
}

export type CalendarMethod = "REQUEST" | "CANCEL";

interface BuildMeetingIcsOptions {
  attendees: CalendarAttendee[];
  recipientJoinValue?: string | null;
  meeting: CalendarMeeting;
  method?: CalendarMethod;
  organizer: CalendarAttendee;
  sequence?: number;
  startOverride?: Date;
  timestampOverride?: Date;
}

export function getPortalOrigin() {
  const origin =
    process.env.OPENMEET_PORTAL_URL ?? process.env.NEXT_PUBLIC_PORTAL_URL;

  if (!origin) {
    throw new Error("OPENMEET_PORTAL_URL or NEXT_PUBLIC_PORTAL_URL is required.");
  }

  return origin.replace(/\/+$/, "");
}

export function getMeetingJoinUrl(slug: string, inviteToken?: string | null) {
  const base = `${getPortalOrigin()}/m/${encodeURIComponent(slug)}`;

  return inviteToken
    ? `${base}?invite=${encodeURIComponent(inviteToken)}`
    : base;
}

/**
 * A passcode is only shareable when the meeting actually requires one, so both
 * columns are checked before it reaches an invitation or calendar file.
 */
export function getMeetingPasscode(
  meeting: Pick<CalendarMeeting, "passcode" | "passcodeRequired">,
) {
  const passcode = meeting.passcode?.trim();

  return meeting.passcodeRequired && passcode ? passcode : null;
}

export function getMeetingStart(meeting: CalendarMeeting, fallback = new Date()) {
  return meeting.scheduledAt ?? fallback;
}

export function getMeetingEnd(start: Date, durationMinutes?: number | null) {
  const safeDuration =
    typeof durationMinutes === "number" && Number.isFinite(durationMinutes)
      ? Math.max(1, Math.floor(durationMinutes))
      : DEFAULT_DURATION_MINUTES;

  return new Date(start.getTime() + safeDuration * 60_000);
}

function escapeText(value: string) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function escapeParameter(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function attendeeLine(attendee: CalendarAttendee, method: CalendarMethod) {
  const cn = attendee.name?.trim() || attendee.email;

  const parameters = [
    `CN="${escapeParameter(cn)}"`,
    attendee.optionality === "optional"
      ? "ROLE=OPT-PARTICIPANT"
      : "ROLE=REQ-PARTICIPANT",
    method === "CANCEL" ? "PARTSTAT=DECLINED" : "PARTSTAT=NEEDS-ACTION",
    ...(method === "REQUEST" ? ["RSVP=TRUE"] : []),
  ].join(";");

  return `ATTENDEE;${parameters}:mailto:${attendee.email}`;
}

export function buildMeetingIcs({
  attendees,
  recipientJoinValue,
  meeting,
  method = "REQUEST",
  organizer,
  sequence,
  startOverride,
  timestampOverride,
}: BuildMeetingIcsOptions) {
  const start = startOverride ?? getMeetingStart(meeting);
  const end = getMeetingEnd(start, meeting.durationMinutes);
  const joinUrl = getMeetingJoinUrl(meeting.slug, recipientJoinValue);
  const organizerName = organizer.name?.trim() || organizer.email;
  const agenda = meeting.agenda?.replace(/\r\n?/g, "\n").trim();
  const location = meeting.location?.trim() || null;
  const passcode = getMeetingPasscode(meeting);
  const meetingInstructions = method === "CANCEL"
    ? [
        `${meeting.title} has been canceled in OpenMeet.`,
        `Original join link: ${joinUrl}`,
      ]
    : [
        `Join ${meeting.title} in OpenMeet.`,
        `Join link: ${joinUrl}`,
        ...(passcode ? [`Passcode: ${passcode}`] : []),
        "Enter your name, then enter the room.",
      ];
  const description = [
    ...(agenda ? ["Agenda:", agenda, ""] : []),
    ...meetingInstructions,
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "PRODID:-//OpenMeet//OpenMeet//EN",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:${escapeText(meeting.id)}`,
    `DTSTAMP:${formatIcsUtcDate(timestampOverride ?? new Date())}`,
    `DTSTART:${formatIcsUtcDate(start)}`,
    `DTEND:${formatIcsUtcDate(end)}`,
    `SEQUENCE:${sequence ?? meeting.editVersion ?? 0}`,
    ...(method === "CANCEL" ? ["STATUS:CANCELLED"] : []),
    `SUMMARY:${escapeText(meeting.title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL;VALUE=URI:${joinUrl}`,
    `LOCATION:${escapeText(location ?? joinUrl)}`,
    `ORGANIZER;CN="${escapeParameter(organizerName)}":mailto:${organizer.email}`,
    ...attendees.map((attendee) => attendeeLine(attendee, method)),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

export function buildStandaloneCalendarEventIcs({
  attendees,
  event,
  organizer,
  timestampOverride,
}: {
  attendees: CalendarAttendee[];
  event: StandaloneCalendarEvent;
  organizer: CalendarAttendee;
  timestampOverride?: Date;
}) {
  const organizerName = organizer.name?.trim() || organizer.email;
  const recurrenceRule = buildStandaloneEventRrule(event);
  const { endLine, startLine } = buildStandaloneEventDateLines(event);
  const lines = [
    "BEGIN:VCALENDAR",
    "PRODID:-//OpenMeet//OpenMeet//EN",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${escapeText(event.id)}`,
    `DTSTAMP:${formatIcsUtcDate(timestampOverride ?? new Date())}`,
    startLine,
    endLine,
    ...(recurrenceRule ? [recurrenceRule] : []),
    "SEQUENCE:0",
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    ...(event.location ? [`LOCATION:${escapeText(event.location)}`] : []),
    `ORGANIZER;CN="${escapeParameter(organizerName)}":mailto:${organizer.email}`,
    ...attendees.map((attendee) => attendeeLine(attendee, "REQUEST")),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}
