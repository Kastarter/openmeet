// The "meetings" slice: meetings, calendar events, AI notes, transcripts,
// action items, recordings and Meeting AI threads. Content follows
// apps/web/scripts/seed-demo.mjs (pastNotes, events) and src/mock/story.ts.
//
// Other domains read it through the exported helpers or the services:
//   meetings.createAdHoc({ title?, inviteeKeys? }) -> { id, slug, path }
//   meetings.finishCall({ meetingId, endedForAll?, segments? }) -> notes written
//   meetings.get(idOrSlug) / meetings.list()
// The live check-in's script (CHECK_IN_SCRIPT) is shared with the simulated
// call, so the captions people see become the transcript and the notes.

import { db, newId } from "../db";
import { people, viewer, type PersonKey } from "../people";
import { DAY, MEETINGS, MINUTE, dayAt, meetingRoomId, type StoryMeeting } from "../story";
import { call, provide } from "../services";

export interface DemoInvite {
  email: string;
  id: string;
  isCoHost: boolean;
  name: string | null;
  optionality: "optional" | "required";
  respondedAt: number | null;
  rsvpStatus: "accepted" | "declined" | "tentative" | null;
  status: string;
}

export interface DemoSegment {
  language: "ar" | "en";
  speaker: string;
  speakerId: string;
  start: number;
  startedAt: string;
  text: string;
}

export interface DemoActionItemSeed {
  due?: string;
  item: string;
  owner?: string;
}

export interface DemoNotes {
  actionItems: DemoActionItemSeed[];
  contentMd: string;
  editedAt: number | null;
  editedByName: string | null;
  error: string | null;
  language: string;
  provider: string;
  sourceRevision: number;
  status: "done" | "running" | "failed" | "pending";
  summaryMd: string;
  template: string;
  updatedAt: number;
  version: number;
}

export interface DemoMeeting {
  agenda: string | null;
  calendarEventId: string | null;
  cancelledAt: number | null;
  createdAt: number;
  durationMinutes: number;
  editVersion: number;
  endedAt: number | null;
  id: string;
  invites: DemoInvite[];
  /** Live now (the simulated call): lastActiveAt follows the clock until it ends. */
  live: boolean;
  lastActiveAt: number | null;
  liveCaptionsRequested: boolean;
  lobbyEnabled: boolean;
  meetingType: "regular" | "webinar";
  notes: DemoNotes | null;
  notesTemplate: string;
  organizerId: string;
  passcode: string | null;
  passcodeRequired: boolean;
  scheduledAt: number | null;
  scheduledTimeZone: string | null;
  slug: string;
  title: string;
  transcript: { createdAt: number; revision: number; segments: DemoSegment[]; text: string; updatedAt: number } | null;
}

export interface DemoCalendarAttendee {
  email: string;
  optionality: "optional" | "required";
  respondedAt: number | null;
  rsvpStatus: "accepted" | "declined" | "tentative" | null;
  userId: string | null;
}

export interface DemoCalendarEvent {
  acl: { permission: "edit" | "view"; userId: string }[];
  allDay: boolean;
  attendees: DemoCalendarAttendee[];
  cancelledAt: number | null;
  description: string | null;
  endsAt: number;
  /** Per-occurrence changes: keyed by the original instance start (ms). */
  exceptions: DemoCalendarException[];
  id: string;
  location: string | null;
  meetingId: string | null;
  ownerId: string;
  recurrenceByWeekday: number[] | null;
  recurrenceCount: number | null;
  recurrenceFreq: "daily" | "monthly" | "weekly" | null;
  recurrenceInterval: number;
  recurrenceUntil: number | null;
  scheduledTimeZone: string | null;
  startsAt: number;
  title: string;
  visibility: "org_busy" | "org_details" | "private";
}

export interface DemoCalendarException {
  allDay: boolean;
  cancelledAt: number | null;
  description: string | null;
  endsAt: number;
  id: string;
  location: string | null;
  recurrenceInstanceDate: number;
  startsAt: number;
  title: string;
}

export interface DemoActionItem {
  createdAt: number;
  dismissedAt: number | null;
  done: boolean;
  due: string | null;
  id: string;
  meetingId: string;
  owner: string | null;
  source: "ai" | "manual";
  text: string;
  updatedAt: number;
}

export interface DemoRecording {
  createdAt: number;
  deletedAt: number | null;
  durationSeconds: number;
  id: string;
  meetingId: string;
  passwordProtected: boolean;
  sizeBytes: number;
  status: "uploaded" | "processing";
}

export interface DemoMeetingAiMessage {
  content: string;
  createdAt: number;
  id: string;
  parts: unknown;
  role: "assistant" | "user";
}

export interface MeetingsSlice {
  actionItems: DemoActionItem[];
  calendarEvents: DemoCalendarEvent[];
  feedback: string[];
  meetingAi: Record<string, DemoMeetingAiMessage[]>;
  meetings: DemoMeeting[];
  recordings: DemoRecording[];
  roughNotes: Record<string, { contentMd: string; updatedAt: number }>;
}

const timeZone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
})();

export function visitorTimeZone() {
  return timeZone;
}

/* ------------------------------------------------------------ seed notes */

type ScriptLine = [PersonKey, "ar" | "en", string, string?];

export interface CheckInLine {
  language: "ar" | "en";
  speaker: PersonKey;
  text: string;
  /** English translation of an Arabic line (shown under the caption). */
  translation?: string;
}

/**
 * What is said in the live "Dispatch launch check-in". The simulated call shows
 * these as captions; leaving the call turns them into the transcript and notes.
 */
export const CHECK_IN_SCRIPT: CheckInLine[] = [
  { language: "en", speaker: "maya", text: "Thanks for jumping on. Ten minutes on what is left before December 8." },
  { language: "ar", speaker: "omar", text: "إصلاح مزامنة التقويم تم دمجه صباح اليوم، والزمن الآن أقل من ثانية للحسابات الكبيرة.", translation: "The calendar sync fix was merged this morning, and it is now under a second for large accounts." },
  { language: "en", speaker: "priya", text: "Onboarding v3 went to the beta group yesterday. Twelve accounts finished setup without help." },
  { language: "en", speaker: "sam", text: "Help center articles are in review. I still need someone from engineering to check the migration guide." },
  { language: "ar", speaker: "omar", text: "سأراجع دليل الترحيل اليوم بعد الظهر.", translation: "I will review the migration guide this afternoon." },
  { language: "en", speaker: "lena", text: "The launch email goes out on the morning of the 8th. I will send the draft to everyone on Thursday." },
  { language: "en", speaker: "maya", text: "Good. Then nothing blocks the launch. Let's keep December 8." },
];

export const CHECK_IN_NOTES = {
  actionItems: [
    { due: "Today", item: "Review the migration guide in the help center", owner: "Omar Haddad" },
    { due: "Thursday", item: "Send the launch email draft to the team", owner: "Lena Fischer" },
    { due: "Friday", item: "Share beta onboarding results in #dispatch-launch", owner: "Priya Nair" },
  ],
  contentMd: [
    "#### Discussion notes",
    "- The calendar sync fix is merged. Large accounts now sync in under a second.",
    "- Onboarding v3 is with the beta group: 12 accounts finished setup without help.",
    "- Help center articles are in review; the migration guide needs an engineering check.",
    "- The launch email goes out on the morning of December 8.",
    "",
    "#### Decisions",
    "- Nothing blocks the launch. General availability stays on December 8.",
    "",
    "#### Action items",
    "- Omar Haddad: review the migration guide (Today)",
    "- Lena Fischer: send the launch email draft (Thursday)",
    "- Priya Nair: share beta onboarding results (Friday)",
  ].join("\n"),
  summaryMd:
    "Nothing blocks the December 8 launch. The calendar sync fix is merged, onboarding v3 is with the beta group, and the help center needs one engineering review of the migration guide.",
};

const PAST_NOTES: Record<string, { actionItems: DemoActionItemSeed[]; contentMd: string; segments: ScriptLine[]; summaryMd: string }> = {
  [MEETINGS.goNoGo.id]: {
    actionItems: [
      { due: "Nov 24", item: "Ship the calendar sync fix for accounts with more than 50 crews", owner: "Omar Haddad" },
      { due: "Nov 26", item: "Put onboarding v3 in front of the beta group", owner: "Priya Nair" },
      { due: "Dec 1", item: "Publish the help center articles and release notes", owner: "Sam Rivera" },
      { due: "Nov 25", item: "Confirm the January switch date with the two large accounts", owner: "Daniel Brooks" },
    ],
    contentMd: [
      "#### Discussion notes",
      "- The launch checklist is 34 of 41 items done. The open items are calendar sync performance, onboarding v3 beta, and support content.",
      "- Calendar sync p95 is 4.2 s for accounts with more than 50 crews. Omar has a fix in review that batches crew lookups; staging shows 900 ms.",
      "- Onboarding v3 cuts the flow from five screens to three. Crew import moves to after the first booked job, because 41% of beta users dropped at that step.",
      "- Two large customers asked to stay on the job board until January. Daniel thinks both will accept a fixed switch date.",
      "",
      "#### Decisions",
      "- General availability stays on December 8.",
      "- The job board stays available behind a setting until January 31 for accounts that ask for it.",
      "- No price change at launch.",
      "",
      "#### Risks and open questions",
      "- If the sync fix slips past November 24, the go or no-go review on December 3 has no buffer.",
      "- Support volume during migration is unknown; Sam wants a staffing plan for the first week.",
      "",
      "#### Action items",
      "- Omar Haddad: ship the calendar sync fix (Nov 24)",
      "- Priya Nair: onboarding v3 to the beta group (Nov 26)",
      "- Sam Rivera: help center articles and release notes (Dec 1)",
      "- Daniel Brooks: confirm the January switch date with the two large accounts (Nov 25)",
    ].join("\n"),
    segments: [
      ["maya", "en", "Let's go through the checklist. We're at 34 of 41, so this is mostly about the last seven."],
      ["omar", "ar", "مشكلة المزامنة مع التقويم ما زالت موجودة عند الحسابات الكبيرة، لكن عندنا إصلاح في المراجعة الآن.", "Calendar sync is still a problem for large accounts, but we have a fix in review now."],
      ["omar", "ar", "على بيئة الاختبار نزل الزمن من أربع ثوانٍ إلى تسعمئة جزء من الثانية تقريباً.", "On staging the time dropped from four seconds to about nine hundred milliseconds."],
      ["maya", "en", "Good. Can it be merged before the freeze on the 24th?"],
      ["omar", "en", "Yes, Monday works. I'll post in the launch channel when it's out."],
      ["priya", "en", "Onboarding v3 is ready for beta. Three screens instead of five, and crew import moves to after the first job."],
      ["daniel", "en", "Two of the big accounts want to stay on the job board until January. I think a fixed date will settle it."],
      ["maya", "en", "Then we keep the job board behind a setting until January 31 and launch on December 8 as planned."],
      ["sam", "en", "I need the help center articles reviewed by December 1, and a staffing plan for the first week."],
    ],
    summaryMd:
      "The team kept general availability on December 8. Calendar sync for large accounts has a fix in review, onboarding v3 goes to beta next week, and the job board stays available behind a setting until January 31 for customers who ask.",
  },
  [MEETINGS.productSync.id]: {
    actionItems: [
      { due: "Nov 21", item: "Write the migration guide outline", owner: "Sam Rivera" },
      { due: "Nov 24", item: "Add load test for 200 crews to CI", owner: "Alex Morgan" },
    ],
    contentMd: [
      "#### Discussion notes",
      "- Drag and drop on the schedule is done on web and iOS. Android lands Monday.",
      "- The arrival window text message reads well in English and Arabic; Spanish is with the translator.",
      "",
      "#### Decisions",
      "- Android drag and drop ships behind a flag if it is not stable by Wednesday.",
      "",
      "#### Risks and open questions",
      "- Nobody has load tested more than 120 crews on one schedule.",
      "",
      "#### Action items",
      "- Sam Rivera: migration guide outline (Nov 21)",
      "- Alex Morgan: load test for 200 crews in CI (Nov 24)",
    ].join("\n"),
    segments: [
      ["maya", "en", "Quick round. Where are we on drag and drop?"],
      ["alex", "en", "Done on web and iOS. Android lands Monday."],
      ["jordan", "en", "The arrival window message reads well in English and Arabic. Spanish is with the translator."],
      ["omar", "en", "Nobody has tested more than 120 crews on one schedule. We should."],
      ["alex", "en", "I'll add a 200 crew load test to CI."],
    ],
    summaryMd:
      "Drag and drop is done on web and iOS, with Android due Monday. The team will add a 200 crew load test because nothing above 120 crews has been tested.",
  },
  [MEETINGS.customerCall.id]: {
    actionItems: [{ due: "Nov 28", item: "Send Harbor HVAC the migration checklist", owner: "Sam Rivera" }],
    contentMd: [
      "#### Discussion notes",
      "- Harbor HVAC runs 64 crews across three regions and wants to move in one weekend.",
      "- Their dispatchers rely on the color coding from the job board; the new schedule keeps it.",
      "",
      "#### Decisions",
      "- Harbor HVAC moves on the weekend of January 10.",
      "",
      "#### Action items",
      "- Sam Rivera: send the migration checklist (Nov 28)",
    ].join("\n"),
    segments: [
      ["sam", "en", "Thanks for making time. You're running 64 crews now, right?"],
      ["daniel", "en", "Across three regions. They'd like to switch in one weekend."],
      ["maya", "en", "That works. The color coding from the job board carries over."],
    ],
    summaryMd: "Harbor HVAC will move to the new schedule on the weekend of January 10 and keeps its color coding.",
  },
};

/* --------------------------------------------------------------- helpers */

export function buildSegments(lines: CheckInLine[], start: number): DemoSegment[] {
  let offset = 0;
  return lines.map((line) => {
    const person = people[line.speaker];
    const segment: DemoSegment = {
      language: line.language,
      speaker: person.name,
      speakerId: person.id,
      start: offset,
      startedAt: new Date(start + offset * 1000).toISOString(),
      text: line.text,
    };
    offset += 20 + Math.round(line.text.length / 4);
    return segment;
  });
}

export function transcriptText(segments: DemoSegment[]) {
  const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return segments.map((segment) => `[${clock(segment.start)}] ${segment.speaker}: ${segment.text}`).join("\n");
}

function invite(key: PersonKey, rsvpStatus: DemoInvite["rsvpStatus"], at: number): DemoInvite {
  const person = people[key];
  return {
    email: person.email,
    id: `inv-${key}-${Math.random().toString(36).slice(2, 8)}`,
    isCoHost: false,
    name: person.name,
    optionality: "required",
    respondedAt: rsvpStatus ? at : null,
    rsvpStatus,
    status: "sent",
  };
}

function roundTo(ms: number, minutes: number) {
  const step = minutes * MINUTE;
  return Math.round(ms / step) * step;
}

/** Like dayAt, but counts working days (Monday to Friday), so nothing lands on a weekend. */
function workdayAt(now: number, workdays: number, hour: number, minute = 0) {
  const step = workdays < 0 ? -1 : 1;
  let days = 0;
  let remaining = Math.abs(workdays);
  while (remaining > 0) {
    days += step;
    const weekday = new Date(dayAt(now, days, 12)).getDay();
    if (weekday !== 0 && weekday !== 6) remaining -= 1;
  }
  return dayAt(now, days, hour, minute);
}

/** When each story meeting starts. Past and future meetings sit on round hours. */
function startFor(meeting: StoryMeeting, now: number) {
  switch (meeting.id) {
    case MEETINGS.checkIn.id:
      return now + meeting.startOffsetMinutes * MINUTE;
    case MEETINGS.goNoGo.id:
      return roundTo(now + meeting.startOffsetMinutes * MINUTE, 15);
    case MEETINGS.productSync.id:
      return workdayAt(now, -2, 10);
    case MEETINGS.customerCall.id:
      return workdayAt(now, -3, 15);
    case MEETINGS.sprintPlanning.id:
      return workdayAt(now, 3, 10);
    case MEETINGS.designCritique.id:
      return workdayAt(now, 3, 14);
    case MEETINGS.advisoryBoard.id:
      return workdayAt(now, 4, 11);
    case MEETINGS.oneOnOne.id:
      return workdayAt(now, 5, 16);
    default:
      return roundTo(now + meeting.startOffsetMinutes * MINUTE, 30);
  }
}

/** Maya's RSVP on meetings she was invited to (she organizes the rest). */
const VIEWER_RSVP: Record<string, DemoInvite["rsvpStatus"]> = {
  [MEETINGS.customerCall.id]: "accepted",
  [MEETINGS.designCritique.id]: "accepted",
  [MEETINGS.advisoryBoard.id]: null,
};

function seedMeetings(now: number): MeetingsSlice {
  const meetings: DemoMeeting[] = [];
  const calendarEvents: DemoCalendarEvent[] = [];
  const actionItems: DemoActionItem[] = [];

  for (const story of Object.values(MEETINGS) as StoryMeeting[]) {
    const scheduledAt = startFor(story, now);
    const organizer = people[story.owner];
    const attendeeKeys = story.attendees.filter((key) => key !== story.owner);
    const isPast = scheduledAt + story.minutes * MINUTE < now && !story.live;
    const invites = attendeeKeys.map((key) => {
      const status = key === "maya" ? (story.id in VIEWER_RSVP ? VIEWER_RSVP[story.id] : "accepted") : isPast || key.length % 2 === 0 ? "accepted" : null;
      return invite(key, status, scheduledAt - 2 * DAY);
    });
    const endedAt = isPast ? scheduledAt + story.minutes * MINUTE : null;
    const eventId = `evt-${story.id}`;
    const seed = PAST_NOTES[story.id];
    let notes: DemoNotes | null = null;
    let transcript: DemoMeeting["transcript"] = null;
    if (seed && endedAt) {
      const segments = buildSegments(
        seed.segments.map(([speaker, language, text]) => ({ language, speaker, text })),
        scheduledAt,
      );
      transcript = { createdAt: endedAt, revision: 1, segments, text: transcriptText(segments), updatedAt: endedAt };
      notes = {
        actionItems: seed.actionItems,
        contentMd: seed.contentMd,
        editedAt: null,
        editedByName: null,
        error: null,
        language: "en",
        provider: "bedrock",
        sourceRevision: 1,
        status: "done",
        summaryMd: seed.summaryMd,
        template: "general",
        updatedAt: endedAt + 90_000,
        version: 1,
      };
      seed.actionItems.forEach((item, index) => {
        actionItems.push({
          createdAt: endedAt + 90_000,
          dismissedAt: null,
          done: false,
          due: item.due ?? null,
          id: `ai-${story.id}-${index}`,
          meetingId: story.id,
          owner: item.owner ?? null,
          source: "ai",
          text: item.item,
          updatedAt: endedAt + 90_000 + index,
        });
      });
    }

    meetings.push({
      agenda: story.description ?? null,
      calendarEventId: eventId,
      cancelledAt: null,
      createdAt: Math.min(scheduledAt, now) - 3 * DAY,
      durationMinutes: story.minutes,
      editVersion: 0,
      endedAt,
      id: story.id,
      invites,
      lastActiveAt: endedAt ?? (story.live ? now : null),
      live: Boolean(story.live),
      liveCaptionsRequested: Boolean(story.live),
      lobbyEnabled: false,
      meetingType: "regular",
      notes,
      notesTemplate: "general",
      organizerId: organizer.id,
      passcode: null,
      passcodeRequired: false,
      scheduledAt,
      scheduledTimeZone: timeZone,
      slug: story.slug,
      title: story.title,
      transcript,
    });

    calendarEvents.push({
      acl: [],
      allDay: false,
      attendees: [story.owner, ...attendeeKeys].map((key) => {
        const match = invites.find((entry) => entry.email === people[key].email);
        return {
          email: people[key].email,
          optionality: "required" as const,
          respondedAt: match?.respondedAt ?? null,
          rsvpStatus: key === story.owner ? "accepted" : (match?.rsvpStatus ?? null),
          userId: people[key].id,
        };
      }),
      cancelledAt: null,
      description: story.description ?? null,
      endsAt: scheduledAt + story.minutes * MINUTE,
      exceptions: [],
      id: eventId,
      location: null,
      meetingId: story.id,
      ownerId: organizer.id,
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInterval: 1,
      recurrenceUntil: null,
      scheduledTimeZone: timeZone,
      startsAt: scheduledAt,
      title: story.title,
      visibility: "org_details",
    });
  }

  // One action item Maya owns, so Home and Todos have something for her.
  const goNoGo = meetings.find((meeting) => meeting.id === MEETINGS.goNoGo.id);
  actionItems.push({
    createdAt: (goNoGo?.endedAt ?? now) + 120_000,
    dismissedAt: null,
    done: false,
    due: "Friday",
    id: "ai-maya-staffing",
    meetingId: MEETINGS.goNoGo.id,
    owner: viewer.name,
    source: "manual",
    text: "Approve the support staffing plan for launch week",
    updatedAt: (goNoGo?.endedAt ?? now) + 120_000,
  });
  // A done item, so the completed list is not empty.
  actionItems.push({
    createdAt: workdayAt(now, -2, 11),
    dismissedAt: null,
    done: true,
    due: "Nov 21",
    id: "ai-maya-brief",
    meetingId: MEETINGS.productSync.id,
    owner: viewer.name,
    source: "manual",
    text: "Share launch plan v2 in #dispatch-launch",
    updatedAt: workdayAt(now, -2, 12),
  });

  // Calendar-only events from seed-demo.mjs.
  const standupStart = dayAt(now, -11, 9, 15);
  calendarEvents.push({
    acl: [],
    allDay: false,
    attendees: (["maya", "omar", "priya", "sam", "daniel", "lena", "alex", "jordan"] as PersonKey[]).map((key) => ({
      email: people[key].email,
      optionality: "required" as const,
      respondedAt: standupStart - DAY,
      rsvpStatus: "accepted" as const,
      userId: people[key].id,
    })),
    cancelledAt: null,
    description: "What you did, what is next, what blocks you.",
    endsAt: standupStart + 15 * MINUTE,
    exceptions: [],
    id: "evt-daily-standup",
    location: null,
    meetingId: null,
    ownerId: viewer.id,
    recurrenceByWeekday: [1, 2, 3, 4, 5],
    recurrenceCount: null,
    recurrenceFreq: "weekly",
    recurrenceInterval: 1,
    recurrenceUntil: null,
    scheduledTimeZone: timeZone,
    startsAt: standupStart,
    title: "Daily standup",
    visibility: "org_details",
  });
  const copyStart = workdayAt(now, 6, 13);
  calendarEvents.push({
    acl: [],
    allDay: false,
    attendees: (["lena", "maya", "priya", "sam"] as PersonKey[]).map((key) => ({
      email: people[key].email,
      optionality: "required" as const,
      respondedAt: key === "lena" ? copyStart - DAY : null,
      rsvpStatus: key === "lena" ? ("accepted" as const) : null,
      userId: people[key].id,
    })),
    cancelledAt: null,
    description: "Read the launch email and the release notes together before they go out.",
    endsAt: copyStart + 30 * MINUTE,
    exceptions: [],
    id: "evt-launch-copy",
    location: null,
    meetingId: null,
    ownerId: people.lena.id,
    recurrenceByWeekday: null,
    recurrenceCount: null,
    recurrenceFreq: null,
    recurrenceInterval: 1,
    recurrenceUntil: null,
    scheduledTimeZone: timeZone,
    startsAt: copyStart,
    title: "Launch email and release notes review",
    visibility: "org_details",
  });
  // Lunch blocks on two teammates' calendars, so free/busy has something to show.
  for (const [index, key] of (["omar", "priya"] as PersonKey[]).entries()) {
    const lunch = workdayAt(now, 1 + index, 12);
    calendarEvents.push({
      acl: [],
      allDay: false,
      attendees: [],
      cancelledAt: null,
      description: null,
      endsAt: lunch + 60 * MINUTE,
      exceptions: [],
      id: `evt-busy-${key}`,
      location: null,
      meetingId: null,
      ownerId: people[key].id,
      recurrenceByWeekday: null,
      recurrenceCount: null,
      recurrenceFreq: null,
      recurrenceInterval: 1,
      recurrenceUntil: null,
      scheduledTimeZone: people[key].timeZone,
      startsAt: lunch,
      title: "Lunch",
      visibility: "private",
    });
  }

  // A launch webinar Maya hosts.
  const webinarStart = workdayAt(now, 7, 17);
  meetings.push({
    agenda: "A 30 minute tour of Dispatch 2.0 for customers: the new schedule, drag and drop, and the arrival window texts.",
    calendarEventId: null,
    cancelledAt: null,
    createdAt: now - 5 * DAY,
    durationMinutes: 45,
    editVersion: 0,
    endedAt: null,
    id: "mtg-launch-webinar",
    invites: [invite("lena", "accepted", now - 4 * DAY), invite("sam", "accepted", now - 4 * DAY)].map((entry) => ({
      ...entry,
      isCoHost: entry.email === people.lena.email,
    })),
    lastActiveAt: null,
    live: false,
    liveCaptionsRequested: false,
    lobbyEnabled: false,
    meetingType: "webinar",
    notes: null,
    notesTemplate: "general",
    organizerId: viewer.id,
    passcode: null,
    passcodeRequired: false,
    scheduledAt: webinarStart,
    scheduledTimeZone: timeZone,
    slug: "dispatch-2-launch-webinar",
    title: "Dispatch 2.0 launch webinar",
    transcript: null,
  });

  const productSync = meetings.find((meeting) => meeting.id === MEETINGS.productSync.id);
  const recordings: DemoRecording[] = productSync?.endedAt
    ? [
        {
          createdAt: productSync.endedAt + 5 * MINUTE,
          deletedAt: null,
          durationSeconds: 27 * 60 + 14,
          id: "rec-product-sync",
          meetingId: productSync.id,
          passwordProtected: false,
          sizeBytes: 182_400_000,
          status: "uploaded",
        },
      ]
    : [];

  return {
    actionItems,
    calendarEvents,
    feedback: [],
    meetingAi: {},
    meetings,
    recordings,
    roughNotes: {
      [MEETINGS.goNoGo.id]: {
        contentMd: "- Ask Daniel which two accounts want the job board\n- Staffing plan for launch week: talk to Sam\n- Release notes: one page",
        updatedAt: (goNoGo?.endedAt ?? now) - 10 * MINUTE,
      },
    },
  };
}

export const meetingsSlice = db.define<MeetingsSlice>("meetings", ({ now }) => seedMeetings(now));

/* -------------------------------------------------------------- queries */

export function listMeetings() {
  return meetingsSlice().meetings;
}

export function getMeeting(idOrSlug: string | null | undefined) {
  if (!idOrSlug) return null;
  return listMeetings().find((meeting) => meeting.id === idOrSlug || meeting.slug === idOrSlug) ?? null;
}

export function meetingNotes(id: string) {
  return getMeeting(id)?.notes ?? null;
}

export function isVisibleToViewer(meeting: DemoMeeting) {
  return meeting.organizerId === viewer.id || meeting.invites.some((entry) => entry.email === viewer.email);
}

/** lastActiveAt for a live meeting follows the clock, so it stays "live now". */
export function effectiveLastActiveAt(meeting: DemoMeeting) {
  if (meeting.live && !meeting.endedAt && !meeting.cancelledAt) return Date.now();
  return meeting.lastActiveAt;
}

export function slugify(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "meeting";
  let slug = base;
  let attempt = 1;
  while (getMeeting(slug)) {
    attempt += 1;
    slug = `${base}-${attempt}`;
  }
  return slug;
}

export interface CreateMeetingInput {
  agenda?: string | null;
  durationMinutes?: number;
  invitees?: { email: string; name?: string | null; optionality?: "optional" | "required"; isCoHost?: boolean }[];
  meetingType?: "regular" | "webinar";
  scheduledAt?: number | null;
  scheduledTimeZone?: string | null;
  title: string;
}

export function createMeeting(input: CreateMeetingInput): DemoMeeting {
  const now = Date.now();
  const meeting: DemoMeeting = {
    agenda: input.agenda ?? null,
    calendarEventId: null,
    cancelledAt: null,
    createdAt: now,
    durationMinutes: input.durationMinutes ?? 30,
    editVersion: 0,
    endedAt: null,
    id: newId("mtg"),
    invites: (input.invitees ?? [])
      .filter((entry) => entry.email.toLowerCase() !== viewer.email)
      .map((entry) => {
        const person = Object.values(people).find((candidate) => candidate.email === entry.email.toLowerCase());
        return {
          email: entry.email.toLowerCase(),
          id: newId("inv"),
          isCoHost: Boolean(entry.isCoHost),
          name: entry.name ?? person?.name ?? null,
          optionality: entry.optionality ?? "required",
          respondedAt: null,
          rsvpStatus: null,
          status: "sent",
        };
      }),
    lastActiveAt: null,
    live: false,
    liveCaptionsRequested: false,
    lobbyEnabled: false,
    meetingType: input.meetingType ?? "regular",
    notes: null,
    notesTemplate: "general",
    organizerId: viewer.id,
    passcode: null,
    passcodeRequired: false,
    scheduledAt: input.scheduledAt ?? null,
    scheduledTimeZone: input.scheduledAt ? (input.scheduledTimeZone ?? timeZone) : null,
    slug: slugify(input.title),
    title: input.title,
    transcript: null,
  };
  meetingsSlice().meetings.push(meeting);
  return meeting;
}

/* ------------------------------------------------------------- services */

provide("meetings.get", (idOrSlug: string) => getMeeting(idOrSlug));
provide("meetings.list", () => listMeetings());

/** A call started from chat: an instant meeting that is live now. */
provide("meetings.createAdHoc", (input: { inviteeKeys?: PersonKey[]; title?: string } = {}) => {
  const meeting = createMeeting({
    invitees: (input.inviteeKeys ?? []).map((key) => ({ email: people[key].email, name: people[key].name })),
    title: input.title ?? "Instant meeting",
  });
  meeting.live = true;
  meeting.lastActiveAt = Date.now();
  db.commit();
  return { id: meeting.id, path: `/m/${meeting.slug}`, slug: meeting.slug };
});

/**
 * The visitor left (or ended) the simulated call: close the call, write the
 * transcript and AI notes from what was said, add the action items, then let
 * the notifications and chat domains announce the notes.
 */
provide(
  "meetings.finishCall",
  (input: { endedForAll?: boolean; meetingId: string; segments?: CheckInLine[] }) => {
    const meeting = getMeeting(input.meetingId);
    if (!meeting || meeting.endedAt) return null;
    const now = Date.now();
    const start = meeting.lastActiveAt && meeting.scheduledAt ? Math.min(meeting.scheduledAt, now) : now - 10 * MINUTE;
    const isCheckIn = meeting.id === MEETINGS.checkIn.id;
    const lines = input.segments?.length ? input.segments : isCheckIn ? CHECK_IN_SCRIPT : [];
    meeting.endedAt = now;
    meeting.lastActiveAt = now;
    meeting.live = false;
    if (lines.length) {
      const segments = buildSegments(lines, start);
      meeting.transcript = { createdAt: now, revision: 1, segments, text: transcriptText(segments), updatedAt: now };
    }
    const notesSource = isCheckIn
      ? CHECK_IN_NOTES
      : {
          actionItems: [] as DemoActionItemSeed[],
          contentMd: lines.length
            ? `#### Discussion notes\n${lines.map((line) => `- ${people[line.speaker].name}: ${line.text}`).join("\n")}`
            : "#### Discussion notes\n- A short call with no captions, so there is little to summarize.",
          summaryMd: lines.length
            ? `${meeting.title} covered ${lines.length} points. The full transcript is below.`
            : `${meeting.title} was a short call. Nothing was said that needs follow-up.`,
        };
    meeting.notes = {
      actionItems: notesSource.actionItems,
      contentMd: notesSource.contentMd,
      editedAt: null,
      editedByName: null,
      error: null,
      language: "en",
      provider: "bedrock",
      sourceRevision: 1,
      status: "done",
      summaryMd: notesSource.summaryMd,
      template: meeting.notesTemplate,
      updatedAt: now + 1000,
      version: 1,
    };
    notesSource.actionItems.forEach((item, index) => {
      meetingsSlice().actionItems.push({
        createdAt: now,
        dismissedAt: null,
        done: false,
        due: item.due ?? null,
        id: newId("ai"),
        meetingId: meeting.id,
        owner: item.owner ?? null,
        source: "ai",
        text: item.item,
        updatedAt: now + index,
      });
    });
    db.commit();
    const path = `/m/${meeting.slug}/notes`;
    call("notifications.add", {
      body: `${notesSource.actionItems.length} action items. Open the notes to review them.`,
      href: path,
      title: `Notes ready: ${meeting.title}`,
      type: "meeting_notes_ready",
    });
    call("messaging.postCallCard", {
      durationMinutes: Math.max(1, Math.round((now - start) / MINUTE)),
      meetingId: meeting.id,
      notesPath: path,
      roomId: meetingRoomId(meeting.id),
      slug: meeting.slug,
      title: meeting.title,
    });
    return { notesPath: path };
  },
);
