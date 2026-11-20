"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Temporal } from "temporal-polyfill";
import { KeyRound, Repeat2 } from "lucide-react";
import { setMeetingPasscodeAction } from "@/app/(portal)/meetings/actions";
import { EmailChipsInput } from "@/components/email-chips-input";
import type {
  CalendarDirectoryUser,
  CalendarEventPermission,
  CalendarEventVisibility,
  CalendarRecurrenceFrequency,
  CommonSlotSuggestion,
  CommonSlotSuggestionInput,
  CommonSlotSuggestionResult,
  FreeBusyBlock,
  MeetingType,
  UserFreeBusy,
} from "@/lib/calendar/types";
import { isValidEmailToken, uniqueEmails } from "@/lib/invite-ux";
import {
  MEETING_AGENDA_MAX_LENGTH,
  normalizeMeetingAgenda,
} from "@/lib/meeting-agenda";

const MAX_ATTENDEES = 100;
const MAX_SHARES = 100;
const MAX_MEETING_DURATION_MS = 24 * 60 * 60 * 1_000;
// Mirrors the passcode contract enforced by setMeetingPasscodeAction.
const MEETING_PASSCODE_PATTERN = /^[A-Za-z0-9]{4,32}$/;
const RECURRENCE_FREQUENCIES = new Set<CalendarRecurrenceFrequency>([
  "daily",
  "monthly",
  "weekly",
]);
const RECURRENCE_WEEKDAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
];

export interface MeetingFormDraft {
  agenda: string;
  allDay: boolean;
  attachmentFiles: File[];
  attendeeEmails: string[];
  coHostEmails: string[];
  description: string;
  end: string;
  location: string;
  meetingType: MeetingType;
  optionalAttendeeEmails: string[];
  passcode: string;
  // False when the caller could not supply the meeting's current passcode
  // state; the passcode controls are then hidden and left untouched on save.
  passcodeKnown: boolean;
  passcodeRequired: boolean;
  recurrenceByWeekday: number[];
  recurrenceCount: string;
  recurrenceEndMode: "count" | "never" | "until";
  recurrenceFreq: CalendarRecurrenceFrequency | "";
  recurrenceInterval: string;
  recurrenceUntil: string;
  scheduledTimeZone: string;
  sharePermission: CalendarEventPermission;
  shareUserIds: string[];
  start: string;
  title: string;
  visibility: CalendarEventVisibility;
}

export type MeetingFormField = keyof MeetingFormDraft | "form";
export type MeetingFormErrors = Partial<Record<MeetingFormField, string>>;

export interface MeetingCreateRequest {
  agenda: string;
  allDay: boolean;
  attendeeEmails: string[];
  coHostEmails: string[];
  description: string;
  endsAt: string;
  location: string;
  makeMeeting: true;
  meetingType: MeetingType;
  optionalAttendeeEmails: string[];
  passcode: string | null;
  passcodeKnown: boolean;
  passcodeRequired: boolean;
  recurrenceByWeekday: number[] | null;
  recurrenceCount: number | null;
  recurrenceFreq: CalendarRecurrenceFrequency | null;
  recurrenceInterval: number;
  recurrenceRule: string | null;
  recurrenceUntil: string | null;
  scheduledTimeZone: string;
  shares: Array<{
    permission: CalendarEventPermission;
    userId: string;
  }>;
  startsAt: string;
  title: string;
  visibility: CalendarEventVisibility;
}

export interface MeetingEditRequest {
  agenda: string;
  durationMinutes: number;
  expectedVersion: number;
  coHostInviteeEmails: string[];
  inviteeEmails: string[];
  meetingType: MeetingType;
  optionalInviteeEmails: string[];
  passcode: string | null;
  passcodeKnown: boolean;
  passcodeRequired: boolean;
  recurrenceByWeekday: number[] | null;
  recurrenceCount: number | null;
  recurrenceFreq: CalendarRecurrenceFrequency | null;
  recurrenceInterval: number;
  recurrenceRule: string | null;
  recurrenceUntil: string | null;
  scheduledAt: string;
  scheduledTimeZone: string;
  title: string;
}

export interface MeetingEditResult {
  meetingId: string;
  noOp: boolean;
  version: number;
}

export interface MeetingCreateResult {
  eventId: string;
  meetingId: string | null;
  meetingPath: string | null;
  meetingSlug: string | null;
}

export class MeetingFormValidationError extends Error {
  readonly field: MeetingFormField;

  constructor(field: MeetingFormField, message: string) {
    super(message);
    this.field = field;
    this.name = "MeetingFormValidationError";
  }
}

export class MeetingCreateRequestError extends Error {
  readonly retryAfterSeconds: number | null;
  readonly status: number;

  constructor(message: string, status: number, retryAfterSeconds: number | null) {
    super(message);
    this.name = "MeetingCreateRequestError";
    this.retryAfterSeconds = retryAfterSeconds;
    this.status = status;
  }
}

function formatWallClock(value: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}

function formatExactWallClock(value: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    day: "2-digit",
    fractionalSecondDigits: 3,
    hour: "2-digit",
    hourCycle: "h23",
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}.${part("fractionalSecond")}`;
}

export function createMeetingFormDraft(
  timeZone: string,
  start = new Date(),
  end?: Date,
  allDay = false,
): MeetingFormDraft {
  const startsAt = end
    ? new Date(start)
    : new Date(Math.ceil(start.getTime() / (30 * 60_000)) * 30 * 60_000);
  const endsAt = end ?? new Date(startsAt.getTime() + 30 * 60_000);

  return {
    agenda: "",
    allDay,
    attachmentFiles: [],
    attendeeEmails: [],
    coHostEmails: [],
    description: "",
    end: formatWallClock(endsAt, timeZone),
    location: "",
    meetingType: "regular",
    optionalAttendeeEmails: [],
    passcode: "",
    passcodeKnown: true,
    passcodeRequired: false,
    recurrenceByWeekday: [startsAt.getDay()],
    recurrenceCount: "",
    recurrenceEndMode: "never",
    recurrenceFreq: "",
    recurrenceInterval: "1",
    recurrenceUntil: "",
    scheduledTimeZone: timeZone,
    sharePermission: "view",
    shareUserIds: [],
    start: formatWallClock(startsAt, timeZone),
    title: "",
    visibility: "private",
  };
}

export function createMeetingEditFormDraft(
  meeting: {
    agenda: string | null;
    durationMinutes: number;
    invites: Array<{
      email: string;
      isCoHost: boolean;
      optionality: "optional" | "required";
    }>;
    meetingType: MeetingType;
    passcode?: string | null;
    passcodeRequired?: boolean;
    recurrenceByWeekday?: number[] | null;
    recurrenceCount?: number | null;
    recurrenceFreq?: CalendarRecurrenceFrequency | null;
    recurrenceInterval?: number;
    recurrenceUntil?: string | null;
    scheduledAt: string;
    scheduledTimeZone: string | null;
    title: string;
  },
  browserTimeZone: string,
): MeetingFormDraft {
  const timeZone = meeting.scheduledTimeZone || browserTimeZone;
  const startsAt = new Date(meeting.scheduledAt);
  const endsAt = new Date(
    startsAt.getTime() + meeting.durationMinutes * 60_000,
  );
  const draft = createMeetingFormDraft(timeZone, startsAt, endsAt);
  const recurrenceUntil = meeting.recurrenceUntil
    && Number.isFinite(new Date(meeting.recurrenceUntil).getTime())
    ? formatExactWallClock(new Date(meeting.recurrenceUntil), timeZone)
    : "";

  return {
    ...draft,
    agenda: meeting.agenda ?? "",
    attendeeEmails: meeting.invites.map((invite) => invite.email),
    coHostEmails: meeting.invites
      .filter((invite) => invite.isCoHost)
      .map((invite) => invite.email),
    end: formatExactWallClock(endsAt, timeZone),
    meetingType: meeting.meetingType,
    optionalAttendeeEmails: meeting.invites
      .filter((invite) => invite.optionality === "optional")
      .map((invite) => invite.email),
    passcode: meeting.passcode ?? "",
    passcodeKnown: meeting.passcodeRequired !== undefined,
    passcodeRequired: meeting.passcodeRequired ?? false,
    recurrenceByWeekday:
      meeting.recurrenceByWeekday ?? draft.recurrenceByWeekday,
    recurrenceCount: meeting.recurrenceCount?.toString() ?? "",
    recurrenceEndMode: meeting.recurrenceCount != null
      ? "count"
      : recurrenceUntil
        ? "until"
        : "never",
    recurrenceFreq: meeting.recurrenceFreq ?? "",
    recurrenceInterval: (meeting.recurrenceInterval ?? 1).toString(),
    recurrenceUntil,
    start: formatExactWallClock(startsAt, timeZone),
    title: meeting.title,
  };
}

export function getSelectableTimeZones(...preferredTimeZones: string[]) {
  const supportedTimeZones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [];

  return Array.from(
    new Set(["UTC", ...preferredTimeZones.filter(Boolean), ...supportedTimeZones]),
  );
}

export function resolveWallClockInstant(wallTime: string, timeZone: string) {
  return Temporal.PlainDateTime.from(wallTime)
    .toZonedDateTime(timeZone, { disambiguation: "reject" })
    .toInstant()
    .toString();
}

function validTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(0);
    return timeZone.length <= 100;
  } catch {
    return false;
  }
}

function validationError(field: MeetingFormField, message: string): never {
  throw new MeetingFormValidationError(field, message);
}

function buildMeetingRecurrenceRequest(
  draft: MeetingFormDraft,
  scheduledTimeZone: string,
  startsAt: string,
): Pick<
  MeetingCreateRequest,
  | "recurrenceByWeekday"
  | "recurrenceCount"
  | "recurrenceFreq"
  | "recurrenceInterval"
  | "recurrenceRule"
  | "recurrenceUntil"
> {
  const recurrenceFreq = draft.recurrenceFreq || null;

  if (!recurrenceFreq) {
    return {
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInterval: 1,
      recurrenceRule: null,
      recurrenceUntil: null,
    };
  }
  if (!RECURRENCE_FREQUENCIES.has(recurrenceFreq)) {
    validationError("recurrenceFreq", "Choose a supported recurrence frequency.");
  }

  const recurrenceInterval = Number(draft.recurrenceInterval);
  if (!Number.isSafeInteger(recurrenceInterval) || recurrenceInterval < 1) {
    validationError(
      "recurrenceInterval",
      "Recurrence interval must be a whole number of at least 1.",
    );
  }

  let recurrenceCount: number | null = null;
  let recurrenceUntil: string | null = null;

  if (draft.recurrenceEndMode === "count") {
    recurrenceCount = Number(draft.recurrenceCount);
    if (!Number.isSafeInteger(recurrenceCount) || recurrenceCount < 1) {
      validationError(
        "recurrenceCount",
        "Occurrence count must be a whole number of at least 1.",
      );
    }
  } else if (draft.recurrenceEndMode === "until") {
    try {
      recurrenceUntil = resolveWallClockInstant(
        draft.recurrenceUntil,
        scheduledTimeZone,
      );
    } catch {
      validationError(
        "recurrenceUntil",
        "Choose a valid recurrence end date in the selected time zone.",
      );
    }
    if (!recurrenceUntil || Date.parse(recurrenceUntil) < Date.parse(startsAt)) {
      validationError(
        "recurrenceUntil",
        "Recurrence end cannot be before the meeting start.",
      );
    }
  } else if (draft.recurrenceEndMode !== "never") {
    validationError("recurrenceEndMode", "Choose how the recurrence ends.");
  }

  if (recurrenceCount != null && recurrenceUntil) {
    validationError(
      "recurrenceEndMode",
      "Use a recurrence end date or occurrence count, not both.",
    );
  }

  let recurrenceByWeekday: number[] | null = null;
  if (recurrenceFreq === "weekly") {
    recurrenceByWeekday = Array.from(new Set(draft.recurrenceByWeekday)).sort(
      (left, right) => left - right,
    );
    if (recurrenceByWeekday.length === 0) {
      validationError(
        "recurrenceByWeekday",
        "Choose at least one weekday for a weekly meeting.",
      );
    }
    if (
      recurrenceByWeekday.some(
        (weekday) => !Number.isSafeInteger(weekday) || weekday < 0 || weekday > 6,
      )
    ) {
      validationError(
        "recurrenceByWeekday",
        "Recurrence weekdays must be between 0 and 6.",
      );
    }
  }

  return {
    recurrenceByWeekday,
    recurrenceCount,
    recurrenceFreq,
    recurrenceInterval,
    recurrenceRule: null,
    recurrenceUntil,
  };
}

export function buildMeetingCreateRequest(
  draft: MeetingFormDraft,
): MeetingCreateRequest {
  const title = draft.title.trim();
  if (!title) {
    validationError("title", "Meeting title is required.");
  }
  if (title.length > 200) {
    validationError("title", "Meeting title cannot exceed 200 characters.");
  }

  let agenda: string | null;
  try {
    agenda = normalizeMeetingAgenda(draft.agenda);
  } catch (error) {
    validationError(
      "agenda",
      error instanceof Error ? error.message : "Meeting agenda is invalid.",
    );
  }

  const description = draft.description.trim();
  if (description.length > 10_000) {
    validationError("description", "Description cannot exceed 10,000 characters.");
  }

  const location = draft.location.trim();
  if (location.length > 500) {
    validationError("location", "Location cannot exceed 500 characters.");
  }

  const scheduledTimeZone = draft.scheduledTimeZone.trim();
  if (!validTimeZone(scheduledTimeZone)) {
    validationError("scheduledTimeZone", "Choose a valid IANA time zone.");
  }

  let startsAt: string;
  try {
    startsAt = resolveWallClockInstant(draft.start, scheduledTimeZone);
  } catch {
    validationError(
      "start",
      "Choose a valid start in this time zone. Times skipped or repeated by daylight saving time are not supported.",
    );
  }

  let endsAt: string;
  try {
    endsAt = resolveWallClockInstant(draft.end, scheduledTimeZone);
  } catch {
    validationError(
      "end",
      "Choose a valid end in this time zone. Times skipped or repeated by daylight saving time are not supported.",
    );
  }

  const startMs = Date.parse(startsAt);
  const endMs = Date.parse(endsAt);
  if (startMs <= Date.now()) {
    validationError("start", "Meeting start must be in the future.");
  }
  if (endMs <= startMs) {
    validationError("end", "Meeting end must be after its start.");
  }
  if (endMs - startMs > MAX_MEETING_DURATION_MS) {
    validationError("end", "Meetings cannot be longer than 24 hours.");
  }

  const attendeeEmails = uniqueEmails(draft.attendeeEmails).map((email) =>
    email.toLowerCase(),
  );
  if (attendeeEmails.length > MAX_ATTENDEES) {
    validationError("attendeeEmails", `Meetings support at most ${MAX_ATTENDEES} attendees.`);
  }
  const invalidEmail = attendeeEmails.find((email) => !isValidEmailToken(email));
  if (invalidEmail) {
    validationError("attendeeEmails", `Invalid attendee email: ${invalidEmail}`);
  }
  const attendeeEmailSet = new Set(attendeeEmails);
  const optionalAttendeeEmails = uniqueEmails(draft.optionalAttendeeEmails).map(
    (email) => email.toLowerCase(),
  );
  const unknownOptionalAttendeeEmail = optionalAttendeeEmails.find(
    (email) => !attendeeEmailSet.has(email),
  );
  if (unknownOptionalAttendeeEmail) {
    validationError(
      "attendeeEmails",
      "Optional attendees must also be included in the attendee list.",
    );
  }
  const coHostEmails = uniqueEmails(draft.coHostEmails).map((email) =>
    email.toLowerCase(),
  );
  const unknownCoHostEmail = coHostEmails.find(
    (email) => !attendeeEmailSet.has(email),
  );
  if (unknownCoHostEmail) {
    validationError(
      "coHostEmails",
      "Co-hosts must also be included in the attendee list.",
    );
  }
  if (draft.meetingType !== "webinar" && coHostEmails.length > 0) {
    validationError("coHostEmails", "Co-hosts are only supported in webinars.");
  }

  const passcode = draft.passcodeKnown ? draft.passcode.trim() : "";
  if (passcode && !MEETING_PASSCODE_PATTERN.test(passcode)) {
    validationError("passcode", "Passcodes must be 4-32 letters or numbers.");
  }
  if (draft.passcodeKnown && draft.passcodeRequired && !passcode) {
    validationError("passcode", "Enter a passcode or generate one.");
  }

  const shareUserIds = Array.from(
    new Set(draft.shareUserIds.map((userId) => userId.trim()).filter(Boolean)),
  );
  if (shareUserIds.length > MAX_SHARES) {
    validationError("shareUserIds", `Meetings support at most ${MAX_SHARES} explicit shares.`);
  }
  const recurrence = buildMeetingRecurrenceRequest(
    draft,
    scheduledTimeZone,
    startsAt,
  );

  return {
    agenda: agenda ?? "",
    allDay: draft.allDay,
    attendeeEmails,
    coHostEmails,
    description,
    endsAt,
    location,
    makeMeeting: true,
    meetingType: draft.meetingType,
    optionalAttendeeEmails,
    passcode: passcode || null,
    passcodeKnown: draft.passcodeKnown,
    passcodeRequired: draft.passcodeRequired,
    recurrenceByWeekday: recurrence.recurrenceByWeekday,
    recurrenceCount: recurrence.recurrenceCount,
    recurrenceFreq: recurrence.recurrenceFreq,
    recurrenceInterval: recurrence.recurrenceInterval,
    recurrenceRule: recurrence.recurrenceRule,
    recurrenceUntil: recurrence.recurrenceUntil,
    scheduledTimeZone,
    shares: shareUserIds.map((userId) => ({
      permission: draft.sharePermission,
      userId,
    })),
    startsAt,
    title,
    visibility: draft.visibility,
  };
}

export function buildMeetingEditRequest(
  draft: MeetingFormDraft,
  expectedVersion: number,
): MeetingEditRequest {
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) {
    validationError("form", "Meeting version is invalid. Refresh and try again.");
  }

  const createRequest = buildMeetingCreateRequest(draft);
  const durationMs =
    Date.parse(createRequest.endsAt) - Date.parse(createRequest.startsAt);
  if (durationMs % 60_000 !== 0) {
    validationError(
      "end",
      "Meeting duration must be a whole number of minutes.",
    );
  }
  const durationMinutes = durationMs / 60_000;

  return {
    agenda: createRequest.agenda,
    durationMinutes,
    expectedVersion,
    coHostInviteeEmails: createRequest.coHostEmails,
    inviteeEmails: createRequest.attendeeEmails,
    meetingType: createRequest.meetingType,
    optionalInviteeEmails: createRequest.optionalAttendeeEmails,
    passcode: createRequest.passcode,
    passcodeKnown: createRequest.passcodeKnown,
    passcodeRequired: createRequest.passcodeRequired,
    recurrenceByWeekday: createRequest.recurrenceByWeekday,
    recurrenceCount: createRequest.recurrenceCount,
    recurrenceFreq: createRequest.recurrenceFreq,
    recurrenceInterval: createRequest.recurrenceInterval,
    recurrenceRule: createRequest.recurrenceRule,
    recurrenceUntil: createRequest.recurrenceUntil,
    scheduledAt: createRequest.startsAt,
    scheduledTimeZone: createRequest.scheduledTimeZone,
    title: createRequest.title,
  };
}

function retryAfterSeconds(response: Response) {
  const value = response.headers.get("Retry-After");
  if (!value) {
    return null;
  }

  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.max(1, Math.ceil(seconds));
  }

  const date = Date.parse(value);
  return Number.isFinite(date)
    ? Math.max(1, Math.ceil((date - Date.now()) / 1_000))
    : null;
}

function objectValue(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function generateMeetingPasscode() {
  const digits = new Uint32Array(6);
  crypto.getRandomValues(digits);

  return Array.from(digits, (value) => (value % 10).toString()).join("");
}

/**
 * The calendar/meeting APIs own scheduling; the passcode columns are applied
 * through a portal server action once the meeting row exists.
 */
async function applyMeetingPasscode(
  meetingId: string,
  request: Pick<
    MeetingCreateRequest,
    "passcode" | "passcodeKnown" | "passcodeRequired"
  >,
  failureMessage: string,
) {
  if (!request.passcodeKnown) {
    return;
  }

  try {
    await setMeetingPasscodeAction({
      meetingId,
      passcode: request.passcode,
      passcodeRequired: request.passcodeRequired,
    });
  } catch (error) {
    throw new MeetingCreateRequestError(
      error instanceof Error ? `${failureMessage} ${error.message}` : failureMessage,
      200,
      null,
    );
  }
}

export async function postMeetingCreateRequest(
  request: MeetingCreateRequest,
): Promise<MeetingCreateResult> {
  const { passcode, passcodeKnown, passcodeRequired, ...eventRequest } = request;
  const response = await fetch("/api/calendar/events", {
    body: JSON.stringify(eventRequest),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  const body = objectValue(await response.json().catch(() => null));

  if (!response.ok) {
    const retryAfter = response.status === 429 ? retryAfterSeconds(response) : null;
    const serverMessage = typeof body?.error === "string"
      ? body.error
      : `Meeting request failed (${response.status}).`;
    const message = retryAfter
      ? `${serverMessage} Try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
      : serverMessage;
    throw new MeetingCreateRequestError(message, response.status, retryAfter);
  }

  const event = objectValue(body?.event);
  if (!event || typeof event.eventId !== "string") {
    throw new MeetingCreateRequestError(
      "Calendar response did not include the created event.",
      response.status,
      null,
    );
  }

  const result = {
    eventId: event.eventId,
    meetingId: typeof event.meetingId === "string" ? event.meetingId : null,
    meetingPath: typeof event.meetingPath === "string" ? event.meetingPath : null,
    meetingSlug: typeof event.meetingSlug === "string" ? event.meetingSlug : null,
  };

  if (result.meetingId && (passcodeRequired || passcode)) {
    await applyMeetingPasscode(
      result.meetingId,
      { passcode, passcodeKnown, passcodeRequired },
      "Meeting scheduled, but the passcode could not be saved.",
    );
  }

  return result;
}

export async function uploadMeetingAttachments(
  meetingId: string,
  attachmentFiles: File[],
) {
  for (const attachmentFile of attachmentFiles) {
    const formData = new FormData();
    formData.set("file", attachmentFile);

    const response = await fetch(
      `/api/meetings/${encodeURIComponent(meetingId)}/attachments`,
      {
        body: formData,
        method: "POST",
      },
    );
    const body = objectValue(await response.json().catch(() => null));

    if (!response.ok) {
      const serverMessage = typeof body?.error === "string"
        ? body.error
        : `Could not upload ${attachmentFile.name || "this attachment"}.`;
      throw new Error(serverMessage);
    }
  }

  return attachmentFiles.length;
}

export async function patchMeetingEditRequest(
  meetingId: string,
  request: MeetingEditRequest,
  calendarEventId?: string | null,
): Promise<MeetingEditResult> {
  const { passcode, passcodeKnown, passcodeRequired, ...meetingRequest } = request;
  const response = await fetch(`/api/meetings/${encodeURIComponent(meetingId)}`, {
    body: JSON.stringify(meetingRequest),
    headers: { "Content-Type": "application/json" },
    method: "PATCH",
  });
  const body = objectValue(await response.json().catch(() => null));

  if (!response.ok) {
    const retryAfter = response.status === 429 ? retryAfterSeconds(response) : null;
    const serverMessage = typeof body?.error === "string"
      ? body.error
      : `Meeting update failed (${response.status}).`;
    const message = retryAfter
      ? `${serverMessage} Try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
      : serverMessage;
    throw new MeetingCreateRequestError(message, response.status, retryAfter);
  }

  const meeting = objectValue(body?.meeting);
  if (
    !meeting
    || typeof meeting.id !== "string"
    || !Number.isSafeInteger(meeting.version)
  ) {
    throw new MeetingCreateRequestError(
      "Meeting response did not include the updated meeting.",
      response.status,
      null,
    );
  }

  if (calendarEventId) {
    const recurrenceResponse = await fetch(
      `/api/calendar/events/${encodeURIComponent(calendarEventId)}`,
      {
        body: JSON.stringify({
          expectedMeetingVersion: meeting.version as number,
          recurrenceByWeekday: request.recurrenceByWeekday,
          recurrenceCount: request.recurrenceCount,
          recurrenceFreq: request.recurrenceFreq,
          recurrenceInterval: request.recurrenceInterval,
          recurrenceRule: request.recurrenceRule,
          recurrenceUntil: request.recurrenceUntil,
          scope: "series",
        }),
        headers: { "Content-Type": "application/json" },
        method: "PATCH",
      },
    );
    const recurrenceBody = objectValue(
      await recurrenceResponse.json().catch(() => null),
    );

    if (!recurrenceResponse.ok) {
      const retryAfter = recurrenceResponse.status === 429
        ? retryAfterSeconds(recurrenceResponse)
        : null;
      const serverMessage = typeof recurrenceBody?.error === "string"
        ? recurrenceBody.error
        : `Recurrence update failed (${recurrenceResponse.status}).`;
      const message = retryAfter
        ? `${serverMessage} Try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
        : serverMessage;
      throw new MeetingCreateRequestError(
        message,
        recurrenceResponse.status,
        retryAfter,
      );
    }
  }

  // The edit draft always carries the meeting's intended final passcode state,
  // so this also clears a passcode the organizer just turned off.
  await applyMeetingPasscode(
    meeting.id,
    { passcode, passcodeKnown, passcodeRequired },
    "Meeting updated, but the passcode could not be saved.",
  );

  return {
    meetingId: meeting.id,
    noOp: body?.noOp === true,
    version: meeting.version as number,
  };
}

interface ResolvedAvailabilityAttendees {
  members: CalendarDirectoryUser[];
  selectedCount: number;
  unknownEmails: string[];
}

interface AvailabilityWindow {
  displayEndMs: number;
  displayStartMs: number;
  queryEnd: string;
  queryStart: string;
  selectedEndMs: number;
  selectedStartMs: number;
}

type AvailabilityWindowResult =
  | { kind: "invalid-time" }
  | { kind: "valid"; window: AvailabilityWindow };

type AvailabilityRequestState =
  | { kind: "no-attendees" }
  | { kind: "invalid-time" }
  | { key: string; kind: "loading" }
  | { key: string; kind: "loaded"; users: UserFreeBusy[] }
  | { key: string; kind: "error"; message: string };

type CommonSlotInputResult =
  | { input: CommonSlotSuggestionInput; key: string; kind: "valid" }
  | { key: string; kind: "invalid"; message: string };

type CommonSlotRequestState =
  | { kind: "idle" }
  | { key: string; kind: "loading" }
  | { key: string; kind: "loaded"; result: CommonSlotSuggestionResult }
  | { key: string; kind: "error"; message: string };

function deriveCommonSlotInput(
  draft: MeetingFormDraft,
  editedMeetingId?: string,
): CommonSlotInputResult {
  const attendeeEmails = uniqueEmails(draft.attendeeEmails)
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
    .sort();
  const attendeeEmailSet = new Set(attendeeEmails);
  const optionalAttendeeEmails = uniqueEmails(draft.optionalAttendeeEmails)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => attendeeEmailSet.has(email))
    .sort();
  const baseKey = `${attendeeEmails.join(",")}|${optionalAttendeeEmails.join(",")}|${
    draft.start
  }|${draft.end}|${draft.scheduledTimeZone}|${draft.allDay}|${
    editedMeetingId ?? ""
  }`;

  if (draft.allDay) {
    return {
      key: baseKey,
      kind: "invalid",
      message: "Time suggestions are unavailable for all-day meetings.",
    };
  }
  if (
    attendeeEmails.length > MAX_ATTENDEES ||
    attendeeEmails.some((email) => !isValidEmailToken(email))
  ) {
    return {
      key: baseKey,
      kind: "invalid",
      message: "Fix attendee email addresses before suggesting a time.",
    };
  }
  if (!validTimeZone(draft.scheduledTimeZone.trim())) {
    return {
      key: baseKey,
      kind: "invalid",
      message: "Choose a valid IANA time zone before suggesting a time.",
    };
  }

  try {
    const start = Temporal.Instant.from(
      resolveWallClockInstant(draft.start, draft.scheduledTimeZone),
    );
    const end = Temporal.Instant.from(
      resolveWallClockInstant(draft.end, draft.scheduledTimeZone),
    );
    const durationMilliseconds =
      end.epochMilliseconds - start.epochMilliseconds;
    const durationMinutes = durationMilliseconds / 60_000;

    if (
      durationMilliseconds <= 0 ||
      durationMilliseconds > MAX_MEETING_DURATION_MS ||
      !Number.isInteger(durationMinutes)
    ) {
      throw new Error("Invalid duration");
    }

    return {
      input: {
        attendeeEmails,
        durationMinutes,
        ...(editedMeetingId ? { excludeMeetingId: editedMeetingId } : {}),
        optionalAttendeeEmails,
        scheduledTimeZone: draft.scheduledTimeZone.trim(),
      },
      key: `${attendeeEmails.join(",")}|${optionalAttendeeEmails.join(",")}|${durationMinutes}|${
        draft.scheduledTimeZone
      }|false|${editedMeetingId ?? ""}`,
      kind: "valid",
    };
  } catch {
    return {
      key: baseKey,
      kind: "invalid",
      message:
        "Choose a valid start and end of no more than 24 hours before suggesting a time.",
    };
  }
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: string[]) {
  const allowedKeys = new Set(allowed);
  return Object.keys(value).every((key) => allowedKeys.has(key));
}

function parseCommonSlotSuggestionResult(
  body: unknown,
  input: CommonSlotSuggestionInput,
) {
  const response = objectValue(body);
  if (
    !response ||
    !hasOnlyKeys(response, [
      "horizonEnd",
      "suggestions",
      "unknownAttendeeEmails",
    ]) ||
    typeof response.horizonEnd !== "string" ||
    !Array.isArray(response.suggestions) ||
    response.suggestions.length > 5 ||
    !Array.isArray(response.unknownAttendeeEmails) ||
    response.unknownAttendeeEmails.length > MAX_ATTENDEES
  ) {
    throw new Error("Time suggestion response was invalid.");
  }

  try {
    Temporal.Instant.from(response.horizonEnd);
  } catch {
    throw new Error("Time suggestion response had an invalid horizon.");
  }

  const requestedEmails = new Set(input.attendeeEmails);
  const unknownAttendeeEmails: string[] = [];
  for (const rawEmail of response.unknownAttendeeEmails) {
    if (
      typeof rawEmail !== "string" ||
      !isValidEmailToken(rawEmail) ||
      !requestedEmails.has(rawEmail) ||
      unknownAttendeeEmails.includes(rawEmail)
    ) {
      throw new Error("Time suggestion response had invalid guest data.");
    }
    unknownAttendeeEmails.push(rawEmail);
  }

  const suggestions: CommonSlotSuggestion[] = [];
  for (const rawSuggestion of response.suggestions) {
    const suggestion = objectValue(rawSuggestion);
    if (
      !suggestion ||
      !hasOnlyKeys(suggestion, [
        "durationMinutes",
        "end",
        "explanation",
        "scheduledTimeZone",
        "start",
      ]) ||
      suggestion.durationMinutes !== input.durationMinutes ||
      suggestion.scheduledTimeZone !== input.scheduledTimeZone ||
      typeof suggestion.start !== "string" ||
      typeof suggestion.end !== "string" ||
      typeof suggestion.explanation !== "string" ||
      !suggestion.explanation.trim() ||
      suggestion.explanation.length > 500
    ) {
      throw new Error("Time suggestion response contained an invalid slot.");
    }

    let start: Temporal.Instant;
    let end: Temporal.Instant;
    try {
      start = Temporal.Instant.from(suggestion.start);
      end = Temporal.Instant.from(suggestion.end);
    } catch {
      throw new Error("Time suggestion response contained an invalid instant.");
    }

    if (
      end.epochMilliseconds - start.epochMilliseconds !==
      input.durationMinutes * 60_000
    ) {
      throw new Error("Time suggestion response changed the meeting duration.");
    }

    const startWall = formatWallClock(
      new Date(start.epochMilliseconds),
      input.scheduledTimeZone,
    );
    const endWall = formatWallClock(
      new Date(end.epochMilliseconds),
      input.scheduledTimeZone,
    );
    try {
      const roundTripStart = Temporal.Instant.from(
        resolveWallClockInstant(startWall, input.scheduledTimeZone),
      );
      const roundTripEnd = Temporal.Instant.from(
        resolveWallClockInstant(endWall, input.scheduledTimeZone),
      );
      if (
        Temporal.Instant.compare(roundTripStart, start) !== 0 ||
        Temporal.Instant.compare(roundTripEnd, end) !== 0
      ) {
        throw new Error("Ambiguous wall time");
      }
    } catch {
      throw new Error("Time suggestion response contained an ambiguous wall time.");
    }

    suggestions.push({
      durationMinutes: input.durationMinutes,
      end: suggestion.end,
      explanation: suggestion.explanation,
      scheduledTimeZone: input.scheduledTimeZone,
      start: suggestion.start,
    });
  }

  return {
    horizonEnd: response.horizonEnd,
    suggestions,
    unknownAttendeeEmails,
  } satisfies CommonSlotSuggestionResult;
}

function commonSlotResponseError(response: Response, body: unknown) {
  const responseBody = objectValue(body);
  const serverMessage =
    typeof responseBody?.error === "string"
      ? responseBody.error
      : `Time suggestion request failed (${response.status}).`;

  if (response.status !== 429) {
    return serverMessage;
  }

  const retryAfter = retryAfterSeconds(response);
  return retryAfter
    ? `${serverMessage} Try again in ${retryAfter} second${
        retryAfter === 1 ? "" : "s"
      }.`
    : `${serverMessage} Wait a moment before retrying.`;
}

function resolveAvailabilityAttendees(
  attendeeEmails: string[],
  directory: CalendarDirectoryUser[],
): ResolvedAvailabilityAttendees {
  const selectedEmails = uniqueEmails(attendeeEmails);
  const directoryByEmail = new Map<string, CalendarDirectoryUser>();

  for (const member of directory) {
    const email = member.email.trim().toLowerCase();
    if (email && !directoryByEmail.has(email)) {
      directoryByEmail.set(email, member);
    }
  }

  const memberIds = new Set<string>();
  const members: CalendarDirectoryUser[] = [];
  const unknownEmails: string[] = [];

  for (const email of selectedEmails) {
    const member = directoryByEmail.get(email.toLowerCase());

    if (!member) {
      unknownEmails.push(email);
      continue;
    }

    if (!memberIds.has(member.id)) {
      memberIds.add(member.id);
      members.push(member);
    }
  }

  return {
    members,
    selectedCount: selectedEmails.length,
    unknownEmails,
  };
}

function deriveAvailabilityWindow(
  draft: Pick<MeetingFormDraft, "end" | "scheduledTimeZone" | "start">,
): AvailabilityWindowResult {
  try {
    const selectedStart = Temporal.Instant.from(
      resolveWallClockInstant(draft.start, draft.scheduledTimeZone),
    );
    const selectedEnd = Temporal.Instant.from(
      resolveWallClockInstant(draft.end, draft.scheduledTimeZone),
    );
    const selectedStartMs = selectedStart.epochMilliseconds;
    const selectedEndMs = selectedEnd.epochMilliseconds;

    if (
      selectedEndMs <= selectedStartMs ||
      selectedEndMs - selectedStartMs > MAX_MEETING_DURATION_MS
    ) {
      return { kind: "invalid-time" };
    }

    const displayStart = selectedStart
      .toZonedDateTimeISO(draft.scheduledTimeZone)
      .startOfDay();
    const displayEnd = displayStart.add({ days: 1 }).startOfDay();
    const displayStartInstant = displayStart.toInstant();
    const displayEndInstant = displayEnd.toInstant();
    const queryEnd =
      Temporal.Instant.compare(selectedEnd, displayEndInstant) > 0
        ? selectedEnd
        : displayEndInstant;

    return {
      kind: "valid",
      window: {
        displayEndMs: displayEndInstant.epochMilliseconds,
        displayStartMs: displayStartInstant.epochMilliseconds,
        queryEnd: queryEnd.toString(),
        queryStart: displayStartInstant.toString(),
        selectedEndMs,
        selectedStartMs,
      },
    };
  } catch {
    return { kind: "invalid-time" };
  }
}

function parseFreeBusyUsers(body: unknown, requestedIds: string[]) {
  const response = objectValue(body);
  if (!response || !Array.isArray(response.users)) {
    throw new Error("Availability response did not include an attendee list.");
  }

  const requestedIdSet = new Set(requestedIds);
  if (response.users.length !== requestedIdSet.size) {
    throw new Error("Availability response was incomplete.");
  }

  const usersById = new Map<string, UserFreeBusy>();

  for (const rawUser of response.users) {
    const user = objectValue(rawUser);
    if (
      !user ||
      typeof user.userId !== "string" ||
      !requestedIdSet.has(user.userId) ||
      usersById.has(user.userId) ||
      !Array.isArray(user.busy)
    ) {
      throw new Error("Availability response contained invalid attendee data.");
    }

    const busy: FreeBusyBlock[] = [];
    for (const rawBlock of user.busy) {
      const block = objectValue(rawBlock);
      if (
        !block ||
        typeof block.allDay !== "boolean" ||
        typeof block.start !== "string" ||
        typeof block.end !== "string"
      ) {
        throw new Error(
          "Availability response contained an invalid busy interval.",
        );
      }

      let start: Temporal.Instant;
      let end: Temporal.Instant;
      try {
        start = Temporal.Instant.from(block.start);
        end = Temporal.Instant.from(block.end);
      } catch {
        throw new Error(
          "Availability response contained an invalid busy interval.",
        );
      }

      if (Temporal.Instant.compare(end, start) <= 0) {
        throw new Error(
          "Availability response contained an invalid busy interval.",
        );
      }

      busy.push({
        allDay: block.allDay,
        end: block.end,
        start: block.start,
      });
    }

    usersById.set(user.userId, {
      busy,
      userId: user.userId,
    });
  }

  const users: UserFreeBusy[] = [];
  for (const userId of requestedIds) {
    const user = usersById.get(userId);
    if (!user) {
      throw new Error("Availability response was incomplete.");
    }
    users.push(user);
  }

  return users;
}

function availabilityResponseError(response: Response, body: unknown) {
  const responseBody = objectValue(body);
  const serverMessage =
    typeof responseBody?.error === "string"
      ? responseBody.error
      : `Availability request failed (${response.status}).`;

  if (response.status !== 429) {
    return serverMessage;
  }

  const retryAfter = retryAfterSeconds(response);
  return retryAfter
    ? `${serverMessage} Try again in ${retryAfter} second${retryAfter === 1 ? "" : "s"}.`
    : `${serverMessage} Wait a moment before retrying.`;
}

function formatAvailabilityDate(epochMilliseconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    timeZone,
    weekday: "long",
    year: "numeric",
  }).format(epochMilliseconds);
}

function formatAvailabilityTime(epochMilliseconds: number, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(epochMilliseconds);
}

function formatAvailabilityRange(
  startMs: number,
  endMs: number,
  timeZone: string,
) {
  return `${formatAvailabilityDate(startMs, timeZone)}, ${formatAvailabilityTime(
    startMs,
    timeZone,
  )}–${formatAvailabilityDate(endMs, timeZone)}, ${formatAvailabilityTime(
    endMs,
    timeZone,
  )} ${timeZone}`;
}

function availabilityIntervalPosition(
  startMs: number,
  endMs: number,
  displayStartMs: number,
  displayEndMs: number,
) {
  const clippedStart = Math.max(startMs, displayStartMs);
  const clippedEnd = Math.min(endMs, displayEndMs);

  if (clippedEnd <= clippedStart) {
    return null;
  }

  const duration = displayEndMs - displayStartMs;
  return {
    left: `${((clippedStart - displayStartMs) / duration) * 100}%`,
    width: `${((clippedEnd - clippedStart) / duration) * 100}%`,
  };
}

function AttendeeAvailabilityPanel({
  directory,
  draft,
  editedMeetingId,
  idPrefix,
}: {
  directory: CalendarDirectoryUser[];
  draft: MeetingFormDraft;
  editedMeetingId?: string;
  idPrefix: string;
}) {
  const attendeeSelection = useMemo(
    () => resolveAvailabilityAttendees(draft.attendeeEmails, directory),
    [directory, draft.attendeeEmails],
  );
  const windowResult = useMemo(
    () => deriveAvailabilityWindow(draft),
    [draft.end, draft.scheduledTimeZone, draft.start],
  );
  const requestKey =
    attendeeSelection.members.length > 0 && windowResult.kind === "valid"
      ? `${attendeeSelection.members
          .map((member) => member.id)
          .sort()
          .join(",")}|${windowResult.window.queryStart}|${windowResult.window.queryEnd}|${
          editedMeetingId ?? ""
        }`
      : null;
  const [requestState, setRequestState] = useState<AvailabilityRequestState>({
    kind: "no-attendees",
  });
  const [retryNonce, setRetryNonce] = useState(0);
  const currentRequestKey = useRef<string | null>(requestKey);
  currentRequestKey.current = requestKey;
  const retry = useCallback(() => {
    setRetryNonce((value) => value + 1);
  }, []);

  useEffect(() => {
    if (attendeeSelection.members.length === 0) {
      setRequestState({ kind: "no-attendees" });
      return;
    }

    if (windowResult.kind !== "valid" || !requestKey) {
      setRequestState({ kind: "invalid-time" });
      return;
    }

    const expectedKey = requestKey;
    const requestedIds = attendeeSelection.members
      .map((member) => member.id)
      .sort();
    const controller = new AbortController();
    setRequestState({ key: expectedKey, kind: "loading" });

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const params = new URLSearchParams({
            end: windowResult.window.queryEnd,
            start: windowResult.window.queryStart,
          });
          for (const userId of requestedIds) {
            params.append("userId", userId);
          }
          if (editedMeetingId) {
            params.set("excludeMeetingId", editedMeetingId);
          }

          const response = await fetch(`/api/calendar/free-busy?${params}`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: controller.signal,
          });
          const body: unknown = await response.json().catch(() => null);

          if (!response.ok) {
            throw new Error(availabilityResponseError(response, body));
          }

          const users = parseFreeBusyUsers(body, requestedIds);
          if (
            controller.signal.aborted ||
            currentRequestKey.current !== expectedKey
          ) {
            return;
          }

          setRequestState({
            key: expectedKey,
            kind: "loaded",
            users,
          });
        } catch (error) {
          if (
            controller.signal.aborted ||
            currentRequestKey.current !== expectedKey
          ) {
            return;
          }

          setRequestState({
            key: expectedKey,
            kind: "error",
            message:
              error instanceof Error
                ? error.message
                : "Attendee availability is unavailable.",
          });
        }
      })();
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [requestKey, retryNonce]);

  let visibleState: AvailabilityRequestState;
  if (attendeeSelection.members.length === 0) {
    visibleState = { kind: "no-attendees" };
  } else if (windowResult.kind !== "valid" || !requestKey) {
    visibleState = { kind: "invalid-time" };
  } else if ("key" in requestState && requestState.key === requestKey) {
    visibleState = requestState;
  } else {
    visibleState = { key: requestKey, kind: "loading" };
  }

  const availabilityWindow =
    windowResult.kind === "valid" ? windowResult.window : null;
  const usersById =
    visibleState.kind === "loaded"
      ? new Map(visibleState.users.map((user) => [user.userId, user]))
      : null;
  const conflictingMembers =
    usersById && availabilityWindow
      ? attendeeSelection.members.filter((member) => {
          const user = usersById.get(member.id);
          return user
            ? user.busy.some((block) => {
                const busyStartMs = Temporal.Instant.from(
                  block.start,
                ).epochMilliseconds;
                const busyEndMs = Temporal.Instant.from(
                  block.end,
                ).epochMilliseconds;
                return (
                  busyStartMs < availabilityWindow.selectedEndMs &&
                  busyEndMs > availabilityWindow.selectedStartMs
                );
              })
            : false;
        })
      : [];
  const optionalAttendeeEmailSet = new Set(
    draft.optionalAttendeeEmails.map((email) => email.trim().toLowerCase()),
  );
  const requiredConflictingMembers = conflictingMembers.filter(
    (member) => !optionalAttendeeEmailSet.has(member.email.trim().toLowerCase()),
  );
  const optionalConflictingMembers = conflictingMembers.filter((member) =>
    optionalAttendeeEmailSet.has(member.email.trim().toLowerCase()),
  );
  const selectedMeetingPosition = availabilityWindow
    ? availabilityIntervalPosition(
        availabilityWindow.selectedStartMs,
        availabilityWindow.selectedEndMs,
        availabilityWindow.displayStartMs,
        availabilityWindow.displayEndMs,
      )
    : null;
  const selectedMeetingLabel = availabilityWindow
    ? `Selected meeting: ${formatAvailabilityRange(
        availabilityWindow.selectedStartMs,
        availabilityWindow.selectedEndMs,
        draft.scheduledTimeZone,
      )}`
    : "";
  const tickTimes = availabilityWindow
    ? [0, 0.25, 0.5, 0.75, 1].map(
        (fraction) =>
          availabilityWindow.displayStartMs +
          (availabilityWindow.displayEndMs -
            availabilityWindow.displayStartMs) *
            fraction,
      )
    : [];

  return (
    <section
      aria-labelledby={`${idPrefix}-availability-title`}
      className="meeting-attendee-availability"
    >
      <header className="meeting-attendee-availability-header">
        <div>
          <strong id={`${idPrefix}-availability-title`}>
            Attendee availability
          </strong>
          {availabilityWindow ? (
            <span>
              {formatAvailabilityDate(
                availabilityWindow.displayStartMs,
                draft.scheduledTimeZone,
              )}
            </span>
          ) : null}
        </div>
        <span className="meeting-attendee-availability-zone" dir="ltr">
          {draft.scheduledTimeZone}
        </span>
      </header>

      {attendeeSelection.selectedCount === 0 ? (
        <p className="meeting-attendee-availability-state">
          Add attendees to compare availability.
        </p>
      ) : visibleState.kind === "no-attendees" ? null : visibleState.kind ===
        "invalid-time" ? (
        <p className="meeting-attendee-availability-state">
          Choose a valid start and end of no more than 24 hours to check
          availability.
        </p>
      ) : visibleState.kind === "loading" ? (
        <p
          aria-live="polite"
          className="meeting-attendee-availability-state is-loading"
          role="status"
        >
          <span aria-hidden="true" />
          Checking attendee availability…
        </p>
      ) : visibleState.kind === "error" ? (
        <div className="meeting-attendee-availability-error" role="alert">
          <div>
            <strong>Availability unavailable</strong>
            <span>{visibleState.message}</span>
          </div>
          <button onClick={retry} type="button">
            Retry
          </button>
        </div>
      ) : availabilityWindow && usersById ? (
        <>
          <div className="meeting-attendee-availability-grid">
            <div
              aria-hidden="true"
              className="meeting-attendee-availability-ticks"
            >
              <span />
              <div>
                {tickTimes.map((tick, index) => (
                  <span
                    key={tick}
                    style={{
                      left: `${(index / (tickTimes.length - 1)) * 100}%`,
                    }}
                  >
                    {formatAvailabilityTime(tick, draft.scheduledTimeZone)}
                  </span>
                ))}
              </div>
              <span />
            </div>

            {attendeeSelection.members.map((member) => {
              const user = usersById.get(member.id);
              if (!user) {
                return null;
              }

              return (
                <div
                  className="meeting-attendee-availability-row"
                  key={member.id}
                >
                  <div className="meeting-attendee-availability-person">
                    <strong>{member.name}</strong>
                    <span>
                      {member.email} ·{" "}
                      {optionalAttendeeEmailSet.has(
                        member.email.trim().toLowerCase(),
                      )
                        ? "Optional"
                        : "Required"}
                    </span>
                  </div>
                  <div
                    aria-label={`${member.name} availability on ${formatAvailabilityDate(
                      availabilityWindow.displayStartMs,
                      draft.scheduledTimeZone,
                    )}`}
                    className="meeting-attendee-availability-track"
                    dir="ltr"
                  >
                    {selectedMeetingPosition ? (
                      <span
                        aria-label={selectedMeetingLabel}
                        className="meeting-attendee-availability-selection"
                        role="img"
                        style={selectedMeetingPosition}
                        title={selectedMeetingLabel}
                      />
                    ) : null}
                    {user.busy.map((block, index) => {
                      const busyStartMs = Temporal.Instant.from(
                        block.start,
                      ).epochMilliseconds;
                      const busyEndMs = Temporal.Instant.from(
                        block.end,
                      ).epochMilliseconds;
                      const position = availabilityIntervalPosition(
                        busyStartMs,
                        busyEndMs,
                        availabilityWindow.displayStartMs,
                        availabilityWindow.displayEndMs,
                      );
                      if (!position) {
                        return null;
                      }

                      const label = `${member.name} is busy: ${formatAvailabilityRange(
                        busyStartMs,
                        busyEndMs,
                        draft.scheduledTimeZone,
                      )}`;
                      return (
                        <span
                          aria-label={label}
                          className="meeting-attendee-availability-busy"
                          key={`${block.start}|${block.end}|${index}`}
                          role="img"
                          style={position}
                          title={label}
                        />
                      );
                    })}
                  </div>
                  <span
                    className={`meeting-attendee-availability-result${
                      user.busy.length === 0 ? " is-free" : ""
                    }`}
                  >
                    {user.busy.length === 0 ? "Free" : "Busy"}
                  </span>
                </div>
              );
            })}
          </div>

          {requiredConflictingMembers.length > 0 ? (
            <div
              className="meeting-attendee-availability-conflict"
              role="alert"
            >
              <strong>Required attendee conflict</strong>
              <span>
                {requiredConflictingMembers
                  .map((member) => `${member.name} (${member.email})`)
                  .join(", ")}{" "}
                {requiredConflictingMembers.length === 1 ? "is" : "are"} busy during
                the selected time. You can still schedule this meeting.
              </span>
            </div>
          ) : (
            <p
              className="meeting-attendee-availability-clear"
              role="status"
            >
              No conflicts found for required organization attendees.
            </p>
          )}
          {optionalConflictingMembers.length > 0 ? (
            <p className="meeting-attendee-availability-clear" role="status">
              Optional attendee availability: {optionalConflictingMembers
                .map((member) => `${member.name} (${member.email})`)
                .join(", ")} {optionalConflictingMembers.length === 1 ? "is" : "are"}{" "}
              busy, so this does not block the selected time.
            </p>
          ) : null}
        </>
      ) : null}

      {attendeeSelection.unknownEmails.length > 0 ? (
        <div className="meeting-attendee-availability-unknown">
          <strong>Availability unknown</strong>
          <span>
            External and guest attendees do not expose free/busy information.
          </span>
          <ul>
            {attendeeSelection.unknownEmails.map((email) => (
              <li key={email.toLowerCase()}>{email}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CommonSlotSuggestions({
  disabled,
  draft,
  editedMeetingId,
  idPrefix,
  onChange,
}: {
  disabled: boolean;
  draft: MeetingFormDraft;
  editedMeetingId?: string;
  idPrefix: string;
  onChange: (draft: MeetingFormDraft) => void;
}) {
  const inputResult = useMemo(
    () => deriveCommonSlotInput(draft, editedMeetingId),
    [
      draft.allDay,
      draft.attendeeEmails,
      draft.end,
      draft.optionalAttendeeEmails,
      draft.scheduledTimeZone,
      draft.start,
      editedMeetingId,
    ],
  );
  const [requestState, setRequestState] = useState<CommonSlotRequestState>({
    kind: "idle",
  });
  const controllerRef = useRef<AbortController | null>(null);
  const requestSequenceRef = useRef(0);

  useEffect(() => {
    controllerRef.current?.abort();
    requestSequenceRef.current += 1;
    setRequestState({ kind: "idle" });
  }, [inputResult.key]);

  useEffect(() => {
    if (!disabled) {
      return;
    }

    controllerRef.current?.abort();
    controllerRef.current = null;
    requestSequenceRef.current += 1;
    setRequestState((current) =>
      current.kind === "loading" ? { kind: "idle" } : current,
    );
  }, [disabled]);

  useEffect(
    () => () => {
      controllerRef.current?.abort();
    },
    [],
  );

  const requestSuggestions = useCallback(() => {
    if (inputResult.kind !== "valid" || disabled) {
      return;
    }

    controllerRef.current?.abort();
    const controller = new AbortController();
    const sequence = requestSequenceRef.current + 1;
    requestSequenceRef.current = sequence;
    controllerRef.current = controller;
    const expectedKey = inputResult.key;
    setRequestState({ key: expectedKey, kind: "loading" });

    void (async () => {
      try {
        const response = await fetch("/api/calendar/common-slots", {
          body: JSON.stringify(inputResult.input),
          cache: "no-store",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          method: "POST",
          signal: controller.signal,
        });
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(commonSlotResponseError(response, body));
        }

        const result = parseCommonSlotSuggestionResult(
          body,
          inputResult.input,
        );
        if (
          controller.signal.aborted ||
          requestSequenceRef.current !== sequence
        ) {
          return;
        }

        setRequestState({
          key: expectedKey,
          kind: "loaded",
          result,
        });
      } catch (error) {
        if (
          controller.signal.aborted ||
          requestSequenceRef.current !== sequence
        ) {
          return;
        }

        setRequestState({
          key: expectedKey,
          kind: "error",
          message:
            error instanceof Error
              ? error.message
              : "Time suggestions are unavailable.",
        });
      }
    })();
  }, [disabled, inputResult]);

  const visibleState =
    "key" in requestState && requestState.key !== inputResult.key
      ? ({ kind: "idle" } as const)
      : requestState;

  function applySuggestion(suggestion: CommonSlotSuggestion) {
    if (disabled) {
      return;
    }

    const start = formatWallClock(
      new Date(suggestion.start),
      suggestion.scheduledTimeZone,
    );
    const end = formatWallClock(
      new Date(suggestion.end),
      suggestion.scheduledTimeZone,
    );

    onChange({
      ...draft,
      allDay: false,
      end,
      scheduledTimeZone: suggestion.scheduledTimeZone,
      start,
    });
  }

  return (
    <section
      aria-labelledby={`${idPrefix}-common-slots-title`}
      className="meeting-common-slots"
    >
      <header className="meeting-common-slots-header">
        <div>
          <strong id={`${idPrefix}-common-slots-title`}>
            AI-suggested common slot
          </strong>
          <span>Deterministic recommendations from real calendar availability.</span>
        </div>
        <button
          disabled={
            disabled ||
            inputResult.kind !== "valid" ||
            visibleState.kind === "loading"
          }
          onClick={requestSuggestions}
          type="button"
        >
          {visibleState.kind === "loading" ? "Finding times…" : "Suggest a time"}
        </button>
      </header>

      {inputResult.kind === "invalid" ? (
        <p className="meeting-common-slots-state">{inputResult.message}</p>
      ) : visibleState.kind === "idle" ? (
        <p className="meeting-common-slots-state">
          Find up to five slots inside every known required attendee&apos;s working
          hours. Optional attendees improve the ranking but do not block a
          suggested time.
        </p>
      ) : visibleState.kind === "loading" ? (
        <p
          aria-live="polite"
          className="meeting-common-slots-state is-loading"
          role="status"
        >
          <span aria-hidden="true" />
          Intersecting calendars and working hours…
        </p>
      ) : visibleState.kind === "error" ? (
        <div className="meeting-common-slots-error" role="alert">
          <div>
            <strong>Could not suggest a time</strong>
            <span>{visibleState.message}</span>
          </div>
          <button disabled={disabled} onClick={requestSuggestions} type="button">
            Retry
          </button>
        </div>
      ) : visibleState.result.suggestions.length === 0 ? (
        <div className="meeting-common-slots-empty" role="status">
          <strong>No viable slot found</strong>
          <span>
            No conflict-free time fit every known required attendee&apos;s working hours
            in the next 14 days. Try a shorter duration or different attendees.
          </span>
        </div>
      ) : (
        <>
          <div className="meeting-common-slots-list">
            {visibleState.result.suggestions.map((suggestion) => {
              const appliedStart = formatWallClock(
                new Date(suggestion.start),
                suggestion.scheduledTimeZone,
              );
              const appliedEnd = formatWallClock(
                new Date(suggestion.end),
                suggestion.scheduledTimeZone,
              );
              const isApplied =
                !draft.allDay &&
                draft.start === appliedStart &&
                draft.end === appliedEnd &&
                draft.scheduledTimeZone === suggestion.scheduledTimeZone;

              return (
                <button
                  aria-pressed={isApplied}
                  className={isApplied ? "is-applied" : undefined}
                  disabled={disabled}
                  key={suggestion.start}
                  onClick={() => applySuggestion(suggestion)}
                  type="button"
                >
                  <span>{suggestion.explanation}</span>
                  <strong>{isApplied ? "Applied" : "Use this time"}</strong>
                </button>
              );
            })}
          </div>
          {visibleState.result.unknownAttendeeEmails.length > 0 ? (
            <div className="meeting-common-slots-unknown">
              <strong>Guest availability unknown</strong>
              <span>
                {visibleState.result.unknownAttendeeEmails
                  .map((email) => {
                    const isOptional =
                      inputResult.kind === "valid" &&
                      inputResult.input.optionalAttendeeEmails.includes(email);

                    return `${email} (${isOptional ? "optional" : "required"})`;
                  })
                  .join(", ")}
              </span>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  return message ? (
    <small className="portal-calendar-form-error" id={id} role="alert">
      {message}
    </small>
  ) : null;
}

export function TimeZoneField({
  className,
  disabled = false,
  error,
  id,
  onChange,
  value,
}: {
  className?: string;
  disabled?: boolean;
  error?: string;
  id: string;
  onChange: (value: string) => void;
  value: string;
}) {
  const options = useMemo(() => getSelectableTimeZones(value), [value]);
  const errorId = `${id}-error`;

  return (
    <label className={`portal-calendar-field${className ? ` ${className}` : ""}`}>
      <span>Time zone</span>
      <select
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        dir="ltr"
        disabled={disabled}
        id={id}
        onChange={(event) => onChange(event.currentTarget.value)}
        required
        value={value}
      >
        {options.map((option) => (
          <option dir="ltr" key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <FieldError id={errorId} message={error} />
    </label>
  );
}

export function MeetingForm({
  currentUserId,
  directory,
  disabled = false,
  draft,
  editedMeetingId,
  errors = {},
  idPrefix,
  mode = "create",
  onChange,
}: {
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  disabled?: boolean;
  draft: MeetingFormDraft;
  editedMeetingId?: string;
  errors?: MeetingFormErrors;
  idPrefix: string;
  mode?: "create" | "edit";
  onChange: (draft: MeetingFormDraft) => void;
}) {
  const teamMembers = useMemo(
    () => directory.filter((member) => member.id !== currentUserId),
    [currentUserId, directory],
  );
  const update = <Key extends keyof MeetingFormDraft>(
    key: Key,
    value: MeetingFormDraft[Key],
  ) => onChange({ ...draft, [key]: value });
  const fieldProps = (field: MeetingFormField) => {
    const message = errors[field];
    return {
      "aria-describedby": message ? `${idPrefix}-${field}-error` : undefined,
      "aria-invalid": Boolean(message),
    };
  };

  return (
    <div className="portal-calendar-form-grid">
      <label className="portal-calendar-field portal-calendar-field-wide">
        <span>Meeting title</span>
        <input
          {...fieldProps("title")}
          autoFocus
          disabled={disabled}
          id={`${idPrefix}-title`}
          maxLength={200}
          onChange={(event) => update("title", event.currentTarget.value)}
          placeholder="e.g. Weekly product sync"
          required
          value={draft.title}
        />
        <FieldError id={`${idPrefix}-title-error`} message={errors.title} />
      </label>

      <label className="portal-calendar-field portal-calendar-field-wide">
        <span>Meeting type</span>
        <select
          {...fieldProps("meetingType")}
          disabled={disabled}
          id={`${idPrefix}-meetingType`}
          onChange={(event) => {
            const meetingType = event.currentTarget.value as MeetingType;
            onChange({
              ...draft,
              coHostEmails:
                meetingType === "webinar" ? draft.coHostEmails : [],
              meetingType,
            });
          }}
          value={draft.meetingType}
        >
          <option value="regular">Regular meeting</option>
          <option value="webinar">Webinar</option>
        </select>
        <small>
          {draft.meetingType === "webinar"
            ? "Attendees join muted with cameras off. Only hosts have meeting controls."
            : "Everyone joins with the standard meeting controls."}
        </small>
        <FieldError id={`${idPrefix}-meetingType-error`} message={errors.meetingType} />
      </label>

      <label className="portal-calendar-field portal-calendar-field-wide">
        <span>Agenda (optional)</span>
        <textarea
          {...fieldProps("agenda")}
          dir="auto"
          disabled={disabled}
          id={`${idPrefix}-agenda`}
          maxLength={MEETING_AGENDA_MAX_LENGTH}
          onChange={(event) => update("agenda", event.currentTarget.value)}
          placeholder="Topics, goals, and preparation notes"
          rows={3}
          value={draft.agenda}
        />
        <FieldError id={`${idPrefix}-agenda-error`} message={errors.agenda} />
      </label>

      <div className="portal-calendar-field portal-calendar-field-wide">
        <span>Attachments (optional)</span>
        <input
          accept=".csv,.doc,.docx,.jpg,.jpeg,.pdf,.png,.ppt,.pptx,.txt,.webp,.xls,.xlsx"
          disabled={disabled}
          id={`${idPrefix}-attachments`}
          multiple
          onChange={(event) =>
            update("attachmentFiles", Array.from(event.currentTarget.files ?? []))
          }
          type="file"
        />
        <small>
          PDF, Office files, text, CSV, PNG, JPEG, or WebP. Each file can be up to 25 MB.
        </small>
        {draft.attachmentFiles.length > 0 ? (
          <ul aria-live="polite" style={{ margin: "8px 0 0", paddingLeft: "18px" }}>
            {draft.attachmentFiles.map((attachmentFile, index) => (
              <li
                key={`${attachmentFile.name}:${attachmentFile.size}:${attachmentFile.lastModified}`}
                style={{ alignItems: "center", display: "flex", gap: "8px", marginTop: "4px" }}
              >
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  {attachmentFile.name || "Unnamed attachment"}
                </span>
                <button
                  disabled={disabled}
                  onClick={() =>
                    update(
                      "attachmentFiles",
                      draft.attachmentFiles.filter((_, fileIndex) => fileIndex !== index),
                    )
                  }
                  type="button"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <label className="portal-calendar-field">
        <span>Start</span>
        <input
          {...fieldProps("start")}
          disabled={disabled}
          id={`${idPrefix}-start`}
          onChange={(event) => update("start", event.currentTarget.value)}
          required
          step={mode === "edit" ? "0.001" : undefined}
          type="datetime-local"
          value={draft.start}
        />
        <FieldError id={`${idPrefix}-start-error`} message={errors.start} />
      </label>
      <label className="portal-calendar-field">
        <span>End</span>
        <input
          {...fieldProps("end")}
          disabled={disabled}
          id={`${idPrefix}-end`}
          onChange={(event) => update("end", event.currentTarget.value)}
          required
          step={mode === "edit" ? "0.001" : undefined}
          type="datetime-local"
          value={draft.end}
        />
        <FieldError id={`${idPrefix}-end-error`} message={errors.end} />
      </label>

      <TimeZoneField
        disabled={disabled}
        error={errors.scheduledTimeZone}
        id={`${idPrefix}-scheduledTimeZone`}
        onChange={(value) => update("scheduledTimeZone", value)}
        value={draft.scheduledTimeZone}
      />

      {draft.passcodeKnown ? (
      <fieldset className="portal-calendar-field portal-calendar-field-wide portal-calendar-recurrence-fieldset">
        <legend>
          <KeyRound aria-hidden="true" size={16} />
          Passcode
        </legend>
        <label className="portal-calendar-meeting-toggle">
          <input
            checked={draft.passcodeRequired}
            disabled={disabled}
            id={`${idPrefix}-passcodeRequired`}
            onChange={(event) => {
              const passcodeRequired = event.currentTarget.checked;
              onChange({
                ...draft,
                passcode:
                  passcodeRequired && !draft.passcode.trim()
                    ? generateMeetingPasscode()
                    : draft.passcode,
                passcodeRequired,
              });
            }}
            type="checkbox"
          />
          <span>
            <strong>Require a passcode to join</strong>
            <small>
              {draft.passcodeRequired
                ? "Shared in the invitation email and calendar file."
                : "Anyone with the meeting link can join without a passcode."}
            </small>
          </span>
        </label>
        {draft.passcodeRequired ? (
          <label className="portal-calendar-field">
            <span>Passcode</span>
            <span className="portal-calendar-weekdays">
              <input
                {...fieldProps("passcode")}
                autoComplete="off"
                disabled={disabled}
                id={`${idPrefix}-passcode`}
                inputMode="numeric"
                maxLength={32}
                onChange={(event) => update("passcode", event.currentTarget.value)}
                placeholder="e.g. 774213"
                value={draft.passcode}
              />
              <button
                disabled={disabled}
                onClick={() => update("passcode", generateMeetingPasscode())}
                type="button"
              >
                Generate new
              </button>
            </span>
            <small>4-32 letters or numbers.</small>
          </label>
        ) : null}
        <FieldError id={`${idPrefix}-passcode-error`} message={errors.passcode} />
      </fieldset>
      ) : null}

      <fieldset className="portal-calendar-field portal-calendar-field-wide portal-calendar-recurrence-fieldset">
        <legend>
          <Repeat2 aria-hidden="true" size={16} />
          Recurrence
        </legend>
        <div className="portal-calendar-form-grid">
          <label className="portal-calendar-field">
            <span>Repeats</span>
            <select
              {...fieldProps("recurrenceFreq")}
              disabled={disabled}
              id={`${idPrefix}-recurrenceFreq`}
              onChange={(event) =>
                update(
                  "recurrenceFreq",
                  event.currentTarget.value as CalendarRecurrenceFrequency | "",
                )
              }
              value={draft.recurrenceFreq}
            >
              <option value="">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <FieldError
              id={`${idPrefix}-recurrenceFreq-error`}
              message={errors.recurrenceFreq}
            />
          </label>

          {draft.recurrenceFreq ? (
            <label className="portal-calendar-field">
              <span>Repeat every</span>
              <span className="portal-calendar-inline-input">
                <input
                  {...fieldProps("recurrenceInterval")}
                  disabled={disabled}
                  id={`${idPrefix}-recurrenceInterval`}
                  inputMode="numeric"
                  min={1}
                  onChange={(event) =>
                    update("recurrenceInterval", event.currentTarget.value)
                  }
                  required
                  type="number"
                  value={draft.recurrenceInterval}
                />
                <span>
                  {draft.recurrenceFreq === "daily"
                    ? "day(s)"
                    : draft.recurrenceFreq === "weekly"
                      ? "week(s)"
                      : "month(s)"}
                </span>
              </span>
              <FieldError
                id={`${idPrefix}-recurrenceInterval-error`}
                message={errors.recurrenceInterval}
              />
            </label>
          ) : null}
        </div>

        {draft.recurrenceFreq === "weekly" ? (
          <div className="portal-calendar-weekdays" aria-label="Repeat on weekdays">
            {RECURRENCE_WEEKDAYS.map((weekday) => {
              const selected = draft.recurrenceByWeekday.includes(weekday.value);

              return (
                <button
                  aria-pressed={selected}
                  className={selected ? "is-selected" : ""}
                  disabled={disabled}
                  key={weekday.value}
                  onClick={() =>
                    update(
                      "recurrenceByWeekday",
                      selected
                        ? draft.recurrenceByWeekday.filter(
                            (value) => value !== weekday.value,
                          )
                        : [...draft.recurrenceByWeekday, weekday.value].sort(),
                    )
                  }
                  type="button"
                >
                  {weekday.label}
                </button>
              );
            })}
          </div>
        ) : null}
        <FieldError
          id={`${idPrefix}-recurrenceByWeekday-error`}
          message={errors.recurrenceByWeekday}
        />

        {draft.recurrenceFreq ? (
          <div className="portal-calendar-form-grid">
            <label className="portal-calendar-field">
              <span>Ends</span>
              <select
                {...fieldProps("recurrenceEndMode")}
                disabled={disabled}
                id={`${idPrefix}-recurrenceEndMode`}
                onChange={(event) => {
                  const recurrenceEndMode = event.currentTarget.value as
                    | "count"
                    | "never"
                    | "until";
                  onChange({
                    ...draft,
                    recurrenceCount:
                      recurrenceEndMode === "count" ? draft.recurrenceCount : "",
                    recurrenceEndMode,
                    recurrenceUntil:
                      recurrenceEndMode === "until" ? draft.recurrenceUntil : "",
                  });
                }}
                value={draft.recurrenceEndMode}
              >
                <option value="never">Never</option>
                <option value="until">On date</option>
                <option value="count">After occurrences</option>
              </select>
              <FieldError
                id={`${idPrefix}-recurrenceEndMode-error`}
                message={errors.recurrenceEndMode}
              />
            </label>

            {draft.recurrenceEndMode === "until" ? (
              <label className="portal-calendar-field">
                <span>Last occurrence starts by</span>
                <input
                  {...fieldProps("recurrenceUntil")}
                  disabled={disabled}
                  id={`${idPrefix}-recurrenceUntil`}
                  onChange={(event) =>
                    update("recurrenceUntil", event.currentTarget.value)
                  }
                  required
                  step={mode === "edit" ? "0.001" : undefined}
                  type="datetime-local"
                  value={draft.recurrenceUntil}
                />
                <FieldError
                  id={`${idPrefix}-recurrenceUntil-error`}
                  message={errors.recurrenceUntil}
                />
              </label>
            ) : null}

            {draft.recurrenceEndMode === "count" ? (
              <label className="portal-calendar-field">
                <span>Occurrence count</span>
                <input
                  {...fieldProps("recurrenceCount")}
                  disabled={disabled}
                  id={`${idPrefix}-recurrenceCount`}
                  inputMode="numeric"
                  min={1}
                  onChange={(event) =>
                    update("recurrenceCount", event.currentTarget.value)
                  }
                  required
                  type="number"
                  value={draft.recurrenceCount}
                />
                <FieldError
                  id={`${idPrefix}-recurrenceCount-error`}
                  message={errors.recurrenceCount}
                />
              </label>
            ) : null}
          </div>
        ) : null}
        <small>
          Recurrence is expanded server-side in UTC. Monthly meetings skip months
          without the selected day.
        </small>
      </fieldset>
      {mode === "create" ? (
        <>
      <label className="portal-calendar-check-row">
        <input
          checked={draft.allDay}
          disabled={disabled}
          id={`${idPrefix}-allDay`}
          onChange={(event) => update("allDay", event.currentTarget.checked)}
          type="checkbox"
        />
        <span>All day</span>
      </label>

      <label className="portal-calendar-field">
        <span>Location</span>
        <input
          {...fieldProps("location")}
          disabled={disabled}
          id={`${idPrefix}-location`}
          maxLength={500}
          onChange={(event) => update("location", event.currentTarget.value)}
          placeholder="Room or link"
          value={draft.location}
        />
        <FieldError id={`${idPrefix}-location-error`} message={errors.location} />
      </label>
      <label className="portal-calendar-field">
        <span>Visibility</span>
        <select
          disabled={disabled}
          id={`${idPrefix}-visibility`}
          onChange={(event) =>
            update("visibility", event.currentTarget.value as CalendarEventVisibility)
          }
          value={draft.visibility}
        >
          <option value="private">Private: owner, attendees, and shares</option>
          <option value="org_busy">Organization: show busy time</option>
          <option value="org_details">Organization: show details</option>
        </select>
      </label>

      <label className="portal-calendar-field portal-calendar-field-wide">
        <span>Description (optional)</span>
        <textarea
          {...fieldProps("description")}
          dir="auto"
          disabled={disabled}
          id={`${idPrefix}-description`}
          maxLength={10_000}
          onChange={(event) => update("description", event.currentTarget.value)}
          placeholder="Calendar context shown to people who can view event details"
          rows={3}
          value={draft.description}
        />
        <FieldError
          id={`${idPrefix}-description-error`}
          message={errors.description}
        />
      </label>
        </>
      ) : null}

      <div className="portal-calendar-field portal-calendar-field-wide">
        <span>Attendees</span>
        <EmailChipsInput
          describedBy={`${idPrefix}-attendees-hint${
            errors.attendeeEmails || errors.coHostEmails
              ? ` ${idPrefix}-attendeeEmails-error`
              : ""
          }`}
          disabled={disabled}
          id={`${idPrefix}-attendees`}
          label="Attendees"
          onChange={(attendeeEmails) => {
            const attendeeEmailSet = new Set(
              attendeeEmails.map((email) => email.trim().toLowerCase()),
            );
            onChange({
              ...draft,
              attendeeEmails,
              coHostEmails: draft.coHostEmails.filter((email) =>
                attendeeEmailSet.has(email.trim().toLowerCase()),
              ),
              optionalAttendeeEmails: draft.optionalAttendeeEmails.filter((email) =>
                attendeeEmailSet.has(email.trim().toLowerCase()),
              ),
            });
          }}
          coHostEmails={draft.coHostEmails}
          onOptionalityChange={
            draft.meetingType === "webinar"
              ? undefined
              : (email, optionality) => {
                  const normalizedEmail = email.trim().toLowerCase();
                  const remainingOptionalAttendeeEmails = draft.optionalAttendeeEmails.filter(
                    (optionalEmail) =>
                      optionalEmail.trim().toLowerCase() !== normalizedEmail,
                  );
                  onChange({
                    ...draft,
                    optionalAttendeeEmails:
                      optionality === "optional"
                        ? [...remainingOptionalAttendeeEmails, email]
                        : remainingOptionalAttendeeEmails,
                  });
                }
          }
          onRoleChange={
            draft.meetingType === "webinar"
              ? (email, role) => {
                  const normalizedEmail = email.trim().toLowerCase();
                  const remainingCoHostEmails = draft.coHostEmails.filter(
                    (coHostEmail) =>
                      coHostEmail.trim().toLowerCase() !== normalizedEmail,
                  );
                  const remainingOptionalAttendeeEmails = draft.optionalAttendeeEmails.filter(
                    (optionalEmail) =>
                      optionalEmail.trim().toLowerCase() !== normalizedEmail,
                  );
                  onChange({
                    ...draft,
                    coHostEmails:
                      role === "co-host"
                        ? [...remainingCoHostEmails, email]
                        : remainingCoHostEmails,
                    optionalAttendeeEmails:
                      role === "optional"
                        ? [...remainingOptionalAttendeeEmails, email]
                        : remainingOptionalAttendeeEmails,
                  });
                }
              : undefined
          }
          optionalEmails={draft.optionalAttendeeEmails}
          placeholder="name@company.com, guest@example.com"
          value={draft.attendeeEmails}
        />
        <AttendeeAvailabilityPanel
          directory={directory}
          draft={draft}
          editedMeetingId={editedMeetingId}
          idPrefix={idPrefix}
        />
        <CommonSlotSuggestions
          disabled={disabled}
          draft={draft}
          editedMeetingId={editedMeetingId}
          idPrefix={idPrefix}
          onChange={onChange}
        />
        <small id={`${idPrefix}-attendees-hint`}>
          {draft.meetingType === "webinar"
            ? "Assign attendee, optional attendee, or co-host roles after adding an email."
            : "Type an email and press Enter, or paste a separated list."}
        </small>
        <FieldError
          id={`${idPrefix}-attendeeEmails-error`}
          message={errors.attendeeEmails ?? errors.coHostEmails}
        />
      </div>

      {mode === "create" ? (
        <>
      <label className="portal-calendar-field">
        <span>Explicit sharing</span>
        <small>
          Share event details with colleagues without inviting them to the meeting.
        </small>
        <select
          aria-label="Explicit sharing"
          disabled={disabled}
          id={`${idPrefix}-shareUserIds`}
          multiple
          onChange={(event) =>
            update(
              "shareUserIds",
              Array.from(event.currentTarget.selectedOptions, (option) => option.value),
            )
          }
          size={Math.min(4, Math.max(2, teamMembers.length))}
          value={draft.shareUserIds}
        >
          {teamMembers.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} · {member.email}
            </option>
          ))}
        </select>
        <FieldError
          id={`${idPrefix}-shareUserIds-error`}
          message={errors.shareUserIds}
        />
      </label>
      <label className="portal-calendar-field">
        <span>Share permission</span>
        <select
          disabled={disabled}
          id={`${idPrefix}-sharePermission`}
          onChange={(event) =>
            update(
              "sharePermission",
              event.currentTarget.value as CalendarEventPermission,
            )
          }
          value={draft.sharePermission}
        >
          <option value="view">View only</option>
          <option value="edit">Can edit</option>
        </select>
      </label>
        </>
      ) : null}

      {errors.form ? (
        <div
          className="portal-calendar-form-error portal-calendar-field-wide"
          role="alert"
        >
          {errors.form}
        </div>
      ) : null}
    </div>
  );
}
