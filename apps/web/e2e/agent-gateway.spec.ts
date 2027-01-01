import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { Client as PostgresClient } from "pg";
import { baseUrl, featureViewport } from "./features/fixtures";

// Needs the app with OPENMEET_DEV_LOGIN=1, its Postgres (DATABASE_URL) and
// Rocket.Chat (the messaging tools run against it). Run with --workers=1.

test.use({
  actionTimeout: 15_000,
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(360_000);

// The whole catalog, which REST and OpenAPI always list.
const ALL_TOOLS = [
  "add_channel_members",
  "book_meeting",
  "create_action_item",
  "create_calendar_event",
  "create_channel",
  "delete_calendar_event",
  "edit_agent_message",
  "get_availability",
  "get_meeting_notes",
  "list_action_items",
  "list_agent_conversations",
  "list_meetings",
  "list_notifications",
  "list_org_directory",
  "post_agent_message",
  "read_agent_conversation",
  "rsvp_calendar_event",
  "search_meeting_notes",
  "search_messages",
  "send_message",
  "update_action_item",
  "update_calendar_event",
].sort();

// What the OAuth client asks for. The person switches people:read off on the
// consent screen, so the grant holds the rest.
const REQUESTED_SCOPES = [
  "availability:read",
  "meetings:read",
  "notes:read",
  "action-items:read",
  "messages:read",
  "people:read",
  "meetings:write",
  "action-items:write",
  "messages:write",
  "offline_access",
];
const GRANTED_SCOPES = REQUESTED_SCOPES.filter((scope) => scope !== "people:read");

// MCP tools/list shows only the tools the grant's scopes allow.
const GRANTED_TOOLS = [
  "add_channel_members",
  "book_meeting",
  "create_action_item",
  "create_channel",
  "get_availability",
  "get_meeting_notes",
  "list_action_items",
  "list_meetings",
  "search_meeting_notes",
  "search_messages",
  "send_message",
  "update_action_item",
].sort();

// A personal token with the form's defaults: every delegated read scope.
const PERSONAL_TOKEN_TOOLS = [
  "get_availability",
  "get_meeting_notes",
  "list_action_items",
  "list_meetings",
  "list_notifications",
  "list_org_directory",
  "search_meeting_notes",
  "search_messages",
].sort();

function requiredDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) {
    throw new Error("DATABASE_URL is required for the agent gateway end-to-end test.");
  }
  // Set E2E_PRODUCTION_DB_HOST to the production database host to block it.
  const productionHost = process.env.E2E_PRODUCTION_DB_HOST?.trim();
  if (productionHost && value.includes(productionHost)) {
    throw new Error("Refusing to run the agent gateway end-to-end test against production.");
  }
  return value;
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

async function loginAsDeveloper(
  page: Page,
  user: { email: string; name: string },
  nextPath = "/settings/agents",
) {
  await page.goto("/login/sign-in?next=" + encodeURIComponent(nextPath));
  await page.locator('input[name="devName"]').fill(user.name);
  await page.locator('input[name="devEmail"]').fill(user.email);
  await page.getByRole("button", { name: "Sign in as developer" }).click();
  await expect(page).toHaveURL(new URL(nextPath, baseUrl).toString());
}

async function invokeRestTool(
  request: APIRequestContext,
  issuer: string,
  accessToken: string,
  tool: string,
  input: Record<string, unknown>,
) {
  const response = await request.post(new URL("/api/agent/v1/" + tool, issuer).toString(), {
    data: input,
    headers: { Authorization: "Bearer " + accessToken },
  });
  const body = (await response.json()) as {
    data?: Record<string, unknown>;
    error?: string;
    error_description?: string;
    message?: string;
    ok?: boolean;
  };
  expect(
    response.ok(),
    tool + ": " + (body.error_description ?? body.message ?? body.error ?? "request failed"),
  ).toBe(true);
  expect(body.ok).toBe(true);
  return body.data ?? {};
}

function readMcpPayload<T>(result: unknown) {
  if (
    !result ||
    typeof result !== "object" ||
    !("content" in result) ||
    !Array.isArray(result.content)
  ) {
    throw new Error("MCP response content was not an array.");
  }
  const text = result.content.find(
    (entry: unknown): entry is { text: string; type: "text" } =>
      Boolean(entry) &&
      typeof entry === "object" &&
      (entry as { type?: unknown }).type === "text" &&
      typeof (entry as { text?: unknown }).text === "string",
  );
  if (!text) {
    throw new Error("MCP response did not contain JSON text content.");
  }
  return JSON.parse(text.text) as T;
}

async function connectMcp(resource: string, accessToken: string, name: string) {
  const client = new McpClient({ name, version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(resource), {
      requestInit: { headers: { Authorization: "Bearer " + accessToken } },
    }),
  );
  return client;
}

async function expectMcpAuthenticationFailure(resource: string, accessToken?: string) {
  const client = new McpClient({ name: "openmeet-auth-probe", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(resource), {
    requestInit: accessToken ? { headers: { Authorization: "Bearer " + accessToken } } : undefined,
  });
  let message = "";

  try {
    await client.connect(transport);
    await client.listTools();
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  } finally {
    await client.close().catch(() => undefined);
  }

  expect(message).toMatch(/401|invalid_token|unauthorized|sign in/i);
  return message;
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => ({
    scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    viewportWidth: document.documentElement.clientWidth,
  }));
}

/** Best effort: remove the channel this run created in the shared Rocket.Chat. */
async function deleteRocketChatChannel(request: APIRequestContext, roomId: string) {
  const url = process.env.ROCKETCHAT_URL;
  const user = process.env.ROCKETCHAT_ADMIN_USER;
  const password = process.env.ROCKETCHAT_ADMIN_PASS;
  if (!url || !user || !password) return;
  try {
    const login = await request.post(new URL("/api/v1/login", url).toString(), {
      data: { password, user },
    });
    if (!login.ok()) return;
    const { data } = (await login.json()) as { data: { authToken: string; userId: string } };
    await request.post(new URL("/api/v1/channels.delete", url).toString(), {
      data: { roomId },
      headers: { "X-Auth-Token": data.authToken, "X-User-Id": data.userId },
    });
  } catch {
    // Leaving one test channel behind is not a failure.
  }
}

test("OAuth, MCP, REST, personal tokens, writes, audit, rate limits and revocation share one ACL boundary", async ({
  page,
}) => {
  const stamp = Date.now() + "-" + randomUUID().slice(0, 8);
  const underscored = (prefix: string) => (prefix + stamp).replaceAll("-", "_");
  const employee = {
    email: "agent-gateway-" + stamp + "@example.com",
    name: "Agent Gateway Employee",
  };
  const colleague = {
    email: "agent-colleague-" + stamp + "@example.com",
    id: underscored("agent_colleague_"),
    name: "Agent Private Colleague",
  };
  const clientName = "Agent E2E " + stamp;
  const redirectUri = "http://127.0.0.1:8765/oauth/callback";
  const visibleMeetingId = underscored("agent_visible_");
  const visibleMeetingTitle = "Agent visible pricing " + stamp;
  const visibleMarker = "pricing-orbit-" + stamp;
  const hiddenMeetingId = underscored("agent_hidden_");
  const hiddenMeetingTitle = "Agent hidden meeting " + stamp;
  const hiddenMarker = "hidden-nebula-" + stamp;
  const actionItemId = underscored("agent_action_");
  const actionText = "Send pricing follow-up " + stamp;
  const channelName = "e2e-agent-" + stamp.toLowerCase();
  const channelMessageMarker = "agent-channel-message-" + stamp;
  const directMessageMarker = "agent-direct-message-" + stamp;
  const busyStart = new Date(Date.now() + 2 * 60 * 60_000);
  busyStart.setSeconds(0, 0);
  const busyEnd = new Date(busyStart.getTime() + 30 * 60_000);
  const database = new PostgresClient({ connectionString: requiredDatabaseUrl() });
  let employeeId: string | null = null;
  let organizationId: string | null = null;
  let publicClientId: string | null = null;
  let grantId: string | null = null;
  let channelRoomId: string | null = null;
  let mcpClient: McpClient | null = null;

  await database.connect();

  try {
    await loginAsDeveloper(page, employee);
    await expect(page.getByRole("heading", { name: "Connect an MCP client" })).toBeVisible();

    const identity = await database.query<{ organizationId: string; userId: string }>(
      'SELECT membership."organizationId", account.id AS "userId" ' +
        'FROM "User" account ' +
        'JOIN "ExternalIdentity" identity ON identity."userId" = account.id ' +
        'JOIN "Membership" membership ON membership."userId" = account.id ' +
        "WHERE account.email = $1 AND identity.provider = 'dev' " +
        'ORDER BY membership."createdAt" ASC LIMIT 1',
      [employee.email],
    );
    expect(identity.rowCount).toBe(1);
    employeeId = identity.rows[0].userId;
    organizationId = identity.rows[0].organizationId;

    await database.query(
      'INSERT INTO "User" (id, email, name, "emailVerified", "createdAt", "updatedAt") ' +
        "VALUES ($1, $2, $3, true, NOW(), NOW())",
      [colleague.id, colleague.email, colleague.name],
    );
    await database.query(
      'INSERT INTO "Membership" (id, "organizationId", "userId", role, "createdAt", "updatedAt") ' +
        'VALUES ($1, $2, $3, \'member\'::"MembershipRole", NOW(), NOW())',
      [underscored("agent_colleague_membership_"), organizationId, colleague.id],
    );
    await database.query(
      'INSERT INTO "ExternalIdentity" (id, provider, tid, oid, "userId", "createdAt", "updatedAt") ' +
        "VALUES ($1, 'dev', 'dev', $2, $3, NOW(), NOW())",
      [underscored("agent_colleague_identity_"), colleague.email, colleague.id],
    );
    await database.query(
      'INSERT INTO "Meeting" (id, slug, title, "organizerId", "scheduledAt", "durationMinutes", "notesTemplate", "createdAt", "organizationId") ' +
        "VALUES ($1, $2, $3, $4, $5, 30, 'general', NOW(), 'openmeet-default-organization'), " +
        "($6, $7, $8, $9, $5, 30, 'general', NOW(), 'openmeet-default-organization')",
      [
        visibleMeetingId,
        "agent-visible-" + stamp,
        visibleMeetingTitle,
        employeeId,
        busyStart,
        hiddenMeetingId,
        "agent-hidden-" + stamp,
        hiddenMeetingTitle,
        colleague.id,
      ],
    );
    await database.query(
      'INSERT INTO "Transcript" (id, "meetingId", text, provider, revision, digest, "createdAt", "updatedAt") ' +
        "VALUES ($1, $2, $3, 'agent-e2e', 1, $4, NOW(), NOW()), " +
        "($5, $6, $7, 'agent-e2e', 1, $8, NOW(), NOW())",
      [
        underscored("agent_transcript_visible_"),
        visibleMeetingId,
        "The team approved " + visibleMarker + " for the pricing decision.",
        sha256(visibleMarker),
        underscored("agent_transcript_hidden_"),
        hiddenMeetingId,
        "Only the colleague knows " + hiddenMarker + ".",
        sha256(hiddenMarker),
      ],
    );
    await database.query(
      'INSERT INTO "ActionItem" (id, "meetingId", text, "normalizedText", owner, source, done, "createdAt", "updatedAt") ' +
        'VALUES ($1, $2, $3, $4, $5, \'manual\'::"ActionItemSource", false, NOW(), NOW())',
      // Owned by email: display names can repeat in a shared dev organization.
      [actionItemId, visibleMeetingId, actionText, actionText.toLocaleLowerCase(), employee.email],
    );

    // Discovery: what an MCP client reads before it signs in.
    const authorizationMetadataResponse = await page.request.get(
      "/.well-known/oauth-authorization-server",
    );
    expect(authorizationMetadataResponse.ok()).toBe(true);
    const authorizationMetadata = (await authorizationMetadataResponse.json()) as {
      authorization_endpoint: string;
      code_challenge_methods_supported: string[];
      registration_endpoint: string;
      revocation_endpoint: string;
      token_endpoint: string;
    };
    expect(authorizationMetadata.code_challenge_methods_supported).toEqual(["S256"]);
    expect(new URL(authorizationMetadata.registration_endpoint).pathname).toBe(
      "/api/agent/oauth/register",
    );
    const issuer = new URL(authorizationMetadata.authorization_endpoint).origin;

    const protectedResourceResponse = await page.request.get(
      "/.well-known/oauth-protected-resource/api/mcp",
    );
    expect(protectedResourceResponse.ok()).toBe(true);
    const protectedResource = (await protectedResourceResponse.json()) as {
      authorization_servers: string[];
      resource: string;
      scopes_supported: string[];
    };
    expect(protectedResource.authorization_servers).toContain(issuer);
    expect(new URL(protectedResource.resource).pathname).toBe("/api/mcp");
    expect(protectedResource.scopes_supported).not.toContain("agent-conversations:read");
    const rootProtectedResource = (await (
      await page.request.get("/.well-known/oauth-protected-resource")
    ).json()) as { resource: string };
    expect(rootProtectedResource.resource).toBe(protectedResource.resource);

    const challengeResponse = await page.request.post(protectedResource.resource, {
      data: { id: 1, jsonrpc: "2.0", method: "tools/list" },
    });
    expect(challengeResponse.status()).toBe(401);
    expect(challengeResponse.headers()["www-authenticate"]).toBe(
      `Bearer realm="OpenMeet", resource_metadata="${issuer}/.well-known/oauth-protected-resource/api/mcp"`,
    );
    const noTokenAuthError = await expectMcpAuthenticationFailure(protectedResource.resource);

    // Dynamic registration as Cursor and VS Code do it (private-use schemes).
    for (const [name, uri] of [
      ["Cursor " + stamp, "cursor://anysphere.cursor-mcp/oauth/callback"],
      ["Visual Studio Code " + stamp, "vscode://vscode.github-authentication/did-authenticate"],
    ]) {
      const registration = await page.request.post(authorizationMetadata.registration_endpoint, {
        data: {
          client_name: name,
          grant_types: ["authorization_code", "refresh_token"],
          redirect_uris: [uri],
          response_types: ["code"],
          token_endpoint_auth_method: "none",
        },
      });
      expect(registration.status(), name).toBe(201);
      const registered = (await registration.json()) as {
        client_id: string;
        redirect_uris: string[];
        token_endpoint_auth_method: string;
      };
      expect(registered.client_id).toMatch(/^om_/);
      expect(registered.redirect_uris).toEqual([uri]);
      expect(registered.token_endpoint_auth_method).toBe("none");
    }
    const refusedRegistration = await page.request.post(
      authorizationMetadata.registration_endpoint,
      { data: { client_name: "Bad " + stamp, redirect_uris: ["javascript:alert(1)"] } },
    );
    expect(refusedRegistration.status()).toBe(400);

    // A client registered by hand in Settings > Agent settings.
    await page.getByLabel("Client name").fill(clientName);
    await page.getByLabel("Redirect URIs").fill(redirectUri);
    await page.getByRole("button", { name: "Register client" }).click();
    await expect(page).toHaveURL(/\/settings\/agents\?status=client-created$/);
    await expect(page.getByText("OAuth client registered.")).toBeVisible();
    const registeredClient = await database.query<{ clientId: string }>(
      'SELECT "clientId" FROM "AgentOAuthClient" ' +
        'WHERE "createdById" = $1 AND name = $2 AND "revokedAt" IS NULL ' +
        'ORDER BY "createdAt" DESC LIMIT 1',
      [employeeId, clientName],
    );
    expect(registeredClient.rowCount).toBe(1);
    publicClientId = registeredClient.rows[0].clientId;

    // Consent with PKCE; switching a permission off narrows the grant.
    const verifier = randomBytes(32).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const state = randomBytes(18).toString("base64url");
    const authorizationUrl = new URL(authorizationMetadata.authorization_endpoint);
    authorizationUrl.search = new URLSearchParams({
      client_id: publicClientId,
      code_challenge: challenge,
      code_challenge_method: "S256",
      redirect_uri: redirectUri,
      resource: protectedResource.resource,
      response_type: "code",
      scope: REQUESTED_SCOPES.join(" "),
      state,
    }).toString();

    await page.route("http://127.0.0.1:8765/**", async (route) => {
      await route.fulfill({ body: "OAuth callback received", contentType: "text/plain" });
    });
    await page.goto(authorizationUrl.toString());
    await expect(
      page.getByRole("heading", { name: clientName + " wants to access your OpenMeet account" }),
    ).toBeVisible();
    await expect(page.getByText("Can make changes").first()).toBeVisible();
    const colleaguesSwitch = page.getByRole("switch", { name: "See your colleagues" });
    await expect(colleaguesSwitch).toBeChecked();
    await colleaguesSwitch.click();
    await expect(colleaguesSwitch).not.toBeChecked();
    await page.getByRole("button", { exact: true, name: "Allow" }).click();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:8765\/oauth\/callback/);
    const callback = new URL(page.url());
    expect(callback.searchParams.get("state")).toBe(state);
    const code = callback.searchParams.get("code");
    expect(code).toBeTruthy();

    const tokenResponse = await page.request.post(authorizationMetadata.token_endpoint, {
      form: {
        client_id: publicClientId,
        code: code ?? "",
        code_verifier: verifier,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      },
    });
    expect(tokenResponse.ok()).toBe(true);
    const firstTokens = (await tokenResponse.json()) as {
      access_token: string;
      expires_in: number;
      refresh_token: string;
      scope: string;
      token_type: string;
    };
    expect(firstTokens.token_type).toBe("Bearer");
    expect(firstTokens.expires_in).toBe(3600);
    expect(firstTokens.scope.split(" ").sort()).toEqual([...GRANTED_SCOPES].sort());

    const refreshResponse = await page.request.post(authorizationMetadata.token_endpoint, {
      form: {
        client_id: publicClientId,
        grant_type: "refresh_token",
        refresh_token: firstTokens.refresh_token,
      },
    });
    expect(refreshResponse.ok()).toBe(true);
    const tokens = (await refreshResponse.json()) as {
      access_token: string;
      refresh_token: string;
    };
    expect(tokens.access_token).not.toBe(firstTokens.access_token);
    expect(tokens.refresh_token).not.toBe(firstTokens.refresh_token);
    const rotatedTokenResponse = await page.request.post(
      new URL("/api/agent/v1/list_meetings", issuer).toString(),
      { data: {}, headers: { Authorization: "Bearer " + firstTokens.access_token } },
    );
    expect(rotatedTokenResponse.status()).toBe(401);

    mcpClient = await connectMcp(protectedResource.resource, tokens.access_token, "openmeet-e2e");
    const mcpTools = await mcpClient.listTools();
    const toolNames = mcpTools.tools.map((tool) => tool.name).sort();
    expect(toolNames).toEqual(GRANTED_TOOLS);
    for (const tool of mcpTools.tools) {
      const schema = tool.inputSchema as { properties?: Record<string, unknown>; required?: string[]; type?: string };
      expect(schema.type).toBe("object");
      // A required field must be declared.
      for (const field of schema.required ?? []) {
        expect(Object.keys(schema.properties ?? {})).toContain(field);
      }
    }

    let expectedAuditCalls = 0;
    const callMcp = async (name: string, args: Record<string, unknown>) => {
      expectedAuditCalls += 1;
      if (!mcpClient) throw new Error("MCP client is not connected.");
      return mcpClient.callTool({ arguments: args, name });
    };
    const callRest = async (name: string, args: Record<string, unknown>) => {
      expectedAuditCalls += 1;
      return invokeRestTool(page.request, issuer, tokens.access_token, name, args);
    };

    // Reads and their ACLs.
    const availabilityInput = {
      end: new Date(busyEnd.getTime() + 30 * 60_000).toISOString(),
      people: [employee.email, colleague.email],
      start: new Date(busyStart.getTime() - 30 * 60_000).toISOString(),
    };
    const availabilityResult = await callMcp("get_availability", availabilityInput);
    expect(availabilityResult.isError).not.toBe(true);
    const availability = readMcpPayload<{
      people: Array<{ busy: Array<{ allDay: boolean; end: string; start: string }>; email: string }>;
    }>(availabilityResult);
    expect(availability.people).toHaveLength(2);
    for (const person of availability.people) {
      expect(person.busy.some((block) => block.start === busyStart.toISOString())).toBe(true);
      for (const block of person.busy) {
        expect(Object.keys(block).sort()).toEqual(["allDay", "end", "start"]);
      }
    }
    expect(JSON.stringify(availability)).not.toContain(visibleMeetingTitle);
    expect(JSON.stringify(availability)).not.toContain(hiddenMeetingTitle);

    const meetings = readMcpPayload<{ meetings: Array<{ id: string }> }>(
      await callMcp("list_meetings", { limit: 100, range: "all" }),
    );
    expect(meetings.meetings.map((meeting) => meeting.id)).toContain(visibleMeetingId);
    expect(meetings.meetings.map((meeting) => meeting.id)).not.toContain(hiddenMeetingId);

    const visibleSearch = readMcpPayload<{ results: Array<{ id: string }> }>(
      await callMcp("search_meeting_notes", { query: visibleMarker }),
    );
    expect(visibleSearch.results.map((result) => result.id)).toContain(visibleMeetingId);
    const hiddenSearch = readMcpPayload<{ results: Array<{ id: string }> }>(
      await callMcp("search_meeting_notes", { query: hiddenMarker }),
    );
    expect(hiddenSearch.results).toEqual([]);

    const visibleNotes = readMcpPayload<{ meeting: { id: string }; transcript: { text: string } | null }>(
      await callMcp("get_meeting_notes", { meetingId: visibleMeetingId }),
    );
    expect(visibleNotes.meeting.id).toBe(visibleMeetingId);
    expect(visibleNotes.transcript?.text).toContain(visibleMarker);
    const hiddenNotesResult = await callMcp("get_meeting_notes", { meetingId: hiddenMeetingId });
    expect(hiddenNotesResult.isError).toBe(true);
    expect(readMcpPayload<{ error: string }>(hiddenNotesResult).error).toBe("not_found");

    const actionItems = readMcpPayload<{ actionItems: Array<{ id: string }> }>(
      await callMcp("list_action_items", { limit: 100, status: "all" }),
    );
    expect(actionItems.actionItems.map((item) => item.id)).toContain(actionItemId);

    // A scope switched off at consent is refused even if the client calls it.
    // The tool is not registered for this grant, so the executor (and audit) never runs.
    const directoryResult = await mcpClient.callTool({ arguments: {}, name: "list_org_directory" });
    expect(directoryResult.isError).toBe(true);

    // Messaging against Rocket.Chat: create a channel, post, search, open a DM.
    const channelPreview = readMcpPayload<{ confirmationToken: string; preview: { name: string } }>(
      await callMcp("create_channel", { dryRun: true, name: channelName }),
    );
    expect(channelPreview.preview.name).toBe(channelName);
    const createdChannel = readMcpPayload<{ result: { id: string; name: string } }>(
      await callMcp("create_channel", {
        confirm: true,
        confirmationToken: channelPreview.confirmationToken,
        idempotencyKey: "agent-channel-" + stamp,
        name: channelName,
      }),
    );
    channelRoomId = createdChannel.result.id;
    expect(channelRoomId).toBeTruthy();

    const sendPreview = readMcpPayload<{
      confirmationToken: string;
      preview: { destination: { kind: string; opensNewDirectMessage: boolean; roomId: string | null } };
      requiresConfirmation: boolean;
    }>(await callMcp("send_message", { channelOrUser: "#" + channelName, dryRun: true, text: channelMessageMarker }));
    expect(sendPreview.requiresConfirmation).toBe(true);
    expect(sendPreview.preview.destination).toMatchObject({
      kind: "channel",
      opensNewDirectMessage: false,
      roomId: channelRoomId,
    });
    const channelExecutionInput = {
      channelOrUser: "#" + channelName,
      confirm: true,
      confirmationToken: sendPreview.confirmationToken,
      dryRun: false,
      idempotencyKey: "agent-channel-message-" + stamp,
      text: channelMessageMarker,
    };
    const channelSend = readMcpPayload<{ idempotentReplay: boolean; result: { message: { text: string } } }>(
      await callMcp("send_message", channelExecutionInput),
    );
    expect(channelSend.idempotentReplay).toBe(false);
    expect(channelSend.result.message.text).toBe(channelMessageMarker);
    expect(
      readMcpPayload<{ idempotentReplay: boolean }>(await callMcp("send_message", channelExecutionInput))
        .idempotentReplay,
    ).toBe(true);

    const messageSearch = readMcpPayload<{
      results: Array<{ message: { text: string }; room: { id: string } }>;
    }>(await callMcp("search_messages", { query: channelMessageMarker }));
    expect(
      messageSearch.results.some(
        (result) => result.room.id === channelRoomId && result.message.text === channelMessageMarker,
      ),
    ).toBe(true);

    const directDestination = "@" + colleague.email;
    const directConsentResult = await callMcp("send_message", {
      channelOrUser: directDestination,
      dryRun: true,
      text: directMessageMarker,
    });
    expect(directConsentResult.isError).toBe(true);
    expect(readMcpPayload<{ error: string }>(directConsentResult).error).toBe("dm_consent_required");
    const directPreview = readMcpPayload<{
      confirmationToken: string;
      preview: { destination: { opensNewDirectMessage: boolean; roomId: string | null } };
    }>(
      await callMcp("send_message", {
        channelOrUser: directDestination,
        dmConsent: true,
        dryRun: true,
        text: directMessageMarker,
      }),
    );
    expect(directPreview.preview.destination).toMatchObject({ opensNewDirectMessage: true, roomId: null });
    const directSend = readMcpPayload<{
      idempotentReplay: boolean;
      result: { destination: { roomId: string | null }; message: { text: string } };
    }>(
      await callMcp("send_message", {
        channelOrUser: directDestination,
        confirm: true,
        confirmationToken: directPreview.confirmationToken,
        dmConsent: true,
        dryRun: false,
        idempotencyKey: "agent-direct-message-" + stamp,
        text: directMessageMarker,
      }),
    );
    expect(directSend.idempotentReplay).toBe(false);
    expect(directSend.result.destination.roomId).toBeTruthy();
    expect(directSend.result.message.text).toBe(directMessageMarker);

    // REST lists the whole catalog and returns what MCP returns.
    const restCatalogResponse = await page.request.get("/api/agent/v1");
    expect(restCatalogResponse.ok()).toBe(true);
    const restCatalog = (await restCatalogResponse.json()) as { openapi: string; tools: Array<{ name: string }> };
    expect(restCatalog.tools.map((tool) => tool.name).sort()).toEqual(ALL_TOOLS);
    const openApiResponse = await page.request.get(restCatalog.openapi);
    expect(openApiResponse.ok()).toBe(true);
    const openApi = (await openApiResponse.json()) as { openapi: string; paths: Record<string, unknown> };
    expect(openApi.openapi).toBe("3.1.0");
    for (const tool of ALL_TOOLS) {
      expect(openApi.paths["/api/agent/v1/" + tool]).toBeTruthy();
    }

    expect(await callRest("get_availability", availabilityInput)).toEqual(availability);
    const restSearch = await callRest("search_meeting_notes", { query: visibleMarker });
    expect((restSearch.results as Array<{ id: string }>).map((result) => result.id)).toContain(visibleMeetingId);
    const restMessageSearch = await callRest("search_messages", { query: channelMessageMarker });
    expect(
      (restMessageSearch.results as Array<{ message: { text: string } }>).some(
        (result) => result.message.text === channelMessageMarker,
      ),
    ).toBe(true);
    // The older /api/agent/tools/{tool} path still serves the same executor.
    expectedAuditCalls += 1;
    const legacyResponse = await page.request.post(new URL("/api/agent/tools/list_action_items", issuer).toString(), {
      data: { limit: 100, status: "all" },
      headers: { Authorization: "Bearer " + tokens.access_token },
    });
    expect(legacyResponse.ok()).toBe(true);

    // book_meeting over MCP, with redacted conflicts and REST dry-run parity.
    const bookingTitle = "Agent booked meeting " + stamp;
    const bookingInput = {
      attendeeEmails: [colleague.email],
      endsAt: busyEnd.toISOString(),
      makeMeeting: true,
      scheduledTimeZone: "Asia/Riyadh",
      startsAt: busyStart.toISOString(),
      title: bookingTitle,
      visibility: "private",
    };
    const bookingPreview = readMcpPayload<{
      confirmationToken: string;
      preview: { conflictCheck: { conflicts: Array<{ userId: string }>; hasConflicts: boolean } };
      requiresConfirmation: boolean;
    }>(await callMcp("book_meeting", { ...bookingInput, dryRun: true }));
    expect(bookingPreview.requiresConfirmation).toBe(true);
    expect(bookingPreview.preview.conflictCheck.hasConflicts).toBe(true);
    expect(bookingPreview.preview.conflictCheck.conflicts.map((conflict) => conflict.userId)).toEqual(
      expect.arrayContaining([employeeId, colleague.id]),
    );
    expect(JSON.stringify(bookingPreview.preview.conflictCheck)).not.toContain(visibleMeetingTitle);
    expect(JSON.stringify(bookingPreview.preview.conflictCheck)).not.toContain(hiddenMeetingTitle);
    const restBookingPreview = await callRest("book_meeting", { ...bookingInput, dryRun: true });
    expect(restBookingPreview.preview).toEqual(bookingPreview.preview);

    const bookingExecutionInput = {
      ...bookingInput,
      confirm: true,
      confirmationToken: bookingPreview.confirmationToken,
      dryRun: false,
      idempotencyKey: "agent-booking-" + stamp,
    };
    const booked = readMcpPayload<{
      idempotentReplay: boolean;
      meeting: { meetingId: string | null; meetingPath: string | null };
    }>(await callMcp("book_meeting", bookingExecutionInput));
    expect(booked.idempotentReplay).toBe(false);
    expect(booked.meeting.meetingId).toBeTruthy();
    expect(
      readMcpPayload<{ idempotentReplay: boolean }>(await callMcp("book_meeting", bookingExecutionInput))
        .idempotentReplay,
    ).toBe(true);
    const bookingRows = await database.query<{ slug: string }>(
      "SELECT linked_meeting.slug FROM \"CalendarEvent\" calendar_event " +
        'JOIN "Meeting" linked_meeting ON linked_meeting.id = calendar_event."meetingId" ' +
        'WHERE calendar_event."ownerId" = $1 AND calendar_event.title = $2',
      [employeeId, bookingTitle],
    );
    expect(bookingRows.rowCount).toBe(1);
    expect(booked.meeting.meetingPath).toBe("/m/" + bookingRows.rows[0].slug);
    await page.goto(new URL("/calendar", issuer).toString());
    await expect(page.getByText(bookingTitle, { exact: true }).first()).toBeVisible({ timeout: 15_000 });

    // update_action_item over REST: the same two-step write and replay.
    const actionPreview = await callRest("update_action_item", { actionItemId, done: true, dryRun: true });
    const actionExecutionInput = {
      actionItemId,
      confirm: true,
      confirmationToken: actionPreview.confirmationToken,
      done: true,
      dryRun: false,
      idempotencyKey: "agent-action-" + stamp,
    };
    const updatedAction = await callRest("update_action_item", actionExecutionInput);
    expect((updatedAction.actionItem as { done: boolean }).done).toBe(true);
    expect(updatedAction.idempotentReplay).toBe(false);
    expect((await callRest("update_action_item", actionExecutionInput)).idempotentReplay).toBe(true);
    const actionRow = await database.query<{ done: boolean }>('SELECT done FROM "ActionItem" WHERE id = $1', [
      actionItemId,
    ]);
    expect(actionRow.rows[0].done).toBe(true);

    const activeGrant = await database.query<{
      accessTokenHash: string;
      clientDatabaseId: string;
      grantId: string;
    }>(
      'SELECT token."accessTokenHash", agent_grant.id AS "grantId", client.id AS "clientDatabaseId" ' +
        'FROM "AgentAccessToken" token ' +
        'JOIN "AgentGrant" agent_grant ON agent_grant.id = token."grantId" ' +
        'JOIN "AgentOAuthClient" client ON client.id = agent_grant."agentClientId" ' +
        'WHERE client."clientId" = $1 AND token."revokedAt" IS NULL ' +
        'ORDER BY token."createdAt" DESC LIMIT 1',
      [publicClientId],
    );
    expect(activeGrant.rowCount).toBe(1);
    grantId = activeGrant.rows[0].grantId;
    expect(activeGrant.rows[0].accessTokenHash).toBe(sha256(tokens.access_token));

    // Read quota: 120 calls per fixed one-minute window per grant. A burst that
    // straddles a window boundary needs up to 241 calls to trip it.
    let rateLimitPayload: { error: string; message: string } | null = null;
    for (let index = 0; index < 250; index += 1) {
      const result = await callMcp("get_availability", availabilityInput);
      if (result.isError) {
        rateLimitPayload = readMcpPayload<{ error: string; message: string }>(result);
        break;
      }
    }
    expect(rateLimitPayload?.error).toBe("rate_limited");
    const retryMatch = /Retry in (\d+) seconds/.exec(rateLimitPayload?.message ?? "");
    expect(retryMatch).toBeTruthy();
    const retrySeconds = Number(retryMatch?.[1] ?? "60");
    expect(retrySeconds).toBeGreaterThan(0);
    await new Promise((resolve) => setTimeout(resolve, (retrySeconds + 1) * 1_000));
    expect((await callMcp("get_availability", availabilityInput)).isError).not.toBe(true);

    const audit = await database.query<{
      agentClientId: string;
      argsHash: string;
      errorCode: string | null;
      idempotencyKeyHash: string | null;
      outcome: string;
      tool: string;
      transport: string;
    }>(
      'SELECT "agentClientId", "argsHash", "idempotencyKeyHash", "errorCode", outcome, tool, transport ' +
        'FROM "AgentAuditLog" WHERE "delegatedUserId" = $1 ORDER BY "createdAt" ASC',
      [employeeId],
    );
    expect(audit.rowCount).toBe(expectedAuditCalls);
    expect(
      audit.rows.every(
        (row) =>
          row.agentClientId === activeGrant.rows[0].clientDatabaseId &&
          ["succeeded", "failed"].includes(row.outcome),
      ),
    ).toBe(true);
    expect(audit.rows.every((row) => /^[0-9a-f]{64}$/.test(row.argsHash))).toBe(true);
    expect(
      audit.rows
        .filter((row) => row.idempotencyKeyHash)
        .every((row) => /^[0-9a-f]{64}$/.test(row.idempotencyKeyHash ?? "")),
    ).toBe(true);
    const audited = (tool: string, transport: string, outcome: string, errorCode: string | null = null) =>
      audit.rows.some(
        (row) =>
          row.tool === tool && row.transport === transport && row.outcome === outcome && row.errorCode === errorCode,
      );
    expect(audited("get_meeting_notes", "mcp", "failed", "not_found")).toBe(true);
    expect(audited("get_availability", "mcp", "failed", "rate_limited")).toBe(true);
    expect(audited("book_meeting", "mcp", "succeeded")).toBe(true);
    expect(audited("update_action_item", "rest", "succeeded")).toBe(true);

    await page.goto(new URL("/settings/agents", issuer).toString());
    await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
    await expect(page.getByText(clientName).first()).toBeVisible();
    await expect(
      page.getByRole("cell", { exact: true, name: "get_availability" }).first(),
    ).toBeVisible();
    const desktopOverflow = await horizontalOverflow(page);
    expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(desktopOverflow.viewportWidth);
    await page.setViewportSize({ height: 844, width: 390 });
    await page.reload();
    await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
    const mobileOverflow = await horizontalOverflow(page);
    expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(mobileOverflow.viewportWidth);
    await page.setViewportSize(featureViewport);

    // Revoking the access token ends MCP and REST at once.
    await mcpClient.close();
    mcpClient = null;
    const revokeResponse = await page.request.post(authorizationMetadata.revocation_endpoint, {
      form: { client_id: publicClientId, token: tokens.access_token },
    });
    expect(revokeResponse.ok()).toBe(true);
    const revokedMcpAuthError = await expectMcpAuthenticationFailure(
      protectedResource.resource,
      tokens.access_token,
    );
    const revokedRestResponse = await page.request.post(new URL("/api/agent/v1/list_meetings", issuer).toString(), {
      data: {},
      headers: { Authorization: "Bearer " + tokens.access_token },
    });
    expect(revokedRestResponse.status()).toBe(401);
    expect(((await revokedRestResponse.json()) as { error: string }).error).toBe("invalid_token");

    await page.goto(new URL("/settings/agents", issuer).toString());
    await page.getByText("Revoke access", { exact: true }).click();
    await page.getByRole("button", { name: "Confirm Revocation" }).click();
    await expect(page.getByText("Revoke access", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Revoked", { exact: true }).first()).toBeVisible();

    // A personal access token from Settings > Agent connections, used as a bearer header.
    await page.goto(new URL("/settings#agent-connections", issuer).toString());
    const tokenCard = page.getByRole("heading", { name: "Personal access tokens" });
    await expect(tokenCard).toBeVisible();
    await page.getByRole("textbox", { exact: true, name: "Name" }).filter({ visible: true }).fill("E2E token " + stamp);
    await page.getByRole("button", { name: "Create token" }).click();
    const tokenField = page.locator('code[title^="om_ac_"]').filter({ visible: true }).first();
    await expect(tokenField).toBeVisible();
    const personalToken = (await tokenField.getAttribute("title")) ?? "";
    expect(personalToken).toMatch(/^om_ac_/);
    const tokenClient = await connectMcp(protectedResource.resource, personalToken, "openmeet-e2e-token");
    try {
      expect((await tokenClient.listTools()).tools.map((tool) => tool.name).sort()).toEqual(PERSONAL_TOKEN_TOOLS);
      const tokenMeetings = readMcpPayload<{ meetings: Array<{ id: string }> }>(
        await tokenClient.callTool({ arguments: { limit: 100, range: "all" }, name: "list_meetings" }),
      );
      expect(tokenMeetings.meetings.map((meeting) => meeting.id)).toContain(visibleMeetingId);
    } finally {
      await tokenClient.close().catch(() => undefined);
    }
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.getByText("E2E token " + stamp).first()).toBeVisible();

    process.stdout.write(
      "AGENT_GATEWAY_EVIDENCE " +
        JSON.stringify({
          auditRows: audit.rowCount,
          auth: { noToken: noTokenAuthError.slice(0, 160), revoked: revokedMcpAuthError.slice(0, 160) },
          rateLimit: rateLimitPayload,
          tools: toolNames,
        }) +
        "\n",
    );
  } finally {
    if (mcpClient) {
      await mcpClient.close().catch(() => undefined);
    }
    if (channelRoomId) {
      await deleteRocketChatChannel(page.request, channelRoomId);
    }
    if (employeeId) {
      await database.query('DELETE FROM "AgentAuditLog" WHERE "delegatedUserId" = $1', [employeeId]);
      const rateKeyHashes = [
        sha256("user:" + employeeId),
        ...(publicClientId && grantId ? [sha256("user:agent:" + publicClientId + ":" + grantId)] : []),
      ];
      await database.query('DELETE FROM "RateLimitCounter" WHERE "keyHash" = ANY($1::text[])', [rateKeyHashes]);
      await database.query('DELETE FROM "AgentOAuthClient" WHERE "createdById" = $1', [employeeId]);
      await database.query('DELETE FROM "User" WHERE id = $1', [employeeId]);
    }
    await database.query(
      'DELETE FROM "AgentOAuthClient" WHERE name = ANY($1::text[]) AND "createdById" IS NULL',
      [["Cursor " + stamp, "Visual Studio Code " + stamp]],
    );
    await database.query('DELETE FROM "User" WHERE id = $1', [colleague.id]);
    // Registration is limited to 20 an hour per IP; this run used three.
    await database.query('DELETE FROM "RateLimitCounter" WHERE scope = $1', ["agent-client-registration"]);
    await database.end();
  }
});
