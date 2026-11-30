// Webinar live console (/webinar/live?slug=…): questions with votes and the
// registration roster, stored per webinar. The call itself is the same
// simulated room as any meeting (call.ts).

import { db, newId } from "../db";
import { httpError, route } from "../http";
import { people, viewer, type PersonKey } from "../people";
import { getMeeting } from "./meetings-data";

export interface WebinarQuestionRow {
  answeredAt: string | null;
  authorName: string;
  authorUserId: string | null;
  content: string;
  createdAt: string;
  id: string;
  upvotes: number;
  voters: string[];
}

export interface WebinarRegistrationRow {
  attended: boolean;
  email: string;
  id: string;
  name: string;
  registeredAt: string;
}

interface WebinarSlice {
  questions: Record<string, WebinarQuestionRow[]>;
  registrations: Record<string, WebinarRegistrationRow[]>;
}

const webinarSlice = db.define<WebinarSlice>("webinar-live", () => ({ questions: {}, registrations: {} }));

const SEED_QUESTIONS: [string, string, number][] = [
  ["Harbor HVAC (Dana Kim)", "Do crew colors and skills carry over from the job board to the new schedule?", 6],
  ["Northline Plumbing", "Can we keep the job board for a few weeks while dispatchers get used to the schedule?", 4],
  ["Sam Rivera", "Where will the migration guide live after the launch?", 2],
];

const SEED_REGISTRANTS: [string, string][] = [
  ["Dana Kim", "dana@harbor-hvac.example"],
  ["Luis Ortega", "luis@northline.example"],
  ["Aisha Rahman", "aisha@brightwater.example"],
  ["Tom Becker", "tom@becker-electric.example"],
];

function ensureSeeded(meetingId: string) {
  const slice = webinarSlice();
  if (!slice.questions[meetingId]) {
    const now = Date.now();
    slice.questions[meetingId] = SEED_QUESTIONS.map(([authorName, content, upvotes], index) => ({
      answeredAt: null,
      authorName,
      authorUserId: authorName === "Sam Rivera" ? people.sam.id : null,
      content,
      createdAt: new Date(now - (30 - index * 6) * 60_000).toISOString(),
      id: newId("q"),
      upvotes,
      voters: [],
    }));
    const team: PersonKey[] = ["sam", "lena", "daniel"];
    slice.registrations[meetingId] = [
      ...SEED_REGISTRANTS.map(([name, email], index) => ({
        attended: false,
        email,
        id: newId("reg"),
        name,
        registeredAt: new Date(now - (5 - index) * 86_400_000).toISOString(),
      })),
      ...team.map((key, index) => ({
        attended: false,
        email: people[key].email,
        id: newId("reg"),
        name: people[key].name,
        registeredAt: new Date(now - (2 + index) * 86_400_000).toISOString(),
      })),
    ];
    db.commit();
  }
  return slice;
}

export function webinarQuestions(meetingId: string) {
  return ensureSeeded(meetingId).questions[meetingId];
}

export function webinarRegistrations(meetingId: string) {
  return ensureSeeded(meetingId).registrations[meetingId];
}

export function questionDto(row: WebinarQuestionRow) {
  return {
    answered: row.answeredAt !== null,
    authorName: row.authorName,
    content: row.content,
    createdAt: row.createdAt,
    id: row.id,
    isMine: row.authorUserId === viewer.id,
    upvotes: row.upvotes,
    voted: row.voters.includes(viewer.id),
  };
}

function webinarOr404(id: string) {
  const meeting = getMeeting(id);
  if (!meeting || meeting.meetingType !== "webinar") httpError(404, { error: "Webinar not found." });
  return meeting;
}

function isHost(id: string) {
  const meeting = webinarOr404(id);
  return meeting.organizerId === viewer.id || meeting.invites.some((entry) => entry.email === viewer.email && entry.isCoHost);
}

function findQuestion(id: string, questionId: string) {
  const row = webinarQuestions(id).find((entry) => entry.id === questionId);
  if (!row) httpError(404, { error: "Question not found." });
  return row;
}

route("GET", "/api/webinars/:id/questions", ({ params }) => {
  webinarOr404(params.id);
  return { questions: webinarQuestions(params.id).map(questionDto) };
});

route("POST", "/api/webinars/:id/questions", ({ params, body }) => {
  webinarOr404(params.id);
  const content = String((body as { content?: unknown } | null)?.content ?? "").trim();
  if (!content) httpError(400, { error: "Write a question first." });
  const row: WebinarQuestionRow = {
    answeredAt: null,
    authorName: viewer.name,
    authorUserId: viewer.id,
    content: content.slice(0, 500),
    createdAt: new Date().toISOString(),
    id: newId("q"),
    upvotes: 0,
    voters: [],
  };
  webinarQuestions(params.id).push(row);
  db.commit();
  return { question: questionDto(row) };
});

route("*", "/api/webinars/:id/questions/:questionId/vote", ({ params, method }) => {
  const row = findQuestion(params.id, params.questionId);
  const voted = row.voters.includes(viewer.id);
  if (method === "POST" && !voted) {
    row.voters.push(viewer.id);
    row.upvotes += 1;
  }
  if (method === "DELETE" && voted) {
    row.voters = row.voters.filter((entry) => entry !== viewer.id);
    row.upvotes = Math.max(0, row.upvotes - 1);
  }
  db.commit();
  return { upvotes: row.upvotes, voted: row.voters.includes(viewer.id) };
});

route("PATCH", "/api/webinars/:id/questions/:questionId", ({ params, body }) => {
  if (!isHost(params.id)) httpError(403, { error: "Only hosts can mark questions answered." });
  const row = findQuestion(params.id, params.questionId);
  row.answeredAt = (body as { answered?: unknown } | null)?.answered ? new Date().toISOString() : null;
  db.commit();
  return { question: questionDto(row) };
});

route("DELETE", "/api/webinars/:id/questions/:questionId", ({ params }) => {
  const row = findQuestion(params.id, params.questionId);
  if (row.authorUserId !== viewer.id && !isHost(params.id)) httpError(403, { error: "You can only delete your own questions." });
  const slice = webinarSlice();
  slice.questions[params.id] = webinarQuestions(params.id).filter((entry) => entry.id !== row.id);
  db.commit();
  return { ok: true };
});

route("POST", "/api/webinars/:id/registrations", ({ params }) => {
  webinarOr404(params.id);
  const rows = webinarRegistrations(params.id);
  let row = rows.find((entry) => entry.email === viewer.email);
  if (!row) {
    row = { attended: false, email: viewer.email, id: newId("reg"), name: viewer.name, registeredAt: new Date().toISOString() };
    rows.push(row);
    db.commit();
  }
  return { registration: row };
});

route("PATCH", "/api/webinars/:id/registrations/:registrationId", ({ params, body }) => {
  const row = webinarRegistrations(params.id).find((entry) => entry.id === params.registrationId);
  if (!row) httpError(404, { error: "Registration not found." });
  if (row.email !== viewer.email && !isHost(params.id)) httpError(403, { error: "Only hosts can change attendance." });
  row.attended = Boolean((body as { attended?: unknown } | null)?.attended);
  db.commit();
  return { registration: row };
});
