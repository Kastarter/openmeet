import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { test } from "node:test";
import { createJiti } from "jiti";
import { person, prisma, twoTeams } from "./team-fixtures.mjs";

// Supply only the HTTP session and cookie jar. The grant, policy, route
// handlers and SQL queries are the same ones the call surface uses.
const jar = new Map();
let viewer;
const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.resolve("tsconfig.json"),
  virtualModules: {
    "@/lib/auth": { getCurrentUser: async () => viewer },
    "@/lib/prisma": { prisma },
    "next/headers": {
      cookies: async () => ({
        get: (name) => jar.get(name),
        set: (name, value, options) => jar.set(name, { ...options, value }),
      }),
      headers: async () => new Headers(),
    },
    "server-only": {},
  },
});
const { grantMeetingPasscodeAccess } = await jiti.import("../lib/meeting-passcode.ts");
const { resolveMeetingCallAccess } = await jiti.import("../lib/meeting-call-access.ts");
const { participantMeetingByIdWhere } = await jiti.import("../lib/meeting-access.ts");
const { resolveWebinarAccess } = await jiti.import("../app/api/webinars/access.ts");
const { resolveJoinMeeting, verifyMeetingPasscode } = await jiti.import("../app/join/meeting-lookup.ts");
const tokenRoute = await jiti.import("../app/api/meetings/[id]/livekit/token/route.ts");
const runs = await jiti.import("../app/api/meetings/[id]/agent-runs/[runId]/route.ts");

async function webinar(owner, invitee) {
  return prisma.meeting.create({
    data: {
      organizationId: owner.organizationId, organizerId: owner.id, slug: randomUUID(),
      meetingType: "webinar", title: "Design review", lobbyEnabled: false,
      passcodeRequired: true, passcode: "942715",
      invites: { create: { email: invitee.email, isCoHost: true, token: randomUUID() } },
    },
    include: { invites: true },
  });
}

test("direct token requests and webinar access use the same rotating meeting passcode as pre-join", async () => {
  const [blue, green] = await twoTeams();
  const participant = await person("Participant");
  const room = await webinar(blue, participant);
  const link = {
    ...participant, sessionScope: "invite", guest: true, organizationId: null,
    invitedMeetingSlug: room.slug, invitedMeetingInviteId: room.invites[0].id,
  };
  const access = (user) => resolveMeetingCallAccess(user, room.id, room.slug);
  const details = (user) => resolveJoinMeeting({ user, reference: room.slug });
  assert.equal((await access(blue)).role, "host");
  assert.equal((await access(green)).error, "not_found");
  assert.equal(await details(green), null);
  assert.equal((await access(link)).error, "passcode_required");
  assert.equal((await details(link)).passcodeRequired, true);
  assert.equal(await resolveWebinarAccess(room.id, link), null);

  viewer = link;
  const response = await tokenRoute.POST(new Request("https://openmeet.example.test/api", {
    method: "POST", body: JSON.stringify({ slug: room.slug }),
  }), { params: Promise.resolve({ id: room.id }) });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, "passcode_required");

  assert.equal(await verifyMeetingPasscode(room.id, "wrong"), false);
  assert.equal(await verifyMeetingPasscode(room.id, room.passcode), true);
  await grantMeetingPasscodeAccess(room.id, room.passcode);
  const grant = [...jar.values()][0];
  assert.ok(grant.httpOnly && grant.secure && grant.sameSite === "lax");
  assert.equal((await access(link)).role, "attendee", "a name-only guest cannot be a co-host");
  assert.equal((await details(link)).passcodeRequired, false);
  assert.equal((await resolveWebinarAccess(room.id, link)).isHost, false);
  const other = await webinar(blue, participant);
  const second = { ...link, invitedMeetingSlug: other.slug };
  assert.equal((await resolveMeetingCallAccess(second, other.id, other.slug)).error, "passcode_required");
  await prisma.meeting.update({ where: { id: room.id }, data: { passcode: "048224" } });
  assert.equal((await access(link)).error, "passcode_required");
});

test("private in-room tools require the original active email invite and meeting id", async () => {
  const owner = await person("Host");
  const participant = await person("External person");
  const room = await webinar(owner, participant);
  const invite = {
    ...participant, sessionScope: "invite", organizationId: null,
    invitedMeetingSlug: room.slug, invitedMeetingInviteId: room.invites[0].id,
  };
  const count = (actor, id = room.id) => prisma.meeting.count({ where: participantMeetingByIdWhere(actor, id) });
  assert.equal(await count(owner), 1);
  assert.equal(await count(invite), 1);
  assert.equal(await count(participant), 0, "other workspace session");
  assert.equal(await count({ ...invite, guest: true }), 0);
  assert.equal(await count({ ...invite, email: owner.email }), 0);
  assert.equal(await count({ ...invite, invitedMeetingSlug: randomUUID() }), 0);
  assert.equal(await count(invite, randomUUID()), 0);
  await prisma.meetingInvite.delete({ where: { id: invite.invitedMeetingInviteId } });
  assert.equal(await count(invite), 0);
});

test("even an agent run's author cannot stop or read it from another workspace", async () => {
  const [blue, green] = await twoTeams();
  const room = await webinar(blue, await person("Invited"));
  const run = await prisma.meetingAgentRun.create({
    data: { meetingId: room.id, askedById: blue.id, roomId: randomUUID(), promptMessageId: randomUUID() },
  });
  const target = { params: Promise.resolve({ id: room.id, runId: run.id }) };
  const read = () => runs.GET(new Request("https://openmeet.example.test"), target);
  const stop = () => runs.PATCH(new Request("https://openmeet.example.test", {
    method: "PATCH", body: JSON.stringify({ action: "stop" }),
  }), target);
  viewer = green;
  assert.equal((await read()).status, 404);
  assert.equal((await stop()).status, 404);
  viewer = blue;
  assert.equal((await (await read()).json()).run.status, "running");
  assert.equal((await (await stop()).json()).run.status, "stopped");
});

test("a browser recording checks the current team before consuming a chunk or accessing storage", async () => {
  const [owner, otherTeam] = await twoTeams();
  const room = await webinar(owner, await person("Viewer"));
  const recording = await prisma.recording.create({
    data: {
      meetingId: room.id, source: "browser", startedById: owner.id, objectKey: randomUUID(),
      status: "recording", startedAt: new Date(), sizeBytes: 0n,
    },
  });
  const parts = await jiti.import("../app/api/meetings/[id]/recording/parts/route.ts");
  const { appendRecordingPart } = await jiti.import("../lib/recording/live-recordings.ts");
  const upload = async (user) => {
    viewer = user;
    const request = new Request(`https://openmeet.example.test/api?recordingId=${recording.id}&seq=1`, {
      body: Uint8Array.of(1, 2), method: "PUT",
    });
    const response = await parts.PUT(request, { params: Promise.resolve({ id: room.id }) });
    return { consumed: request.bodyUsed, status: response.status };
  };
  assert.deepEqual(await upload(otherTeam), { consumed: false, status: 404 });
  await assert.rejects(appendRecordingPart({
    data: Uint8Array.of(1), meetingId: room.id, recordingId: recording.id, sequence: 1, user: otherTeam,
  }), { code: "not_found" });
  // An out-of-order chunk exercises the authorized path without any object store.
  assert.deepEqual(await upload(owner), { consumed: true, status: 409 });
});
