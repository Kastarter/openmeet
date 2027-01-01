import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  getJoinLifecycleStatus,
  getServerAnchoredNow,
  getMeetingLifecycleStatus,
  isJoinLifecycleClosed,
  isMeetingUpcoming,
  isPersonalRoomMeeting,
  MEETING_EXPIRY_GRACE_MINUTES,
  splitMeetingLifecycleGroups,
} from "../lib/meeting-lifecycle.mjs";
import {
  getMeetingHeartbeatDelay,
  MEETING_HEARTBEAT_INTERVAL_MS,
  MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS,
  MEETING_HEARTBEAT_RETRY_MAX_MS,
} from "../lib/meeting-heartbeat.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
const files = {
  auth: "lib/auth.ts",
  callSession: "components/call-session-provider.tsx",
  dashboard: "components/dashboard-shell.tsx",
  emailOutbox: "lib/meeting-email-outbox.ts",
  endedState: "components/meeting-ended-state.tsx",
  heartbeatPolicy: "lib/meeting-heartbeat.mjs",
  lifecycle: "lib/meeting-lifecycle.mjs",
  meetingPage: "app/m/[slug]/page.tsx",
  meetingsShell: "components/meetings-shell.tsx",
  personalRoom: "lib/personal-room.ts",
  notesPage: "app/m/[slug]/notes/page.tsx",
  searchProjection: "lib/search/projection.ts",
  statusRoute: "app/api/meetings/[id]/status/route.ts",
  summaries: "lib/meeting-summaries.ts",
};
const sources = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([name, relativePath]) => [
      name,
      await readFile(path.join(portalRoot, relativePath), "utf8"),
    ]),
  ),
);

const now = new Date("2026-07-29T10:00:00.000Z");

function meeting(overrides = {}) {
  return {
    cancelledAt: null,
    createdAt: "2026-07-29T09:30:00.000Z",
    durationMinutes: 30,
    endedAt: null,
    lastActiveAt: null,
    scheduledAt: "2026-07-29T09:45:00.000Z",
    ...overrides,
  };
}

function section(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);

  assert.notEqual(startIndex, -1, `Missing source section: ${start}`);
  assert.notEqual(endIndex, -1, `Missing source section terminator: ${end}`);
  return source.slice(startIndex, endIndex);
}

test("meeting lifecycle truth table covers upcoming, live, ended, expired, cancelled, and instant rooms", () => {
  assert.equal(MEETING_EXPIRY_GRACE_MINUTES, 15);

  const cases = [
    {
      expected: "upcoming",
      label: "upcoming",
      value: meeting({ scheduledAt: "2026-07-29T10:30:00.000Z" }),
    },
    {
      expected: "live",
      label: "live",
      value: meeting(),
    },
    {
      expected: "ended",
      label: "ended",
      value: meeting({ endedAt: "2026-07-29T09:55:00.000Z" }),
    },
    {
      expected: "expired",
      label: "expired",
      value: meeting({ scheduledAt: "2026-07-29T09:00:00.000Z" }),
    },
    {
      expected: "cancelled",
      label: "cancelled",
      value: meeting({ cancelledAt: "2026-07-29T09:55:00.000Z" }),
    },
    {
      expected: "live",
      label: "instant",
      value: meeting({
        createdAt: "2026-07-29T09:30:00.000Z",
        scheduledAt: null,
      }),
    },
  ];

  for (const { expected, label, value } of cases) {
    assert.equal(getMeetingLifecycleStatus(value, now), expected, label);
  }
});

test("expiry uses the scheduled duration plus the fifteen-minute grace", () => {
  const value = meeting({
    durationMinutes: 30,
    scheduledAt: "2026-07-29T09:15:00.000Z",
  });

  assert.equal(
    getMeetingLifecycleStatus(value, new Date("2026-07-29T10:00:00.000Z")),
    "live",
  );
  assert.equal(
    getMeetingLifecycleStatus(value, new Date("2026-07-29T10:00:00.001Z")),
    "expired",
  );

  const longMeeting = meeting({
    durationMinutes: 240,
    scheduledAt: "2026-07-29T07:00:00.000Z",
  });
  assert.equal(
    getMeetingLifecycleStatus(
      longMeeting,
      new Date("2026-07-29T11:15:00.000Z"),
    ),
    "live",
    "the configured duration is honored before applying grace",
  );

  const recentlyActive = meeting({
    durationMinutes: 30,
    lastActiveAt: "2026-07-29T10:14:00.000Z",
    scheduledAt: "2026-07-29T09:15:00.000Z",
  });
  assert.equal(
    getMeetingLifecycleStatus(
      recentlyActive,
      new Date("2026-07-29T10:15:00.000Z"),
    ),
    "live",
    "recent room activity extends a meeting beyond its planned window",
  );
  assert.equal(
    getMeetingLifecycleStatus(
      recentlyActive,
      new Date("2026-07-29T10:29:00.001Z"),
    ),
    "expired",
    "stale activity cannot keep a room live indefinitely",
  );
});

test("upcoming classification excludes instant rooms and closed meetings", () => {
  assert.equal(
    isMeetingUpcoming(
      meeting({ createdAt: "2026-07-29T09:30:00.000Z", scheduledAt: null }),
      now,
    ),
    false,
  );
  assert.equal(isMeetingUpcoming(meeting(), now), true);
  assert.equal(
    isMeetingUpcoming(
      meeting({ scheduledAt: "2026-07-29T10:30:00.000Z" }),
      now,
    ),
    true,
  );
  assert.equal(
    isMeetingUpcoming(
      meeting({ endedAt: "2026-07-29T09:55:00.000Z" }),
      now,
    ),
    false,
  );
  assert.equal(
    isMeetingUpcoming(
      meeting({ scheduledAt: "2026-07-29T09:00:00.000Z" }),
      now,
    ),
    false,
  );

  assert.match(sources.summaries, /endedAt: string \| null/);
  assert.match(
    sources.summaries,
    /splitMeetingLifecycleGroups\(summaries, now\)/,
    "server classification shares the client-safe lifecycle grouping helper",
  );
  assert.match(
    sources.lifecycle,
    /return status !== "live" && status !== "upcoming"/,
    "expired instant meetings enter history",
  );
  assert.match(
    sources.summaries,
    /\.\.\.liveMeetings\.filter\(\(meeting\) => meeting\.scheduledAt === null\),\s*\.\.\.upcomingMeetings,\s*\.\.\.pastMeetings/,
    "live instant meetings remain available outside the upcoming collection",
  );
  assert.match(
    sources.dashboard,
    /currentLiveMeetings\[0\] \?\? currentUpcomingMeetings\[0\] \?\? null/,
  );
  assert.match(
    sources.meetingsShell,
    /const filteredUpcomingMeetings = filterMeetings\(upcomingMeetings\)/,
    "the Meetings upcoming tab derives only from the scheduled upcoming collection",
  );
});

test("ended page data path covers participants, link holders, signed-out users, and nonexistent slugs", () => {
  const page = section(
    sources.meetingPage,
    "export default async function MeetingPage",
    "  const visibleRecordingRows",
  );
  const auth = section(
    sources.auth,
    "export async function requireCurrentUser",
    "\nasync function setSessionCookie",
  );

  assert.match(
    page,
    /requireCurrentUser\(\{ allowInviteScopeForSlug: slug \}\)/,
    "authenticated link holders retain the same live-room capability",
  );
  assert.match(
    auth,
    /if \(!user\) \{\s*redirect\("\/login"\)/,
    "signed-out users remain hidden behind authentication",
  );
  assert.match(
    page,
    /if \(!meeting\) \{\s*const prompt = await otherTeamPrompt\(user, slug, [^;]+;\s*if \(prompt\) return prompt;\s*notFound\(\)/,
    "nonexistent slugs keep the true 404 path",
  );
  assert.ok(
    page.indexOf("if (!meeting)") < page.indexOf("const isParticipant"),
    "existence is resolved before participant capabilities",
  );
  assert.doesNotMatch(
    page,
    /if \(!isParticipant\)[\s\S]*notFound\(\)/,
    "authenticated non-participant link holders are not converted to 404",
  );
  assert.match(
    page,
    /lifecycleStatus === "cancelled"[\s\S]*lifecycleStatus === "ended"[\s\S]*lifecycleStatus === "expired"/,
  );
  // Meeting-scoped sessions cannot open the notes page, so they get no notes link.
  assert.match(page, /canOpenNotes = isParticipant && user.sessionScope !== "invite"/);
  assert.match(page, /canViewNotes=\{canOpenNotes\}/);
  assert.match(
    page,
    /canMessageHost=\{user\.sessionScope !== "invite" && !isOrganizer\}/,
  );
  assert.match(sources.endedState, /Back to Home/);
  assert.match(sources.endedState, /Message the host/);
  assert.match(sources.endedState, /status: "cancelled" \| "ended"/);
  assert.match(
    sources.endedState,
    /\{canViewNotes \? \([\s\S]*?View meeting notes[\s\S]*?\) : null\}/,
  );
  assert.doesNotMatch(
    sources.endedState,
    /enhancedNotes|transcript|recording|organizerId|organizerName|invite/i,
    "the closed-room component receives no participant-only meeting data",
  );
  assert.match(
    sources.notesPage,
    /AND: \[\{ slug \}, visibleMeetingWhereForUser\(user\)\]/,
    "the notes page remains participant-scoped",
  );
  assert.match(sources.notesPage, /recordings=\{recordings\}/);
  assert.match(sources.notesPage, /transcript=\{\{/);
});

test("active calls extend expiry without reminder or search projection regressions", () => {
  assert.match(
    sources.callSession,
    /if \(!hasJoined \|\| !sessionMeetingId \|\| !sessionRoomName\)/,
    "heartbeats start only after the persistent LiveKit session has joined",
  );
  assert.match(
    sources.callSession,
    /MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS[\s\S]*?method: "POST"/,
  );
  assert.match(sources.statusRoute, /SET "lastActiveAt" = \$\{now\}/);
  assert.doesNotMatch(
    sources.statusRoute,
    /projectMeetingSearchDocument/,
    "activity-only writes do not churn or delete search documents",
  );
  assert.match(
    sources.emailOutbox,
    /getMeetingLifecycleStatus\(job\.meeting\) !== "upcoming"/,
    "a delayed starting-soon job is skipped once its meeting is no longer upcoming",
  );
  assert.doesNotMatch(
    sources.searchProjection,
    /getMeetingLifecycleStatus|lastActiveAt/,
    "derived expiry does not suppress historical meeting search results",
  );
});

test("personal rooms revive after idle expiry for owners and link holders without replacing history", () => {
  const original = meeting({
    createdAt: "2026-07-29T09:00:00.000Z",
    durationMinutes: 30,
    lastActiveAt: "2026-07-29T09:45:00.000Z",
    scheduledAt: null,
  });
  const revisitAt = new Date("2026-07-29T10:00:00.001Z");

  assert.equal(
    getMeetingLifecycleStatus(original, revisitAt),
    "expired",
    "the reusable row is past max(createdAt + 45m, lastActiveAt + 15m)",
  );

  const revived = {
    ...original,
    createdAt: revisitAt.toISOString(),
    lastActiveAt: null,
  };
  for (const actor of ["owner", "signed-in link holder"]) {
    assert.equal(
      getMeetingLifecycleStatus(revived, revisitAt),
      "live",
      `${actor} resolves the revived stable room`,
    );
  }

  const revival = section(
    sources.meetingPage,
    "async function reviveExpiredPersonalRoomMeeting",
    "\nexport async function generateMetadata",
  );
  assert.match(
    sources.meetingPage,
    /organizer: \{\s*select: \{[\s\S]*?personalRoomSlug: true/,
    "link holders identify the room through its organizer's stable alias",
  );
  assert.match(
    revival,
    /!isPersonalRoomMeeting\(meeting\)[\s\S]*?getMeetingLifecycleStatus\(meeting\) !== "expired"/,
  );
  assert.match(revival, /await reviveIdlePersonalRoomMeeting\(meeting\.id\);/);
  const reset = section(
    sources.personalRoom,
    "export async function reviveIdlePersonalRoomMeeting",
    "\nexport async function syncPersonalRoomMeetingSettings",
  );
  assert.match(
    reset,
    /UPDATE "Meeting" AS meeting[\s\S]*?SET[\s\S]*?"createdAt" = \$\{now\},[\s\S]*?"lastActiveAt" = NULL/,
  );
  assert.match(
    reset,
    /organizer\."personalRoomSlug" = meeting\."slug"/,
    "the atomic reset is restricted to the organizer's personal-room alias",
  );
  assert.match(reset, /meeting\."cancelledAt" IS NULL[\s\S]*?meeting\."endedAt" IS NULL/);
  assert.doesNotMatch(
    reset,
    /SET[\s\S]*?"(?:endedAt|cancelledAt)" = NULL/,
    "explicit host end and cancellation remain terminal",
  );
  assert.match(
    sources.meetingPage,
    /initialMeeting\s*\?\s*await reviveExpiredPersonalRoomMeeting\(initialMeeting, user\)/,
  );
});

test("heartbeat failures use response-aware bounded jittered retries inside the lifecycle grace", () => {
  const outcomes = [
    { ok: true, status: 200 },
    { ok: false, status: 401 },
    { ok: false, status: 503 },
    new TypeError("network failed"),
  ];
  let consecutiveFailures = 0;
  let elapsedSinceSuccess = 0;
  const delays = outcomes.map((outcome) => {
    if (!(outcome instanceof Error) && outcome.ok) {
      consecutiveFailures = 0;
    } else {
      consecutiveFailures += 1;
    }

    const delay = getMeetingHeartbeatDelay(consecutiveFailures, 0.5);
    if (consecutiveFailures > 0) {
      elapsedSinceSuccess += delay;
    }
    return delay;
  });

  assert.equal(delays[0], MEETING_HEARTBEAT_INTERVAL_MS);
  for (const delay of delays.slice(1)) {
    assert.ok(delay > 0);
    assert.ok(delay <= MEETING_HEARTBEAT_RETRY_MAX_MS);
    assert.ok(
      delay < MEETING_EXPIRY_GRACE_MINUTES * 60 * 1_000,
      "each failed delivery retries before the activity grace can elapse",
    );
  }
  assert.ok(
    elapsedSinceSuccess < MEETING_EXPIRY_GRACE_MINUTES * 60 * 1_000,
    "401, 5xx, and rejection retries all occur within the same grace window",
  );
  assert.ok(
    MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS
      < MEETING_EXPIRY_GRACE_MINUTES * 60 * 1_000,
  );
  assert.match(sources.callSession, /if \(!response\.ok\) \{/);
  assert.match(
    sources.callSession,
    /controller\.abort\(\)[\s\S]*?MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS/,
  );
  assert.match(
    sources.callSession,
    /getMeetingHeartbeatDelay\(delivered \? 0 : consecutiveFailures\)/,
  );
  assert.match(
    sources.heartbeatPolicy,
    /randomValue = Math\.random\(\)[\s\S]*?jitterWindow/,
    "retry backoff includes bounded jitter",
  );
});

test("late heartbeats cannot resurrect a meeting that is already derived-expired", () => {
  const expiredMeeting = meeting({
    scheduledAt: "2026-07-29T09:00:00.000Z",
  });
  const originalLastActiveAt = expiredMeeting.lastActiveAt;

  assert.equal(getMeetingLifecycleStatus(expiredMeeting, now), "expired");
  if (getMeetingLifecycleStatus(expiredMeeting, now) !== "expired") {
    expiredMeeting.lastActiveAt = now.toISOString();
  }
  assert.equal(
    expiredMeeting.lastActiveAt,
    originalLastActiveAt,
    "a stale heartbeat leaves lastActiveAt unchanged",
  );

  const post = section(
    sources.statusRoute,
    "export async function POST",
    "\n  return NextResponse.json(\n    { endedAt: null }",
  );
  assert.match(post, /const now = new Date\(\)/);
  assert.match(post, /prisma\.\$executeRaw`[\s\S]*?UPDATE "Meeting" AS meeting/);
  assert.match(post, /AND \$\{now\} <= GREATEST\(/);
  assert.match(
    post,
    /COALESCE\(meeting\."scheduledAt", meeting\."createdAt"\)[\s\S]*?meeting\."durationMinutes" \+ \$\{MEETING_EXPIRY_GRACE_MINUTES\}/,
  );
  assert.match(
    post,
    /meeting\."lastActiveAt"[\s\S]*?\$\{MEETING_EXPIRY_GRACE_MINUTES\} \* INTERVAL '1 minute'/,
  );
  assert.doesNotMatch(post, /meeting\.updateMany/);
});

test("open dashboards reclassify scheduled and instant meetings into history while visible", () => {
  const scheduled = meeting({
    id: "scheduled",
    scheduledAt: "2026-07-29T10:10:00.000Z",
  });
  const instant = meeting({
    createdAt: "2026-07-29T10:00:00.000Z",
    id: "instant",
    scheduledAt: null,
  });

  const initial = splitMeetingLifecycleGroups(
    [scheduled, instant],
    new Date("2026-07-29T10:00:00.000Z"),
  );
  assert.deepEqual(initial.upcomingMeetings.map((item) => item.id), ["scheduled"]);
  assert.deepEqual(initial.liveMeetings.map((item) => item.id), ["instant"]);

  const aged = splitMeetingLifecycleGroups(
    [scheduled, instant],
    new Date("2026-07-29T10:55:00.001Z"),
  );
  assert.deepEqual(aged.liveMeetings, []);
  assert.deepEqual(aged.upcomingMeetings, []);
  assert.deepEqual(
    aged.pastMeetings.map((item) => item.id),
    ["scheduled", "instant"],
  );

  assert.match(
    sources.dashboard,
    /splitMeetingLifecycleGroups\(sourceMeetings, now\)/,
  );
  assert.match(
    sources.dashboard,
    /document\.addEventListener\("visibilitychange", handleVisibilityChange\)/,
  );
  assert.match(
    sources.dashboard,
    /const todayMeetings = \[\s*\.\.\.currentLiveMeetings,\s*\.\.\.currentUpcomingMeetings,?\s*\]/,
    "home surfaces derive from the reclassified live+upcoming collections",
  );
});

test("dashboard lifecycle remains anchored to server time instead of the device wall clock", () => {
  const anchored = getServerAnchoredNow(
    "2026-07-29T10:00:00.000Z",
    5_000,
    6_250,
  );
  assert.equal(anchored.toISOString(), "2026-07-29T10:00:01.250Z");

  const hook = section(
    sources.dashboard,
    "function useServerAnchoredNow",
    "\nfunction statusColor",
  );
  assert.match(hook, /const initialMonotonicMs = performance\.now\(\)/);
  assert.match(
    hook,
    /getServerAnchoredNow\(\s*initialIso,\s*initialMonotonicMs,\s*performance\.now\(\)/,
  );
  assert.doesNotMatch(
    hook,
    /setNow\(new Date\(\)\)/,
    "the ticking lifecycle clock never adopts the raw device wall clock",
  );
  assert.match(
    sources.dashboard,
    /<UpNextMeetingCard meeting=\{briefMeeting\} nowIso=\{nowIso\} \/>/,
    "the up-next card receives the server-anchored instant",
  );
  assert.match(
    sources.dashboard,
    /const now = useServerAnchoredNow\(generatedAt\);\s*const nowIso = now\.toISOString\(\);/,
    "home metadata derives from the same server-anchored instant",
  );
});

test("meeting status route confines invite-scoped sessions to their invited slug", async () => {
  const source = await readFile(
    new URL("../app/api/meetings/[id]/status/route.ts", import.meta.url),
    "utf8",
  );
  // Both handlers must reject invite sessions for foreign slugs before any
  // database read, token minting, or heartbeat write.
  const guards = source.match(/inviteScopeViolation\(user, slug\)/g) ?? [];
  assert.equal(
    guards.length,
    2,
    "GET and POST must both apply the invite-scope guard",
  );
  assert.match(source, /sessionScope === "invite" && user\.invitedMeetingSlug !== slug/);
  const getBody = source.slice(source.indexOf("export async function GET"));
  assert.ok(
    getBody.indexOf("inviteScopeViolation") < getBody.indexOf("prisma.meeting.findFirst"),
    "guard must run before the meeting read",
  );
  const postBody = source.slice(source.indexOf("export async function POST"));
  assert.ok(
    postBody.indexOf("inviteScopeViolation") < postBody.indexOf("$executeRaw"),
    "guard must run before the heartbeat write",
  );
});

test("personal room meetings carry the owner's waiting room and passcode settings", async () => {
  // The call access check reads Meeting.lobbyEnabled; the setting lives on the
  // membership row, so it must reach the meeting row or the waiting room never applies.
  const personalRoom = sources.personalRoom;
  assert.match(personalRoom, /lobbyEnabled: settings\.personalRoomWaitingRoom/u);
  assert.match(personalRoom, /passcodeRequired: settings\.personalRoomRequirePasscode/u);
  assert.match(personalRoom, /export async function syncPersonalRoomMeetingSettings/u);
  assert.match(personalRoom, /prisma\.membership\.findUnique\([\s\S]+?organizationId_userId: \{ organizationId, userId \}/u);
  assert.match(personalRoom, /settings\.personalRoomSlug !== slug/u);
  assert.equal(isPersonalRoomMeeting({ isPersonalRoom: true, slug: "team-room" }), true);
  const actions = await readFile(path.join(portalRoot, "app/(portal)/meetings/actions.ts"), "utf8");
  assert.match(
    actions,
    /personalRoomWaitingRoom: waitingRoom,[\s\S]*?await syncPersonalRoomMeetingSettings\(user\.id, user\.organizationId, user\.personalRoomSlug, \{ passcode, requirePasscode, waitingRoom \}\);/u,
  );
  const access = await readFile(path.join(portalRoot, "lib/meeting-call-access.ts"), "utf8");
  assert.match(access, /if \(!isHost && lobbyEnabled\)/u);
  // A revival that turned the waiting room on is read back before deciding.
  assert.match(access, /if \(await reviveIdlePersonalRoomMeeting\(meeting\.id\)\) \{\s*lobbyEnabled = /u);
});

test("personal room settings change the waiting room through the host toggle's helper", async () => {
  const personalRoom = sources.personalRoom;
  const sync = section(
    personalRoom,
    "export async function syncPersonalRoomMeetingSettings",
    "\nasync function applyOwnerSettingsToRevivedRoom",
  );
  // Writing lobbyEnabled directly skipped admitting people already in the call
  // and denying requests left waiting.
  assert.doesNotMatch(sync, /meeting\.updateMany/u);
  assert.match(sync, /await setMeetingLobbyEnabled\(\{/u);
  const lobby = await readFile(path.join(portalRoot, "lib/meeting-lobby.ts"), "utf8");
  assert.match(lobby, /if \(result\.lobbyEnabled\) \{[\s\S]*?await admitPeopleAlreadyInCall\(/u);
  assert.match(lobby, /lobbyEnabled\s*\? 0\s*: \(\s*await transaction\.meetingAdmissionRequest\.updateMany\(\{[\s\S]*?status: "denied"[\s\S]*?status: "waiting"/u);
  const admission = await readFile(
    path.join(portalRoot, "app/api/meetings/[id]/admission/route.ts"),
    "utf8",
  );
  assert.match(admission, /await setMeetingLobbyEnabled\(\{/u);
  assert.doesNotMatch(admission, /transaction\.meeting\.update\(/u);

  // Revival (nobody in the call) applies the owner's settings; the migration
  // leaves rooms that are live while it runs alone.
  assert.match(personalRoom, /if \(revived\) \{[\s\S]*?applyOwnerSettingsToRevivedRoom\(meetingId\)/u);
  const migration = await readFile(
    path.join(
      portalRoot,
      "prisma/migrations/20261129090000_personal_room_meeting_settings/migration.sql",
    ),
    "utf8",
  );
  assert.match(migration, /OR now\(\) > GREATEST\(/u);
  assert.match(migration, /"lastActiveAt" \+ 15 \* INTERVAL '1 minute'/u);
});

test("the join funnel keeps an idle personal room open for guests who arrive before the host", async () => {
  const lookup = await readFile(path.join(portalRoot, "app/join/meeting-lookup.ts"), "utf8");
  assert.match(lookup, /lifecycle: getJoinLifecycleStatus\(meeting\)/u);
});

test("join page, waiting room and call token share one lifecycle rule for personal rooms", async () => {
  const now = new Date("2026-11-28T12:00:00.000Z");
  const idle = {
    cancelledAt: null,
    createdAt: new Date(now.getTime() - 3 * 60 * 60_000),
    durationMinutes: 30,
    endedAt: null,
    lastActiveAt: null,
    organizer: { personalRoomSlug: "maya-room" },
    scheduledAt: null,
    slug: "maya-room",
  };
  assert.equal(getMeetingLifecycleStatus(idle, now), "expired");
  assert.equal(isPersonalRoomMeeting(idle), true);
  assert.equal(getJoinLifecycleStatus(idle, now), "upcoming");
  assert.equal(isJoinLifecycleClosed(getJoinLifecycleStatus(idle, now)), false);
  // Explicit end and cancellation stay terminal.
  assert.equal(getJoinLifecycleStatus({ ...idle, endedAt: now }, now), "ended");
  assert.equal(getJoinLifecycleStatus({ ...idle, cancelledAt: now }, now), "cancelled");
  // A scheduled meeting past its window is still closed.
  const scheduled = { ...idle, organizer: { personalRoomSlug: "other" }, slug: "standup" };
  assert.equal(getJoinLifecycleStatus(scheduled, now), "expired");
  assert.equal(isJoinLifecycleClosed("expired"), true);
  assert.equal(isPersonalRoomMeeting({ organizer: { personalRoomSlug: null }, slug: "" }), false);

  for (const relative of [
    "lib/meeting-call-access.ts",
    "app/api/meetings/[id]/admission/route.ts",
    "app/api/meetings/[id]/admission/[requestId]/route.ts",
  ]) {
    const source = await readFile(path.join(portalRoot, relative), "utf8");
    assert.match(source, /isJoinLifecycleClosed\(getJoinLifecycleStatus\(meeting\)\)/u, relative);
    assert.match(source, /organizer: \{ select: \{ personalRoomSlug: true \} \}/u, relative);
    assert.doesNotMatch(source, /\["cancelled", "ended", "expired"\]\.includes/u, relative);
  }
  const access = await readFile(path.join(portalRoot, "lib/meeting-call-access.ts"), "utf8");
  assert.match(access, /await reviveIdlePersonalRoomMeeting\(meeting\.id\)/u);
  const admission = await readFile(
    path.join(portalRoot, "app/api/meetings/[id]/admission/route.ts"),
    "utf8",
  );
  assert.match(admission, /if \(!\(await reviveIdlePersonalRoom\(meeting\)\)\) \{/u);
});

test("a webinar host joins with camera and microphone off", async () => {
  const shell = await readFile(path.join(portalRoot, "components/webinar-live-shell.tsx"), "utf8");
  // "Start" joins without a pre-join; the host's camera and mic went live at once.
  assert.doesNotMatch(shell, /startWithAudioMuted=\{!isHost\}/u);
  assert.doesNotMatch(shell, /startWithVideoMuted=\{!isHost\}/u);
  assert.match(shell, /startWithAudioMuted\n\s*startWithVideoMuted/u);
});

test("the call docks on its page even when meetingPath has a query string", async () => {
  const provider = await readFile(path.join(portalRoot, "components/call-session-provider.tsx"), "utf8");
  // The webinar's /webinar/live?slug=… never equalled usePathname(), so the
  // call always floated and the webinar stage stayed empty.
  assert.match(provider, /pathname !== session\?\.meetingPath\.split\("\?"\)\[0\]/u);
});

test("webinar presenters have mic, camera and share controls on the stage", async () => {
  const shell = await readFile(path.join(portalRoot, "components/webinar-live-shell.tsx"), "utf8");
  assert.match(shell, /\{isHost && hasJoined \? \(\s*<MiniCallControls className="pt-3" showReturn=\{false\} \/>/u);
});

test("ending a webinar returns to the webinar page, and the host clock advances to LIVE", async () => {
  const shell = await readFile(path.join(portalRoot, "components/webinar-live-shell.tsx"), "utf8");
  // Without afterCallPath the provider appended "/notes" to the query-string
  // path: /webinar/live?slug=x/notes?feedback=1 is a 404 after "End webinar".
  assert.match(shell, /afterCallPath=\{`\/webinar\/live\?slug=\$\{encodeURIComponent\(meeting\.slug\)\}`\}/u);
  // The clock only ticked in the attendee lobby, so a host who opened the
  // console early saw "Not started" for the whole webinar.
  assert.match(shell, /const needsClock = stage !== "ended" && !hasStarted;/u);
  assert.doesNotMatch(shell, /if \(stage !== "lobby"\) \{\n\s*return;\n\s*\}\n\n\s*const interval = window\.setInterval\(\n\s*\(\) => setNow/u);
  // A hidden host tab skipped every Q&A poll and showed nothing until reload.
  assert.match(shell, /document\.addEventListener\("visibilitychange", onVisible\)/u);
});

test("call embeds get a stable devices object so End does not re-join", async () => {
  const webinar = await readFile(path.join(portalRoot, "components/webinar-live-shell.tsx"), "utf8");
  const room = await readFile(path.join(portalRoot, "components/meeting-room-shell.tsx"), "utf8");
  // devices={{}} is a new object per render; the embed's startSession effect
  // re-ran on every render and started a fresh call after "End webinar".
  assert.doesNotMatch(webinar, /devices=\{\{\}\}/u);
  assert.match(webinar, /devices=\{NO_DEVICES\}/u);
  assert.doesNotMatch(room, /devices \?\? \{\}\}/u);
});

test("turning the camera or mic on later uses the device picked before joining", async () => {
  const provider = await readFile(path.join(portalRoot, "components/call-session-provider.tsx"), "utf8");
  // Joining with the camera off created no track; the toggle then called
  // setCameraEnabled(next) with no deviceId and opened the default camera.
  // The options are read at the toggle, not frozen at join, so a device or
  // noise suppression picked mid-call is honoured too.
  assert.match(provider, /setCameraEnabled\(next, currentCaptureOptions\(roomRef\.current\)\.video\)/u);
  assert.match(provider, /setMicrophoneEnabled\(next, currentCaptureOptions\(roomRef\.current\)\.audio\)/u);
  assert.match(provider, /setMicrophoneEnabled\(true, currentCaptureOptions\(room\)\.audio\)/u);
  assert.match(provider, /rememberCaptureChoice\(room, \{ audioInput, noiseSuppression, videoInput \}\)/u);
  assert.doesNotMatch(provider, /CaptureRef/u);
  assert.doesNotMatch(provider, /set(Camera|Microphone)Enabled\((next|true)\)/u);
  const dialogs = await readFile(path.join(portalRoot, "components/meeting/meeting-dialogs.tsx"), "utf8");
  assert.match(dialogs, /rememberCaptureChoice\(room, \{ noiseSuppression: checked \}\)/u);
});

test("capture options follow the device picked mid-call", async () => {
  const { currentCaptureOptions, rememberCaptureChoice } = await import(
    "../components/meeting/capture-options.mjs"
  );
  const active = new Map();
  const room = {
    getActiveDevice: (kind) => active.get(kind),
    options: {
      audioCaptureDefaults: { autoGainControl: true, echoCancellation: true, noiseSuppression: true },
      videoCaptureDefaults: { resolution: { height: 720, width: 1280 } },
    },
  };
  rememberCaptureChoice(room, { audioInput: "mic-prejoin", noiseSuppression: false, videoInput: "cam-prejoin" });
  let capture = currentCaptureOptions(room);
  assert.equal(capture.audio.deviceId, "mic-prejoin");
  assert.equal(capture.audio.noiseSuppression, false);
  assert.equal(capture.video.deviceId, "cam-prejoin");
  assert.deepEqual(capture.video.resolution, { height: 720, width: 1280 });

  // Device settings: switchActiveDevice updates the active device; noise
  // suppression is remembered on the room.
  active.set("videoinput", "cam-midcall");
  active.set("audioinput", "mic-midcall");
  rememberCaptureChoice(room, { noiseSuppression: true });
  capture = currentCaptureOptions(room);
  assert.equal(capture.video.deviceId, "cam-midcall");
  assert.equal(capture.audio.deviceId, "mic-midcall");
  assert.equal(capture.audio.noiseSuppression, true);
  // An empty choice keeps what was there.
  rememberCaptureChoice(room, {});
  assert.equal(room.options.videoCaptureDefaults.deviceId, "cam-prejoin");
});
