// Mock API for meetings, calendar, notes, action items, recordings and
// webinars, plus the server actions those pages call. Shapes follow the
// route handlers in apps/web/app/api/{meetings,calendar,recordings,search}
// and the "use server" modules listed at the bottom.

import { CalendarError } from "@/lib/calendar/errors";
import {
  parseCalendarMutationTarget,
  parseCalendarRsvpStatus,
  parseCalendarWindow,
  parseCreateCalendarEventInput,
  parseUpdateCalendarEventInput,
} from "@/lib/calendar/validation";
import type { MeetingAiCitation, MeetingAiEvent } from "@/lib/meeting-ai/protocol";
import { db, newId } from "../db";
import { httpError, route, sleep } from "../http";
import { serverAction, formValue } from "../actions";
import { notAvailable } from "../not-available";
import { asset } from "../install";
import { personById, viewer } from "../people";
import { navigate, refreshPage } from "../../router";
import { MINUTE } from "../story";
import { call } from "../services";
import { spaces, type DemoAttachment } from "../spaces/state";
import {
  CHECK_IN_SCRIPT,
  createMeeting,
  getMeeting,
  meetingsSlice,
  visitorTimeZone,
  type DemoCalendarEvent,
  type DemoMeeting,
  type DemoSegment,
} from "./meetings-data";
import {
  calendarFeed,
  directory,
  freeBusy,
  meetingActionItems,
  searchMeetings,
  serializeActionItem,
} from "./meetings-shapes";

/* ---------------------------------------------------------------- helpers */

function requireMeeting(id: string) {
  const meeting = getMeeting(id);
  if (!meeting) httpError(404, { error: "Meeting not found" });
  return meeting;
}

function calendarCall<T>(fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof CalendarError) httpError(error.status, { code: error.code, error: error.message });
    throw error;
  }
}

function syncInvites(meeting: DemoMeeting, emails: string[], optional: string[] = [], coHosts: string[] = []) {
  const wanted = new Map<string, "optional" | "required">();
  for (const email of emails) wanted.set(email.toLowerCase(), "required");
  for (const email of optional) wanted.set(email.toLowerCase(), "optional");
  wanted.delete(viewer.email);
  const coHostSet = new Set(coHosts.map((email) => email.toLowerCase()));
  meeting.invites = meeting.invites.filter((invite) => wanted.has(invite.email));
  for (const [email, optionality] of wanted) {
    const existing = meeting.invites.find((invite) => invite.email === email);
    if (existing) {
      existing.optionality = optionality;
      existing.isCoHost = coHostSet.has(email);
      continue;
    }
    meeting.invites.push({
      email,
      id: newId("inv"),
      isCoHost: coHostSet.has(email),
      name: personById(email)?.name ?? null,
      optionality,
      respondedAt: null,
      rsvpStatus: null,
      status: "sent",
    });
  }
  meeting.invites.sort((left, right) => left.email.localeCompare(right.email));
}

function calendarAttendeesFor(meeting: DemoMeeting) {
  return [
    { email: viewer.email, optionality: "required" as const, respondedAt: meeting.createdAt, rsvpStatus: "accepted" as const, userId: viewer.id },
    ...meeting.invites.map((invite) => ({
      email: invite.email,
      optionality: invite.optionality,
      respondedAt: invite.respondedAt,
      rsvpStatus: invite.rsvpStatus,
      userId: personById(invite.email)?.id ?? null,
    })),
  ];
}

function serializeMeeting(meeting: DemoMeeting) {
  return {
    agenda: meeting.agenda,
    cancelledAt: meeting.cancelledAt ? new Date(meeting.cancelledAt).toISOString() : null,
    createdAt: new Date(meeting.createdAt).toISOString(),
    durationMinutes: meeting.durationMinutes,
    id: meeting.id,
    invites: meeting.invites.map((invite) => ({
      email: invite.email,
      id: invite.id,
      isCoHost: invite.isCoHost,
      name: invite.name,
      optionality: invite.optionality,
      respondedAt: invite.respondedAt ? new Date(invite.respondedAt).toISOString() : null,
      rsvpStatus: invite.rsvpStatus,
      status: invite.status,
    })),
    meetingType: meeting.meetingType,
    scheduledAt: meeting.scheduledAt ? new Date(meeting.scheduledAt).toISOString() : null,
    scheduledTimeZone: meeting.scheduledTimeZone,
    slug: meeting.slug,
    title: meeting.title,
    version: meeting.editVersion,
  };
}

function cancelMeeting(meeting: DemoMeeting) {
  meeting.cancelledAt = Date.now();
  meeting.editVersion += 1;
  meetingsSlice().calendarEvents = meetingsSlice().calendarEvents.filter((event) => event.meetingId !== meeting.id);
}

/* -------------------------------------------------------------- calendar */

route("GET", "/api/calendar/events", ({ query }) =>
  calendarCall(() => ({ events: calendarFeed(parseCalendarWindow(query.get("start"), query.get("end"))) })),
);

route("POST", "/api/calendar/events", ({ body }) => {
  const input = calendarCall(() => parseCreateCalendarEventInput(body));
  const eventId = newId("evt");
  let meeting: DemoMeeting | null = null;
  if (input.makeMeeting) {
    meeting = createMeeting({
      agenda: input.agenda ?? input.description,
      durationMinutes: Math.max(1, Math.round((input.endsAt.getTime() - input.startsAt.getTime()) / MINUTE)),
      invitees: [
        ...input.attendeeEmails.map((email) => ({ email, isCoHost: input.coHostEmails.includes(email) })),
        ...input.optionalAttendeeEmails.map((email) => ({ email, optionality: "optional" as const })),
      ],
      meetingType: input.meetingType,
      scheduledAt: input.startsAt.getTime(),
      scheduledTimeZone: input.scheduledTimeZone,
      title: input.title,
    });
    meeting.calendarEventId = eventId;
  }
  const attendeeEmails = [...new Set([...input.attendeeEmails, ...input.optionalAttendeeEmails].map((email) => email.toLowerCase()))];
  const event: DemoCalendarEvent = {
    acl: input.shares.map((share) => ({ permission: share.permission, userId: share.userId })),
    allDay: input.allDay,
    attendees: [
      { email: viewer.email, optionality: "required", respondedAt: Date.now(), rsvpStatus: "accepted", userId: viewer.id },
      ...attendeeEmails
        .filter((email) => email !== viewer.email)
        .map((email) => ({
          email,
          optionality: input.optionalAttendeeEmails.includes(email) ? ("optional" as const) : ("required" as const),
          respondedAt: null,
          rsvpStatus: null,
          userId: personById(email)?.id ?? null,
        })),
    ],
    cancelledAt: null,
    description: input.description,
    endsAt: input.endsAt.getTime(),
    exceptions: [],
    id: eventId,
    location: input.location,
    meetingId: meeting?.id ?? null,
    ownerId: viewer.id,
    recurrenceByWeekday: input.recurrenceByWeekday,
    recurrenceCount: input.recurrenceCount,
    recurrenceFreq: input.recurrenceFreq,
    recurrenceInterval: input.recurrenceInterval,
    recurrenceUntil: input.recurrenceUntil?.getTime() ?? null,
    scheduledTimeZone: input.scheduledTimeZone,
    startsAt: input.startsAt.getTime(),
    title: input.title,
    visibility: input.visibility,
  };
  meetingsSlice().calendarEvents.push(event);
  db.commit();
  return new Response(
    JSON.stringify({
      event: {
        eventId,
        meetingId: meeting?.id ?? null,
        meetingPath: meeting ? `/m/${meeting.slug}` : null,
        meetingSlug: meeting?.slug ?? null,
      },
    }),
    { headers: { "Content-Type": "application/json" }, status: 201 },
  );
});

function requireEvent(id: string) {
  const event = meetingsSlice().calendarEvents.find((entry) => entry.id === id && !entry.cancelledAt);
  if (!event) httpError(404, { error: "Calendar event not found." });
  return event;
}

route("PATCH", "/api/calendar/events/:id", ({ body, params }) => {
  const event = requireEvent(params.id);
  if (event.ownerId !== viewer.id && !event.acl.some((entry) => entry.userId === viewer.id && entry.permission === "edit")) {
    httpError(403, { error: "You do not have access to this event." });
  }
  const input = calendarCall(() => parseUpdateCalendarEventInput(body));
  const record = (body ?? {}) as Record<string, unknown>;
  const target = calendarCall(() => parseCalendarMutationTarget(record.scope ?? "series", record.recurrenceInstanceDate ?? null));
  const meeting = event.meetingId ? getMeeting(event.meetingId) : null;

  if (target.scope === "occurrence" && event.recurrenceFreq && target.recurrenceInstanceDate) {
    const instance = target.recurrenceInstanceDate.getTime();
    const duration = event.endsAt - event.startsAt;
    let exception = event.exceptions.find((entry) => entry.recurrenceInstanceDate === instance);
    if (!exception) {
      exception = {
        allDay: event.allDay,
        cancelledAt: null,
        description: event.description,
        endsAt: instance + duration,
        id: newId("exc"),
        location: event.location,
        recurrenceInstanceDate: instance,
        startsAt: instance,
        title: event.title,
      };
      event.exceptions.push(exception);
    }
    if (input.title !== undefined) exception.title = input.title;
    if (input.description !== undefined) exception.description = input.description;
    if (input.location !== undefined) exception.location = input.location;
    if (input.allDay !== undefined) exception.allDay = input.allDay;
    if (input.startsAt) exception.startsAt = input.startsAt.getTime();
    if (input.endsAt) exception.endsAt = input.endsAt.getTime();
    db.commit();
    return { event: { eventId: event.id, exceptionId: exception.id, meetingId: event.meetingId, scope: "occurrence" } };
  }

  if (input.title !== undefined) event.title = input.title;
  if (input.description !== undefined) event.description = input.description;
  if (input.location !== undefined) event.location = input.location;
  if (input.allDay !== undefined) event.allDay = input.allDay;
  if (input.visibility !== undefined) event.visibility = input.visibility;
  if (input.scheduledTimeZone !== undefined) event.scheduledTimeZone = input.scheduledTimeZone;
  if (input.startsAt) event.startsAt = input.startsAt.getTime();
  if (input.endsAt) event.endsAt = input.endsAt.getTime();
  if (input.recurrenceFreq !== undefined) event.recurrenceFreq = input.recurrenceFreq;
  if (input.recurrenceByWeekday !== undefined) event.recurrenceByWeekday = input.recurrenceByWeekday;
  if (input.recurrenceInterval !== undefined) event.recurrenceInterval = input.recurrenceInterval;
  if (input.recurrenceCount !== undefined) event.recurrenceCount = input.recurrenceCount;
  if (input.recurrenceUntil !== undefined) event.recurrenceUntil = input.recurrenceUntil?.getTime() ?? null;
  if (meeting) {
    meeting.title = event.title;
    meeting.scheduledAt = event.startsAt;
    meeting.durationMinutes = Math.max(1, Math.round((event.endsAt - event.startsAt) / MINUTE));
    if (input.description !== undefined) meeting.agenda = input.description;
    meeting.editVersion += 1;
  }
  db.commit();
  return { event: { eventId: event.id, meetingId: event.meetingId, scope: "series" } };
});

route("DELETE", "/api/calendar/events/:id", ({ body, params, query }) => {
  const event = requireEvent(params.id);
  const record = (body ?? {}) as Record<string, unknown>;
  const target = calendarCall(() =>
    parseCalendarMutationTarget(
      query.get("scope") ?? record.scope ?? "series",
      query.get("recurrenceInstanceDate") ?? record.recurrenceInstanceDate ?? null,
    ),
  );
  const meeting = event.meetingId ? getMeeting(event.meetingId) : null;
  if (meeting && meeting.organizerId !== viewer.id) httpError(403, { error: "Only the meeting organizer can delete this event." });
  if (target.scope === "occurrence" && target.recurrenceInstanceDate) {
    const instance = target.recurrenceInstanceDate.getTime();
    const existing = event.exceptions.find((entry) => entry.recurrenceInstanceDate === instance);
    if (existing) existing.cancelledAt = Date.now();
    else
      event.exceptions.push({
        allDay: event.allDay,
        cancelledAt: Date.now(),
        description: event.description,
        endsAt: instance + (event.endsAt - event.startsAt),
        id: newId("exc"),
        location: event.location,
        recurrenceInstanceDate: instance,
        startsAt: instance,
        title: event.title,
      });
    db.commit();
    return { event: { eventId: event.id, meetingCancelled: false, recurrenceInstanceDate: new Date(instance).toISOString(), scope: "occurrence" } };
  }
  event.cancelledAt = Date.now();
  let meetingCancelled = false;
  if (meeting && !meeting.cancelledAt && meeting.scheduledAt && meeting.scheduledAt > Date.now()) {
    cancelMeeting(meeting);
    meetingCancelled = true;
  }
  db.commit();
  return { event: { eventId: event.id, meetingCancelled, scope: "series" } };
});

function setViewerRsvp(meeting: DemoMeeting | null, event: DemoCalendarEvent | null, status: "accepted" | "declined" | "tentative") {
  const now = Date.now();
  const invite = meeting?.invites.find((entry) => entry.email === viewer.email);
  if (invite) {
    invite.rsvpStatus = status;
    invite.respondedAt = now;
  }
  const linkedEvent = event ?? (meeting ? meetingsSlice().calendarEvents.find((entry) => entry.meetingId === meeting.id) : null);
  const attendee = linkedEvent?.attendees.find((entry) => entry.email === viewer.email);
  if (attendee) {
    attendee.rsvpStatus = status;
    attendee.respondedAt = now;
  }
  return now;
}

route("PATCH", "/api/calendar/events/:id/rsvp", ({ body, params }) => {
  const event = requireEvent(params.id);
  const status = calendarCall(() => parseCalendarRsvpStatus(body));
  const meeting = event.meetingId ? getMeeting(event.meetingId) : null;
  setViewerRsvp(meeting, event, status);
  db.commit();
  return { event: { eventId: event.id, meetingSlug: meeting?.slug ?? null, rsvpStatus: status } };
});

route("GET", "/api/calendar/free-busy", ({ query }) => {
  const window = calendarCall(() => parseCalendarWindow(query.get("start"), query.get("end")));
  const userIds = [...query.getAll("userId"), ...(query.get("userIds")?.split(",") ?? [])].filter(Boolean);
  return {
    end: window.end.toISOString(),
    start: window.start.toISOString(),
    users: freeBusy(userIds, window, query.get("excludeMeetingId") ?? undefined),
  };
});

/** Suggests the next few working-hour slots where everyone required is free. */
route("POST", "/api/calendar/common-slots", ({ body }) => {
  const input = (body ?? {}) as { attendeeEmails?: string[]; durationMinutes?: number; excludeMeetingId?: string; optionalAttendeeEmails?: string[]; scheduledTimeZone?: string };
  const duration = Math.max(15, Math.min(8 * 60, Number(input.durationMinutes) || 30));
  const emails = [...(input.attendeeEmails ?? [])].map((email) => email.toLowerCase());
  const known = emails.map((email) => personById(email)).filter((person): person is NonNullable<typeof person> => Boolean(person));
  const unknownAttendeeEmails = emails.filter((email) => !personById(email));
  const ids = [viewer.id, ...known.map((person) => person.id)];
  const start = new Date();
  start.setMinutes(start.getMinutes() < 30 ? 30 : 60, 0, 0);
  const horizon = new Date(start.getTime() + 7 * 24 * 60 * MINUTE);
  const busy = freeBusy(ids, { end: horizon, start }, input.excludeMeetingId).flatMap((entry) =>
    entry.busy.map((block) => [new Date(block.start).getTime(), new Date(block.end).getTime()] as const),
  );
  const suggestions: { durationMinutes: number; end: string; explanation: string; scheduledTimeZone: string; start: string }[] = [];
  for (let cursor = start.getTime(); cursor < horizon.getTime() && suggestions.length < 5; cursor += 30 * MINUTE) {
    const date = new Date(cursor);
    const day = date.getDay();
    const minutes = date.getHours() * 60 + date.getMinutes();
    if (day === 0 || day === 6 || minutes < 9 * 60 || minutes + duration > 17 * 60) continue;
    const end = cursor + duration * MINUTE;
    if (busy.some(([from, to]) => from < end && to > cursor)) continue;
    suggestions.push({
      durationMinutes: duration,
      end: new Date(end).toISOString(),
      explanation: known.length
        ? `Everyone is free, inside working hours for ${known.map((person) => person.name.split(" ")[0]).join(", ")} and you.`
        : "You are free, inside your working hours.",
      scheduledTimeZone: input.scheduledTimeZone || visitorTimeZone(),
      start: date.toISOString(),
    });
    cursor += 90 * MINUTE;
  }
  return { horizonEnd: horizon.toISOString(), suggestions, unknownAttendeeEmails };
});

/* -------------------------------------------------------------- meetings */

function participantEmails(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,;\n]+/) : [];
  return list
    .map((entry) => String(entry).trim())
    .filter(Boolean)
    .map((entry) => (entry.match(/<([^<>]+)>$/)?.[1] ?? entry).trim().toLowerCase());
}

route("POST", "/api/meetings", ({ body }) => {
  const record = (body ?? {}) as Record<string, unknown>;
  const scheduledAt = typeof record.scheduledAt === "string" && record.scheduledAt ? new Date(record.scheduledAt).getTime() : null;
  const coHosts = participantEmails(record.coHostParticipantEmails);
  const optional = participantEmails(record.optionalParticipantEmails);
  const meeting = createMeeting({
    agenda: typeof record.agenda === "string" ? record.agenda : null,
    durationMinutes: Number(record.durationMinutes) || 30,
    invitees: [
      ...participantEmails(record.participants).map((email) => ({ email, isCoHost: coHosts.includes(email) })),
      ...optional.map((email) => ({ email, optionality: "optional" as const })),
      ...coHosts.map((email) => ({ email, isCoHost: true })),
    ].filter((entry, index, all) => all.findIndex((other) => other.email === entry.email) === index),
    meetingType: record.meetingType === "webinar" ? "webinar" : "regular",
    scheduledAt,
    scheduledTimeZone: typeof record.scheduledTimeZone === "string" ? record.scheduledTimeZone : null,
    title: (typeof record.title === "string" && record.title.trim()) || "Instant meeting",
  });
  db.commit();
  return new Response(JSON.stringify({ meeting: serializeMeeting(meeting) }), {
    headers: { "Content-Type": "application/json" },
    status: 201,
  });
});

route("PATCH", "/api/meetings/:id", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  if (meeting.organizerId !== viewer.id) httpError(403, { error: "Only the organizer can edit this meeting." });
  if (meeting.cancelledAt) httpError(409, { error: "Cancelled meetings cannot be edited." });
  const record = (body ?? {}) as Record<string, unknown>;
  if (typeof record.expectedVersion === "number" && record.expectedVersion !== meeting.editVersion) {
    httpError(409, { currentVersion: meeting.editVersion, error: "This meeting changed since you opened it. Refresh and try again." });
  }
  if (typeof record.title === "string" && record.title.trim()) meeting.title = record.title.trim();
  if ("agenda" in record) meeting.agenda = typeof record.agenda === "string" && record.agenda.trim() ? record.agenda : null;
  if (typeof record.durationMinutes === "number") meeting.durationMinutes = record.durationMinutes;
  if (typeof record.scheduledAt === "string") meeting.scheduledAt = new Date(record.scheduledAt).getTime();
  if (typeof record.scheduledTimeZone === "string") meeting.scheduledTimeZone = record.scheduledTimeZone;
  if (record.meetingType === "webinar" || record.meetingType === "regular") meeting.meetingType = record.meetingType;
  if (Array.isArray(record.inviteeEmails)) {
    syncInvites(
      meeting,
      participantEmails(record.inviteeEmails),
      participantEmails(record.optionalInviteeEmails),
      participantEmails(record.coHostInviteeEmails),
    );
  }
  meeting.editVersion += 1;
  const event = meetingsSlice().calendarEvents.find((entry) => entry.meetingId === meeting.id);
  if (event && meeting.scheduledAt) {
    event.title = meeting.title;
    event.description = meeting.agenda;
    event.startsAt = meeting.scheduledAt;
    event.endsAt = meeting.scheduledAt + meeting.durationMinutes * MINUTE;
    event.attendees = calendarAttendeesFor(meeting).map((attendee) => {
      const previous = event.attendees.find((entry) => entry.email === attendee.email);
      return previous ? { ...attendee, respondedAt: previous.respondedAt, rsvpStatus: previous.rsvpStatus } : attendee;
    });
  }
  db.commit();
  return { meeting: serializeMeeting(meeting), noOp: false };
});

route("PATCH", "/api/meetings/:id/rsvp", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  const status = ((body ?? {}) as { rsvpStatus?: string }).rsvpStatus;
  if (status !== "accepted" && status !== "declined" && status !== "tentative") httpError(400, { error: "Choose accept, tentative or decline." });
  if (!meeting.invites.some((invite) => invite.email === viewer.email)) httpError(404, { error: "Invite not found." });
  const respondedAt = setViewerRsvp(meeting, null, status);
  db.commit();
  return { respondedAt: new Date(respondedAt).toISOString(), rsvpStatus: status };
});

/* ---------------------------------------------------------- AI notes state */

function notesState(meeting: DemoMeeting) {
  const notes = meeting.notes;
  return {
    enhancedNotes: notes
      ? {
          actionItems: notes.actionItems,
          contentMd: notes.contentMd,
          editedAt: notes.editedAt ? new Date(notes.editedAt).toISOString() : null,
          editedByName: notes.editedByName,
          error: notes.error,
          provider: notes.provider,
          status: notes.status,
          summaryMd: notes.summaryMd,
          template: notes.template,
          updatedAt: new Date(notes.updatedAt).toISOString(),
          version: notes.version,
        }
      : null,
    notesTemplate: meeting.notesTemplate,
    preferredLanguage: "en",
    transcript: meeting.transcript
      ? {
          createdAt: new Date(meeting.transcript.createdAt).toISOString(),
          provider: "openmeet-live",
          text: meeting.transcript.text,
        }
      : null,
  };
}

route("GET", "/api/meetings/:id/process", ({ params }) => notesState(requireMeeting(params.id)));

/** Regenerate: the notes go to "processing" for a few seconds, then come back. */
route("POST", "/api/meetings/:id/process", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  if (!meeting.transcript) httpError(400, { error: "There is no transcript or recording to write notes from yet." });
  const template = ((body ?? {}) as { template?: string }).template;
  if (template) meeting.notesTemplate = template;
  const notes = meeting.notes;
  if (!notes) httpError(400, { error: "There is no transcript or recording to write notes from yet." });
  notes.status = "running";
  notes.version += 1;
  notes.updatedAt = Date.now();
  db.commit();
  const meetingId = meeting.id;
  setTimeout(() => {
    const current = getMeeting(meetingId);
    if (!current?.notes || current.notes.status !== "running") return;
    current.notes.status = "done";
    current.notes.template = current.notesTemplate;
    current.notes.version += 1;
    current.notes.updatedAt = Date.now();
    current.notes.editedAt = null;
    current.notes.editedByName = null;
    db.commit();
    refreshPage();
  }, 3500);
  return new Response(JSON.stringify(notesState(meeting)), { headers: { "Content-Type": "application/json" }, status: 202 });
});

route("PATCH", "/api/meetings/:id/process", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  const template = ((body ?? {}) as { template?: string }).template;
  if (!template) httpError(400, { error: "Notes template is required." });
  meeting.notesTemplate = template;
  db.commit();
  return notesState(meeting);
});

/* ------------------------------------------------------------ Meeting AI */

const STEP_DELAY = 420;

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** English text for a transcript line (Arabic lines carry their translation). */
function englishOf(meeting: DemoMeeting, segment: DemoSegment, index: number) {
  if (segment.language === "en") return segment.text;
  const scripted = meeting.id === "mtg-launch-check-in" ? CHECK_IN_SCRIPT.find((line) => line.text === segment.text)?.translation : null;
  return scripted ?? TRANSLATIONS[segment.text] ?? `(Arabic, line ${index + 1})`;
}

const TRANSLATIONS: Record<string, string> = {
  "مشكلة المزامنة مع التقويم ما زالت موجودة عند الحسابات الكبيرة، لكن عندنا إصلاح في المراجعة الآن.":
    "Calendar sync is still a problem for large accounts, but we have a fix in review now.",
  "على بيئة الاختبار نزل الزمن من أربع ثوانٍ إلى تسعمئة جزء من الثانية تقريباً.":
    "On staging the time dropped from four seconds to about nine hundred milliseconds.",
};

function section(contentMd: string, heading: string) {
  const match = contentMd.split(/^#### /m).find((block) => block.toLowerCase().startsWith(heading.toLowerCase()));
  if (!match) return [];
  return match
    .split("\n")
    .slice(1)
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter(Boolean);
}

const STOP = new Set("the a an and or to of in on for is it we i at be by with that this from as are was will our".split(" "));

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

/** Transcript lines that best support a sentence, by shared words. */
function supporting(meeting: DemoMeeting, sentence: string, limit = 2) {
  const segments = meeting.transcript?.segments ?? [];
  const target = new Set(words(sentence));
  return segments
    .map((segment, position) => {
      const english = englishOf(meeting, segment, position);
      const score = words(english).filter((word) => target.has(word)).length;
      return { index: position + 1, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map((entry) => entry.index)
    .sort((left, right) => left - right);
}

function cite(meeting: DemoMeeting, sentence: string, used: Set<number>) {
  const indexes = supporting(meeting, sentence);
  indexes.forEach((index) => used.add(index));
  return indexes.length ? ` ${indexes.map((index) => `[S${index}]`).join("")}` : "";
}

/** A canned but grounded answer: built from the meeting's own notes and transcript. */
export function answerMeetingQuestion(meeting: DemoMeeting, prompt: string) {
  const question = prompt.toLowerCase();
  const notes = meeting.notes;
  const used = new Set<number>();
  let text: string;

  if (!notes && !meeting.transcript) {
    text = meeting.live
      ? "The call is still going, so there are no notes yet. Ask me again after it ends, or open the live captions to follow along."
      : `There is no transcript or notes for ${meeting.title} yet. Once the meeting has run with captions on, I can answer from what was said.`;
    return { citations: [] as MeetingAiCitation[], text };
  }

  const contentMd = notes?.contentMd ?? "";
  if (/decid|decision|agree/.test(question)) {
    const decisions = section(contentMd, "Decisions");
    text = decisions.length
      ? `The team made ${decisions.length === 1 ? "one decision" : `${decisions.length} decisions`}:\n\n${decisions.map((line) => `- ${line}${cite(meeting, line, used)}`).join("\n")}`
      : "No decisions were recorded in this meeting.";
  } else if (/action|todo|to-do|follow|owner|who (is|will)|assigned|next step/.test(question)) {
    const items = notes?.actionItems ?? [];
    text = items.length
      ? `There ${items.length === 1 ? "is one action item" : `are ${items.length} action items`}:\n\n${items
          .map((item) => `- **${item.owner ?? "Unassigned"}**: ${item.item}${item.due ? ` (due ${item.due})` : ""}${cite(meeting, item.item, used)}`)
          .join("\n")}`
      : "No action items came out of this meeting.";
  } else if (/risk|concern|block|worr|open question/.test(question)) {
    const risks = section(contentMd, "Risks");
    text = risks.length
      ? `Two things could still go wrong:\n\n${risks.map((line) => `- ${line}${cite(meeting, line, used)}`).join("\n")}`
      : "Nobody raised a risk or blocker in this meeting.";
  } else if (/arab|omar|translat|عرب/.test(question)) {
    const lines = (meeting.transcript?.segments ?? [])
      .map((segment, position) => ({ position, segment }))
      .filter(({ segment }) => segment.language === "ar" || /omar/i.test(segment.speaker));
    text = lines.length
      ? `Here is what ${lines[0].segment.speaker} said, in English:\n\n${lines
          .map(({ position, segment }) => {
            used.add(position + 1);
            return `- ${englishOf(meeting, segment, position)} [S${position + 1}]`;
          })
          .join("\n")}`
      : "Nobody spoke Arabic in this meeting.";
  } else if (/email|draft|write|recap for|send/.test(question)) {
    const items = notes?.actionItems ?? [];
    text = [
      `Here is a short follow-up you can send:`,
      "",
      `**Subject:** ${meeting.title}: notes and next steps`,
      "",
      "Hi all,",
      "",
      notes?.summaryMd ?? "",
      "",
      items.length ? "Next steps:" : "",
      ...items.map((item) => `- ${item.owner ? `${item.owner.split(" ")[0]}: ` : ""}${item.item}${item.due ? ` (${item.due})` : ""}`),
      "",
      `Thanks,\n${viewer.name.split(" ")[0]}`,
    ]
      .filter((line, index, all) => !(line === "" && all[index - 1] === ""))
      .join("\n");
  } else if (/when|date|launch|ga\b|general availability|december/.test(question)) {
    const decisions = section(contentMd, "Decisions");
    const launch = decisions.find((line) => /december|launch|general availability/i.test(line)) ?? notes?.summaryMd ?? "";
    text = `${launch}${cite(meeting, launch, used)}\n\nThe date is December 8. It was confirmed in the go or no-go prep and again in the launch check-in.`;
  } else {
    const discussion = section(contentMd, "Discussion notes").slice(0, 3);
    text = `${notes?.summaryMd ?? ""}${cite(meeting, notes?.summaryMd ?? "", used)}${
      discussion.length ? `\n\nThe main points:\n\n${discussion.map((line) => `- ${line}${cite(meeting, line, used)}`).join("\n")}` : ""
    }`;
  }

  const segments = meeting.transcript?.segments ?? [];
  const citations: MeetingAiCitation[] = [...used]
    .sort((left, right) => left - right)
    .map((index) => {
      const segment = segments[index - 1];
      return { index, speaker: segment?.speaker ?? null, text: segment?.text ?? "", timestamp: segment ? clock(segment.start) : null };
    });
  return { citations, text };
}

route("GET", "/api/meetings/:id/chat", ({ params, query }) => {
  const meeting = requireMeeting(params.id);
  const freshness = {
    notes: meeting.notes
      ? {
          sourceRevision: meeting.notes.sourceRevision,
          status: meeting.notes.status,
          updatedAt: new Date(meeting.notes.updatedAt).toISOString(),
          version: meeting.notes.version,
        }
      : null,
    transcript: meeting.transcript
      ? { revision: meeting.transcript.revision, updatedAt: new Date(meeting.transcript.updatedAt).toISOString() }
      : null,
  };
  if (query.get("freshness") === "1") return { freshness };
  const messages = meetingsSlice().meetingAi[meeting.id] ?? [];
  return {
    freshness,
    hasMore: false,
    messages: messages.map((message) => ({
      content: message.content,
      createdAt: new Date(message.createdAt).toISOString(),
      error: null,
      id: message.id,
      parts: message.parts ?? null,
      role: message.role,
      status: "complete",
    })),
    nextCursor: null,
  };
});

route("POST", "/api/meetings/:id/chat", ({ body, params, signal }) => {
  const meeting = requireMeeting(params.id);
  const record = (body ?? {}) as { content?: string; message?: string };
  const prompt = (record.message ?? record.content ?? "").trim();
  if (!prompt) httpError(400, { error: "message must contain a non-empty user prompt." });
  const thread = (meetingsSlice().meetingAi[meeting.id] ??= []);
  const now = Date.now();
  const userId = newId("mchat");
  const assistantId = newId("mchat");
  thread.push({ content: prompt, createdAt: now, id: userId, parts: null, role: "user" });
  db.commit();
  const { citations, text } = answerMeetingQuestion(meeting, prompt);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: MeetingAiEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      const step = { id: "read-notes", kind: "read" as const, label: "Reading the transcript and notes", status: "running" as const };
      send({ step, type: "step" });
      await sleep(STEP_DELAY, signal);
      send({ step: { ...step, detail: `${meeting.transcript?.segments.length ?? 0} transcript lines`, status: "done" }, type: "step" });
      let written = "";
      for (const chunk of text.match(/\S+\s*|\s+/g) ?? [text]) {
        if (signal?.aborted) break;
        written += chunk;
        send({ text: chunk, type: "text" });
        await sleep(18 + Math.random() * 28, signal);
      }
      if (citations.length && !signal?.aborted) send({ citations, type: "citations" });
      send({ status: signal?.aborted ? "aborted" : "complete", type: "done" });
      thread.push({
        content: written,
        createdAt: Date.now(),
        id: assistantId,
        parts: {
          citations: citations.length ? citations : undefined,
          steps: [{ ...step, detail: `${meeting.transcript?.segments.length ?? 0} transcript lines`, status: "done" }],
        },
        role: "assistant",
      });
      db.commit();
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "X-Meeting-Chat-Assistant-Message-Id": assistantId,
      "X-Meeting-Chat-User-Message-Id": userId,
    },
    status: 200,
  });
});

route("PATCH", "/api/meetings/:id/chat", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  const messageId = ((body ?? {}) as { messageId?: string }).messageId;
  const message = (meetingsSlice().meetingAi[meeting.id] ?? []).find((entry) => entry.id === messageId);
  return {
    message: {
      content: message?.content ?? "",
      createdAt: new Date(message?.createdAt ?? Date.now()).toISOString(),
      error: "aborted",
      id: messageId,
      parts: message?.parts ?? null,
      role: "assistant",
      status: "aborted",
    },
  };
});

/* ------------------------------------------------------------ attachments */

// Meeting files live in the Spaces slice (src/mock/spaces/state.ts), which
// also puts them on the meeting's canvas, so the Files panel, the notes page
// and the Space always list the same files.

function serializeAttachment(attachment: DemoAttachment) {
  const uploader = personById(attachment.uploadedById);
  return {
    contentType: attachment.contentType,
    createdAt: new Date(attachment.createdAt).toISOString(),
    filename: attachment.filename,
    id: attachment.id,
    sizeBytes: String(attachment.sizeBytes),
    uploadedBy: { id: attachment.uploadedById, name: uploader?.name ?? "Someone" },
  };
}

export function listMeetingAttachments(meetingId: string): DemoAttachment[] {
  return [...(call<DemoAttachment[]>("spaces.meetingFiles", meetingId) ?? [])].sort(
    (left, right) => left.createdAt - right.createdAt,
  );
}

route("GET", "/api/meetings/:id/attachments", ({ params }) => {
  const meeting = requireMeeting(params.id);
  return { attachments: listMeetingAttachments(meeting.id).map(serializeAttachment) };
});

route("POST", "/api/meetings/:id/attachments", async ({ formData, params }) => {
  const meeting = requireMeeting(params.id);
  const file = formData?.get("file");
  if (!(file instanceof File)) httpError(400, { error: "Choose a file to attach." });
  const attachment = await call<Promise<DemoAttachment>>("spaces.addMeetingFile", meeting.id, file);
  if (!attachment) httpError(503, { error: "Attachments are temporarily unavailable. Try again in a moment." });
  return new Response(JSON.stringify({ attachment: serializeAttachment(attachment) }), {
    headers: { "Content-Type": "application/json" },
    status: 201,
  });
});

route("DELETE", "/api/meetings/:id/attachments/:attachmentId", ({ params }) => {
  const slice = spaces();
  const attachment = slice.attachments[params.attachmentId];
  if (!attachment || attachment.meetingId !== requireMeeting(params.id).id) httpError(404, { error: "Attachment not found." });
  delete slice.attachments[params.attachmentId];
  // A file card on the canvas points at the attachment; it goes with it.
  for (const [itemId, item] of Object.entries(slice.items)) {
    if (item.attachmentId === params.attachmentId) delete slice.items[itemId];
  }
  db.commit();
  return { attachment: serializeAttachment(attachment) };
});

route("GET", "/api/meetings/:id/attachments/:attachmentId/download", async ({ params }) => {
  const blob = await call<Promise<Blob | null>>("spaces.fileBlob", params.attachmentId);
  if (!blob) httpError(404, { error: "Attachment not found." });
  const attachment = spaces().attachments[params.attachmentId];
  return new Response(blob, {
    headers: {
      "Content-Disposition": `inline; filename="${attachment?.filename ?? "file"}"`,
      "Content-Type": attachment?.contentType ?? blob.type ?? "application/octet-stream",
    },
    status: 200,
  });
});

// Office previews are converted by LibreOffice on a real server.
route("GET", "/api/meetings/:id/attachments/:attachmentId/download/preview", () =>
  httpError(404, { error: "Preview not available in the demo." }),
);

/* --------------------------------------------------------------- the rest */

route("POST", "/api/meetings/:id/feedback", ({ body, params }) => {
  const meeting = requireMeeting(params.id);
  const record = (body ?? {}) as { comment?: string | null; rating?: number; supportRequested?: boolean };
  meetingsSlice().feedback.push(meeting.id);
  db.commit();
  call("admin.addFeedback", {
    comment: record.comment ?? null,
    meetingTitle: meeting.title,
    organizerName: personById(meeting.organizerId)?.name,
    rating: Number(record.rating) || 0,
    supportRequested: Boolean(record.supportRequested),
  });
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" }, status: 201 });
});

route("GET", "/api/search", ({ query }) => ({ results: searchMeetings(query.get("q") ?? "") }));

// Home's prompt box asks whether voice mode exists. Voice needs a real voice
// agent, so it is off (the button hides). A later domain may override this.
route("GET", "/api/voice/session", () => ({ available: false }));

route("DELETE", "/api/recordings/:recordingId", ({ params }) => {
  const recording = meetingsSlice().recordings.find((entry) => entry.id === params.recordingId);
  if (!recording) httpError(404, { error: "Recording not found." });
  recording.deletedAt = Date.now();
  db.commit();
  return { ok: true };
});

route("PUT", "/api/recordings/:recordingId/password", ({ params }) => {
  const recording = meetingsSlice().recordings.find((entry) => entry.id === params.recordingId);
  if (!recording) httpError(404, { error: "Recording not found." });
  recording.passwordProtected = true;
  db.commit();
  return { passwordProtected: true };
});

route("DELETE", "/api/recordings/:recordingId/password", ({ params }) => {
  const recording = meetingsSlice().recordings.find((entry) => entry.id === params.recordingId);
  if (!recording) httpError(404, { error: "Recording not found." });
  recording.passwordProtected = false;
  db.commit();
  return { passwordProtected: false };
});

route("POST", "/api/recordings/:recordingId/unlock", () => ({ ok: true }));
route("POST", "/api/recordings/:recordingId/retry", () => ({ ok: true }));

// The demo has no video files: recording playback fails to load and the
// player shows its own error.
asset(/^\/api\/recordings\/[^/]+\/playback/, () => null);
route("GET", "/api/recordings/:recordingId/playback", () => {
  notAvailable("Playing recordings");
  return httpError(404, { error: "Recordings cannot play in the demo." });
});

/* -------------------------------------------------------- server actions */

function afterMutation() {
  db.commit();
  refreshPage();
}

serverAction("app/(portal)/meetings/actions.ts#startMeetingNowAction", (formData) => {
  const personalRoomSlug = formValue(formData, "personalRoomSlug");
  if (personalRoomSlug) {
    navigate(`/m/${personalRoomSlug}`);
    return undefined;
  }
  const meeting = createMeeting({ title: "Instant meeting" });
  meeting.live = true;
  meeting.lastActiveAt = Date.now();
  afterMutation();
  navigate(`/m/${meeting.slug}`);
  return undefined;
});

serverAction("app/(portal)/meetings/actions.ts#createMeetingAction", (formData) => {
  const intent = formValue(formData, "intent");
  const source = formValue(formData, "source");
  const title = formValue(formData, "title")?.trim() || "Instant meeting";
  const scheduledValue = formValue(formData, "scheduledAt");
  const scheduledAt = intent === "schedule" && scheduledValue ? new Date(scheduledValue).getTime() : null;
  if (intent === "schedule" && (!scheduledAt || scheduledAt <= Date.now())) {
    navigate(source === "dashboard" ? "/?schedule=invalid" : "/meetings?schedule=invalid");
    return undefined;
  }
  const meeting = createMeeting({
    agenda: formValue(formData, "agenda"),
    durationMinutes: Number(formValue(formData, "durationMinutes")) || 30,
    invitees: participantEmails(formValue(formData, "participants") ?? "").map((email) => ({ email })),
    scheduledAt,
    scheduledTimeZone: formValue(formData, "scheduledTimeZone"),
    title,
  });
  if (!scheduledAt) {
    meeting.live = true;
    meeting.lastActiveAt = Date.now();
  }
  afterMutation();
  navigate(scheduledAt ? `/meetings?scheduled=${meeting.slug}` : `/m/${meeting.slug}`);
  return undefined;
});

serverAction("app/(portal)/meetings/actions.ts#cancelMeetingAction", (meetingId) => {
  const meeting = getMeeting(String(meetingId));
  if (meeting && !meeting.cancelledAt) cancelMeeting(meeting);
  afterMutation();
  return undefined;
});

serverAction("app/(portal)/meetings/actions.ts#deleteMeetingAction", (meetingId) => {
  const meeting = getMeeting(String(meetingId));
  if (meeting && !meeting.cancelledAt) cancelMeeting(meeting);
  afterMutation();
  return undefined;
});

serverAction("app/(portal)/meetings/actions.ts#setMeetingPasscodeAction", (input) => {
  const { meetingId, passcode, passcodeRequired } = input as { meetingId: string; passcode: string | null; passcodeRequired: boolean };
  const meeting = getMeeting(meetingId);
  if (meeting) {
    meeting.passcodeRequired = Boolean(passcodeRequired);
    meeting.passcode = passcodeRequired ? passcode || String(Math.floor(100000 + Math.random() * 900000)) : null;
    db.commit();
  }
  return { passcode: meeting?.passcode ?? null, passcodeRequired: Boolean(passcodeRequired) };
});

const personalRoom = db.define("personal-room", () => ({ passcode: null as string | null, requirePasscode: false, waitingRoom: true }));

export function personalRoomSettings() {
  return personalRoom();
}

serverAction("app/(portal)/meetings/actions.ts#updatePersonalRoomSettingsAction", (input) => {
  const record = input as { passcode?: string | null; regeneratePasscode?: boolean; requirePasscode?: boolean; waitingRoom?: boolean };
  const settings = personalRoom();
  settings.requirePasscode = record.requirePasscode === true;
  settings.waitingRoom = record.waitingRoom === true;
  if (record.regeneratePasscode || (settings.requirePasscode && !settings.passcode && !record.passcode)) {
    settings.passcode = String(Math.floor(100000 + Math.random() * 900000));
  } else if (record.passcode) {
    settings.passcode = record.passcode;
  }
  afterMutation();
  return { passcode: settings.passcode, requirePasscode: settings.requirePasscode, waitingRoom: settings.waitingRoom };
});

serverAction("app/enhanced-notes/actions.ts#saveEnhancedNotesAction", (input) => {
  const { contentMd, expectedVersion, meetingId } = input as { contentMd: string; expectedVersion: number; meetingId: string };
  const meeting = getMeeting(meetingId);
  if (!meeting?.notes) throw new Error("AI notes have not been generated yet.");
  if (meeting.notes.version !== expectedVersion) {
    return {
      conflict: true,
      message: "New AI notes were generated while you were editing. Copy your changes, then reload before saving again.",
      ok: false,
    };
  }
  const now = Date.now();
  meeting.notes.contentMd = contentMd;
  meeting.notes.editedAt = now;
  meeting.notes.editedByName = viewer.name;
  meeting.notes.version += 1;
  meeting.notes.updatedAt = now;
  db.commit();
  return {
    conflict: false,
    editedAt: new Date(now).toISOString(),
    editedByName: viewer.name,
    ok: true,
    updatedAt: new Date(now).toISOString(),
    version: meeting.notes.version,
  };
});

serverAction("app/meeting-notes/actions.ts#saveMeetingNoteAction", (input) => {
  const { contentMd, meetingId } = input as { contentMd: string; meetingId: string };
  const now = Date.now();
  meetingsSlice().roughNotes[meetingId] = { contentMd, updatedAt: now };
  db.commit();
  return { updatedAt: new Date(now).toISOString() };
});

function findActionItem(id: string) {
  const item = meetingsSlice().actionItems.find((entry) => entry.id === id);
  if (!item) throw new Error("Action item not found.");
  return item;
}

serverAction("app/action-items/actions.ts#createActionItemAction", (input) => {
  const record = input as { due?: string | null; meetingId: string; owner?: string | null; text: string };
  const text = record.text?.replace(/\s+/g, " ").trim();
  if (!text) throw new Error("Action item text is required.");
  if (!getMeeting(record.meetingId)) throw new Error("Meeting not found.");
  const now = Date.now();
  const item = {
    createdAt: now,
    dismissedAt: null,
    done: false,
    due: record.due?.trim() || null,
    id: newId("ai"),
    meetingId: record.meetingId,
    owner: record.owner?.trim() || null,
    source: "manual" as const,
    text,
    updatedAt: now,
  };
  meetingsSlice().actionItems.push(item);
  afterMutation();
  return serializeActionItem(item);
});

serverAction("app/action-items/actions.ts#updateActionItemAction", (id, input) => {
  const item = findActionItem(String(id));
  const record = input as { due?: string | null; owner?: string | null; text: string };
  const text = record.text?.replace(/\s+/g, " ").trim();
  if (!text) throw new Error("Action item text is required.");
  item.text = text;
  item.owner = record.owner?.trim() || null;
  item.due = record.due?.trim() || null;
  item.source = "manual";
  item.dismissedAt = null;
  item.updatedAt = Date.now();
  afterMutation();
  return serializeActionItem(item);
});

serverAction("app/action-items/actions.ts#toggleActionItemAction", (id, done) => {
  const item = findActionItem(String(id));
  item.done = Boolean(done);
  item.updatedAt = Date.now();
  afterMutation();
  return serializeActionItem(item);
});

serverAction("app/action-items/actions.ts#deleteActionItemAction", (id) => {
  const item = findActionItem(String(id));
  if (item.source === "ai") item.dismissedAt = Date.now();
  else meetingsSlice().actionItems = meetingsSlice().actionItems.filter((entry) => entry.id !== item.id);
  afterMutation();
  return { id: item.id };
});

export { directory, meetingActionItems };
