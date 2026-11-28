"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { displayLocale } from "@/lib/display-locale";
import { Temporal } from "temporal-polyfill";
import {
  addDaysToDate,
  Button,
  Checkbox,
  cn,
  DatePickerButton,
  DateTimeRangeField,
  Disclosure,
  FileDropzone,
  Input,
  joinDateTimeLocal,
  PropertyRow,
  scrollToFirstError,
  SegmentedControl,
  Select,
  SelectItem,
  splitDateTimeLocal,
  Switch,
  Textarea,
  TimePicker,
  TimeZonePicker,
  todayDateString,
  TokenInput,
} from "@openmeet/ui";
import {
  AlignLeft,
  CircleAlert,
  Clock,
  Eye,
  Globe,
  KeyRound,
  ListChecks,
  Lock,
  MapPin,
  Paperclip,
  Presentation,
  RefreshCw,
  Repeat2,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { setMeetingPasscodeAction } from "@/app/(portal)/meetings/actions";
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
import { isValidEmailToken, splitEmailTokens, uniqueEmails } from "@/lib/invite-ux";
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
        <p
          className="meeting-attendee-availability-unknown"
          title="External and guest attendees do not share free/busy information."
        >
          <strong>Availability unknown</strong> for{" "}
          {attendeeSelection.unknownEmails.join(", ")}
        </p>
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
            Find a common time
          </strong>
          <span>
            Open slots in required attendees&apos; working hours.
          </span>
        </div>
        <Button
          appearance="ghost"
          className="min-h-11 shrink-0 rounded-lg sm:min-h-0"
          disabled={
            disabled ||
            inputResult.kind !== "valid" ||
            visibleState.kind === "loading"
          }
          onClick={requestSuggestions}
          size="sm"
          startIcon={<Sparkles className="size-3.5" />}
          type="button"
          variant="secondary"
        >
          {visibleState.kind === "loading" ? "Finding times…" : "Suggest a time"}
        </Button>
      </header>

      {inputResult.kind === "invalid" ? (
        <p className="meeting-common-slots-state">{inputResult.message}</p>
      ) : visibleState.kind === "idle" ? null : visibleState.kind === "loading" ? (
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
          <Button
            appearance="outline"
            className="min-h-11 shrink-0 rounded-xl sm:min-h-0"
            disabled={disabled}
            onClick={requestSuggestions}
            size="sm"
            type="button"
            variant="secondary"
          >
            Retry
          </Button>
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

const MEETING_ATTACHMENT_ACCEPT =
  ".csv,.doc,.docx,.jpg,.jpeg,.pdf,.png,.ppt,.pptx,.txt,.webp,.xls,.xlsx";
// Same commit keys as EmailChipsInput: Enter, comma, Arabic and full-width commas.
const ATTENDEE_COMMIT_KEYS = ["Enter", ",", "،", "，"];
const NO_RECURRENCE = "none";

/**
 * The pickers emit minute precision ("YYYY-MM-DDTHH:mm"). Edit drafts carry
 * seconds and milliseconds, like the old datetime-local input with step 0.001.
 * Keep the stored value when the minute did not change, and keep its sub-minute
 * suffix when it did, as the native input did when one segment was edited.
 */
function keepWallClockPrecision(next: string, previous: string) {
  if (!previous || previous.length <= 16 || next.length !== 16) {
    return next;
  }

  return next === previous.slice(0, 16) ? previous : `${next}${previous.slice(16)}`;
}

function wallClockReferenceDate(value: string) {
  const date = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00Z`) : undefined;
}

const rowControlClass = "h-11 sm:h-9";

export function MeetingForm({
  afterTitle,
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
  /** Optional row right under the title, such as the calendar's video meeting switch. */
  afterTitle?: ReactNode;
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
  const containerRef = useRef<HTMLDivElement>(null);
  const teamMembers = useMemo(
    () => directory.filter((member) => member.id !== currentUserId),
    [currentUserId, directory],
  );
  const attendeeSuggestions = useMemo(
    () =>
      teamMembers.map((member) => ({
        description: member.email,
        label: member.name || member.email,
        value: member.email,
      })),
    [teamMembers],
  );
  const update = <Key extends keyof MeetingFormDraft>(
    key: Key,
    value: MeetingFormDraft[Key],
  ) => onChange({ ...draft, [key]: value });

  // Bring the first problem into view after a failed submit. Errors are cleared
  // on every edit, so this only runs when a validation or server error arrives.
  const errorKey = Object.keys(errors).sort().join(",");
  useEffect(() => {
    if (!errorKey) {
      return;
    }
    // Wait a frame so a More options section forced open by the error is laid out.
    const frame = requestAnimationFrame(() => {
      scrollToFirstError(containerRef.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [errorKey]);

  const isWebinar = draft.meetingType === "webinar";
  const startDate = splitDateTimeLocal(draft.start).date;
  const referenceDate = useMemo(
    () => wallClockReferenceDate(startDate),
    [startDate],
  );
  const optionalEmailSet = useMemo(
    () => new Set(draft.optionalAttendeeEmails.map((email) => email.trim().toLowerCase())),
    [draft.optionalAttendeeEmails],
  );
  const coHostEmailSet = useMemo(
    () => new Set(draft.coHostEmails.map((email) => email.trim().toLowerCase())),
    [draft.coHostEmails],
  );

  const moreOptionsSummary = [
    draft.passcodeKnown && draft.passcodeRequired ? "Passcode on" : null,
    mode === "create" && draft.visibility !== "private" ? "Visible to organization" : null,
    mode === "create" && draft.shareUserIds.length > 0
      ? `Shared with ${draft.shareUserIds.length}`
      : null,
  ].filter(Boolean).join(" · ");
  const moreOptionsNonDefault = Boolean(moreOptionsSummary)
    || (mode === "create" && draft.sharePermission !== "view");
  const moreOptionsHasError = Boolean(errors.passcode || errors.shareUserIds);
  const showMoreOptions = draft.passcodeKnown || mode === "create";

  function changeRole(email: string, role: "co-host" | "optional" | "required") {
    const normalizedEmail = email.trim().toLowerCase();
    const remainingCoHostEmails = draft.coHostEmails.filter(
      (coHostEmail) => coHostEmail.trim().toLowerCase() !== normalizedEmail,
    );
    const remainingOptionalAttendeeEmails = draft.optionalAttendeeEmails.filter(
      (optionalEmail) => optionalEmail.trim().toLowerCase() !== normalizedEmail,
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

  function changeOptionality(email: string, optionality: "optional" | "required") {
    const normalizedEmail = email.trim().toLowerCase();
    const remainingOptionalAttendeeEmails = draft.optionalAttendeeEmails.filter(
      (optionalEmail) => optionalEmail.trim().toLowerCase() !== normalizedEmail,
    );
    onChange({
      ...draft,
      optionalAttendeeEmails:
        optionality === "optional"
          ? [...remainingOptionalAttendeeEmails, email]
          : remainingOptionalAttendeeEmails,
    });
  }

  const recurrenceUntilParts = splitDateTimeLocal(draft.recurrenceUntil);
  const startParts = splitDateTimeLocal(draft.start);
  function setRecurrenceUntil(date: string, time: string) {
    // Both halves are needed for a datetime-local value. Fill the missing one
    // from the meeting start, the most likely "last occurrence" time.
    const nextDate = date || startParts.date;
    const nextTime = time || startParts.time;
    if (!nextDate || !nextTime) {
      return;
    }
    update(
      "recurrenceUntil",
      keepWallClockPrecision(joinDateTimeLocal(nextDate, nextTime), draft.recurrenceUntil),
    );
  }

  const intervalIsOne = draft.recurrenceInterval.trim() === "1";
  const intervalUnit =
    draft.recurrenceFreq === "daily"
      ? intervalIsOne ? "day" : "days"
      : draft.recurrenceFreq === "weekly"
        ? intervalIsOne ? "week" : "weeks"
        : intervalIsOne ? "month" : "months";
  // One day of slack so a start date in another time zone is never blocked.
  const minStartDate = mode === "create" ? addDaysToDate(todayDateString(), -1) : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-1" ref={containerRef}>
      <div
        className="flex flex-col gap-1 pb-2"
        data-invalid={errors.title ? "" : undefined}
      >
        <Input
          aria-describedby={errors.title ? `${idPrefix}-title-error` : undefined}
          aria-invalid={errors.title ? true : undefined}
          aria-label="Meeting title"
          appearance="headline"
          autoComplete="off"
          autoFocus
          disabled={disabled}
          id={`${idPrefix}-title`}
          maxLength={200}
          onChange={(event) => update("title", event.currentTarget.value)}
          placeholder="Meeting title"
          required
          value={draft.title}
        />
        {errors.title ? (
          <p
            className="text-sm leading-5 text-destructive"
            id={`${idPrefix}-title-error`}
            role="alert"
          >
            {errors.title}
          </p>
        ) : null}
      </div>

      {afterTitle}

      <PropertyRow
        controlId={false}
        description={
          isWebinar
            ? "Attendees join muted with cameras off. Only hosts have controls."
            : "Everyone joins with the standard meeting controls."
        }
        error={errors.meetingType}
        icon={<Presentation />}
        label="Meeting type"
      >
        {(props, meta) => (
          <SegmentedControl<MeetingType>
            aria-describedby={props["aria-describedby"]}
            aria-labelledby={meta.labelId}
            disabled={disabled}
            id={`${idPrefix}-meetingType`}
            onValueChange={(meetingType) =>
              onChange({
                ...draft,
                coHostEmails: meetingType === "webinar" ? draft.coHostEmails : [],
                meetingType,
              })
            }
            options={[
              { label: "Meeting", value: "regular" },
              { label: "Webinar", value: "webinar" },
            ]}
            value={draft.meetingType}
          />
        )}
      </PropertyRow>

      <PropertyRow
        controlId={false}
        error={errors.start ?? errors.end}
        icon={<Clock />}
        label="When"
      >
        {(props) => (
          <DateTimeRangeField
            accessory={
              mode === "create" ? (
                <Switch
                  checked={draft.allDay}
                  className="shrink-0"
                  disabled={disabled}
                  id={`${idPrefix}-allDay`}
                  label="All day"
                  labelPosition="right"
                  onCheckedChange={(allDay) => update("allDay", allDay)}
                  size="sm"
                />
              ) : undefined
            }
            allDay={mode === "create" && draft.allDay}
            describedBy={props["aria-describedby"]}
            disabled={disabled}
            endInvalid={Boolean(errors.end)}
            id={`${idPrefix}-start`}
            // Same locale as the calendar's event dialog; without it the field
            // followed the browser and switched to "Sat 28 Nov" and "16:30"
            // when the meeting toggle swapped in this form.
            locale={displayLocale(false)}
            minDate={minStartDate}
            onChange={(next) =>
              onChange({
                ...draft,
                end: keepWallClockPrecision(next.end, draft.end),
                start: keepWallClockPrecision(next.start, draft.start),
              })
            }
            startInvalid={Boolean(errors.start)}
            value={{ end: draft.end, start: draft.start }}
          />
        )}
      </PropertyRow>

      <PropertyRow
        align="center"
        controlId={`${idPrefix}-scheduledTimeZone`}
        error={errors.scheduledTimeZone}
        icon={<Globe />}
        label="Time zone"
      >
        {(props) => (
          <TimeZonePicker
            {...props}
            aria-label="Time zone"
            className="w-auto max-w-full"
            disabled={disabled}
            onChange={(value) => update("scheduledTimeZone", value)}
            referenceDate={referenceDate}
            value={draft.scheduledTimeZone}
          />
        )}
      </PropertyRow>

      <PropertyRow
        align="center"
        controlId={`${idPrefix}-recurrenceFreq`}
        error={errors.recurrenceFreq}
        icon={<Repeat2 />}
        label="Repeat"
      >
        {(props) => (
          <Select
            {...props}
            aria-label="Repeat"
            className={cn(rowControlClass, "w-auto min-w-0 text-sm")}
            disabled={disabled}
            onValueChange={(value) =>
              update(
                "recurrenceFreq",
                (value === NO_RECURRENCE ? "" : value) as CalendarRecurrenceFrequency | "",
              )
            }
            value={draft.recurrenceFreq || NO_RECURRENCE}
          >
            <SelectItem value={NO_RECURRENCE}>Does not repeat</SelectItem>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </Select>
        )}
      </PropertyRow>

      {draft.recurrenceFreq ? (
        <div className="ms-8 mb-1 flex min-w-0 flex-col gap-3 border-s-2 border-border ps-3 pt-1 pb-1">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <label htmlFor={`${idPrefix}-recurrenceInterval`}>Every</label>
            <Input
              aria-describedby={
                errors.recurrenceInterval ? `${idPrefix}-recurrenceInterval-error` : undefined
              }
              aria-invalid={errors.recurrenceInterval ? true : undefined}
              className={cn(rowControlClass, "w-14 px-1 text-center tabular-nums")}
              disabled={disabled}
              id={`${idPrefix}-recurrenceInterval`}
              inputMode="numeric"
              min={1}
              onChange={(event) => update("recurrenceInterval", event.currentTarget.value)}
              required
              type="number"
              value={draft.recurrenceInterval}
            />
            <span>{intervalUnit}</span>
          </div>
          {errors.recurrenceInterval ? (
            <p
              className="text-sm leading-5 text-destructive"
              data-invalid=""
              id={`${idPrefix}-recurrenceInterval-error`}
              role="alert"
            >
              {errors.recurrenceInterval}
            </p>
          ) : null}

          {draft.recurrenceFreq === "weekly" ? (
            <div
              aria-describedby={
                errors.recurrenceByWeekday ? `${idPrefix}-recurrenceByWeekday-error` : undefined
              }
              aria-label="Repeat on weekdays"
              className="flex flex-wrap gap-1.5"
              data-invalid={errors.recurrenceByWeekday ? "" : undefined}
              role="group"
            >
              {RECURRENCE_WEEKDAYS.map((weekday) => {
                const selected = draft.recurrenceByWeekday.includes(weekday.value);

                return (
                  <button
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex size-11 items-center justify-center rounded-full border text-xs font-medium transition-colors duration-150 outline-none select-none sm:size-9",
                      "focus-visible:ring-[3px] focus-visible:ring-foreground/10 disabled:cursor-not-allowed disabled:opacity-50",
                      selected
                        ? "border-transparent bg-primary text-primary-foreground hover:bg-(--primary-hover)"
                        : "border-border bg-card text-muted-foreground hover:bg-foreground/5 hover:text-foreground dark:bg-white/4",
                    )}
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
          {errors.recurrenceByWeekday ? (
            <p
              className="text-sm leading-5 text-destructive"
              id={`${idPrefix}-recurrenceByWeekday-error`}
              role="alert"
            >
              {errors.recurrenceByWeekday}
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span id={`${idPrefix}-recurrenceEndMode-label`}>
              Ends
            </span>
            <SegmentedControl<MeetingFormDraft["recurrenceEndMode"]>
              aria-labelledby={`${idPrefix}-recurrenceEndMode-label`}
              disabled={disabled}
              id={`${idPrefix}-recurrenceEndMode`}
              onValueChange={(recurrenceEndMode) =>
                onChange({
                  ...draft,
                  recurrenceCount:
                    recurrenceEndMode === "count" ? draft.recurrenceCount : "",
                  recurrenceEndMode,
                  recurrenceUntil:
                    recurrenceEndMode === "until" ? draft.recurrenceUntil : "",
                })
              }
              options={[
                { label: "Never", value: "never" },
                { label: "On date", value: "until" },
                { label: "After", value: "count" },
              ]}
              value={draft.recurrenceEndMode}
            />
            </div>
            {errors.recurrenceEndMode ? (
              <p className="text-sm leading-5 text-destructive" data-invalid="" role="alert">
                {errors.recurrenceEndMode}
              </p>
            ) : null}
          </div>

          {draft.recurrenceEndMode === "until" ? (
            <div
              className="flex flex-col gap-1.5"
              data-invalid={errors.recurrenceUntil ? "" : undefined}
            >
              <span className="text-xs font-medium text-muted-foreground">
                Last occurrence starts by
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <DatePickerButton
                  aria-describedby={
                    errors.recurrenceUntil ? `${idPrefix}-recurrenceUntil-error` : undefined
                  }
                  aria-invalid={errors.recurrenceUntil ? true : undefined}
                  aria-label="Last occurrence date"
                  disabled={disabled}
                  id={`${idPrefix}-recurrenceUntil`}
                  min={startParts.date || undefined}
                  onChange={(date) => setRecurrenceUntil(date, recurrenceUntilParts.time)}
                  placeholder="Pick a date"
                  value={recurrenceUntilParts.date}
                />
                <TimePicker
                  aria-describedby={
                    errors.recurrenceUntil ? `${idPrefix}-recurrenceUntil-error` : undefined
                  }
                  aria-invalid={errors.recurrenceUntil ? true : undefined}
                  aria-label="Last occurrence time"
                  disabled={disabled}
                  onChange={(time) => setRecurrenceUntil(recurrenceUntilParts.date, time)}
                  placeholder="Time"
                  value={recurrenceUntilParts.time}
                />
              </div>
              {errors.recurrenceUntil ? (
                <p
                  className="text-sm leading-5 text-destructive"
                  id={`${idPrefix}-recurrenceUntil-error`}
                  role="alert"
                >
                  {errors.recurrenceUntil}
                </p>
              ) : null}
            </div>
          ) : null}

          {draft.recurrenceEndMode === "count" ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <label htmlFor={`${idPrefix}-recurrenceCount`}>After</label>
                <Input
                  aria-describedby={
                    errors.recurrenceCount ? `${idPrefix}-recurrenceCount-error` : undefined
                  }
                  aria-invalid={errors.recurrenceCount ? true : undefined}
                  className={cn(rowControlClass, "w-16 px-1 text-center tabular-nums")}
                  disabled={disabled}
                  id={`${idPrefix}-recurrenceCount`}
                  inputMode="numeric"
                  min={1}
                  onChange={(event) => update("recurrenceCount", event.currentTarget.value)}
                  required
                  type="number"
                  value={draft.recurrenceCount}
                />
                <span>occurrences</span>
              </div>
              {errors.recurrenceCount ? (
                <p
                  className="text-sm leading-5 text-destructive"
                  id={`${idPrefix}-recurrenceCount-error`}
                  role="alert"
                >
                  {errors.recurrenceCount}
                </p>
              ) : null}
            </div>
          ) : null}

          {draft.recurrenceFreq === "monthly" ? (
            <p className="text-xs leading-4 text-muted-foreground">
              Months without the selected day are skipped.
            </p>
          ) : null}
        </div>
      ) : null}

      <PropertyRow
        controlId={`${idPrefix}-attendees`}
        description={
          isWebinar
            ? "Add an email, then choose attendee, optional or co-host."
            : "Type a name or email and press Enter, or paste a list."
        }
        error={errors.attendeeEmails ?? errors.coHostEmails}
        icon={<Users />}
        label="Attendees"
      >
        {(props) => (
          <TokenInput
            aria-describedby={props["aria-describedby"]}
            aria-label="Attendees"
            commitKeys={ATTENDEE_COMMIT_KEYS}
            disabled={disabled}
            id={props.id}
            invalid={Boolean(props["aria-invalid"])}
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
            placeholder="Add people by name or email"
            suggestions={attendeeSuggestions}
            renderAddon={(email) => {
              const normalizedEmail = email.trim().toLowerCase();
              return isWebinar ? (
                <Select
                  aria-label={`Meeting role for ${email}`}
                  className="h-6 w-auto shrink-0 gap-0.5 rounded-full border-transparent bg-transparent px-1.5 text-xs text-muted-foreground shadow-none hover:bg-foreground/6 sm:h-5 [&_svg]:size-3.5"
                  disabled={disabled}
                  onValueChange={(role) =>
                    changeRole(email, role as "co-host" | "optional" | "required")
                  }
                  size="xs"
                  value={
                    coHostEmailSet.has(normalizedEmail)
                      ? "co-host"
                      : optionalEmailSet.has(normalizedEmail)
                        ? "optional"
                        : "required"
                  }
                >
                  <SelectItem value="required">Attendee</SelectItem>
                  <SelectItem value="optional">Optional</SelectItem>
                  <SelectItem value="co-host">Co-host</SelectItem>
                </Select>
              ) : (
                <Select
                  aria-label={`Attendance role for ${email}`}
                  className="h-6 w-auto shrink-0 gap-0.5 rounded-full border-transparent bg-transparent px-1.5 text-xs text-muted-foreground shadow-none hover:bg-foreground/6 sm:h-5 [&_svg]:size-3.5"
                  disabled={disabled}
                  onValueChange={(optionality) =>
                    changeOptionality(email, optionality as "optional" | "required")
                  }
                  size="xs"
                  value={optionalEmailSet.has(normalizedEmail) ? "optional" : "required"}
                >
                  <SelectItem value="required">Required</SelectItem>
                  <SelectItem value="optional">Optional</SelectItem>
                </Select>
              );
            }}
            split={splitEmailTokens}
            validate={isValidEmailToken}
            value={draft.attendeeEmails}
          />
        )}
      </PropertyRow>

      <div className="meeting-attendee-insights ms-8 mb-1">
        {draft.attendeeEmails.length > 0 ? (
          <AttendeeAvailabilityPanel
            directory={directory}
            draft={draft}
            editedMeetingId={editedMeetingId}
            idPrefix={idPrefix}
          />
        ) : null}
        <CommonSlotSuggestions
          disabled={disabled}
          draft={draft}
          editedMeetingId={editedMeetingId}
          idPrefix={idPrefix}
          onChange={onChange}
        />
      </div>

      {mode === "create" ? (
        <PropertyRow
          align="center"
          controlId={`${idPrefix}-location`}
          error={errors.location}
          icon={<MapPin />}
          label="Location"
        >
          {(props) => (
            <Input
              {...props}
              appearance="ghost"
              className={rowControlClass}
              disabled={disabled}
              maxLength={500}
              onChange={(event) => update("location", event.currentTarget.value)}
              placeholder="Add a room or link"
              value={draft.location}
            />
          )}
        </PropertyRow>
      ) : null}

      <PropertyRow
        controlId={`${idPrefix}-agenda`}
        error={errors.agenda}
        icon={<ListChecks />}
        label="Agenda"
      >
        {(props) => (
          <Textarea
            {...props}
            appearance="ghost"
            dir="auto"
            disabled={disabled}
            maxLength={MEETING_AGENDA_MAX_LENGTH}
            onChange={(event) => update("agenda", event.currentTarget.value)}
            placeholder="Add an agenda: topics, goals, prep"
            value={draft.agenda}
          />
        )}
      </PropertyRow>

      {mode === "create" ? (
        <PropertyRow
          controlId={`${idPrefix}-description`}
          error={errors.description}
          icon={<AlignLeft />}
          label="Description"
        >
          {(props) => (
            <Textarea
              {...props}
              appearance="ghost"
              dir="auto"
              disabled={disabled}
              maxLength={10_000}
              onChange={(event) => update("description", event.currentTarget.value)}
              placeholder="Add a description"
              value={draft.description}
            />
          )}
        </PropertyRow>
      ) : null}

      <PropertyRow
        controlId={`${idPrefix}-attachments`}
        icon={<Paperclip />}
        label="Attachments"
      >
        {(props) => (
          <FileDropzone
            accept={MEETING_ATTACHMENT_ACCEPT}
            aria-label="Attachments"
            disabled={disabled}
            files={draft.attachmentFiles}
            hint="PDF, Office, text, CSV, PNG, JPEG or WebP. Up to 25 MB each."
            id={props.id}
            onFilesChange={(files) => update("attachmentFiles", files)}
            title="Add files"
          />
        )}
      </PropertyRow>

      {showMoreOptions ? (
        <Disclosure
          className="mt-2 border-t border-border/60 pt-2"
          forceOpen={moreOptionsHasError || moreOptionsNonDefault}
          summary={moreOptionsSummary || undefined}
          title="More options"
        >
          {draft.passcodeKnown ? (
            <PropertyRow
              controlId={false}
              error={errors.passcode}
              icon={<KeyRound />}
              label="Passcode"
            >
              {(rowProps) => (
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex min-h-11 items-center justify-between gap-3 sm:min-h-9">
                  <div className="flex min-w-0 flex-col gap-0.5 ps-3">
                    <span
                      className="text-sm font-medium text-foreground"
                      id={`${idPrefix}-passcodeRequired-label`}
                    >
                      Require a passcode
                    </span>
                    <span
                      className="text-xs leading-4 text-muted-foreground"
                      id={`${idPrefix}-passcodeRequired-hint`}
                    >
                      {draft.passcodeRequired
                        ? "Included in the invitation email and calendar file."
                        : "Anyone with the link can join."}
                    </span>
                  </div>
                  <Switch
                    aria-describedby={`${idPrefix}-passcodeRequired-hint`}
                    aria-labelledby={`${idPrefix}-passcodeRequired-label`}
                    checked={draft.passcodeRequired}
                    disabled={disabled}
                    id={`${idPrefix}-passcodeRequired`}
                    onCheckedChange={(passcodeRequired) =>
                      onChange({
                        ...draft,
                        passcode:
                          passcodeRequired && !draft.passcode.trim()
                            ? generateMeetingPasscode()
                            : draft.passcode,
                        passcodeRequired,
                      })
                    }
                    size="sm"
                  />
                </div>
                {draft.passcodeRequired ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      aria-describedby={[`${idPrefix}-passcode-hint`, rowProps["aria-describedby"]]
                        .filter(Boolean)
                        .join(" ")}
                      aria-invalid={errors.passcode ? true : undefined}
                      aria-label="Passcode"
                      autoComplete="off"
                      className={cn(rowControlClass, "w-40 font-mono tracking-wider")}
                      disabled={disabled}
                      id={`${idPrefix}-passcode`}
                      inputMode="numeric"
                      maxLength={32}
                      onChange={(event) => update("passcode", event.currentTarget.value)}
                      placeholder="774213"
                      value={draft.passcode}
                    />
                    <Button
                      appearance="ghost"
                      className="min-h-11 sm:min-h-0"
                      disabled={disabled}
                      onClick={() => update("passcode", generateMeetingPasscode())}
                      size="sm"
                      startIcon={<RefreshCw className="size-3.5" />}
                      type="button"
                      variant="secondary"
                    >
                      Generate new
                    </Button>
                    <span
                      className="w-full text-xs leading-4 text-muted-foreground"
                      id={`${idPrefix}-passcode-hint`}
                    >
                      4 to 32 letters or numbers.
                    </span>
                  </div>
                ) : null}
              </div>
              )}
            </PropertyRow>
          ) : null}

          {mode === "create" ? (
            <>
              <PropertyRow
                align="center"
                controlId={`${idPrefix}-visibility`}
                icon={<Eye />}
                label="Visibility"
              >
                {(props) => (
                  <Select
                    {...props}
                    aria-label="Visibility"
                    className={cn(rowControlClass, "w-auto min-w-0 max-w-full text-sm")}
                    disabled={disabled}
                    onValueChange={(value) =>
                      update("visibility", value as CalendarEventVisibility)
                    }
                    value={draft.visibility}
                  >
                    <SelectItem value="private">Private: owner, attendees and shares</SelectItem>
                    <SelectItem value="org_busy">Organization: show busy time</SelectItem>
                    <SelectItem value="org_details">Organization: show details</SelectItem>
                  </Select>
                )}
              </PropertyRow>

              {/* Explicit sharing needs colleagues to pick; with none the rows add nothing. */}
              {teamMembers.length > 0 ? (
                <>
              <PropertyRow
                controlId={false}
                description="Share event details without inviting them to the meeting."
                error={errors.shareUserIds}
                icon={<Share2 />}
                label="Share with colleagues"
                labelVisible
              >
                {(_props, meta) => (
                    <div
                      aria-labelledby={meta.labelId}
                      className="flex max-h-48 flex-col overflow-y-auto rounded-xl border border-border bg-card p-1 dark:bg-white/4"
                      id={`${idPrefix}-shareUserIds`}
                      role="group"
                    >
                      {teamMembers.map((member) => {
                        const checked = draft.shareUserIds.includes(member.id);
                        return (
                          <label
                            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm hover:bg-foreground/4 sm:min-h-9"
                            key={member.id}
                          >
                            <Checkbox
                              checked={checked}
                              disabled={disabled}
                              onCheckedChange={(next) => {
                                const selected = new Set(draft.shareUserIds);
                                if (next) selected.add(member.id);
                                else selected.delete(member.id);
                                // Same order a native multi-select reports: directory order.
                                update(
                                  "shareUserIds",
                                  teamMembers
                                    .filter((candidate) => selected.has(candidate.id))
                                    .map((candidate) => candidate.id),
                                );
                              }}
                            />
                            <span className="flex min-w-0 flex-1 items-baseline gap-2">
                              <span className="truncate font-medium text-foreground">
                                {member.name}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {member.email}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                )}
              </PropertyRow>

              <PropertyRow
                align="center"
                controlId={false}
                icon={<Lock />}
                label="Share permission"
              >
                {(_props, meta) => (
                  <SegmentedControl<CalendarEventPermission>
                    aria-labelledby={meta.labelId}
                    disabled={disabled}
                    id={`${idPrefix}-sharePermission`}
                    onValueChange={(value) => update("sharePermission", value)}
                    options={[
                      { label: "View only", value: "view" },
                      { label: "Can edit", value: "edit" },
                    ]}
                    value={draft.sharePermission}
                  />
                )}
              </PropertyRow>
                </>
              ) : null}
            </>
          ) : null}
        </Disclosure>
      ) : null}

      {errors.form ? (
        <div
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm leading-5 text-destructive"
          data-invalid=""
          role="alert"
          tabIndex={-1}
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{errors.form}</span>
        </div>
      ) : null}
    </div>
  );
}
