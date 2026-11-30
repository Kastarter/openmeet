// The shared story: ids, slugs and times every domain refers to, so a call
// card in chat, a notification, a calendar event and a Space all point at the
// same meeting. The content follows apps/web/scripts/seed-demo.mjs.
//
// Times are minutes relative to the moment the demo was seeded (`now`).

import type { PersonKey } from "./people";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export interface StoryMeeting {
  attendees: PersonKey[];
  description?: string;
  id: string;
  /** Has AI notes (past meetings in seed-demo.mjs). */
  hasNotes: boolean;
  /** Live now: the visitor can join the simulated call. */
  live?: boolean;
  minutes: number;
  owner: PersonKey;
  slug: string;
  /** Start, in minutes from now (negative = past). */
  startOffsetMinutes: number;
  title: string;
}

/** Start time for "N days from today at hh:mm" in the visitor's time zone. */
export function dayAt(now: number, days: number, hour: number, minute = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.getTime();
}

export const MEETINGS = {
  /** Live when the visitor arrives; joining shows the simulated call. Leaving writes its notes. */
  checkIn: {
    attendees: ["omar", "priya", "sam", "lena"],
    description: "Ten minutes on what is left before the December 8 launch.",
    hasNotes: false,
    id: "mtg-launch-check-in",
    live: true,
    minutes: 30,
    owner: "maya",
    slug: "launch-check-in",
    startOffsetMinutes: -4,
    title: "Dispatch launch check-in",
  },
  goNoGo: {
    attendees: ["omar", "priya", "sam", "daniel", "lena"],
    description: "Walk through the launch checklist and decide what blocks general availability.",
    hasNotes: true,
    id: "mtg-go-no-go",
    minutes: 45,
    owner: "maya",
    slug: "dispatch-go-no-go",
    startOffsetMinutes: -120,
    title: "Dispatch 2.0 go or no-go prep",
  },
  productSync: {
    attendees: ["omar", "priya", "alex", "jordan"],
    description: "Progress against the launch plan, blockers, and next week's focus.",
    hasNotes: true,
    id: "mtg-product-sync",
    minutes: 30,
    owner: "maya",
    slug: "weekly-product-sync",
    startOffsetMinutes: -2 * 24 * 60 - 60,
    title: "Weekly product sync",
  },
  customerCall: {
    attendees: ["maya", "daniel"],
    hasNotes: true,
    id: "mtg-harbor-hvac",
    minutes: 30,
    owner: "sam",
    slug: "harbor-hvac-migration",
    startOffsetMinutes: -3 * 24 * 60 + 60,
    title: "Harbor HVAC migration call",
  },
  sprintPlanning: {
    attendees: ["omar", "priya", "alex", "jordan"],
    description: "Size the last week of launch work and pick what moves to 2.1.",
    hasNotes: false,
    id: "mtg-sprint-planning",
    minutes: 60,
    owner: "omar",
    slug: "sprint-planning",
    startOffsetMinutes: 3 * 24 * 60 - 120,
    title: "Sprint planning",
  },
  designCritique: {
    attendees: ["maya", "omar", "lena"],
    description: "Review onboarding v3 before it goes to beta customers.",
    hasNotes: false,
    id: "mtg-design-critique",
    minutes: 45,
    owner: "priya",
    slug: "design-critique-onboarding-v3",
    startOffsetMinutes: 3 * 24 * 60 + 120,
    title: "Design critique: onboarding v3",
  },
  advisoryBoard: {
    attendees: ["maya", "sam", "lena"],
    description: "Six customers try the new schedule and tell us what is missing.",
    hasNotes: false,
    id: "mtg-advisory-board",
    minutes: 60,
    owner: "daniel",
    slug: "customer-advisory-board",
    startOffsetMinutes: 4 * 24 * 60,
    title: "Customer advisory board",
  },
  oneOnOne: {
    attendees: ["omar"],
    hasNotes: false,
    id: "mtg-maya-omar",
    minutes: 30,
    owner: "maya",
    slug: "maya-omar-1-1",
    startOffsetMinutes: 5 * 24 * 60 + 180,
    title: "Maya and Omar 1:1",
  },
} satisfies Record<string, StoryMeeting>;

/** Calendar-only events (no meeting room), from seed-demo.mjs. */
export const CALENDAR_ONLY = {
  standup: {
    attendees: ["omar", "priya", "sam", "daniel", "lena", "alex", "jordan"] as PersonKey[],
    hour: 9,
    id: "evt-daily-standup",
    minute: 15,
    minutes: 15,
    owner: "maya" as PersonKey,
    recurrence: { recurrenceByWeekday: [1, 2, 3, 4, 5], recurrenceFreq: "weekly" },
    title: "Daily standup",
  },
  launchCopy: {
    attendees: ["maya", "priya", "sam"] as PersonKey[],
    dayOffset: 6,
    hour: 13,
    id: "evt-launch-copy",
    minutes: 30,
    owner: "lena" as PersonKey,
    title: "Launch email and release notes review",
  },
};

/** Chat rooms. Meeting chats use `meetingRoomId(meetingId)`. */
export const ROOMS = {
  general: { id: "room-general", name: "general", topic: "Company-wide announcements" },
  launch: { id: "room-dispatch-launch", name: "dispatch-launch", topic: "Dispatch 2.0 launch, December 8" },
  design: { id: "room-design", name: "design", topic: "Design reviews and assets" },
  support: { id: "room-support", name: "support", topic: "Customer issues and escalations" },
  random: { id: "room-random", name: "random", topic: "Everything else" },
  dmOmar: { id: "dm-maya-omar", with: "omar" as PersonKey },
  dmPriya: { id: "dm-maya-priya", with: "priya" as PersonKey },
};

export function meetingRoomId(meetingId: string) {
  return `room-${meetingId}`;
}

export function spaceId(meetingId: string) {
  return `space-${meetingId}`;
}

/** The launch assistant agent from seed-demo.mjs (Agents & apps). */
export const LAUNCH_AGENT = {
  description: "Answers questions about the Dispatch 2.0 launch from chat, meetings and calendars.",
  id: "agent-launch-assistant",
  name: "Launch assistant",
};
