// Auth and input validation of the REST routes the mobile app uses in place
// of the web server actions (notes list, action items, AI notes save, recordings, webinars,
// updates, contacts). No
// database: Prisma is replaced by a stub that fails the test if any handler
// reaches it, so every case here must be decided before a query runs.
//
//   npm run test:mobile-api
import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { createJiti } from "jiti";

const state = { revalidated: [], user: null };
globalThis.__mobileApiRouteState = state;

const prismaStub = new Proxy({}, {
  get(_target, key) {
    if (key === "then") return undefined;
    throw new Error(`database reached (prisma.${String(key)})`);
  },
});
globalThis.__mobileApiPrismaStub = prismaStub;

const jiti = createJiti(import.meta.url, {
  tsconfigPaths: path.resolve("tsconfig.json"),
  virtualModules: {
    "@/lib/auth": { getCurrentUser: async () => globalThis.__mobileApiRouteState.user },
    "@/lib/prisma": { prisma: globalThis.__mobileApiPrismaStub },
    "next/cache": { revalidatePath: (p) => globalThis.__mobileApiRouteState.revalidated.push(p) },
    "next/headers": { headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) },
    "server-only": {},
  },
});

const notesListRoute = await jiti.import(path.resolve("app/api/notes/route.ts"));
const itemsRoute = await jiti.import(path.resolve("app/api/action-items/route.ts"));
const itemRoute = await jiti.import(path.resolve("app/api/action-items/[id]/route.ts"));
const meetingNotesRoute = await jiti.import(path.resolve("app/api/meetings/[id]/notes/route.ts"));
const recordingsRoute = await jiti.import(path.resolve("app/api/recordings/route.ts"));
const webinarsRoute = await jiti.import(path.resolve("app/api/webinars/route.ts"));
const updatesRoute = await jiti.import(path.resolve("app/api/updates/route.ts"));
const contactsRoute = await jiti.import(path.resolve("app/api/contacts/route.ts"));

const fullUser = { email: "a@example.test", id: "user-1", name: "A", sessionScope: "full" };
const inviteUser = { ...fullUser, invitedMeetingSlug: "room", sessionScope: "invite" };
const context = (id) => ({ params: Promise.resolve({ id }) });

function jsonRequest(method, body, contentType = "application/json") {
  return new Request("http://localhost/api/x", {
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": contentType },
    method,
  });
}

const calls = [
  ["GET /api/notes", () => notesListRoute.GET()],
  ["GET /api/action-items", () => itemsRoute.GET()],
  ["GET /api/recordings", () => recordingsRoute.GET()],
  ["GET /api/webinars", () => webinarsRoute.GET()],
  ["GET /api/updates", () => updatesRoute.GET()],
  ["GET /api/contacts", () => contactsRoute.GET()],
  ["POST /api/action-items", () => itemsRoute.POST(jsonRequest("POST", { meetingId: "m", text: "t" }))],
  ["PATCH /api/action-items/[id]", () => itemRoute.PATCH(jsonRequest("PATCH", { done: true }), context("i"))],
  ["DELETE /api/action-items/[id]", () => itemRoute.DELETE(new Request("http://localhost", { method: "DELETE" }), context("i"))],
  ["PUT /api/meetings/[id]/notes", () => meetingNotesRoute.PUT(jsonRequest("PUT", { contentMd: "x", expectedVersion: 0 }), context("m"))],
];

for (const [name, call] of calls) {
  test(`${name}: 401 signed out, 403 for an invite-scoped session`, async () => {
    state.user = null;
    assert.equal((await call()).status, 401);
    state.user = inviteUser;
    assert.equal((await call()).status, 403);
  });
}

async function expect400(response) {
  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error, "string");
}

test("POST /api/action-items rejects bad bodies before touching the database", async () => {
  state.user = fullUser;
  for (const body of [
    {},
    { text: "Do it" },
    { meetingId: "m" },
    { meetingId: "  ", text: "Do it" },
    { meetingId: "m", text: "   " },
    { meetingId: 1, text: "Do it" },
    { meetingId: "m", owner: 5, text: "Do it" },
    { due: {}, meetingId: "m", text: "Do it" },
    ["meetingId", "text"],
  ]) {
    await expect400(await itemsRoute.POST(jsonRequest("POST", body)));
  }
  await expect400(await itemsRoute.POST(jsonRequest("POST", "{not json")));
  await expect400(await itemsRoute.POST(jsonRequest("POST", { meetingId: "m", text: "t" }, "text/plain")));
});

test("PATCH /api/action-items/[id] rejects bad bodies before touching the database", async () => {
  state.user = fullUser;
  for (const body of [
    {},
    { done: "yes" },
    { text: 3 },
    { owner: 1 },
    { due: [] },
    null,
  ]) {
    await expect400(await itemRoute.PATCH(jsonRequest("PATCH", body), context("i")));
  }
  await expect400(await itemRoute.PATCH(jsonRequest("PATCH", { done: true }, "text/plain"), context("i")));
});

test("PUT /api/meetings/[id]/notes rejects bad bodies before touching the database", async () => {
  state.user = fullUser;
  for (const body of [
    {},
    { contentMd: "x" },
    { expectedVersion: 1 },
    { contentMd: 5, expectedVersion: 1 },
    { contentMd: "x", expectedVersion: "1" },
    { contentMd: "x", expectedVersion: -1 },
    { contentMd: "x", expectedVersion: 1.5 },
    { contentMd: "x".repeat(300_001), expectedVersion: 1 },
  ]) {
    await expect400(await meetingNotesRoute.PUT(jsonRequest("PUT", body), context("m")));
  }
  await expect400(await meetingNotesRoute.PUT(jsonRequest("PUT", "nope"), context("m")));
});

test("valid bodies get past validation (they reach the database stub)", async () => {
  state.user = fullUser;
  await assert.rejects(itemsRoute.POST(jsonRequest("POST", { meetingId: "m", text: "Ship it" })), /database reached/);
  await assert.rejects(itemRoute.PATCH(jsonRequest("PATCH", { done: true }), context("i")), /database reached/);
  await assert.rejects(
    meetingNotesRoute.PUT(jsonRequest("PUT", { contentMd: "# Notes", expectedVersion: 2 }), context("m")),
    /database reached/,
  );
  assert.deepEqual(state.revalidated, []);
});

test("partial action item edits keep the stored values of omitted fields", async () => {
  const { mergeActionItemEdit } = await jiti.import(path.resolve("lib/action-items.ts"));
  const current = { due: "Friday", owner: "Sam", text: "Ship it" };
  assert.deepEqual(mergeActionItemEdit(current, { due: "Monday" }), { due: "Monday", owner: "Sam", text: "Ship it" });
  assert.deepEqual(mergeActionItemEdit(current, { owner: "Lee" }), { due: "Friday", owner: "Lee", text: "Ship it" });
  assert.deepEqual(mergeActionItemEdit(current, { due: null, owner: null }), { due: null, owner: null, text: "Ship it" });
  assert.deepEqual(mergeActionItemEdit(current, { text: "Ship v2" }), { due: "Friday", owner: "Sam", text: "Ship v2" });
  assert.deepEqual(mergeActionItemEdit(current, {}), current);
});

test("partial and combined PATCH bodies get past validation", async () => {
  state.user = fullUser;
  for (const body of [{ due: "Monday" }, { owner: null }, { done: false, owner: "Lee" }, { done: true, text: "Ship it" }]) {
    await assert.rejects(itemRoute.PATCH(jsonRequest("PATCH", body), context("i")), /database reached/);
  }
});

test("PUT /api/meetings/[id]/notes errors are not cached", async () => {
  for (const user of [null, inviteUser, fullUser]) {
    state.user = user;
    const response = await meetingNotesRoute.PUT(jsonRequest("PUT", {}), context("m"));
    assert.ok([400, 401, 403].includes(response.status));
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  }
});
