#!/usr/bin/env node
// Seeds a fictional demo workspace ("Fieldstone", a field service software
// company) for local demos and documentation screenshots.
//
//   OPENMEET_SEED_DEMO=1 node scripts/seed-demo.mjs [--base-url=http://localhost:3001] [--skip-chat] [--skip-agent]
//
// It needs developer sign-in on the running app (OPENMEET_DEV_LOGIN=1), the
// same BETTER_AUTH_SECRET as that app, Postgres, and Rocket.Chat for chat.
// People, calendar events and meetings go through the app's own API where
// one exists, so the data is what a real user would have created. Notes for
// past meetings are written directly to Postgres.
//
// Running it again is safe: every step checks for what it would create and
// skips it. Chat messages are posted only into channels that are still empty.
// Afterwards, message times are spread over the past days through the
// Rocket.Chat MongoDB container (OPENMEET_SEED_MONGO_CONTAINER, default
// openmeet-messaging-mongo-1). If that container is not reachable, messages
// keep the time they were posted.
//
// Never run this against a production database.

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword } from "better-auth/crypto";
import dotenv from "dotenv";
import pg from "pg";
import { assertSingleWorkspaceSeed, checkSeedDatabase } from "./seed-guard.mjs";
import { normalizeGeneratedActionItemText } from "../lib/action-item-integrity.mjs";

const { Client } = pg;
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const portalDir = path.resolve(scriptDir, "..");

dotenv.config({ path: path.join(portalDir, ".env"), quiet: true });
dotenv.config({ path: path.join(portalDir, ".env.local"), override: false, quiet: true });

const seedOptIn = process.env.OPENMEET_SEED_DEMO?.trim().toLowerCase();

if (!["1", "true", "yes"].includes(seedOptIn ?? "")) {
  throw new Error(
    "Demo seeding is disabled. Set OPENMEET_SEED_DEMO=1 only for an intentional demo-data run.",
  );
}

assertSingleWorkspaceSeed();

const args = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, value] = arg.replace(/^--/, "").split("=");
    return [key, value ?? "1"];
  }),
);
const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET?.trim();
const baseUrl = (args.get("base-url") ?? process.env.OPENMEET_SEED_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const authOrigin = new URL(process.env.BETTER_AUTH_URL || baseUrl).origin;
const mongoContainer = process.env.OPENMEET_SEED_MONGO_CONTAINER ?? "openmeet-messaging-mongo-1";

if (!databaseUrl) throw new Error("DATABASE_URL is required to seed demo data.");
if (!authSecret) throw new Error("BETTER_AUTH_SECRET is required to sign in as the demo people.");

const ORGANIZATION = { id: "openmeet-default-organization", name: "OpenMeet", slug: "openmeet" };
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

/* ------------------------------------------------------------------ people */

const people = {
  maya: { department: "Product", email: "maya@example.com", jobTitle: "Head of product", name: "Maya Chen" },
  omar: { department: "Engineering", email: "omar@example.com", jobTitle: "Engineering lead", name: "Omar Haddad", language: "ar" },
  priya: { department: "Design", email: "priya@example.com", jobTitle: "Product designer", name: "Priya Nair" },
  sam: { department: "Support", email: "sam@example.com", jobTitle: "Support lead", name: "Sam Rivera" },
  daniel: { department: "Sales", email: "daniel@example.com", jobTitle: "Account executive", name: "Daniel Brooks" },
  lena: { department: "Marketing", email: "lena@example.com", jobTitle: "Product marketing", name: "Lena Fischer" },
  alex: { department: "Engineering", email: "alex@example.com", jobTitle: "Software engineer", name: "Alex Morgan" },
  jordan: { department: "Engineering", email: "jordan@example.com", jobTitle: "Software engineer", name: "Jordan Park" },
};

/* -------------------------------------------------------------- calendar */

// day: days from today (negative = past). Past meetings get notes.
const events = [
  {
    attendees: ["omar", "priya", "sam", "daniel", "lena"],
    day: 0,
    description: "Walk through the launch checklist and decide what blocks general availability.",
    hour: 14,
    key: "go-no-go",
    makeMeeting: true,
    minutes: 45,
    owner: "maya",
    title: "Dispatch 2.0 go or no-go prep",
  },
  {
    attendees: ["omar", "priya", "alex", "jordan"],
    day: -2,
    description: "Progress against the launch plan, blockers, and next week's focus.",
    hour: 10,
    key: "product-sync",
    makeMeeting: true,
    minutes: 30,
    owner: "maya",
    title: "Weekly product sync",
  },
  {
    attendees: ["maya", "daniel"],
    day: -3,
    hour: 15,
    key: "customer-call",
    makeMeeting: true,
    minutes: 30,
    owner: "sam",
    title: "Harbor HVAC migration call",
  },
  {
    attendees: ["omar", "priya", "sam", "daniel", "lena", "alex", "jordan"],
    day: -11,
    hour: 9,
    key: "standup",
    minute: 15,
    minutes: 15,
    owner: "maya",
    recurrence: { recurrenceByWeekday: [1, 2, 3, 4, 5], recurrenceFreq: "weekly" },
    title: "Daily standup",
  },
  {
    attendees: ["omar", "priya", "alex", "jordan"],
    day: 3,
    description: "Size the last week of launch work and pick what moves to 2.1.",
    hour: 10,
    key: "sprint-planning",
    makeMeeting: true,
    minutes: 60,
    owner: "omar",
    title: "Sprint planning",
  },
  {
    attendees: ["maya", "omar", "lena"],
    day: 3,
    description: "Review onboarding v3 before it goes to beta customers.",
    hour: 14,
    key: "design-critique",
    makeMeeting: true,
    minutes: 45,
    owner: "priya",
    title: "Design critique: onboarding v3",
  },
  {
    attendees: ["maya", "sam", "lena"],
    day: 4,
    description: "Six customers try the new schedule and tell us what is missing.",
    hour: 11,
    key: "advisory-board",
    makeMeeting: true,
    minutes: 60,
    owner: "daniel",
    title: "Customer advisory board",
  },
  {
    attendees: ["omar"],
    day: 5,
    hour: 16,
    key: "one-on-one",
    makeMeeting: true,
    minutes: 30,
    owner: "maya",
    title: "Maya and Omar 1:1",
  },
  {
    attendees: ["maya", "priya", "sam"],
    day: 6,
    hour: 13,
    key: "launch-copy",
    minutes: 30,
    owner: "lena",
    title: "Launch email and release notes review",
  },
];

const pastNotes = {
  "go-no-go": {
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
  "product-sync": {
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
  "customer-call": {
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

/* -------------------------------------------------------------------- chat */

const channels = [
  { members: Object.keys(people), name: "dispatch-launch", topic: "Dispatch 2.0 launch, December 8" },
  { members: ["maya", "priya", "omar", "lena", "alex"], name: "design", topic: "Design reviews and assets" },
  { members: ["maya", "sam", "daniel", "omar"], name: "support", topic: "Customer issues and escalations" },
  { members: Object.keys(people), name: "random", topic: "Everything else" },
];

// at: minutes before now. reply: index of the parent message in the same room.
const chat = {
  general: [
    { at: 4320, by: "lena", text: "Welcome to the new workspace. Channels for each team are in the sidebar, and #dispatch-launch is where launch updates go." },
    { at: 4310, by: "maya", reactions: { wave: ["omar", "priya", "sam"] }, text: "Thanks Lena. Please move launch threads over from email this week." },
    { at: 1460, by: "daniel", text: "Reminder: customer advisory board is next Thursday at 11. Six customers confirmed." },
  ],
  "dispatch-launch": [
    { at: 2900, by: "maya", text: "Launch plan v2 is attached. GA stays on **December 8**. Please read the timeline and risks before Friday's review.", file: "dispatch-2-launch-brief.pdf" },
    { at: 2890, by: "priya", reactions: { eyes: ["omar", "sam"] }, text: "Read it. Onboarding v3 goes to beta on the 26th, that matches." },
    { at: 1500, by: "omar", text: "Calendar sync status for big accounts:\n- p95 is 4.2 s with more than 50 crews\n- the fix batches crew lookups\n- staging is at 900 ms" },
    { at: 1495, by: "maya", reply: 2, text: "Nice. Is it safe to merge before the freeze on the 24th?" },
    { at: 1480, by: "omar", reply: 2, text: "Yes. I want one more run against the 200 crew load test first." },
    { at: 1470, by: "alex", reply: 2, text: "The load test is in CI now. It runs on every merge to main." },
    { at: 1460, by: "omar", reply: 2, reactions: { white_check_mark: ["maya", "alex"] }, text: "Passed at 870 ms p95. Merging tomorrow morning." },
    { at: 300, by: "sam", text: "Help center draft is ready for review: 6 articles, including the job board to schedule migration guide." },
    { at: 290, by: "lena", reactions: { tada: ["maya", "priya", "daniel"] }, text: "Release notes draft is in the same folder. I kept it to one page." },
    { at: 95, by: "daniel", text: "Harbor HVAC confirmed the January 10 weekend for their switch. The other large account answers Monday." },
    { at: 40, by: "maya", reactions: { rocket: ["omar", "priya", "sam", "lena"] }, text: "Notes from today's go or no-go prep are on the meeting page. Short version: we launch on December 8, and the job board stays behind a setting until January 31." },
  ],
  design: [
    { at: 1700, by: "priya", text: "Onboarding v3 flow. Three screens instead of five; crew import moves to after the first booked job.", file: "onboarding-flow-v3.png" },
    { at: 1690, by: "maya", text: "Much shorter. Can step 2 default the map to the address from step 1?" },
    { at: 1680, by: "priya", reactions: { thumbsup: ["maya"] }, text: "Already does, see the second note on the board." },
    { at: 600, by: "lena", text: "Can I use this board in the launch email? It explains the change better than words." },
  ],
  support: [
    { at: 2000, by: "sam", text: "Ticket volume this week: 142, down 9%. Most common topic is still recurring jobs." },
    { at: 800, by: "daniel", text: "Harbor HVAC asked whether crew colors carry over to the new schedule. They do, right?" },
    { at: 790, by: "omar", text: "They do. Colors, crew order and skills all carry over." },
  ],
  random: [
    { at: 3000, by: "jordan", text: "Coffee machine on the 3rd floor is fixed." },
    { at: 2990, by: "alex", reactions: { joy: ["maya", "priya", "jordan"] }, text: "Best news this week." },
  ],
};

const directMessages = [
  {
    messages: [
      { at: 180, by: "omar", text: "Do you have 10 minutes before the go or no-go prep? I want to show you the sync numbers." },
      { at: 175, by: "maya", text: "Sure, call me at 1:45." },
    ],
    with: ["maya", "omar"],
  },
  {
    messages: [
      { at: 620, by: "priya", text: "I'll send the onboarding board to Lena for the launch email, if that's ok with you." },
      { at: 615, by: "maya", text: "Yes, go ahead." },
    ],
    with: ["maya", "priya"],
  },
];

const agentSpec = {
  avatarColor: "teal",
  description: "Answers questions about the Dispatch 2.0 launch from chat, meetings and calendars.",
  instructions: [
    "You help the Fieldstone team ship Dispatch 2.0, which launches on December 8.",
    "Answer from the launch channel, meeting notes and calendars. Say where an answer came from.",
    "Keep answers short. Use a list for anything with more than two items. If something is not in the sources, say so.",
  ].join("\n"),
  kind: "nocode",
  modelTier: "quality",
  name: "Launch assistant",
  tools: ["search_messages", "calendar", "meetings", "todos"],
  visibility: "workspace",
};

/* --------------------------------------------------------------- helpers */

const log = (...parts) => process.stdout.write(`${parts.join(" ")}\n`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function devPassword(email) {
  return crypto.createHmac("sha256", authSecret).update(`openmeet-dev-login:${email}`).digest("base64url");
}

function localSlot(day, hour, minute = 0) {
  const value = new Date();
  value.setDate(value.getDate() + day);
  value.setHours(hour, minute, 0, 0);
  return value;
}

function cuidLike() {
  return `c${crypto.randomBytes(12).toString("hex")}`;
}

async function ensurePerson(db, person) {
  const existing = await db.query(`SELECT id FROM "User" WHERE email = $1`, [person.email]);
  const id = existing.rows[0]?.id ?? cuidLike();
  const passwordHash = await hashPassword(devPassword(person.email));

  await db.query("BEGIN");
  try {
    await db.query(
      `INSERT INTO "User" (id, email, "emailVerified", name, "jobTitle", department, "timeZone", "preferredLanguage")
       VALUES ($1, $2, true, $3, $4, $5, $6, $7)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, "jobTitle" = EXCLUDED."jobTitle",
         department = EXCLUDED.department, "emailVerified" = true`,
      [id, person.email, person.name, person.jobTitle, person.department, timeZone, person.language ?? "en"],
    );
    await db.query(
      `INSERT INTO "Organization" (id, name, slug) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
      [ORGANIZATION.id, ORGANIZATION.name, ORGANIZATION.slug],
    );
    await db.query(
      `INSERT INTO "Membership" (id, "organizationId", "userId", role)
       VALUES ($1, $2, $3, $4) ON CONFLICT ("organizationId", "userId") DO NOTHING`,
      [cuidLike(), ORGANIZATION.id, id, person === people.maya ? "admin" : "member"],
    );
    await db.query(
      `INSERT INTO "ExternalIdentity" (id, provider, tid, oid, "userId")
       VALUES ($1, 'dev', 'openmeet-local', $2, $2) ON CONFLICT DO NOTHING`,
      [cuidLike(), id],
    );
    await db.query(
      `INSERT INTO "Account" (id, "accountId", "providerId", "userId", password)
       VALUES ($1, $2, 'credential', $2, $3)
       ON CONFLICT ("providerId", "accountId") DO UPDATE SET password = EXCLUDED.password`,
      [cuidLike(), id, passwordHash],
    );
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
  return id;
}

class Session {
  constructor(person) {
    this.person = person;
    this.cookie = "";
  }

  async signIn() {
    let response;
    // Better Auth limits sign-in to a few requests per 10 seconds in
    // production builds; wait it out instead of failing the whole seed.
    for (let attempt = 0; attempt < 8; attempt += 1) {
      response = await fetch(`${baseUrl}/api/auth/sign-in/email`, {
        body: JSON.stringify({ email: this.person.email, password: devPassword(this.person.email) }),
        headers: { "content-type": "application/json", origin: authOrigin },
        method: "POST",
      });
      if (response.status !== 429) break;
      const wait = Number(response.headers.get("x-retry-after") ?? response.headers.get("retry-after") ?? "10");
      log(`  sign-in rate limited for ${this.person.email}, waiting ${wait}s`);
      await sleep((Number.isFinite(wait) && wait > 0 ? wait + 1 : 11) * 1000);
    }
    if (response.status === 429) {
      throw new Error(`Could not sign in as ${this.person.email}: still rate limited (HTTP 429) after retrying.`);
    }
    if (!response.ok) {
      throw new Error(
        `Could not sign in as ${this.person.email} (HTTP ${response.status}). Is OPENMEET_DEV_LOGIN=1 set on ${baseUrl}?`,
      );
    }
    this.cookie = response.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  }

  async request(method, route, body, { form } = {}) {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const headers = { cookie: this.cookie, origin: authOrigin };
      let payload;
      if (form) payload = form;
      else if (body !== undefined) {
        headers["content-type"] = "application/json";
        payload = JSON.stringify(body);
      }
      const response = await fetch(`${baseUrl}${route}`, { body: payload, headers, method });
      if (response.status === 429) {
        const wait = Number(response.headers.get("retry-after") ?? "10");
        log(`  rate limited on ${route}, waiting ${wait}s`);
        await sleep((wait + 1) * 1000);
        continue;
      }
      const text = await response.text();
      const json = text ? JSON.parse(text) : {};
      if (!response.ok) {
        throw new Error(`${method} ${route} failed (HTTP ${response.status}): ${json.message ?? text.slice(0, 200)}`);
      }
      return json;
    }
    throw new Error(`${method} ${route} kept hitting the rate limit.`);
  }
}

function isoWithOffset(date) {
  return date.toISOString();
}

/* ------------------------------------------------------------- calendar */

async function seedCalendar(db, ids, sessions) {
  const created = [];
  for (const event of events) {
    const ownerId = ids[event.owner];
    const existing = await db.query(
      `SELECT id, "meetingId" FROM "CalendarEvent" WHERE "ownerId" = $1 AND title = $2 AND "recurrenceParentId" IS NULL LIMIT 1`,
      [ownerId, event.title],
    );
    if (existing.rowCount) {
      log(`  calendar: "${event.title}" exists`);
      created.push({ ...event, eventId: existing.rows[0].id, meetingId: existing.rows[0].meetingId, fresh: false });
      continue;
    }

    // The API only accepts meetings in the future, so past events are created
    // a few weeks ahead and then moved back to their real time.
    const shiftDays = event.day <= 0 ? 28 : 0;
    const startsAt = localSlot(event.day + shiftDays, event.hour, event.minute ?? 0);
    const endsAt = new Date(startsAt.getTime() + event.minutes * 60_000);
    const response = await sessions[event.owner].request("POST", "/api/calendar/events", {
      attendeeEmails: event.attendees.map((key) => people[key].email),
      description: event.description ?? null,
      endsAt: isoWithOffset(endsAt),
      makeMeeting: Boolean(event.makeMeeting),
      scheduledTimeZone: timeZone,
      startsAt: isoWithOffset(startsAt),
      title: event.title,
      visibility: "org_details",
      ...(event.recurrence ?? {}),
    });
    const row = await db.query(`SELECT id, "meetingId" FROM "CalendarEvent" WHERE "ownerId" = $1 AND title = $2 ORDER BY "createdAt" DESC LIMIT 1`, [ownerId, event.title]);
    const eventId = row.rows[0]?.id ?? response.event?.id;
    const meetingId = row.rows[0]?.meetingId ?? null;

    if (shiftDays) {
      const shift = `${shiftDays} days`;
      await db.query(
        `UPDATE "CalendarEvent" SET "startsAt" = "startsAt" - $2::interval, "endsAt" = "endsAt" - $2::interval WHERE id = $1`,
        [eventId, shift],
      );
      if (meetingId) {
        await db.query(
          `UPDATE "Meeting" SET "scheduledAt" = "scheduledAt" - $2::interval,
             "createdAt" = LEAST("createdAt", "scheduledAt" - $2::interval - interval '3 days')
           WHERE id = $1`,
          [meetingId, shift],
        );
      }
    }
    log(`  calendar: created "${event.title}"`);
    created.push({ ...event, eventId, fresh: true, meetingId });
  }
  return created;
}

function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(value), "utf8").digest("hex");
}

async function seedNotes(db, ids, calendar) {
  for (const event of calendar) {
    const notes = pastNotes[event.key];
    if (!notes || !event.meetingId) continue;
    const has = await db.query(`SELECT 1 FROM "EnhancedNotes" WHERE "meetingId" = $1`, [event.meetingId]);
    if (has.rowCount) {
      log(`  notes: "${event.title}" exists`);
      continue;
    }
    const meeting = await db.query(`SELECT "scheduledAt" FROM "Meeting" WHERE id = $1`, [event.meetingId]);
    const start = new Date(meeting.rows[0].scheduledAt);
    let offset = 0;
    const segments = notes.segments.map(([key, language, text, translation]) => {
      const segment = {
        language,
        speaker: people[key].name,
        speakerId: ids[key],
        start: offset,
        startedAt: new Date(start.getTime() + offset * 1000).toISOString(),
        text,
      };
      if (translation) Object.defineProperty(segment, "translation", { enumerable: false, value: translation });
      offset += 20 + Math.round(text.length / 4);
      return segment;
    });
    const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    const text = segments.map((segment) => `[${clock(segment.start)}] ${segment.speaker}: ${segment.text}`).join("\n");
    const transcriptDigest = digest({ provider: "openmeet-live", segments, text });
    const endedAt = new Date(start.getTime() + event.minutes * 60_000);

    await db.query("BEGIN");
    try {
      await db.query(`UPDATE "Meeting" SET "endedAt" = $2, "lastActiveAt" = $2 WHERE id = $1`, [event.meetingId, endedAt]);
      await db.query(
        `INSERT INTO "Transcript" (id, "meetingId", text, segments, provider, digest, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4::jsonb, 'openmeet-live', $5, $6, $6)`,
        [cuidLike(), event.meetingId, text, JSON.stringify(segments), transcriptDigest, endedAt],
      );
      for (const segment of segments) {
        await db.query(
          `INSERT INTO "LiveTranscriptSegment" (id, "meetingId", "speakerId", "speakerName", language, text, translations, "startedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)`,
          [cuidLike(), event.meetingId, segment.speakerId, segment.speaker, segment.language, segment.text,
            JSON.stringify(segment.translation ? { en: segment.translation } : {}), new Date(segment.startedAt)],
        );
      }
      await db.query(
        `INSERT INTO "EnhancedNotes" (id, "meetingId", "contentMd", "summaryMd", "actionItems", provider, template, language,
           status, "sourceRevision", "sourceDigest", version, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5::jsonb, 'bedrock', 'general', 'en', 'done', 1, $6, 1, $7, $7)`,
        [cuidLike(), event.meetingId, notes.contentMd, notes.summaryMd, JSON.stringify(notes.actionItems), transcriptDigest,
          new Date(endedAt.getTime() + 90_000)],
      );
      for (const item of notes.actionItems) {
        const normalized = normalizeGeneratedActionItemText(item.item.replace(/\s+/g, " ").trim());
        await db.query(
          `INSERT INTO "ActionItem" (id, "meetingId", text, "normalizedText", owner, due, source, "sourceHash")
           VALUES ($1, $2, $3, $4, $5, $6, 'ai', $7) ON CONFLICT DO NOTHING`,
          [cuidLike(), event.meetingId, item.item, normalized, item.owner, item.due,
            `ai:v1:${crypto.createHash("sha256").update(normalized, "utf8").digest("hex")}`],
        );
      }
      await db.query("COMMIT");
      log(`  notes: wrote "${event.title}"`);
    } catch (error) {
      await db.query("ROLLBACK");
      throw error;
    }
  }
}

/* ----------------------------------------------------------------- chat */

// A room counts as seeded when the first scripted message is already there.
async function roomHasScript(session, roomId, script) {
  const history = await session.request("GET", `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages?count=100`);
  const messages = history.data?.messages ?? [];
  return messages.some((message) => message.text?.trim() === script[0].text);
}

async function postScript(sessions, roomId, script, posted) {
  const ids = [];
  for (const entry of script) {
    const session = sessions[entry.by];
    const threadId = entry.reply !== undefined ? ids[entry.reply] : undefined;
    let message;
    if (entry.file) {
      const bytes = await readFile(path.join(scriptDir, "demo-assets", entry.file));
      const form = new FormData();
      const type = entry.file.endsWith(".pdf") ? "application/pdf" : "image/png";
      form.set("file", new Blob([bytes], { type }), entry.file);
      form.set("text", entry.text);
      const response = await session.request("POST", `/api/messaging/rooms/${encodeURIComponent(roomId)}/uploads`, undefined, { form });
      message = response.data.message;
    } else {
      const response = await session.request("POST", `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages`, {
        text: entry.text,
        ...(threadId ? { threadId } : {}),
      });
      message = response.data.message;
    }
    ids.push(message.id);
    posted.push({ at: entry.at, id: message.id, parentId: threadId ?? null, roomId });
    for (const [emoji, reactors] of Object.entries(entry.reactions ?? {})) {
      for (const reactor of reactors) {
        await sessions[reactor].request(
          "POST",
          `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages/${encodeURIComponent(message.id)}/reactions`,
          { emoji, react: true },
        );
      }
    }
  }
}

async function seedChat(sessions, ids) {
  const maya = sessions.maya;
  const posted = [];
  const rooms = (await maya.request("GET", "/api/messaging/rooms")).data.rooms;
  const roomByName = new Map(rooms.map((room) => [room.name, room]));

  // Everyone opens messaging once so their chat account exists.
  for (const session of Object.values(sessions)) await session.request("GET", "/api/messaging/rooms");

  for (const channel of channels) {
    let room = roomByName.get(channel.name);
    if (!room) {
      const memberUserIds = channel.members.filter((key) => key !== "maya").map((key) => ids[key]);
      room = (await maya.request("POST", "/api/messaging/rooms", { memberUserIds, name: channel.name })).data.room;
      log(`  chat: created #${channel.name}`);
      try {
        await maya.request("PATCH", `/api/messaging/rooms/${encodeURIComponent(room.id)}/settings`, { topic: channel.topic });
      } catch (error) {
        log(`  chat: could not set the topic of #${channel.name}: ${error.message}`);
      }
    }
    channel.roomId = room.id;
  }

  const general = roomByName.get("general") ?? rooms.find((room) => room.id === "GENERAL");
  const scripts = [
    ...(general ? [{ roomId: general.id, script: chat.general, label: "#general" }] : []),
    ...channels.map((channel) => ({ label: `#${channel.name}`, roomId: channel.roomId, script: chat[channel.name] })),
  ];

  for (const { label, roomId, script } of scripts) {
    if (await roomHasScript(maya, roomId, script)) {
      log(`  chat: ${label} already has messages`);
      continue;
    }
    await postScript(sessions, roomId, script, posted);
    log(`  chat: posted ${script.length} messages in ${label}`);
  }

  for (const dm of directMessages) {
    const [first, second] = dm.with;
    const room = (await sessions[first].request("POST", "/api/messaging/dms", { targetUserIds: [ids[second]] })).data.room;
    if (await roomHasScript(sessions[first], room.id, dm.messages)) {
      log(`  chat: DM ${people[first].name} / ${people[second].name} already has messages`);
      continue;
    }
    await postScript(sessions, room.id, dm.messages, posted);
    log(`  chat: posted ${dm.messages.length} messages in DM ${people[first].name} / ${people[second].name}`);
  }

  return { launchRoomId: channels.find((channel) => channel.name === "dispatch-launch").roomId, posted };
}

function backdate(posted) {
  if (posted.length === 0) return;
  const now = Date.now();
  const updates = posted.map((entry) => ({ id: entry.id, parentId: entry.parentId, roomId: entry.roomId, ts: now - entry.at * 60_000 }));
  const script = `
    const updates = ${JSON.stringify(updates)};
    const rc = db.getSiblingDB("rocketchat");
    const rooms = {}; const threads = {};
    for (const u of updates) {
      const ts = new Date(u.ts);
      rc.rocketchat_message.updateOne({ _id: u.id }, { $set: { ts, _updatedAt: ts } });
      rc.rocketchat_uploads.updateMany({ "_id": { $in: (rc.rocketchat_message.findOne({ _id: u.id })?.files ?? []).map(f => f._id) } }, { $set: { uploadedAt: ts } });
      if (!rooms[u.roomId] || rooms[u.roomId] < u.ts) rooms[u.roomId] = u.ts;
      if (u.parentId && (!threads[u.parentId] || threads[u.parentId] < u.ts)) threads[u.parentId] = u.ts;
    }
    for (const [id, ts] of Object.entries(threads)) rc.rocketchat_message.updateOne({ _id: id }, { $set: { tlm: new Date(ts) } });
    // Joins and topic changes happened when the room was created: move them before the first message.
    for (const id of Object.keys(rooms)) {
      const first = Math.min(...updates.filter((u) => u.roomId === id).map((u) => u.ts));
      rc.rocketchat_message.updateMany({ rid: id, t: { $exists: true }, ts: { $gt: new Date(first) } }, { $set: { ts: new Date(first - 60000) } });
    }
    for (const [id, ts] of Object.entries(rooms)) {
      const last = rc.rocketchat_message.find({ rid: id, tmid: { $exists: false } }).sort({ ts: -1 }).limit(1).toArray()[0];
      rc.rocketchat_room.updateOne({ _id: id }, { $set: { lm: new Date(ts), ...(last ? { lastMessage: last } : {}) } });
    }
    print("backdated " + updates.length);
  `;
  try {
    const output = execFileSync("docker", ["exec", "-i", mongoContainer, "mongosh", "--quiet", "--eval", script], { encoding: "utf8" });
    log(`  chat: ${output.trim()} messages`);
  } catch (error) {
    log(`  chat: could not backdate messages through ${mongoContainer} (${error.message.split("\n")[0]}); they keep the time they were posted.`);
  }
}

/* ---------------------------------------------------------------- agent */

async function seedAgent(db, ids, sessions, launchRoomId) {
  const maya = sessions.maya;
  const existing = await db.query(
    `SELECT id FROM "Agent" WHERE "createdById" = $1 AND name = $2 AND status <> 'archived' LIMIT 1`,
    [ids.maya, agentSpec.name],
  );
  let agentId = existing.rows[0]?.id;
  if (!agentId) {
    const created = await maya.request("POST", "/api/agents", agentSpec);
    agentId = created.data.agent?.id ?? created.data.id;
    log(`  agent: created "${agentSpec.name}"`);
  } else {
    log(`  agent: "${agentSpec.name}" exists`);
  }
  await maya.request("POST", `/api/agents/${agentId}/publish`, { published: true });
  if (launchRoomId) {
    const installed = await db.query(`SELECT 1 FROM "AgentInstall" WHERE "agentId" = $1 AND "roomId" = $2`, [agentId, launchRoomId]);
    if (!installed.rowCount) {
      await maya.request("POST", `/api/agents/${agentId}/installs`, { roomId: launchRoomId });
      log("  agent: added to #dispatch-launch");
    }
  }
}

/* ----------------------------------------------------------------- main */

const db = new Client({ connectionString: databaseUrl });
await db.connect();

try {
  await checkSeedDatabase(db);
  log("People");
  const ids = {};
  for (const [key, person] of Object.entries(people)) {
    ids[key] = await ensurePerson(db, person);
    log(`  ${person.name} <${person.email}>`);
  }

  log(`Signing in through ${baseUrl}`);
  const sessions = {};
  for (const [key, person] of Object.entries(people)) {
    sessions[key] = new Session(person);
    await sessions[key].signIn();
  }

  log("Calendar and meetings");
  const calendar = await seedCalendar(db, ids, sessions);
  await seedNotes(db, ids, calendar);

  // Chat and agents need Rocket.Chat. Without it, the rest of the demo still loads.
  let launchRoomId = null;
  let chatReady = !args.has("skip-chat");
  if (chatReady) {
    log("Chat");
    try {
      const result = await seedChat(sessions, ids);
      launchRoomId = result.launchRoomId;
      backdate(result.posted);
    } catch (error) {
      chatReady = false;
      log(`  chat: skipped (${error.message}). Is Rocket.Chat running? See scripts/dev-services.sh.`);
    }
  }

  if (chatReady && !args.has("skip-agent")) {
    log("Agent");
    await seedAgent(db, ids, sessions, launchRoomId);
  }

  log(`Done. Sign in with developer sign-in as ${people.maya.name} (${people.maya.email}).`);
} finally {
  await db.end();
}
