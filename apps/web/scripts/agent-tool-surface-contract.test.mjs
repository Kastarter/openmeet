import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
const jiti = createJiti(import.meta.url, {
  alias: {
    "@": portalRoot,
    "server-only": serverOnlyEmptyPath,
  },
});
const { executeAgentTool, getAgentToolCatalog } = await jiti.import(
  "../lib/agent-gateway/tools.ts",
);
const { AGENT_SCOPE_DETAILS } = await jiti.import(
  "../lib/agent-gateway/scopes.ts",
);
const { getAgentOpenApiDocument } = await jiti.import(
  "../lib/agent-gateway/openapi.ts",
);
const { handleAgentRestTool } = await jiti.import(
  "../lib/agent-gateway/rest.ts",
);

const principal = {
  agentClientDatabaseId: "agent-client-db-1",
  clientId: "agent-client-1",
  defaultNotesTemplate: "executive",
  email: "employee@example.com",
  grantId: "grant-1",
  name: "Employee One",
  organizationId: "organization-1",
  scopes: [
    "people:read",
    "notifications:read",
    "messages:write",
    "calendar:write",
    "action-items:write",
  ],
  tokenId: "token-1",
  userId: "portal-user-1",
};

function contract(overrides = {}) {
  const state = {
    auditFinishes: [],
    auditStarts: [],
    channelCreates: [],
    confirmationArgsHash: null,
    directoryCalls: [],
    idempotencyRecords: new Map(),
    notificationCalls: [],
    rsvpInspections: [],
    rsvpWrites: [],
  };
  const dependencies = {
    createAgentAudit: async (data) => {
      state.auditStarts.push(data);
      return { id: `audit-${state.auditStarts.length}` };
    },
    createMessagingChannel: async (actor, name) => {
      state.channelCreates.push({ actor, name });
      return { displayName: name, id: "room-created", kind: "channel", name };
    },
    enforceRateLimit: async () => {},
    getCalendarDirectory: async (userId, organizationId) => {
      state.directoryCalls.push({ organizationId, userId });
      return [
        { email: principal.email, id: principal.userId, name: principal.name },
        { email: "alex@example.com", id: "portal-alex", name: "Alex Morgan" },
        { email: "sam@example.com", id: "portal-sam", name: "Sam Taylor" },
      ];
    },
    inspectCalendarEventRsvp: async (viewer, eventId) => {
      state.rsvpInspections.push({ eventId, viewer });
      return {
        currentRsvpStatus: null,
        eventId,
        respondedAt: null,
      };
    },
    issueAgentWriteConfirmation: async (options) => {
      state.confirmationArgsHash = options.argsHash;
      return {
        expiresAt: "2026-07-21T12:10:00.000Z",
        token: "confirmation-token",
      };
    },
    listNotificationsForUser: async (actor, options) => {
      state.notificationCalls.push({ options, organizationId: actor.organizationId, userId: actor.id });
      return {
        nextCursor: "next-page",
        notifications: [
          {
            body: "A calendar event starts soon.",
            createdAt: "2026-07-21T12:00:00.000Z",
            href: "/calendar",
            id: "notification-1",
            readAt: null,
            title: "Starting soon",
            type: "calendar_starting_soon",
          },
        ],
        unreadCount: 1,
      };
    },
    runIdempotentAgentWrite: async (options) => {
      assert.equal(options.argsHash, state.confirmationArgsHash);
      const key = `${options.tool}:${options.idempotencyKey}`;
      const existing = state.idempotencyRecords.get(key);
      if (existing) {
        assert.equal(existing.argsHash, options.argsHash);
        return { idempotentReplay: true, result: existing.result };
      }
      const result = await options.execute();
      state.idempotencyRecords.set(key, { argsHash: options.argsHash, result });
      return { idempotentReplay: false, result };
    },
    updateAgentAudit: async (id, data) => {
      state.auditFinishes.push({ data, id });
    },
    updateCalendarEventRsvp: async (viewer, eventId, rsvpStatus) => {
      state.rsvpWrites.push({ eventId, rsvpStatus, viewer });
      return { eventId, rsvpStatus, scope: "series" };
    },
    ...overrides,
  };

  return { dependencies, state };
}

test("expanded catalog exposes every new tool with its delegated scope", () => {
  const catalog = new Map(
    getAgentToolCatalog().map((definition) => [definition.name, definition.scope]),
  );

  assert.deepEqual(
    Object.fromEntries(
      [
        "add_channel_members",
        "create_action_item",
        "create_calendar_event",
        "create_channel",
        "delete_calendar_event",
        "list_notifications",
        "list_org_directory",
        "rsvp_calendar_event",
        "update_calendar_event",
      ].map((name) => [name, catalog.get(name)]),
    ),
    {
      add_channel_members: "messages:write",
      create_action_item: "action-items:write",
      create_calendar_event: "calendar:write",
      create_channel: "messages:write",
      delete_calendar_event: "calendar:write",
      list_notifications: "notifications:read",
      list_org_directory: "people:read",
      rsvp_calendar_event: "calendar:write",
      update_calendar_event: "calendar:write",
    },
  );
});

test("OAuth consent copy discloses every expanded write capability", () => {
  assert.match(
    AGENT_SCOPE_DETAILS["action-items:write"].description,
    /create manual action items/i,
  );
  assert.match(
    AGENT_SCOPE_DETAILS["messages:write"].description,
    /create channels/i,
  );
  assert.match(
    AGENT_SCOPE_DETAILS["messages:write"].description,
    /add organization colleagues/i,
  );
});

test("OpenAPI v1 exposes every expanded catalog operation", () => {
  const document = getAgentOpenApiDocument("https://meet.example");

  for (const name of [
    "add_channel_members",
    "create_action_item",
    "create_calendar_event",
    "create_channel",
    "delete_calendar_event",
    "list_notifications",
    "list_org_directory",
    "rsvp_calendar_event",
    "update_calendar_event",
  ]) {
    const operation = document.paths[`/api/agent/v1/${name}`]?.post;
    assert.equal(operation?.operationId, name);
    assert.deepEqual(operation?.security, [{ bearerAuth: [] }]);
  }
});

test("organization directory is grant-org scoped and redacts provider identities", async () => {
  const { dependencies, state } = contract();
  const result = await executeAgentTool(
    {
      input: { limit: 10, query: "alex" },
      principal,
      tool: "list_org_directory",
      transport: "rest",
    },
    dependencies,
  );

  assert.deepEqual(state.directoryCalls, [
    { organizationId: principal.organizationId, userId: principal.userId },
  ]);
  assert.deepEqual(result, {
    people: [
      {
        email: "alex@example.com",
        name: "Alex Morgan",
        userId: "portal-alex",
      },
    ],
    total: 1,
  });
  assert.deepEqual(Object.keys(result.people[0]).sort(), ["email", "name", "userId"]);
  assert.doesNotMatch(JSON.stringify(result), /rcUserId|rcUsername|organizationId/);
});

test("notification listing is bound to the delegated user and bounded pagination", async () => {
  const { dependencies, state } = contract();
  const result = await executeAgentTool(
    {
      input: { limit: 7 },
      principal,
      tool: "list_notifications",
      transport: "mcp",
    },
    dependencies,
  );

  assert.equal(result.notifications[0].id, "notification-1");
  assert.deepEqual(state.notificationCalls, [
    { options: { cursor: null, limit: 7 }, organizationId: principal.organizationId, userId: principal.userId },
  ]);
});

test("create_channel requires dry-run confirmation and replays by idempotency key", async () => {
  const { dependencies, state } = contract();
  const dryRun = await executeAgentTool(
    {
      input: { name: "  Project Alpha  " },
      principal,
      tool: "create_channel",
      transport: "mcp",
    },
    dependencies,
  );
  assert.equal(dryRun.dryRun, true);
  assert.deepEqual(dryRun.preview, { name: "project-alpha" });

  const executionInput = {
    confirm: true,
    confirmationToken: dryRun.confirmationToken,
    dryRun: false,
    idempotencyKey: "agent-channel-001",
    name: "Project Alpha",
  };
  const executed = await executeAgentTool(
    {
      input: executionInput,
      principal,
      tool: "create_channel",
      transport: "rest",
    },
    dependencies,
  );
  const replayed = await executeAgentTool(
    {
      input: executionInput,
      principal,
      tool: "create_channel",
      transport: "rest",
    },
    dependencies,
  );

  assert.equal(executed.idempotentReplay, false);
  assert.equal(executed.result.id, "room-created");
  assert.equal(replayed.idempotentReplay, true);
  assert.equal(state.channelCreates.length, 1);
  assert.equal(state.auditStarts.length, 3);
  assert.equal(
    state.auditFinishes.every((finish) => finish.data.outcome === "succeeded"),
    true,
  );
});

test("gateway denies no-token REST calls and wrong delegated scopes", async () => {
  const response = await handleAgentRestTool(
    new Request("https://meet.example/api/agent/v1/list_notifications", {
      body: "{}",
      headers: { "content-type": "application/json" },
      method: "POST",
    }),
    "list_notifications",
  );
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, "invalid_token");

  const { dependencies, state } = contract();
  await assert.rejects(
    executeAgentTool(
      {
        input: {},
        principal: { ...principal, scopes: [] },
        tool: "list_notifications",
        transport: "mcp",
      },
      dependencies,
    ),
    (error) => error?.code === "insufficient_scope" && error?.status === 403,
  );
  assert.equal(state.notificationCalls.length, 0);
});

test("RSVP input cannot nominate another user", async () => {
  const { dependencies, state } = contract();
  await assert.rejects(
    executeAgentTool(
      {
        input: {
          eventId: "event-1",
          rsvpStatus: "accepted",
          targetUserId: "portal-other-user",
        },
        principal,
        tool: "rsvp_calendar_event",
        transport: "rest",
      },
      dependencies,
    ),
    (error) => error?.code === "invalid_arguments" && error?.status === 400,
  );
  assert.equal(state.rsvpInspections.length, 0);
  assert.equal(state.rsvpWrites.length, 0);
});

test("instant arguments tell models they need an explicit UTC offset", async () => {
  const { z } = await import("zod");
  const { listMeetingsInputSchema } = await jiti.import("../lib/agent-gateway/tools.ts");
  const json = z.toJSONSchema(listMeetingsInputSchema, { io: "input", unrepresentable: "any" });
  // The server rejects instants without an offset; the schema has to say so,
  // or an agent's first list_meetings call fails with invalid_arguments.
  assert.match(json.properties.from.description, /offset or Z/u);
  assert.match(json.properties.to.description, /offset or Z/u);
});
