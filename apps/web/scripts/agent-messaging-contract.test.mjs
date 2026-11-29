import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??= "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
const jiti = createJiti(import.meta.url, {
  alias: {
    "@": portalRoot,
    "server-only": serverOnlyEmptyPath,
  },
});
const { executeAgentTool } = await jiti.import("../lib/agent-gateway/tools.ts");
const { MessagingError } = await jiti.import("../lib/messaging/errors.ts");
const { RateLimitExceededError } = await jiti.import("../lib/rate-limit.ts");

const principal = {
  agentClientDatabaseId: "agent-client-db-1",
  clientId: "agent-client-1",
  defaultNotesTemplate: "executive",
  email: "employee@example.com",
  grantId: "grant-1",
  name: "Employee One",
  organizationId: "organization-1",
  scopes: ["messages:read", "messages:write"],
  tokenId: "token-1",
  userId: "portal-user-1",
};

function contract(overrides = {}) {
  const state = {
    auditFinishes: [],
    auditStarts: [],
    confirmationArgsHash: null,
    destinationInspections: [],
    policies: [],
    searches: [],
    sends: [],
  };
  const dependencies = {
    createAgentAudit: async (data) => {
      state.auditStarts.push(data);
      return { id: `audit-${state.auditStarts.length}` };
    },
    enforceRateLimit: async (policy) => {
      state.policies.push(policy);
    },
    inspectMessagingDestination: async (actor, channelOrUser) => {
      state.destinationInspections.push({ actor, channelOrUser });
      return {
        displayName: "general",
        kind: "channel",
        requiresDmConsent: false,
        roomId: "room-general",
        targetUserId: null,
      };
    },
    issueAgentWriteConfirmation: async (options) => {
      state.confirmationArgsHash = options.argsHash;
      return {
        expiresAt: "2026-07-14T12:05:00.000Z",
        token: "confirmation-token",
      };
    },
    runIdempotentAgentWrite: async (options) => {
      assert.equal(options.argsHash, state.confirmationArgsHash);
      assert.equal(options.tool, "send_message");
      return { idempotentReplay: false, result: await options.execute() };
    },
    searchMessagingMessages: async (actor, query, limit) => {
      state.searches.push({ actor, limit, query });
      return {
        query,
        results: [
          {
            message: { id: "joined-message", roomId: "room-general", text: "Quarterly plan" },
            room: { displayName: "general", id: "room-general", kind: "channel" },
          },
        ],
      };
    },
    sendMessagingToDestination: async (actor, destination, text, dmConsent) => {
      state.sends.push({ actor, destination, dmConsent, text });
      return {
        destination,
        message: { id: "sent-message", roomId: destination.roomId, text },
      };
    },
    updateAgentAudit: async (id, data) => {
      state.auditFinishes.push({ data, id });
    },
    ...overrides,
  };
  return { dependencies, state };
}

test("delegated message search enforces scope, read quota, employee identity, and audit", async () => {
  const { dependencies, state } = contract();
  const result = await executeAgentTool(
    {
      input: { limit: 5, query: "Quarterly" },
      principal,
      tool: "search_messages",
      transport: "rest",
    },
    dependencies,
  );

  assert.equal(result.results[0].room.id, "room-general");
  assert.deepEqual(state.searches, [
    {
      actor: {
        email: principal.email,
        id: principal.userId,
        name: principal.name,
        organizationId: principal.organizationId,
      },
      limit: 5,
      query: "Quarterly",
    },
  ]);
  assert.deepEqual(state.policies, [
    {
      limit: 120,
      scope: "agent-read",
      userId: "agent:agent-client-1:grant-1",
      windowMs: 60_000,
    },
  ]);
  assert.equal(state.auditStarts[0].delegatedUserId, principal.userId);
  assert.match(state.auditStarts[0].argsHash, /^[a-f0-9]{64}$/);
  assert.equal(state.auditFinishes[0].data.outcome, "succeeded");

  const denied = contract();
  await assert.rejects(
    executeAgentTool(
      {
        input: { query: "Quarterly" },
        principal: { ...principal, scopes: [] },
        tool: "search_messages",
        transport: "mcp",
      },
      denied.dependencies,
    ),
    (error) => error?.code === "insufficient_scope" && error?.status === 403,
  );
  assert.equal(denied.state.policies.length, 0);
  assert.equal(denied.state.searches.length, 0);
  assert.equal(denied.state.auditFinishes[0].data.outcome, "failed");
});

test("delegated message send binds the confirmed destination and audits dry-run plus execution", async () => {
  const { dependencies, state } = contract();
  const dryRun = await executeAgentTool(
    {
      input: { channelOrUser: "#general", text: "Status update" },
      principal,
      tool: "send_message",
      transport: "mcp",
    },
    dependencies,
  );
  assert.equal(dryRun.dryRun, true);
  assert.equal(dryRun.confirmationToken, "confirmation-token");
  assert.equal(dryRun.preview.destination.roomId, "room-general");

  const executed = await executeAgentTool(
    {
      input: {
        channelOrUser: "#general",
        confirm: true,
        confirmationToken: dryRun.confirmationToken,
        dryRun: false,
        idempotencyKey: "phase3-send-1",
        text: "Status update",
      },
      principal,
      tool: "send_message",
      transport: "mcp",
    },
    dependencies,
  );
  assert.equal(executed.dryRun, false);
  assert.equal(executed.idempotentReplay, false);
  assert.equal(executed.result.message.id, "sent-message");
  assert.equal(state.destinationInspections.length, 2);
  assert.deepEqual(state.sends[0], {
    actor: {
      email: principal.email,
      id: principal.userId,
      name: principal.name,
      organizationId: principal.organizationId,
    },
    destination: {
      displayName: "general",
      kind: "channel",
      requiresDmConsent: false,
      roomId: "room-general",
      targetUserId: null,
    },
    dmConsent: false,
    text: "Status update",
  });
  assert.equal(state.policies.every((policy) => policy.scope === "agent-write"), true);
  assert.equal(state.policies.every((policy) => policy.limit === 30), true);
  assert.equal(state.auditStarts.length, 2);
  assert.equal(state.auditFinishes.every((finish) => finish.data.outcome === "succeeded"), true);
  assert.equal(state.auditStarts[1].idempotencyKeyHash?.length, 64);
  assert.notEqual(state.auditStarts[1].idempotencyKeyHash, "phase3-send-1");
});

test("new direct messages require consent before confirmation and quota failures are audited", async () => {
  const dm = contract({
    inspectMessagingDestination: async () => ({
      displayName: "Sam Taylor",
      kind: "direct",
      requiresDmConsent: true,
      roomId: null,
      targetUserId: "portal-sam",
    }),
  });
  await assert.rejects(
    executeAgentTool(
      {
        input: { channelOrUser: "@sam", text: "Hello" },
        principal,
        tool: "send_message",
        transport: "rest",
      },
      dm.dependencies,
    ),
    (error) => error?.code === "dm_consent_required" && error?.status === 400,
  );
  assert.equal(dm.state.auditFinishes[0].data.errorCode, "dm_consent_required");
  assert.equal(dm.state.sends.length, 0);

  const limited = contract({
    enforceRateLimit: async () => {
      throw new RateLimitExceededError({
        allowed: false,
        limit: 120,
        remaining: 0,
        resetAt: new Date("2026-07-14T12:01:00.000Z"),
        retryAfterSeconds: 9,
        scope: "agent-read",
      });
    },
  });
  await assert.rejects(
    executeAgentTool(
      {
        input: { query: "Quarterly" },
        principal,
        tool: "search_messages",
        transport: "rest",
      },
      limited.dependencies,
    ),
    (error) =>
      error?.code === "rate_limited" &&
      error?.status === 429 &&
      /Retry in 9 seconds/.test(error.message),
  );
  assert.equal(limited.state.searches.length, 0);
  assert.equal(limited.state.auditFinishes[0].data.errorCode, "rate_limited");
  assert.equal(limited.state.auditFinishes[0].data.outcome, "failed");
});

test("Rocket.Chat rate limits preserve their status and code through the agent gateway", async () => {
  const upstreamLimited = contract({
    searchMessagingMessages: async () => {
      throw new MessagingError(
        "Rocket.Chat asks this employee to wait 24 seconds.",
        429,
        "rocketchat_rate_limited",
      );
    },
  });

  await assert.rejects(
    executeAgentTool(
      {
        input: { query: "Quarterly" },
        principal,
        tool: "search_messages",
        transport: "rest",
      },
      upstreamLimited.dependencies,
    ),
    (error) =>
      error?.code === "rocketchat_rate_limited" && error?.status === 429,
  );
  assert.equal(
    upstreamLimited.state.auditFinishes[0].data.errorCode,
    "rocketchat_rate_limited",
  );
  assert.equal(upstreamLimited.state.auditFinishes[0].data.outcome, "failed");
});

test("chat knows the bots of private agents added to shared conversations", async () => {
  const { readFile } = await import("node:fs/promises");
  const service = await readFile(new URL("../lib/agents/service.ts", import.meta.url), "utf8");
  // Their replies showed "edited" and no APP badge to everyone but the creator.
  assert.match(service, /\{ installs: \{ some: \{ roomKind: "channel" \} \} \}/u);
  // A private group install is visible only to the group's members.
  assert.doesNotMatch(service, /roomKind: \{ in: \["channel", "private"\] \}/u);
  assert.match(service, /rows\.push\(\.\.\.agentsInJoinedRooms\(groupOnly, joinedRoomIds\)\)/u);
  assert.match(service, /\.catch\(\(\) => \[\]\)/u);
});

test("private agents in private groups are listed only for the group's members", async () => {
  const { agentsInJoinedRooms } = await import("../lib/agents/visibility.mjs");
  const agents = [
    { id: "a1", installs: [{ roomId: "group-1" }], name: "Joined" },
    { id: "a2", installs: [{ roomId: "group-2" }], name: "Not joined" },
    { id: "a3", installs: [{ roomId: "group-3" }, { roomId: "group-1" }], name: "One joined" },
    { id: "a4", installs: [], name: "No installs" },
  ];
  const visible = agentsInJoinedRooms(agents, ["group-1", "dm-9"]);
  assert.deepEqual(visible, [
    { id: "a1", name: "Joined" },
    { id: "a3", name: "One joined" },
  ]);
  assert.deepEqual(agentsInJoinedRooms(agents, []), []);
});

test("a private agent tells other people it serves only its creator", async () => {
  const { readFile } = await import("node:fs/promises");
  const runtime = await readFile(new URL("../lib/agents/runtime.ts", import.meta.url), "utf8");
  // Non-creators got a consent link to a page that 404s for them.
  assert.match(runtime, /const refusal = privateAgentRefusal\(agent, invoker\.id\);/u);
  assert.match(runtime, /visibility: true,\n\} as const;/u);

  const { privateAgentRefusal } = await import("../lib/agents/visibility.mjs");
  const agent = { createdBy: { name: "Maya" }, createdById: "u-maya", visibility: "private" };
  assert.equal(privateAgentRefusal(agent, "u-maya"), null);
  assert.match(privateAgentRefusal(agent, "u-omar"), /only Maya can use me/u);
  assert.equal(privateAgentRefusal({ ...agent, visibility: "workspace" }, "u-omar"), null);
  // Unknown visibility fails closed.
  assert.ok(privateAgentRefusal({ ...agent, createdBy: null, visibility: "" }, "u-omar"));
});

test("private agents are refused at dispatch, before any run slot, placeholder or webhook", async () => {
  const { readFile } = await import("node:fs/promises");
  const triggers = await readFile(new URL("../lib/agents/triggers.ts", import.meta.url), "utf8");
  const refusalAt = triggers.indexOf("const refusal = privateAgentRefusal(agent, user.id);");
  assert.ok(refusalAt > 0, "dispatchAgentTriggers checks the private agent rule");
  for (const sideEffect of [
    "const retryAfter = await allowRun(agent.id, user.id);",
    "await deliverAgentWebhook({",
    "await runNoCodeInRoom({",
  ]) {
    const at = triggers.indexOf(sideEffect);
    assert.ok(at > refusalAt, `${sideEffect} runs after the private agent check`);
  }
});
