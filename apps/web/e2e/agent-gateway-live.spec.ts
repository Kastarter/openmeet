import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { Client as PostgresClient } from "pg";
import { baseUrl, featureViewport } from "./features/fixtures";

test.use({
  actionTimeout: 15_000,
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(360_000);

// The whole catalog, whatever the token's scopes: MCP and REST list the same tools.
const EXPECTED_TOOLS = [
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

const ALL_SCOPES = [
  "availability:read",
  "meetings:read",
  "notes:read",
  "action-items:read",
  "messages:read",
  "meetings:write",
  "action-items:write",
  "messages:write",
  "offline_access",
].join(" ");

function requiredDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value) {
    throw new Error("DATABASE_URL is required for the agent gateway live test.");
  }
  // Set E2E_PRODUCTION_DB_HOST to the production database host to block it.
  const productionHost = process.env.E2E_PRODUCTION_DB_HOST?.trim();
  if (productionHost && value.includes(productionHost)) {
    throw new Error("Refusing to run the local acceptance test against production.");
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
  const response = await request.post(
    new URL("/api/agent/v1/" + tool, issuer).toString(),
    {
      data: input,
      headers: { Authorization: "Bearer " + accessToken },
    },
  );
  const body = (await response.json()) as {
    data?: Record<string, unknown>;
    error?: string;
    error_description?: string;
    ok?: boolean;
  };
  expect(
    response.ok(),
    tool + ": " + (body.error_description ?? body.error ?? "request failed"),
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

async function expectMcpAuthenticationFailure(resource: string, accessToken?: string) {
  const client = new McpClient({
    name: "openmeet-auth-probe",
    version: "1.0.0",
  });
  const transport = new StreamableHTTPClientTransport(new URL(resource), {
    requestInit: accessToken
      ? { headers: { Authorization: "Bearer " + accessToken } }
      : undefined,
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

  expect(message).toMatch(/401|authentication|invalid token|unauthorized|required/i);
  return message;
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => ({
    scrollWidth: Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth,
    ),
    viewportWidth: document.documentElement.clientWidth,
  }));
}

test("live MCP gateway enforces delegation, writes, audit, rate limits, and REST parity", async ({
  page,
}) => {
  const stamp = Date.now() + "-" + randomUUID().slice(0, 8);
  const employee = {
    email: "agent-live-" + stamp + "@example.com",
    name: "Agent Live Employee",
  };
  const colleague = {
    email: "agent-colleague-" + stamp + "@example.com",
    id: ("agent_colleague_" + stamp).replaceAll("-", "_"),
    name: "Agent Private Colleague",
  };
  const clientName = "Agent Live " + stamp;
  const redirectUri = "http://127.0.0.1:8765/oauth/callback";
  const visibleMeetingId = ("agent_visible_" + stamp).replaceAll("-", "_");
  const visibleMeetingSlug = "agent-visible-" + stamp;
  const visibleMeetingTitle = "Agent visible pricing " + stamp;
  const visibleMarker = "pricing-orbit-" + stamp;
  const hiddenMeetingId = ("agent_hidden_" + stamp).replaceAll("-", "_");
  const hiddenMeetingSlug = "agent-hidden-" + stamp;
  const hiddenMeetingTitle = "Agent hidden meeting " + stamp;
  const hiddenMarker = "hidden-nebula-" + stamp;
  const actionItemId = ("agent_action_" + stamp).replaceAll("-", "_");
  const actionText = "Send pricing follow-up " + stamp;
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
  let mcpClient: McpClient | null = null;

  await database.connect();

  try {
    await loginAsDeveloper(page, employee);
    await expect(
      page.getByRole("heading", { name: "Connect trusted AI agents" }),
    ).toBeVisible();

    const identity = await database.query<{
      organizationId: string;
      userId: string;
    }>(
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
      [
        ("agent_colleague_membership_" + stamp).replaceAll("-", "_"),
        organizationId,
        colleague.id,
      ],
    );
    await database.query(
      'INSERT INTO "ExternalIdentity" (id, provider, tid, oid, "userId", "createdAt", "updatedAt") ' +
        "VALUES ($1, 'dev', 'dev', $2, $3, NOW(), NOW())",
      [
        ("agent_colleague_identity_" + stamp).replaceAll("-", "_"),
        colleague.email,
        colleague.id,
      ],
    );
    await database.query(
      'INSERT INTO "Meeting" (id, slug, title, "organizerId", "scheduledAt", "durationMinutes", "notesTemplate", "createdAt") ' +
        "VALUES ($1, $2, $3, $4, $5, 30, 'general', NOW()), " +
        "($6, $7, $8, $9, $5, 30, 'general', NOW())",
      [
        visibleMeetingId,
        visibleMeetingSlug,
        visibleMeetingTitle,
        employeeId,
        busyStart,
        hiddenMeetingId,
        hiddenMeetingSlug,
        hiddenMeetingTitle,
        colleague.id,
      ],
    );
    await database.query(
      'INSERT INTO "Transcript" (id, "meetingId", text, provider, revision, digest, "createdAt", "updatedAt") ' +
        "VALUES ($1, $2, $3, 'agent-live', 1, $4, NOW(), NOW()), " +
        "($5, $6, $7, 'agent-live', 1, $8, NOW(), NOW())",
      [
        ("agent_transcript_visible_" + stamp).replaceAll("-", "_"),
        visibleMeetingId,
        "The team approved " + visibleMarker + " for the pricing decision.",
        sha256(visibleMarker),
        ("agent_transcript_hidden_" + stamp).replaceAll("-", "_"),
        hiddenMeetingId,
        "Only the colleague knows " + hiddenMarker + ".",
        sha256(hiddenMarker),
      ],
    );
    await database.query(
      'INSERT INTO "ActionItem" (id, "meetingId", text, "normalizedText", owner, source, done, "createdAt", "updatedAt") ' +
        'VALUES ($1, $2, $3, $4, $5, \'manual\'::"ActionItemSource", false, NOW(), NOW())',
      [
        actionItemId,
        visibleMeetingId,
        actionText,
        actionText.toLocaleLowerCase(),
        employee.name,
      ],
    );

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

    const protectedResourceResponse = await page.request.get(
      "/.well-known/oauth-protected-resource/api/mcp",
    );
    expect(protectedResourceResponse.ok()).toBe(true);
    const protectedResource = (await protectedResourceResponse.json()) as {
      authorization_servers: string[];
      resource: string;
    };
    expect(protectedResource.authorization_servers).toContain(
      new URL(authorizationMetadata.authorization_endpoint).origin,
    );

    const noTokenAuthError = await expectMcpAuthenticationFailure(
      protectedResource.resource,
    );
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
      scope: ALL_SCOPES,
      state,
    }).toString();

    await page.route("http://127.0.0.1:8765/**", async (route) => {
      await route.fulfill({
        body: "OAuth callback received",
        contentType: "text/plain",
      });
    });
    await page.goto(authorizationUrl.toString());
    await expect(
      page.getByRole("heading", { name: new RegExp("Allow " + clientName) }),
    ).toBeVisible();
    await page.getByLabel("I reviewed these permissions").check();
    await page.getByRole("button", { name: "Allow Access" }).click();
    await expect(page).toHaveURL(
      new RegExp("^http://127\\.0\\.0\\.1:8765/oauth/callback"),
    );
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
      refresh_token: string;
    };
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
      new URL("/api/agent/v1/list_meetings", authorizationMetadata.authorization_endpoint).toString(),
      {
        data: {},
        headers: { Authorization: "Bearer " + firstTokens.access_token },
      },
    );
    expect(rotatedTokenResponse.status()).toBe(401);

    const issuer = new URL(authorizationMetadata.authorization_endpoint).origin;
    mcpClient = new McpClient({
      name: "openmeet-live-validation",
      version: "1.0.0",
    });
    const transport = new StreamableHTTPClientTransport(
      new URL(protectedResource.resource),
      {
        requestInit: {
          headers: { Authorization: "Bearer " + tokens.access_token },
        },
      },
    );
    await mcpClient.connect(transport);
    const mcpTools = await mcpClient.listTools();
    const toolNames = mcpTools.tools.map((tool) => tool.name).sort();
    expect(toolNames).toEqual(EXPECTED_TOOLS);
    const schemaEvidence = mcpTools.tools
      .map((tool) => {
        const schema = tool.inputSchema as {
          properties?: Record<string, unknown>;
          required?: string[];
          type?: string;
        };
        expect(schema.type).toBe("object");
        // A tool may take no input (list_notifications); a required field must be declared.
        for (const field of schema.required ?? []) {
          expect(Object.keys(schema.properties ?? {})).toContain(field);
        }
        return {
          name: tool.name,
          properties: Object.keys(schema.properties ?? {}).sort(),
          required: [...(schema.required ?? [])].sort(),
        };
      })
      .sort((left, right) => left.name.localeCompare(right.name));

    let expectedAuditCalls = 0;
    const callMcp = async (name: string, args: Record<string, unknown>) => {
      expectedAuditCalls += 1;
      if (!mcpClient) {
        throw new Error("MCP client is not connected.");
      }
      return mcpClient.callTool({ arguments: args, name });
    };
    const availabilityInput = {
      end: new Date(busyEnd.getTime() + 30 * 60_000).toISOString(),
      people: [employee.email, colleague.email],
      start: new Date(busyStart.getTime() - 30 * 60_000).toISOString(),
    };
    const availabilityResult = await callMcp(
      "get_availability",
      availabilityInput,
    );
    expect(availabilityResult.isError).not.toBe(true);
    const availability = readMcpPayload<{
      people: Array<{
        busy: Array<{ allDay: boolean; end: string; start: string }>;
        email: string;
        name: string;
        userId: string;
      }>;
    }>(availabilityResult);
    expect(availability.people).toHaveLength(2);
    for (const person of availability.people) {
      expect(person.busy.some((block) => block.start === busyStart.toISOString())).toBe(
        true,
      );
      for (const block of person.busy) {
        expect(Object.keys(block).sort()).toEqual(["allDay", "end", "start"]);
      }
    }
    expect(JSON.stringify(availability)).not.toContain(visibleMeetingTitle);
    expect(JSON.stringify(availability)).not.toContain(hiddenMeetingTitle);

    const meetingsResult = await callMcp("list_meetings", {
      limit: 100,
      range: "all",
    });
    const meetings = readMcpPayload<{
      meetings: Array<{ id: string }>;
    }>(meetingsResult);
    expect(meetings.meetings.map((meeting) => meeting.id)).toContain(
      visibleMeetingId,
    );
    expect(meetings.meetings.map((meeting) => meeting.id)).not.toContain(
      hiddenMeetingId,
    );

    const visibleSearchResult = await callMcp("search_meeting_notes", {
      query: visibleMarker,
    });
    const visibleSearch = readMcpPayload<{
      results: Array<{ id: string }>;
    }>(visibleSearchResult);
    expect(visibleSearch.results.map((result) => result.id)).toContain(
      visibleMeetingId,
    );
    const hiddenSearchResult = await callMcp("search_meeting_notes", {
      query: hiddenMarker,
    });
    const hiddenSearch = readMcpPayload<{ results: Array<{ id: string }> }>(
      hiddenSearchResult,
    );
    expect(hiddenSearch.results).toEqual([]);

    const visibleNotesResult = await callMcp("get_meeting_notes", {
      meetingId: visibleMeetingId,
    });
    const visibleNotes = readMcpPayload<{
      meeting: { id: string };
      transcript: { text: string } | null;
    }>(visibleNotesResult);
    expect(visibleNotes.meeting.id).toBe(visibleMeetingId);
    expect(visibleNotes.transcript?.text).toContain(visibleMarker);
    const hiddenNotesResult = await callMcp("get_meeting_notes", {
      meetingId: hiddenMeetingId,
    });
    expect(hiddenNotesResult.isError).toBe(true);
    const aclDenial = readMcpPayload<{ error: string; message: string }>(
      hiddenNotesResult,
    );
    expect(aclDenial.error).toBe("not_found");

    const actionItemsResult = await callMcp("list_action_items", {
      limit: 100,
      status: "all",
    });
    const actionItems = readMcpPayload<{
      actionItems: Array<{ id: string }>;
    }>(actionItemsResult);
    expect(actionItems.actionItems.map((item) => item.id)).toContain(actionItemId);

    const messageSearchResult = await callMcp("search_messages", {
      query: "Falcon",
    });
    const messageSearch = readMcpPayload<{
      results: Array<{ message: { text: string }; room: { id: string } }>;
    }>(messageSearchResult);
    expect(
      messageSearch.results.some(
        (result) =>
          result.room.id === "room-general" && result.message.text.includes("Falcon"),
      ),
    ).toBe(true);

    const channelPreviewResult = await callMcp("send_message", {
      channelOrUser: "#general",
      dryRun: true,
      text: channelMessageMarker,
    });
    const channelPreview = readMcpPayload<{
      confirmationToken: string;
      preview: {
        destination: { kind: string; opensNewDirectMessage: boolean; roomId: string | null };
      };
      requiresConfirmation: boolean;
    }>(channelPreviewResult);
    expect(channelPreview.requiresConfirmation).toBe(true);
    expect(channelPreview.preview.destination).toMatchObject({
      kind: "channel",
      opensNewDirectMessage: false,
      roomId: "room-general",
    });
    const channelExecutionInput = {
      channelOrUser: "#general",
      confirm: true,
      confirmationToken: channelPreview.confirmationToken,
      dryRun: false,
      idempotencyKey: "agent-channel-message-" + stamp,
      text: channelMessageMarker,
    };
    const channelSendResult = await callMcp("send_message", channelExecutionInput);
    const channelSend = readMcpPayload<{
      idempotentReplay: boolean;
      result: { message: { text: string } };
    }>(channelSendResult);
    expect(channelSend.idempotentReplay).toBe(false);
    expect(channelSend.result.message.text).toBe(channelMessageMarker);
    const channelReplayResult = await callMcp("send_message", channelExecutionInput);
    expect(
      readMcpPayload<{ idempotentReplay: boolean }>(channelReplayResult).idempotentReplay,
    ).toBe(true);

    const directDestination = "@" + colleague.email;
    const directConsentResult = await callMcp("send_message", {
      channelOrUser: directDestination,
      dryRun: true,
      text: directMessageMarker,
    });
    expect(directConsentResult.isError).toBe(true);
    expect(
      readMcpPayload<{ error: string }>(directConsentResult).error,
    ).toBe("dm_consent_required");
    const directPreviewResult = await callMcp("send_message", {
      channelOrUser: directDestination,
      dmConsent: true,
      dryRun: true,
      text: directMessageMarker,
    });
    const directPreview = readMcpPayload<{
      confirmationToken: string;
      preview: {
        destination: { opensNewDirectMessage: boolean; roomId: string | null };
      };
    }>(directPreviewResult);
    expect(directPreview.preview.destination).toMatchObject({
      opensNewDirectMessage: true,
      roomId: null,
    });
    const directSendResult = await callMcp("send_message", {
      channelOrUser: directDestination,
      confirm: true,
      confirmationToken: directPreview.confirmationToken,
      dmConsent: true,
      dryRun: false,
      idempotencyKey: "agent-direct-message-" + stamp,
      text: directMessageMarker,
    });
    const directSend = readMcpPayload<{
      idempotentReplay: boolean;
      result: { destination: { roomId: string | null }; message: { text: string } };
    }>(directSendResult);
    expect(directSend.idempotentReplay).toBe(false);
    expect(directSend.result.destination.roomId).toBeTruthy();
    expect(directSend.result.message.text).toBe(directMessageMarker);

    const restCatalogResponse = await page.request.get("/api/agent/v1");
    expect(restCatalogResponse.ok()).toBe(true);
    const restCatalog = (await restCatalogResponse.json()) as {
      openapi: string;
      tools: Array<{ name: string }>;
    };
    expect(restCatalog.tools.map((tool) => tool.name).sort()).toEqual(
      EXPECTED_TOOLS,
    );
    const openApiResponse = await page.request.get(restCatalog.openapi);
    expect(openApiResponse.ok()).toBe(true);
    const openApi = (await openApiResponse.json()) as {
      openapi: string;
      paths: Record<string, unknown>;
    };
    expect(openApi.openapi).toBe("3.1.0");
    for (const tool of EXPECTED_TOOLS) {
      expect(openApi.paths["/api/agent/v1/" + tool]).toBeTruthy();
    }

    expectedAuditCalls += 1;
    const restAvailability = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "get_availability",
      availabilityInput,
    );
    expect(restAvailability).toEqual(availability);
    expectedAuditCalls += 1;
    const restSearch = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "search_meeting_notes",
      { query: visibleMarker },
    );
    expect(
      (restSearch.results as Array<{ id: string }>).map((result) => result.id),
    ).toContain(visibleMeetingId);
    expectedAuditCalls += 1;
    const restMessageSearch = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "search_messages",
      { query: channelMessageMarker },
    );
    expect(
      (restMessageSearch.results as Array<{ message: { text: string } }>).some(
        (result) => result.message.text === channelMessageMarker,
      ),
    ).toBe(true);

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
    const bookingPreviewResult = await callMcp("book_meeting", {
      ...bookingInput,
      dryRun: true,
    });
    const bookingPreview = readMcpPayload<{
      confirmationToken: string;
      preview: {
        conflictCheck: {
          conflicts: Array<{
            busy: Array<{ allDay: boolean; end: string; start: string }>;
            userId: string;
          }>;
          hasConflicts: boolean;
        };
      };
      requiresConfirmation: boolean;
    }>(bookingPreviewResult);
    expect(bookingPreview.requiresConfirmation).toBe(true);
    expect(bookingPreview.preview.conflictCheck.hasConflicts).toBe(true);
    expect(
      bookingPreview.preview.conflictCheck.conflicts.map(
        (conflict) => conflict.userId,
      ),
    ).toEqual(expect.arrayContaining([employeeId, colleague.id]));
    expect(JSON.stringify(bookingPreview.preview.conflictCheck)).not.toContain(
      visibleMeetingTitle,
    );
    expect(JSON.stringify(bookingPreview.preview.conflictCheck)).not.toContain(
      hiddenMeetingTitle,
    );

    expectedAuditCalls += 1;
    const restBookingPreview = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "book_meeting",
      { ...bookingInput, dryRun: true },
    );
    expect(restBookingPreview.preview).toEqual(bookingPreview.preview);

    const bookingExecutionInput = {
      ...bookingInput,
      confirm: true,
      confirmationToken: bookingPreview.confirmationToken,
      dryRun: false,
      idempotencyKey: "agent-booking-" + stamp,
    };
    const bookedResult = await callMcp(
      "book_meeting",
      bookingExecutionInput,
    );
    const booked = readMcpPayload<{
      idempotentReplay: boolean;
      meeting: {
        eventId: string;
        meetingId: string | null;
        meetingPath: string | null;
      };
    }>(bookedResult);
    expect(booked.idempotentReplay).toBe(false);
    expect(booked.meeting.meetingId).toBeTruthy();
    const bookingReplayResult = await callMcp(
      "book_meeting",
      bookingExecutionInput,
    );
    const bookingReplay = readMcpPayload<{ idempotentReplay: boolean }>(
      bookingReplayResult,
    );
    expect(bookingReplay.idempotentReplay).toBe(true);

    const bookingRows = await database.query<{
      eventId: string;
      meetingId: string;
      slug: string;
    }>(
      'SELECT calendar_event.id AS "eventId", calendar_event."meetingId", linked_meeting.slug ' +
        'FROM "CalendarEvent" calendar_event ' +
        'JOIN "Meeting" linked_meeting ON linked_meeting.id = calendar_event."meetingId" ' +
        'WHERE calendar_event."ownerId" = $1 AND calendar_event.title = $2',
      [employeeId, bookingTitle],
    );
    expect(bookingRows.rowCount).toBe(1);
    const bookedMeetingSlug = bookingRows.rows[0].slug;
    expect(booked.meeting.meetingPath).toBe("/m/" + bookedMeetingSlug);

    await page.goto(new URL("/calendar", issuer).toString());
    await expect(page.getByText(bookingTitle, { exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });

    const actionPreviewResult = await callMcp("update_action_item", {
      actionItemId,
      done: true,
      dryRun: true,
    });
    const actionPreview = readMcpPayload<{ confirmationToken: string }>(
      actionPreviewResult,
    );
    const actionExecutionInput = {
      actionItemId,
      confirm: true,
      confirmationToken: actionPreview.confirmationToken,
      done: true,
      dryRun: false,
      idempotencyKey: "agent-action-" + stamp,
    };
    const updatedActionResult = await callMcp(
      "update_action_item",
      actionExecutionInput,
    );
    const updatedAction = readMcpPayload<{
      actionItem: { done: boolean };
      idempotentReplay: boolean;
    }>(updatedActionResult);
    expect(updatedAction.actionItem.done).toBe(true);
    expect(updatedAction.idempotentReplay).toBe(false);
    const actionReplayResult = await callMcp(
      "update_action_item",
      actionExecutionInput,
    );
    const actionReplay = readMcpPayload<{ idempotentReplay: boolean }>(
      actionReplayResult,
    );
    expect(actionReplay.idempotentReplay).toBe(true);
    const actionRow = await database.query<{ done: boolean }>(
      'SELECT done FROM "ActionItem" WHERE id = $1',
      [actionItemId],
    );
    expect(actionRow.rows[0].done).toBe(true);

    const activeGrant = await database.query<{
      accessTokenHash: string;
      clientDatabaseId: string;
      grantId: string;
    }>(
      'SELECT token."accessTokenHash", agent_grant.id AS "grantId", ' +
        'client.id AS "clientDatabaseId" FROM "AgentAccessToken" token ' +
        'JOIN "AgentGrant" agent_grant ON agent_grant.id = token."grantId" ' +
        'JOIN "AgentOAuthClient" client ON client.id = agent_grant."agentClientId" ' +
        'WHERE client."clientId" = $1 AND token."revokedAt" IS NULL ' +
        'ORDER BY token."createdAt" DESC LIMIT 1',
      [publicClientId],
    );
    expect(activeGrant.rowCount).toBe(1);
    grantId = activeGrant.rows[0].grantId;
    expect(activeGrant.rows[0].accessTokenHash).toBe(
      sha256(tokens.access_token),
    );

    let rateLimitPayload: { error: string; message: string } | null = null;
    let rateLimitAttempts = 0;
    for (let index = 0; index < 130; index += 1) {
      rateLimitAttempts += 1;
      const result = await callMcp("get_availability", availabilityInput);
      if (result.isError) {
        rateLimitPayload = readMcpPayload<{
          error: string;
          message: string;
        }>(result);
        break;
      }
    }
    expect(rateLimitPayload?.error).toBe("rate_limited");
    const retryMatch = /Retry in (\d+) seconds/.exec(
      rateLimitPayload?.message ?? "",
    );
    expect(retryMatch).toBeTruthy();
    const retrySeconds = Number(retryMatch?.[1] ?? "60");
    expect(retrySeconds).toBeGreaterThan(0);
    await new Promise((resolve) =>
      setTimeout(resolve, (retrySeconds + 1) * 1_000),
    );
    const postWindowResult = await callMcp(
      "get_availability",
      availabilityInput,
    );
    expect(postWindowResult.isError).not.toBe(true);

    const audit = await database.query<{
      agentClientId: string;
      argsHash: string;
      delegatedUserId: string;
      errorCode: string | null;
      id: string;
      idempotencyKeyHash: string | null;
      outcome: string;
      tool: string;
      transport: string;
    }>(
      'SELECT id, "agentClientId", "delegatedUserId", "argsHash", ' +
        '"idempotencyKeyHash", "errorCode", outcome, tool, transport ' +
        'FROM "AgentAuditLog" WHERE "delegatedUserId" = $1 ORDER BY "createdAt" ASC',
      [employeeId],
    );
    expect(audit.rowCount).toBe(expectedAuditCalls);
    expect(
      audit.rows.every(
        (row) =>
          row.agentClientId === activeGrant.rows[0].clientDatabaseId &&
          row.delegatedUserId === employeeId &&
          ["succeeded", "failed"].includes(row.outcome),
      ),
    ).toBe(true);
    expect(audit.rows.every((row) => /^[0-9a-f]{64}$/.test(row.argsHash))).toBe(
      true,
    );
    expect(
      audit.rows
        .filter((row) => row.idempotencyKeyHash)
        .every((row) => /^[0-9a-f]{64}$/.test(row.idempotencyKeyHash ?? "")),
    ).toBe(true);
    expect(
      audit.rows.some(
        (row) =>
          row.tool === "get_meeting_notes" &&
          row.outcome === "failed" &&
          row.errorCode === "not_found",
      ),
    ).toBe(true);
    expect(
      audit.rows.some(
        (row) =>
          row.tool === "get_availability" &&
          row.outcome === "failed" &&
          row.errorCode === "rate_limited",
      ),
    ).toBe(true);
    const auditEvidence = audit.rows.find(
      (row) =>
        row.tool === "book_meeting" &&
        row.transport === "mcp" &&
        row.outcome === "succeeded",
    );
    expect(auditEvidence).toBeTruthy();

    await page.goto(new URL("/settings/agents", issuer).toString());
    await expect(
      page.getByRole("heading", { name: "Recent audit activity" }),
    ).toBeVisible();
    await expect(page.getByText(clientName).first()).toBeVisible();
    await expect(
      page.getByText("get_availability", { exact: true }).first(),
    ).toBeVisible();
    const desktopOverflow = await horizontalOverflow(page);
    expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(
      desktopOverflow.viewportWidth,
    );
    await page.setViewportSize({ height: 844, width: 390 });
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Recent audit activity" }),
    ).toBeVisible();
    const mobileOverflow = await horizontalOverflow(page);
    expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(
      mobileOverflow.viewportWidth,
    );

    await mcpClient.close();
    mcpClient = null;
    const revokeResponse = await page.request.post(
      authorizationMetadata.revocation_endpoint,
      {
        form: { client_id: publicClientId, token: tokens.access_token },
      },
    );
    expect(revokeResponse.ok()).toBe(true);
    const revokedMcpAuthError = await expectMcpAuthenticationFailure(
      protectedResource.resource,
      tokens.access_token,
    );
    const revokedRestResponse = await page.request.post(
      new URL("/api/agent/v1/list_meetings", issuer).toString(),
      {
        data: {},
        headers: { Authorization: "Bearer " + tokens.access_token },
      },
    );
    expect(revokedRestResponse.status()).toBe(401);
    const revokedRestBody = (await revokedRestResponse.json()) as {
      error: string;
      error_description: string;
    };
    expect(revokedRestBody.error).toBe("invalid_token");

    await page.goto(new URL("/settings/agents", issuer).toString());
    await page.getByText("Revoke access", { exact: true }).click();
    await page.getByRole("button", { name: "Confirm Revocation" }).click();
    await expect(page.getByText("Revoke access", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Revoked", { exact: true })).toBeVisible();

    process.stdout.write(
      "AGENT_GATEWAY_LIVE_EVIDENCE " +
        JSON.stringify({
          aclDenial,
          audit: {
            argsHashPrefix: auditEvidence?.argsHash.slice(0, 12),
            delegatedUserId: auditEvidence?.delegatedUserId,
            id: auditEvidence?.id,
            outcome: auditEvidence?.outcome,
            tool: auditEvidence?.tool,
            transport: auditEvidence?.transport,
            verifiedRows: audit.rowCount,
          },
          auth: {
            noToken: noTokenAuthError.slice(0, 200),
            revoked: revokedMcpAuthError.slice(0, 200),
            revokedRest: revokedRestBody,
          },
          bookedMeetingSlug,
          handshake: {
            schemas: schemaEvidence,
            tools: toolNames,
          },
          rateLimit: {
            attempts: rateLimitAttempts,
            response: rateLimitPayload,
            succeededAfterWindow: true,
          },
          restParity: {
            availability: true,
            bookDryRun: true,
            messageSearch: true,
            openapi: "/api/agent/v1/openapi.json",
            search: true,
          },
        }) +
        "\n",
    );
  } finally {
    if (mcpClient) {
      await mcpClient.close().catch(() => undefined);
    }
    if (employeeId) {
      await database.query(
        'DELETE FROM "AgentAuditLog" WHERE "delegatedUserId" = $1',
        [employeeId],
      );
    }
    if (grantId && publicClientId) {
      await database.query(
        'DELETE FROM "RateLimitCounter" WHERE "keyHash" = $1',
        [sha256("user:agent:" + publicClientId + ":" + grantId)],
      );
    }
    if (employeeId) {
      await database.query(
        'DELETE FROM "AgentOAuthClient" WHERE "createdById" = $1',
        [employeeId],
      );
      await database.query('DELETE FROM "User" WHERE id = $1', [employeeId]);
    }
    await database.query('DELETE FROM "User" WHERE id = $1', [colleague.id]);
    await database.end();
  }
});
