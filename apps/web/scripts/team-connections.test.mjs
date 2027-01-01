import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import path from "node:path";
import test from "node:test";
import { createJiti } from "jiti";
import { act, jiti, people, prisma, twoTeams } from "./team-fixtures.mjs";

const { mintCollabToken, verifyCollabToken } = await jiti.import("../lib/spaces/token.ts");
const { canKeepSpaceConnection } = await jiti.import("../lib/spaces/connection-access.ts");

test("a Space grant binds the room, team, role and ongoing editor session", async () => {
  const [other, actor] = await twoTeams();
  const meeting = await prisma.meeting.create({
    data: {
      lobbyEnabled: true, organizationId: actor.organizationId, organizerId: actor.id, slug: randomUUID(),
      space: { create: {} }, title: "Team planning",
    },
    include: { space: true },
  });
  const token = await mintCollabToken({
    color: "#003355", meetingId: meeting.id, name: actor.name, role: "edit", spaceId: meeting.space.id,
    userId: actor.id, organizationId: actor.organizationId, sessionId: actor.sessionId,
  });
  const editor = await verifyCollabToken(token);
  assert.ok(await canKeepSpaceConnection(editor));
  for (const override of [
    { organizationId: other.organizationId }, { organizationId: undefined }, { sessionId: undefined },
    { sessionId: randomUUID() }, { meetingId: randomUUID() }, { spaceId: randomUUID() },
    { sessionId: undefined, role: "comment" },
  ]) assert.equal(await canKeepSpaceConnection({ ...editor, ...override }), false);
  await act(actor, { action: "switch", teamId: other.organizationId });
  assert.equal(await canKeepSpaceConnection(editor), false);

  const visitor = await prisma.user.create({ data: { name: "Guest", email: randomUUID() + "@guest.openmeet.local" } });
  people.push(visitor.id);
  const guest = { ...editor, userId: visitor.id, sessionId: undefined, role: "comment" };
  assert.equal(await canKeepSpaceConnection(guest), false);
  await prisma.meetingAdmissionRequest.create({
    data: { meetingId: meeting.id, requestedById: visitor.id, status: "admitted", decidedAt: new Date(), decidedById: actor.id },
  });
  assert.equal(await canKeepSpaceConnection(guest), true);
  assert.equal(await canKeepSpaceConnection({ ...guest, role: "edit" }), false);
  await prisma.meeting.update({ where: { id: meeting.id }, data: { endedAt: new Date() } });
  assert.equal(await canKeepSpaceConnection(guest), false);
});

test("the chat stream stops before sending the next message after a team switch", { timeout: 10_000 }, async () => {
  const [other, actor] = await twoTeams();
  let publish;
  let closed = 0;
  // Substitute the authenticated request and provider connection only.
  const runtime = createJiti(import.meta.url, {
    tsconfigPaths: path.resolve("tsconfig.json"),
    virtualModules: {
      "@/lib/auth": { getVerifiedSessionId: async () => actor.sessionId },
      "@/lib/prisma": { prisma },
      "@/lib/messaging/http": { handleMessagingApi: (handler) => handler(actor) },
      "@/lib/messaging/service": {
        subscribeToMessagingRoom: async (_user, _room, onEvent) => {
          publish = onEvent;
          return { close: () => { closed += 1; } };
        },
      },
      "server-only": {},
    },
  });
  const { GET } = await runtime.import("../app/api/messaging/rooms/[roomId]/events/route.ts");
  const signal = new AbortController();
  const response = await GET(new Request("https://portal.example.test", { signal: signal.signal }), {
    params: Promise.resolve({ roomId: "private" }),
  });
  const reader = response.body.getReader();
  try {
    assert.match(new TextDecoder().decode((await reader.read()).value), /event: ready/);
    await publish({ text: "permitted" });
    assert.match(new TextDecoder().decode((await reader.read()).value), /permitted/);
    await act(actor, { action: "switch", teamId: other.organizationId });
    await publish({ text: "must never arrive" });
    assert.equal((await reader.read()).done, true);
    assert.equal(closed, 1);
  } finally {
    signal.abort();
    await reader.cancel();
  }
  assert.equal(closed, 1);
});
