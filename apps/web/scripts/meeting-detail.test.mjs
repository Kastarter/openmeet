import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  isPlayableRecording,
  serializeMeetingDetail,
  serializeMeetingNotes,
  serializeMeetingRecordings,
} from "../lib/meeting-detail.mjs";

const portalRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function meetingRow(overrides = {}) {
  return {
    agenda: "Plan the launch",
    cancelledAt: null,
    createdAt: new Date("2026-11-20T08:00:00.000Z"),
    durationMinutes: 45,
    editVersion: 3,
    endedAt: null,
    id: "m1",
    invites: [
      { email: "Omar@Example.com", isCoHost: false, name: "Omar Haddad", optionality: "required", rsvpStatus: "accepted" },
      { email: "priya@example.com", isCoHost: true, name: null, optionality: "optional", rsvpStatus: null },
    ],
    lastActiveAt: null,
    lobbyEnabled: true,
    meetingType: "regular",
    organizer: { email: "maya@example.com", id: "u-maya", name: "Maya Chen", personalRoomSlug: null },
    organizerId: "u-maya",
    scheduledAt: new Date("2026-11-29T10:00:00.000Z"),
    scheduledTimeZone: "Asia/Riyadh",
    slug: "launch-abc",
    title: "Launch review",
    ...overrides,
  };
}

const now = new Date("2026-11-29T10:10:00.000Z");

test("meeting detail reports the schedule, invitees and the organizer as host", () => {
  const detail = serializeMeetingDetail(meetingRow(), { email: "maya@example.com", id: "u-maya" }, now);
  assert.equal(detail.startsAt, "2026-11-29T10:00:00.000Z");
  assert.equal(detail.endsAt, "2026-11-29T10:45:00.000Z");
  assert.equal(detail.lifecycle, "live");
  assert.equal(detail.lobbyEnabled, true);
  assert.equal(detail.path, "/m/launch-abc");
  assert.equal(detail.version, 3);
  assert.deepEqual(detail.viewer, { isHost: true, isOrganizer: true, rsvpStatus: null });
  assert.deepEqual(detail.invites[1], {
    email: "priya@example.com",
    isCoHost: true,
    name: null,
    optionality: "optional",
    rsvpStatus: null,
  });
  assert.deepEqual(detail.organizer, { email: "maya@example.com", id: "u-maya", name: "Maya Chen" });
  assert.equal("personalRoomSlug" in detail.organizer, false, "no personal room slug leaks");
});

test("an invitee sees their own RSVP (email match ignores case) and is not host", () => {
  const detail = serializeMeetingDetail(meetingRow(), { email: "omar@example.com", id: "u-omar" }, now);
  assert.deepEqual(detail.viewer, { isHost: false, isOrganizer: false, rsvpStatus: "accepted" });
});

test("webinar co-hosts are hosts; regular meeting co-host flags are not", () => {
  const viewer = { email: "priya@example.com", id: "u-priya" };
  assert.equal(serializeMeetingDetail(meetingRow(), viewer, now).viewer.isHost, false);
  assert.equal(serializeMeetingDetail(meetingRow({ meetingType: "webinar" }), viewer, now).viewer.isHost, true);
});

test("lifecycle follows cancellation, end and the 15 minute grace", () => {
  const viewer = { email: "maya@example.com", id: "u-maya" };
  assert.equal(serializeMeetingDetail(meetingRow({ cancelledAt: now }), viewer, now).lifecycle, "cancelled");
  assert.equal(serializeMeetingDetail(meetingRow({ endedAt: now }), viewer, now).lifecycle, "ended");
  assert.equal(
    serializeMeetingDetail(meetingRow(), viewer, new Date("2026-11-29T09:00:00.000Z")).lifecycle,
    "upcoming",
  );
  assert.equal(
    serializeMeetingDetail(meetingRow(), viewer, new Date("2026-11-29T11:30:00.000Z")).lifecycle,
    "expired",
  );
  // An instant meeting (no schedule) starts at creation.
  const instant = serializeMeetingDetail(meetingRow({ scheduledAt: null, scheduledTimeZone: null }), viewer, now);
  assert.equal(instant.startsAt, "2026-11-20T08:00:00.000Z");
  assert.equal(instant.scheduledAt, null);
});

test("only uploaded, live recordings are listed, oldest first, without storage details", () => {
  const base = {
    contentType: null,
    deletedAt: null,
    durationSeconds: 61,
    failedAt: null,
    passwordHash: null,
    sizeBytes: 1024n,
    status: "uploaded",
  };
  const recordings = serializeMeetingRecordings([
    { ...base, createdAt: new Date("2026-11-29T11:00:00Z"), id: "r2", passwordHash: "hash", contentType: "video/webm" },
    { ...base, createdAt: new Date("2026-11-29T10:00:00Z"), id: "r1" },
    { ...base, createdAt: new Date("2026-11-29T10:30:00Z"), id: "live", status: "recording" },
    { ...base, createdAt: new Date("2026-11-29T10:40:00Z"), id: "gone", deletedAt: now },
    { ...base, createdAt: new Date("2026-11-29T10:50:00Z"), id: "broken", failedAt: now },
  ]);
  assert.deepEqual(recordings.map((item) => item.id), ["r1", "r2"]);
  assert.deepEqual(recordings[1], {
    contentType: "video/webm",
    createdAt: "2026-11-29T11:00:00.000Z",
    durationSeconds: 61,
    id: "r2",
    passwordProtected: true,
    playbackPath: "/api/recordings/r2/playback",
    sizeBytes: 1024,
  });
  assert.equal(JSON.stringify(recordings).includes("hash"), false, "no password hash");
  assert.equal(recordings[0].contentType, "video/mp4");
  assert.equal(isPlayableRecording({ deletedAt: null, failedAt: null, status: "ingesting" }), false);
});

test("notes keep summary, notes and action items and drop transcript segments", () => {
  const notes = serializeMeetingNotes({
    actionItems: [],
    aiNotes: {
      actionItems: [{ due: "Friday", item: "Ship the beta", owner: "Omar" }, { item: "  " }, "junk"],
      contentMd: "# Notes",
      error: null,
      language: "en",
      status: "ready",
      summaryMd: "We agreed to ship.",
      updatedAt: "2026-11-29T11:00:00.000Z",
      version: 2,
    },
    meeting: { id: "m1", title: "Launch review" },
    roughNote: null,
    transcript: { provider: "openmeet-live", segments: [{ text: "big" }], text: "Maya: hello", updatedAt: "2026-11-29T11:00:00.000Z" },
  });
  assert.deepEqual(notes.actionItems, [{ done: false, due: "Friday", id: "notes-0", owner: "Omar", text: "Ship the beta" }]);
  assert.equal(notes.aiNotes.summaryMd, "We agreed to ship.");
  assert.deepEqual(notes.transcript, { provider: "openmeet-live", text: "Maya: hello", updatedAt: "2026-11-29T11:00:00.000Z" });
  assert.equal("segments" in notes.transcript, false);
});

test("tracked action items win over the notes JSON", () => {
  const notes = serializeMeetingNotes({
    actionItems: [{ done: true, due: null, id: "a1", owner: "Maya", text: "Book the room" }],
    aiNotes: null,
    meeting: { id: "m1", title: "Launch review" },
    roughNote: { contentMd: "mine", updatedAt: "2026-11-29T11:00:00.000Z" },
    transcript: null,
  });
  assert.deepEqual(notes.actionItems, [{ done: true, due: null, id: "a1", owner: "Maya", text: "Book the room" }]);
  assert.equal(notes.aiNotes, null);
  assert.equal(notes.transcript, null);
});

test("detail and notes routes require a full session and the organizer/invitee check", async () => {
  for (const route of ["detail", "notes"]) {
    const source = await readFile(path.join(portalRoot, `app/api/meetings/[id]/${route}/route.ts`), "utf8");
    assert.match(source, /getCurrentUser\(\)/);
    assert.match(source, /status: 401/);
    assert.match(source, /sessionScope === "invite"/);
    assert.match(source, /status: 404/);
    assert.match(source, /no-store/);
  }
  const detail = await readFile(path.join(portalRoot, "app/api/meetings/[id]/detail/route.ts"), "utf8");
  assert.match(detail, /visibleMeetingByIdWhere\(user, id\)/);
  const notes = await readFile(path.join(portalRoot, "app/api/meetings/[id]/notes/route.ts"), "utf8");
  assert.match(notes, /getMeetingNotesForUser\(user, id\)/);
});
