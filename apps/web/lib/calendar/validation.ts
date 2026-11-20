import "server-only";

import { calendarBadRequest } from "@/lib/calendar/errors";
import { normalizeMeetingAgenda } from "@/lib/meeting-agenda";
import type {
  CalendarEventMutationInput,
  CalendarEventPermission,
  CalendarEventRsvpStatus,
  CalendarEventVisibility,
  CalendarMutationScope,
  CalendarRecurrenceFrequency,
  CalendarShareInput,
  CalendarWindow,
  CommonSlotSuggestionInput,
  CreateCalendarEventInput,
  MeetingType,
  UpdateCalendarEventInput,
} from "@/lib/calendar/types";
import { isValidIanaTimeZone } from "@/lib/calendar/working-hours";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXPLICIT_ISO_INSTANT_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?(?:Z|[+-]\d{2}:\d{2})$/;
const MAX_RANGE_MS = 370 * 24 * 60 * 60 * 1_000;
const MAX_ATTENDEES = 100;
const MAX_SHARES = 100;
const VISIBILITIES = new Set<CalendarEventVisibility>([
  "private",
  "org_busy",
  "org_details",
]);
const PERMISSIONS = new Set<CalendarEventPermission>(["view", "edit"]);
const RECURRENCE_FREQUENCIES = new Set<CalendarRecurrenceFrequency>([
  "daily",
  "weekly",
  "monthly",
]);
const RSVP_STATUSES = new Set<CalendarEventRsvpStatus>([
  "accepted",
  "declined",
  "tentative",
]);
const MUTATION_SCOPES = new Set<CalendarMutationScope>(["occurrence", "series"]);
const MEETING_TYPES = new Set<MeetingType>(["regular", "webinar"]);
const WEEKDAY_CODES = new Map([
  ["SU", 0],
  ["MO", 1],
  ["TU", 2],
  ["WE", 3],
  ["TH", 4],
  ["FR", 5],
  ["SA", 6],
]);

type UnknownRecord = Record<string, unknown>;

function recordValue(value: unknown): UnknownRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw calendarBadRequest("Request body must be a JSON object.");
  }

  return value as UnknownRecord;
}

function stringValue(value: unknown, label: string, maximum: number) {
  if (typeof value !== "string") {
    throw calendarBadRequest(`${label} must be a string.`);
  }

  const normalized = value.trim();

  if (normalized.length > maximum) {
    throw calendarBadRequest(`${label} is too long.`);
  }

  return normalized;
}

function optionalString(value: unknown, label: string, maximum: number) {
  if (value == null || value === "") {
    return null;
  }

  return stringValue(value, label, maximum) || null;
}

function booleanValue(value: unknown, label: string, fallback?: boolean) {
  if (value == null && fallback !== undefined) {
    return fallback;
  }

  if (typeof value !== "boolean") {
    throw calendarBadRequest(`${label} must be true or false.`);
  }

  return value;
}

function integerValue(value: unknown, label: string, fallback?: number) {
  if (value == null && fallback !== undefined) {
    return fallback;
  }

  if (!Number.isSafeInteger(value)) {
    throw calendarBadRequest(`${label} must be an integer.`);
  }

  return value as number;
}

function dateValue(value: unknown, label: string) {
  const raw = stringValue(value, label, 80);

  if (!EXPLICIT_ISO_INSTANT_PATTERN.test(raw)) {
    throw calendarBadRequest(`${label} must include an explicit UTC offset or Z.`);
  }

  const date = new Date(raw);

  if (!Number.isFinite(date.getTime())) {
    throw calendarBadRequest(`${label} is not a valid date-time.`);
  }

  return date;
}

function validateWindow({ end, start }: CalendarWindow) {
  const duration = end.getTime() - start.getTime();

  if (duration <= 0) {
    throw calendarBadRequest("Calendar range end must be after start.");
  }

  if (duration > MAX_RANGE_MS) {
    throw calendarBadRequest("Calendar ranges cannot exceed 370 days.");
  }

  return { end, start };
}

function visibilityValue(value: unknown, fallback?: CalendarEventVisibility) {
  if (value == null && fallback) {
    return fallback;
  }

  if (typeof value !== "string" || !VISIBILITIES.has(value as CalendarEventVisibility)) {
    throw calendarBadRequest(
      "visibility must be private, org_busy, or org_details.",
    );
  }

  return value as CalendarEventVisibility;
}

function meetingTypeValue(value: unknown, fallback?: MeetingType) {
  if (value == null && fallback) {
    return fallback;
  }

  if (typeof value !== "string" || !MEETING_TYPES.has(value as MeetingType)) {
    throw calendarBadRequest("meetingType must be regular or webinar.");
  }

  return value as MeetingType;
}

function recurrenceRuleValue(value: unknown) {
  const recurrenceRule = optionalString(value, "recurrenceRule", 500);

  if (recurrenceRule && !/^RRULE:/i.test(recurrenceRule)) {
    throw calendarBadRequest("recurrenceRule must be an RRULE string.");
  }

  return recurrenceRule;
}

function nullableDateValue(value: unknown, label: string) {
  return value == null || value === "" ? null : dateValue(value, label);
}

function recurrenceFrequencyValue(value: unknown) {
  if (value == null || value === "") {
    return null;
  }

  if (
    typeof value !== "string" ||
    !RECURRENCE_FREQUENCIES.has(value as CalendarRecurrenceFrequency)
  ) {
    throw calendarBadRequest("recurrenceFreq must be daily, weekly, monthly, or null.");
  }

  return value as CalendarRecurrenceFrequency;
}

function recurrenceCountValue(value: unknown) {
  if (value == null || value === "") {
    return null;
  }

  const count = integerValue(value, "recurrenceCount");

  if (count < 1) {
    throw calendarBadRequest("recurrenceCount must be at least 1.");
  }

  return count;
}

function recurrenceWeekdaysValue(value: unknown) {
  if (value == null || value === "") {
    return null;
  }

  if (!Array.isArray(value)) {
    throw calendarBadRequest("recurrenceByWeekday must be an array of weekdays.");
  }

  const weekdays = [...new Set(value.map((entry) => integerValue(entry, "weekday")))]
    .sort((left, right) => left - right);

  if (weekdays.some((weekday) => weekday < 0 || weekday > 6)) {
    throw calendarBadRequest("recurrenceByWeekday values must be between 0 and 6.");
  }

  return weekdays;
}

function legacyRecurrenceFields(rule: string | null) {
  if (!rule) {
    return null;
  }

  const entries = new Map<string, string>();
  for (const part of rule.replace(/^RRULE:/i, "").split(";")) {
    const separator = part.indexOf("=");
    if (separator <= 0) {
      throw calendarBadRequest("recurrenceRule contains an invalid field.");
    }
    entries.set(
      part.slice(0, separator).trim().toUpperCase(),
      part.slice(separator + 1).trim().toUpperCase(),
    );
  }
  const rawFrequency = entries.get("FREQ")?.toLowerCase();

  if (!rawFrequency || !RECURRENCE_FREQUENCIES.has(rawFrequency as CalendarRecurrenceFrequency)) {
    throw calendarBadRequest("recurrenceRule uses an unsupported frequency.");
  }

  const rawInterval = entries.get("INTERVAL");
  const recurrenceInterval = rawInterval ? Number(rawInterval) : 1;
  const rawCount = entries.get("COUNT");
  const rawUntil = entries.get("UNTIL");
  const rawWeekdays = entries.get("BYDAY");
  const recurrenceByWeekday = rawWeekdays
    ? rawWeekdays.split(",").map((code) => {
        const weekday = WEEKDAY_CODES.get(code);
        if (weekday == null) {
          throw calendarBadRequest("recurrenceRule contains an unsupported weekday.");
        }
        return weekday;
      })
    : null;

  return {
    recurrenceByWeekday,
    recurrenceCount: rawCount ? Number(rawCount) : null,
    recurrenceFreq: rawFrequency as CalendarRecurrenceFrequency,
    recurrenceInterval,
    recurrenceUntil: rawUntil ? dateValue(rawUntil, "RRULE UNTIL") : null,
  };
}

export function validateRecurrenceConfiguration({
  recurrenceByWeekday,
  recurrenceCount,
  recurrenceFreq,
  recurrenceInterval,
  recurrenceUntil,
  startsAt,
}: {
  recurrenceByWeekday: number[] | null;
  recurrenceCount: number | null;
  recurrenceFreq: CalendarRecurrenceFrequency | null;
  recurrenceInterval: number;
  recurrenceUntil: Date | null;
  startsAt: Date;
}) {
  if (!Number.isSafeInteger(recurrenceInterval) || recurrenceInterval < 1) {
    throw calendarBadRequest("recurrenceInterval must be at least 1.");
  }

  if (!recurrenceFreq) {
    if (recurrenceByWeekday || recurrenceCount || recurrenceUntil) {
      throw calendarBadRequest("Recurrence details require recurrenceFreq.");
    }
    return;
  }

  if (
    recurrenceCount != null &&
    (!Number.isSafeInteger(recurrenceCount) || recurrenceCount < 1)
  ) {
    throw calendarBadRequest("recurrenceCount must be at least 1.");
  }
  if (recurrenceCount != null && recurrenceUntil) {
    throw calendarBadRequest("Use recurrenceUntil or recurrenceCount, not both.");
  }
  if (recurrenceUntil && recurrenceUntil.getTime() < startsAt.getTime()) {
    throw calendarBadRequest("recurrenceUntil cannot be before startsAt.");
  }
  if (recurrenceFreq === "weekly") {
    if (!recurrenceByWeekday?.length) {
      throw calendarBadRequest("Weekly recurrence requires recurrenceByWeekday.");
    }
  } else if (recurrenceByWeekday) {
    throw calendarBadRequest("recurrenceByWeekday is only supported for weekly events.");
  }
}

function emailListValue(value: unknown, fieldName = "attendeeEmails") {
  if (value == null || value === "") {
    return [];
  }

  const entries = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/[,;\n]+/)
      : null;

  if (!entries || entries.some((entry) => typeof entry !== "string")) {
    throw calendarBadRequest(`${fieldName} must be an array of email addresses.`);
  }

  const emails = [
    ...new Set(
      entries
        .map((entry) => (entry as string).trim().toLowerCase())
        .filter(Boolean),
    ),
  ];

  if (emails.length > MAX_ATTENDEES) {
    throw calendarBadRequest(`Events support at most ${MAX_ATTENDEES} attendees.`);
  }

  const invalid = emails.find((email) => !EMAIL_PATTERN.test(email));

  if (invalid) {
    throw calendarBadRequest(`Invalid attendee email: ${invalid}`);
  }

  return emails;
}

function optionalAttendeeEmailsValue(value: unknown, attendeeEmails: string[]) {
  const optionalAttendeeEmails = emailListValue(value, "optionalAttendeeEmails");
  const attendeeEmailSet = new Set(attendeeEmails);
  const unknownOptionalAttendeeEmail = optionalAttendeeEmails.find(
    (email) => !attendeeEmailSet.has(email),
  );

  if (unknownOptionalAttendeeEmail) {
    throw calendarBadRequest(
      "optionalAttendeeEmails must only include attendeeEmails.",
    );
  }

  return optionalAttendeeEmails;
}

function coHostEmailsValue(value: unknown, attendeeEmails: string[]) {
  const coHostEmails = emailListValue(value, "coHostEmails");
  const attendeeEmailSet = new Set(attendeeEmails);
  const unknownCoHostEmail = coHostEmails.find(
    (email) => !attendeeEmailSet.has(email),
  );

  if (unknownCoHostEmail) {
    throw calendarBadRequest("coHostEmails must only include attendeeEmails.");
  }

  return coHostEmails;
}

function shareListValue(value: unknown) {
  if (value == null) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw calendarBadRequest("shares must be an array.");
  }

  const shares = new Map<string, CalendarShareInput>();

  for (const rawShare of value) {
    const share = recordValue(rawShare);
    const userId = stringValue(share.userId, "share userId", 200);
    const permission = share.permission;

    if (
      typeof permission !== "string" ||
      !PERMISSIONS.has(permission as CalendarEventPermission)
    ) {
      throw calendarBadRequest("Share permission must be view or edit.");
    }

    const current = shares.get(userId);
    if (!current || permission === "edit") {
      shares.set(userId, {
        permission: permission as CalendarEventPermission,
        userId,
      });
    }
  }

  if (shares.size > MAX_SHARES) {
    throw calendarBadRequest(`Events support at most ${MAX_SHARES} explicit shares.`);
  }

  return [...shares.values()];
}

function validTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format(0);
    return value.length <= 100;
  } catch {
    return false;
  }
}

export function parseCalendarWindow(startValue: unknown, endValue: unknown) {
  return validateWindow({
    end: dateValue(endValue, "end"),
    start: dateValue(startValue, "start"),
  });
}

export function parseCommonSlotSuggestionInput(
  value: unknown,
): CommonSlotSuggestionInput {
  const body = recordValue(value);
  const allowedKeys = new Set([
    "attendeeEmails",
    "durationMinutes",
    "excludeMeetingId",
    "optionalAttendeeEmails",
    "scheduledTimeZone",
  ]);
  const unknownKey = Object.keys(body).find((key) => !allowedKeys.has(key));

  if (unknownKey) {
    throw calendarBadRequest(`Unsupported common-slot field: ${unknownKey}.`);
  }

  const durationMinutes = integerValue(
    body.durationMinutes,
    "durationMinutes",
  );
  if (durationMinutes < 1 || durationMinutes > 24 * 60) {
    throw calendarBadRequest("durationMinutes must be between 1 and 1440.");
  }

  const scheduledTimeZone = stringValue(
    body.scheduledTimeZone,
    "scheduledTimeZone",
    100,
  );
  if (!isValidIanaTimeZone(scheduledTimeZone)) {
    throw calendarBadRequest("scheduledTimeZone must be a valid IANA time zone.");
  }

  const excludeMeetingId = optionalString(
    body.excludeMeetingId,
    "excludeMeetingId",
    191,
  );

  const attendeeEmails = emailListValue(body.attendeeEmails);

  return {
    attendeeEmails,
    durationMinutes,
    ...(excludeMeetingId ? { excludeMeetingId } : {}),
    optionalAttendeeEmails: optionalAttendeeEmailsValue(
      body.optionalAttendeeEmails,
      attendeeEmails,
    ),
    scheduledTimeZone,
  };
}

export function parseCreateCalendarEventInput(
  value: unknown,
): CreateCalendarEventInput {
  const body = recordValue(value);
  const title = stringValue(body.title, "title", 200);
  const startsAt = dateValue(body.startsAt, "startsAt");
  const endsAt = dateValue(body.endsAt, "endsAt");
  const makeMeeting = booleanValue(body.makeMeeting, "makeMeeting", false);
  const meetingType = meetingTypeValue(body.meetingType, "regular");
  const allDay = booleanValue(body.allDay, "allDay", false);
  const description = optionalString(body.description, "description", 10_000);
  const timeZone = optionalString(body.scheduledTimeZone, "scheduledTimeZone", 100);
  const recurrenceRule = recurrenceRuleValue(body.recurrenceRule);
  const legacyRecurrence = legacyRecurrenceFields(recurrenceRule);
  const recurrenceFreq = "recurrenceFreq" in body
    ? recurrenceFrequencyValue(body.recurrenceFreq)
    : (legacyRecurrence?.recurrenceFreq ?? null);
  const recurrenceInterval = "recurrenceInterval" in body
    ? integerValue(body.recurrenceInterval, "recurrenceInterval", 1)
    : (legacyRecurrence?.recurrenceInterval ?? 1);
  const recurrenceByWeekday = "recurrenceByWeekday" in body
    ? recurrenceWeekdaysValue(body.recurrenceByWeekday)
    : (legacyRecurrence?.recurrenceByWeekday ?? null);
  const recurrenceUntil = "recurrenceUntil" in body
    ? nullableDateValue(body.recurrenceUntil, "recurrenceUntil")
    : (legacyRecurrence?.recurrenceUntil ?? null);
  const recurrenceCount = "recurrenceCount" in body
    ? recurrenceCountValue(body.recurrenceCount)
    : (legacyRecurrence?.recurrenceCount ?? null);
  let agenda: string | null = null;

  if (makeMeeting) {
    if ("agenda" in body) {
      try {
        agenda = normalizeMeetingAgenda(body.agenda);
      } catch (error) {
        throw calendarBadRequest(
          error instanceof Error ? error.message : "agenda is invalid.",
        );
      }
    } else {
      agenda = description;
    }
  }

  if (!title) {
    throw calendarBadRequest("title is required.");
  }

  validateWindow({ end: endsAt, start: startsAt });

  if (makeMeeting && startsAt.getTime() <= Date.now()) {
    throw calendarBadRequest("Meetings must start in the future.");
  }

  if (makeMeeting && endsAt.getTime() - startsAt.getTime() > 24 * 60 * 60 * 1_000) {
    throw calendarBadRequest("Meetings cannot be longer than 24 hours.");
  }

  if ((makeMeeting || allDay) && (!timeZone || !validTimeZone(timeZone))) {
    throw calendarBadRequest(
      "A valid IANA time zone is required for meetings and all-day events.",
    );
  }

  validateRecurrenceConfiguration({
    recurrenceByWeekday,
    recurrenceCount,
    recurrenceFreq,
    recurrenceInterval,
    recurrenceUntil,
    startsAt,
  });

  const attendeeEmails = emailListValue(body.attendeeEmails);
  const coHostEmails = coHostEmailsValue(body.coHostEmails, attendeeEmails);

  if (coHostEmails.length > 0 && (!makeMeeting || meetingType !== "webinar")) {
    throw calendarBadRequest("Co-hosts are only supported in webinars.");
  }

  return {
    agenda,
    allDay,
    attendeeEmails,
    coHostEmails,
    description,
    endsAt,
    location: optionalString(body.location, "location", 500),
    makeMeeting,
    meetingType,
    optionalAttendeeEmails: optionalAttendeeEmailsValue(
      body.optionalAttendeeEmails,
      attendeeEmails,
    ),
    recurrenceByWeekday,
    recurrenceCount,
    recurrenceFreq,
    recurrenceInterval,
    recurrenceRule,
    recurrenceUntil,
    scheduledTimeZone: timeZone,
    shares: shareListValue(body.shares),
    startsAt,
    title,
    visibility: visibilityValue(body.visibility, "private"),
  };
}

export function parseUpdateCalendarEventInput(
  value: unknown,
): CalendarEventMutationInput {
  const body = recordValue(value);
  const input: UpdateCalendarEventInput = {};
  const scope = body.scope == null ? "series" : body.scope;
  const expectedMeetingVersion = "expectedMeetingVersion" in body
    ? integerValue(body.expectedMeetingVersion, "expectedMeetingVersion")
    : undefined;

  if (expectedMeetingVersion !== undefined && expectedMeetingVersion < 0) {
    throw calendarBadRequest("expectedMeetingVersion must be non-negative.");
  }

  if (typeof scope !== "string" || !MUTATION_SCOPES.has(scope as CalendarMutationScope)) {
    throw calendarBadRequest("scope must be occurrence or series.");
  }

  const recurrenceInstanceDate = nullableDateValue(
    body.recurrenceInstanceDate,
    "recurrenceInstanceDate",
  );

  if (scope === "occurrence" && !recurrenceInstanceDate) {
    throw calendarBadRequest("recurrenceInstanceDate is required for occurrence edits.");
  }

  if ("title" in body) {
    const title = stringValue(body.title, "title", 200);
    if (!title) {
      throw calendarBadRequest("title cannot be empty.");
    }
    input.title = title;
  }
  if ("description" in body) {
    input.description = optionalString(body.description, "description", 10_000);
  }
  if ("location" in body) {
    input.location = optionalString(body.location, "location", 500);
  }
  if ("recurrenceRule" in body) {
    input.recurrenceRule = recurrenceRuleValue(body.recurrenceRule);
    const legacyRecurrence = legacyRecurrenceFields(input.recurrenceRule);

    if (legacyRecurrence) {
      input.recurrenceByWeekday = legacyRecurrence.recurrenceByWeekday;
      input.recurrenceCount = legacyRecurrence.recurrenceCount;
      input.recurrenceFreq = legacyRecurrence.recurrenceFreq;
      input.recurrenceInterval = legacyRecurrence.recurrenceInterval;
      input.recurrenceUntil = legacyRecurrence.recurrenceUntil;
    } else if (!("recurrenceFreq" in body)) {
      input.recurrenceByWeekday = null;
      input.recurrenceCount = null;
      input.recurrenceFreq = null;
      input.recurrenceInterval = 1;
      input.recurrenceUntil = null;
    }
  }
  if ("recurrenceFreq" in body) {
    input.recurrenceFreq = recurrenceFrequencyValue(body.recurrenceFreq);
  }
  if ("recurrenceInterval" in body) {
    const interval = integerValue(body.recurrenceInterval, "recurrenceInterval");
    if (interval < 1) {
      throw calendarBadRequest("recurrenceInterval must be at least 1.");
    }
    input.recurrenceInterval = interval;
  }
  if ("recurrenceByWeekday" in body) {
    input.recurrenceByWeekday = recurrenceWeekdaysValue(body.recurrenceByWeekday);
  }
  if ("recurrenceUntil" in body) {
    input.recurrenceUntil = nullableDateValue(body.recurrenceUntil, "recurrenceUntil");
  }
  if ("recurrenceCount" in body) {
    input.recurrenceCount = recurrenceCountValue(body.recurrenceCount);
  }
  if ("scheduledTimeZone" in body) {
    const timeZone = optionalString(
      body.scheduledTimeZone,
      "scheduledTimeZone",
      100,
    );
    if (timeZone && !validTimeZone(timeZone)) {
      throw calendarBadRequest("scheduledTimeZone must be a valid IANA time zone.");
    }
    input.scheduledTimeZone = timeZone;
  }
  if ("startsAt" in body) {
    input.startsAt = dateValue(body.startsAt, "startsAt");
  }
  if ("endsAt" in body) {
    input.endsAt = dateValue(body.endsAt, "endsAt");
  }
  if ("allDay" in body) {
    input.allDay = booleanValue(body.allDay, "allDay");
  }
  if ("visibility" in body) {
    input.visibility = visibilityValue(body.visibility);
  }

  if (Object.keys(input).length === 0) {
    throw calendarBadRequest("No supported event changes were provided.");
  }

  return {
    ...input,
    ...(expectedMeetingVersion !== undefined ? { expectedMeetingVersion } : {}),
    recurrenceInstanceDate,
    scope: scope as CalendarMutationScope,
  };
}

export function parseCalendarMutationTarget(
  scopeValue: unknown,
  instanceDateValue: unknown,
) {
  const scope = scopeValue == null || scopeValue === "" ? "series" : scopeValue;

  if (typeof scope !== "string" || !MUTATION_SCOPES.has(scope as CalendarMutationScope)) {
    throw calendarBadRequest("scope must be occurrence or series.");
  }

  const recurrenceInstanceDate = nullableDateValue(
    instanceDateValue,
    "recurrenceInstanceDate",
  );

  if (scope === "occurrence" && !recurrenceInstanceDate) {
    throw calendarBadRequest("recurrenceInstanceDate is required for occurrence changes.");
  }

  return {
    recurrenceInstanceDate,
    scope: scope as CalendarMutationScope,
  };
}

export function parseCalendarRsvpStatus(value: unknown) {
  const body = recordValue(value);

  if (
    typeof body.rsvpStatus !== "string" ||
    !RSVP_STATUSES.has(body.rsvpStatus as CalendarEventRsvpStatus)
  ) {
    throw calendarBadRequest("rsvpStatus must be accepted, declined, or tentative.");
  }

  return body.rsvpStatus as CalendarEventRsvpStatus;
}
