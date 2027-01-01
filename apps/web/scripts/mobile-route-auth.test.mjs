// Authorization of the routes only the mobile app uses, run against a real
// Postgres (DATABASE_URL) with the route handlers themselves. The signed-in
// person is supplied by a stub of @/lib/auth (and Better Auth's session for
// the push routes); everything else, including Prisma and the visibility
// rules, is the real code. Every row it creates is removed afterwards.
//
//   npm run test:mobile-routes
import assert from "node:assert/strict";
import crypto from "node:crypto";
import path from "node:path";
import { after, before, test } from "node:test";
import dotenv from "dotenv";
import { createJiti } from "jiti";

dotenv.config({ path: path.resolve(".env"), quiet: true });
dotenv.config({ override: false, path: path.resolve(".env.local"), quiet: true });

const state = { betterAuthSession: null, user: null };
globalThis.__mobileRouteAuthState = state;

const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.resolve("tsconfig.json"),
  virtualModules: {
    "@/lib/auth": { getCurrentUser: async () => globalThis.__mobileRouteAuthState.user },
    "@/lib/better-auth": { auth: { api: { getSession: async () => globalThis.__mobileRouteAuthState.betterAuthSession } } },
    "next/headers": { headers: async () => new Headers() },
    "server-only": {},
  },
});

const skip = !process.env.DATABASE_URL && "DATABASE_URL is not set";
const tag = `route-auth-${process.pid}-${crypto.randomBytes(3).toString("hex")}`;
let prisma;
let detailRoute;
let notesRoute;
let pushRoute;
const people = {};
let meetingId;

function asCurrentUser(row, extra = {}) {
  return {
    aiNotesDefaultEnabled: false,
    defaultNotesTemplate: "general",
    email: row.email,
    emailNotificationsEnabled: false,
    id: row.id,
    image: null,
    name: row.name,
    organizationId: "openmeet-default-organization",
    personalRoomSlug: `${tag}-${row.id}`,
    preferredLanguage: "en",
    recordingDefaultEnabled: false,
    sessionScope: "full",
    ...extra,
  };
}

const context = (id) => ({ params: Promise.resolve({ id }) });
const token = (suffix) => `ExponentPushToken[${tag}-${suffix}]`;

function pushRequest(method, body) {
  return new Request("http://localhost/api/mobile/push-devices", {
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", origin: "http://localhost" },
    method,
  });
}

before(async () => {
  if (skip) return;
  ({ prisma } = await jiti.import(path.resolve("lib/prisma.ts")));
  for (const key of ["organizer", "invitee", "outsider"]) {
    people[key] = await prisma.user.create({ data: { email: `${tag}-${key}@example.test`, name: `Route ${key}` } });
    people[`${key}Session`] = await prisma.session.create({
      data: { expiresAt: new Date(Date.now() + 3_600_000), token: `${tag}-${key}`, userId: people[key].id },
    });
  }
  const meeting = await prisma.meeting.create({
    data: {
      agenda: "Private agenda",
      organizationId: "openmeet-default-organization",
      organizerId: people.organizer.id,
      scheduledAt: new Date(Date.now() + 86_400_000),
      slug: `${tag}-meeting`,
      title: "Private meeting",
    },
  });
  meetingId = meeting.id;
  await prisma.meetingInvite.create({ data: { email: people.invitee.email, meetingId, token: `${tag}-invite` } });
  detailRoute = await jiti.import(path.resolve("app/api/meetings/[id]/detail/route.ts"));
  notesRoute = await jiti.import(path.resolve("app/api/meetings/[id]/notes/route.ts"));
  pushRoute = await jiti.import(path.resolve("app/api/mobile/push-devices/route.ts"));
});

after(async () => {
  if (skip || !prisma) return;
  const ids = Object.values(people).filter((row) => row?.email).map((row) => row.id);
  await prisma.mobilePushDevice.deleteMany({ where: { token: { startsWith: `ExponentPushToken[${tag}` } } });
  await prisma.meetingInvite.deleteMany({ where: { token: { startsWith: tag } } });
  await prisma.meeting.deleteMany({ where: { slug: { startsWith: tag } } });
  await prisma.session.deleteMany({ where: { userId: { in: ids } } });
  const keyHashes = ids.map((id) => crypto.createHash("sha256").update(`user:${id}`).digest("hex"));
  await prisma.rateLimitCounter.deleteMany({ where: { keyHash: { in: keyHashes } } });
  await prisma.user.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

for (const [name, load] of [
  ["detail", () => detailRoute],
  ["notes", () => notesRoute],
]) {
  test(`GET /api/meetings/[id]/${name}: organizer and invitees only, others get 404`, { skip }, async () => {
    const route = load();
    state.user = null;
    assert.equal((await route.GET(new Request("http://localhost"), context(meetingId))).status, 401);

    state.user = asCurrentUser(people.outsider);
    const outsider = await route.GET(new Request("http://localhost"), context(meetingId));
    assert.equal(outsider.status, 404, "a signed-in stranger must not learn the meeting exists");
    assert.doesNotMatch(await outsider.text(), /Private/);

    for (const actor of [people.organizer, people.invitee]) {
      state.user = asCurrentUser(actor, { organizationId: "some-other-team" });
      const response = await route.GET(new Request("http://localhost"), context(meetingId));
      assert.equal(response.status, 404, "even the same account in another team cannot read it");
      assert.doesNotMatch(await response.text(), /Private/);
    }

    state.user = asCurrentUser(people.invitee, { organizationId: null, invitedMeetingSlug: `${tag}-meeting`, sessionScope: "invite" });
    assert.equal((await route.GET(new Request("http://localhost"), context(meetingId))).status, 403, "invite-scoped sessions are refused");

    state.user = asCurrentUser(people.organizer);
    assert.equal((await route.GET(new Request("http://localhost"), context(meetingId))).status, 200);

    state.user = asCurrentUser(people.invitee);
    const invitee = await route.GET(new Request("http://localhost"), context(meetingId));
    assert.equal(invitee.status, 200);
    assert.match(invitee.headers.get("cache-control") ?? "", /no-store/);

    state.user = asCurrentUser(people.organizer);
    assert.equal((await route.GET(new Request("http://localhost"), context("no-such-meeting"))).status, 404);
  });
}

test("POST /api/mobile/push-devices binds the token to the caller's own Better Auth session", { skip }, async () => {
  state.user = asCurrentUser(people.invitee);
  state.betterAuthSession = null;
  const noSession = await pushRoute.POST(pushRequest("POST", { platform: "ios", token: token("a") }));
  assert.equal(noSession.status, 403, "legacy or guest sessions can't register a device");

  // A Better Auth session belonging to someone else is refused.
  state.betterAuthSession = { session: { id: people.outsiderSession.id }, user: { id: people.outsider.id } };
  assert.equal((await pushRoute.POST(pushRequest("POST", { platform: "ios", token: token("a") }))).status, 403);

  state.betterAuthSession = { session: { id: people.inviteeSession.id }, user: { id: people.invitee.id } };
  assert.equal((await pushRoute.POST(pushRequest("POST", { platform: "ios", token: "not-a-token" }))).status, 400);
  assert.equal((await pushRoute.POST(pushRequest("POST", { platform: "ios", token: token("a") }))).status, 201);
  const device = await prisma.mobilePushDevice.findUnique({ where: { token: token("a") } });
  assert.equal(device.userId, people.invitee.id);
  assert.equal(device.sessionId, people.inviteeSession.id);

  state.user = asCurrentUser(people.invitee, { sessionScope: "invite" });
  assert.equal((await pushRoute.POST(pushRequest("POST", { platform: "ios", token: token("b") }))).status, 403);
});

test("DELETE /api/mobile/push-devices removes only the caller's own token", { skip }, async () => {
  await prisma.mobilePushDevice.create({
    data: { platform: "ios", sessionId: people.organizerSession.id, token: token("owned"), userId: people.organizer.id },
  });
  state.user = asCurrentUser(people.outsider);
  const response = await pushRoute.DELETE(pushRequest("DELETE", { token: token("owned") }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.removed, 0);
  assert.ok(await prisma.mobilePushDevice.findUnique({ where: { token: token("owned") } }), "someone else's device stays");

  state.user = null;
  assert.equal((await pushRoute.DELETE(pushRequest("DELETE", { token: token("owned") }))).status, 401);

  state.user = asCurrentUser(people.organizer);
  const own = await pushRoute.DELETE(pushRequest("DELETE", { token: token("owned") }));
  assert.equal((await own.json()).data.removed, 1);
});

test("deleting the session (sign-out or revocation) deletes its device", { skip }, async () => {
  const session = await prisma.session.create({
    data: { expiresAt: new Date(Date.now() + 3_600_000), token: `${tag}-revoked`, userId: people.outsider.id },
  });
  await prisma.mobilePushDevice.create({ data: { platform: "android", sessionId: session.id, token: token("revoked"), userId: people.outsider.id } });
  await prisma.session.delete({ where: { id: session.id } });
  assert.equal(await prisma.mobilePushDevice.findUnique({ where: { token: token("revoked") } }), null);
});
