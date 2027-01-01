import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { jiti, prisma, scope, twoTeams } from "./team-fixtures.mjs";

const { attachAiTurnArtifacts, listAiChatAttachments } = await jiti.import("../lib/messaging/ai-attachments.ts");
const {
  adoptAiConversation, getAiConversationForUser, listAiConversationsForUser,
  registerAiConversation, renameAiConversationForUser,
} = await jiti.import("../lib/messaging/ai-conversations.ts");
const { createAiDraft, requireAiDraftForUser, updateAiDraft } = await jiti.import("../lib/messaging/ai-drafts.ts");
const {
  loadAssistantWorkspaceContext, recordAiTurn, searchAiConversationTurns,
} = await jiti.import("../lib/messaging/ai-memory.ts");
const {
  confirmAiProposal, createAiProposal, discardAiProposal, getAiProposalForUser,
} = await jiti.import("../lib/messaging/ai-proposals.ts");
const { ensureMessagingIdentity, getMessagingRocketChatClient } = await jiti.import("../lib/messaging/identity.ts");
const {
  providerRoomName, requireWorkspaceChannel, workspaceDirectory, workspaceRooms,
} = await jiti.import("../lib/messaging/workspace-rooms.ts");

test("AI memory, proposal decisions, draft edits and attachments cannot cross workspace boundaries", async () => {
  const [blue, green] = await twoTeams();
  const title = "Confidential workshop";
  const room = { title, rcRoomName: "openmeet-ai-" + randomUUID(), rcRoomId: null };
  const { id: conversationId } = await registerAiConversation({ ...scope(blue), ...room });
  const original = { ...scope(blue), conversationId };
  const switched = { ...scope(green), conversationId };
  assert.equal((await listAiConversationsForUser(blue)).length, 1);
  assert.deepEqual(await listAiConversationsForUser(green), []);
  assert.equal(await getAiConversationForUser(green, conversationId), null);
  await assert.rejects(adoptAiConversation({ ...scope(green), ...room }), { status: 404 });
  await assert.rejects(renameAiConversationForUser(green, conversationId, "Changed"), { status: 404 });

  const turn = { content: "tamarind", role: "user", rcMessageId: randomUUID() };
  await recordAiTurn({ ...original, ...turn });
  const search = (actor) => searchAiConversationTurns({ ...scope(actor), limit: 5, query: turn.content });
  assert.equal((await search(blue)).length, 1);
  assert.deepEqual(await search(green), []);
  // A provider retry hits the UPSERT update path, not the ordinary insert path.
  assert.equal(await recordAiTurn({ ...switched, ...turn, content: "Changed" }), null);
  await assert.rejects(recordAiTurn({ ...switched, ...turn, rcMessageId: null }), { code: "P2003" });
  assert.equal((await search(blue)).length, 1);

  const note = { title, body: "Test contents", kind: "note" };
  const { id: draftId } = await createAiDraft({ ...original, ...note });
  await assert.rejects(createAiDraft({ ...switched, ...note }), { status: 404 });
  await assert.rejects(requireAiDraftForUser(green, draftId), { status: 404 });
  await assert.rejects(updateAiDraft({ ...switched, draftId, title: "Changed" }), { status: 404 });
  const proposal = await createAiProposal({
    ...original, draftId, title, kind: "send_message", payload: {}, preview: {}, summary: title,
  });
  assert.equal(await getAiProposalForUser(green, proposal.id), null);
  await assert.rejects(confirmAiProposal(green, proposal.id), { status: 404 });
  await assert.rejects(discardAiProposal(green, proposal.id), { status: 404 });
  assert.equal((await getAiProposalForUser(blue, proposal.id)).status, "pending");
  await attachAiTurnArtifacts({
    ...original, rcMessageId: turn.rcMessageId, proposalIds: [proposal.id], draftIds: [draftId],
  });
  assert.equal((await listAiChatAttachments(original)).length, 2);
  assert.deepEqual(await listAiChatAttachments(switched), []);
  const context = await loadAssistantWorkspaceContext(scope(blue));
  assert.equal(context.conversations[0].title, title);
  assert.equal(context.drafts[0].title, title);
  assert.deepEqual(await loadAssistantWorkspaceContext(scope(green)), { conversations: [], drafts: [] });
});

test("the public provider directory and subscribed channel list require a local team binding", async () => {
  const [blue, green] = await twoTeams();
  const rooms = [];
  for (const { organizationId } of [blue, green]) {
    const roomId = randomUUID();
    await prisma.messagingChannel.create({ data: { roomId, organizationId, name: "design" } });
    rooms.push({ id: roomId, kind: "channel", name: providerRoomName(organizationId, "design") });
  }
  assert.notEqual(rooms[0].name, rooms[1].name);
  rooms.push({ id: randomUUID(), kind: "channel", name: "general" });
  for (const [i, { organizationId }] of [blue, green].entries()) {
    const expected = [{ ...rooms[i], name: "design", displayName: "design" }];
    assert.deepEqual(await workspaceDirectory(organizationId, rooms), expected);
    assert.deepEqual(await workspaceRooms(organizationId, rooms), expected);
    assert.equal((await requireWorkspaceChannel(organizationId, rooms[i].id)).name, "design");
    await assert.rejects(requireWorkspaceChannel(organizationId, rooms[1 - i].id), { status: 404 });
    await assert.rejects(requireWorkspaceChannel(organizationId, rooms[2].id), { status: 404 });
    assert.throws(() => providerRoomName(organizationId, "openmeet-ai-hidden"), { status: 403 });
  }
});

test("provider identities use separate aliases and never auto-join instance-wide channels", async (t) => {
  const [blue, green] = await twoTeams();
  process.env.ROCKETCHAT_URL = "http://127.0.0.1:1";
  process.env.ROCKETCHAT_ADMIN_USER = "service";
  process.env.ROCKETCHAT_ADMIN_PASS = randomUUID();
  t.after(() => { delete process.env.ROCKETCHAT_URL; });
  const client = getMessagingRocketChatClient();
  const created = [];
  t.mock.method(client, "authenticateAdmin", async () => ({ userId: "service", authToken: "test" }));
  t.mock.method(client, "findUserByEmail", async () => null);
  t.mock.method(client, "createUser", async (_, input) => {
    created.push(input);
    return { id: randomUUID(), username: input.username };
  });
  const first = await ensureMessagingIdentity(blue);
  const second = await ensureMessagingIdentity(green);
  assert.equal((await ensureMessagingIdentity(blue)).identity.id, first.identity.id);
  assert.notEqual(first.identity.rcUserId, second.identity.rcUserId);
  assert.equal(created.length, 2);
  assert.notEqual(created[0].email, created[1].email);
  assert.notEqual(created[0].username, created[1].username);
  for (const account of created) {
    assert.match(account.email, /@teams\.openmeet\.invalid$/);
    assert.equal(account.joinDefaultChannels, false);
  }
});
