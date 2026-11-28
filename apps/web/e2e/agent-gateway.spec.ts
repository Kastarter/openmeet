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

test.setTimeout(300_000);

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
    throw new Error("DATABASE_URL is required for the agent gateway end-to-end test.");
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
  await page.goto(`/login/sign-in?next=${encodeURIComponent(nextPath)}`);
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
    new URL(`/api/agent/v1/${tool}`, issuer).toString(),
    {
      data: input,
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  const body = (await response.json()) as {
    data?: Record<string, unknown>;
    error?: string;
    message?: string;
    ok?: boolean;
  };
  expect(response.ok(), `${tool}: ${body.error ?? body.message ?? "request failed"}`).toBe(
    true,
  );
  expect(body.ok).toBe(true);
  return body.data ?? {};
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

test("delegated OAuth, REST, MCP, writes, audit, and revocation share one ACL boundary", async ({
  page,
}) => {
  const stamp = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const employee = {
    email: `agent-gateway-${stamp}@example.com`,
    name: "Agent Gateway Employee",
  };
  const clientName = `Agent E2E ${stamp}`;
  const redirectUri = "http://127.0.0.1:8765/oauth/callback";
  const outsiderEmail = `agent-outsider-${stamp}@example.com`;
  const visibleMeetingId = `agent_visible_${stamp}`.replaceAll("-", "_");
  const visibleMeetingSlug = `agent-visible-${stamp}`;
  const visibleMeetingTitle = `Agent visible pricing ${stamp}`;
  const visibleMarker = `pricing-orbit-${stamp}`;
  const outsiderId = `agent_outsider_${stamp}`.replaceAll("-", "_");
  const outsiderMeetingId = `agent_hidden_${stamp}`.replaceAll("-", "_");
  const outsiderMarker = `hidden-nebula-${stamp}`;
  const actionItemId = `agent_action_${stamp}`.replaceAll("-", "_");
  const actionText = `Send pricing follow-up ${stamp}`;
  const visibleStart = new Date(Date.now() + 2 * 60 * 60_000);
  visibleStart.setSeconds(0, 0);
  const database = new PostgresClient({ connectionString: requiredDatabaseUrl() });
  let employeeId: string | null = null;
  let organizationId: string | null = null;
  let publicClientId: string | null = null;
  let grantId: string | null = null;
  let mcpClient: McpClient | null = null;

  await database.connect();

  try {
    await loginAsDeveloper(page, employee);
    await expect(page.getByRole("heading", { name: "Connect trusted AI agents" })).toBeVisible();

    const identity = await database.query<{
      organizationId: string;
      provider: string;
      userId: string;
    }>(
      `
        SELECT membership."organizationId",
               identity.provider,
               account.id AS "userId"
        FROM "User" account
        JOIN "ExternalIdentity" identity ON identity."userId" = account.id
        JOIN "Membership" membership ON membership."userId" = account.id
        WHERE account.email = $1 AND identity.provider = 'dev'
        ORDER BY membership."createdAt" ASC
        LIMIT 1
      `,
      [employee.email],
    );
    expect(identity.rowCount).toBe(1);
    employeeId = identity.rows[0].userId;
    organizationId = identity.rows[0].organizationId;

    await database.query(
      `
        INSERT INTO "User" (id, email, name, "emailVerified", "createdAt", "updatedAt")
        VALUES ($1, $2, 'Agent ACL Outsider', true, NOW(), NOW())
      `,
      [outsiderId, outsiderEmail],
    );
    await database.query(
      `
        INSERT INTO "Membership" (id, "organizationId", "userId", role, "createdAt", "updatedAt")
        VALUES ($1, $2, $3, 'member'::"MembershipRole", NOW(), NOW())
      `,
      [`agent_outsider_membership_${stamp}`.replaceAll("-", "_"), organizationId, outsiderId],
    );
    await database.query(
      `
        INSERT INTO "Meeting" (
          id, slug, title, "organizerId", "scheduledAt", "durationMinutes",
          "notesTemplate", "createdAt"
        )
        VALUES ($1, $2, $3, $4, $5, 30, 'general', NOW()),
               ($6, $7, $8, $9, $5, 30, 'general', NOW())
      `,
      [
        visibleMeetingId,
        visibleMeetingSlug,
        visibleMeetingTitle,
        employeeId,
        visibleStart,
        outsiderMeetingId,
        `agent-hidden-${stamp}`,
        `Agent hidden meeting ${stamp}`,
        outsiderId,
      ],
    );
    await database.query(
      `
        INSERT INTO "Transcript" (
          id, "meetingId", text, provider, revision, digest, "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, 'agent-e2e', 1, $4, NOW(), NOW()),
               ($5, $6, $7, 'agent-e2e', 1, $8, NOW(), NOW())
      `,
      [
        `agent_transcript_visible_${stamp}`.replaceAll("-", "_"),
        visibleMeetingId,
        `The team approved ${visibleMarker} for the pricing decision.`,
        sha256(visibleMarker),
        `agent_transcript_hidden_${stamp}`.replaceAll("-", "_"),
        outsiderMeetingId,
        `Only the outsider knows ${outsiderMarker}.`,
        sha256(outsiderMarker),
      ],
    );
    await database.query(
      `
        INSERT INTO "ActionItem" (
          id, "meetingId", text, "normalizedText", owner, source, done, "createdAt", "updatedAt"
        )
        VALUES ($1, $2, $3, $4, $5, 'manual'::"ActionItemSource", false, NOW(), NOW())
      `,
      [
        actionItemId,
        visibleMeetingId,
        actionText,
        actionText.toLocaleLowerCase(),
        employee.name,
      ],
    );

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

    expect(new URL(authorizationMetadata.registration_endpoint).pathname).toBe(
      "/api/agent/oauth/register",
    );
    await page.getByLabel("Client name").fill(clientName);
    await page.getByLabel("Redirect URIs").fill(redirectUri);
    await page.getByRole("button", { name: "Register client" }).click();
    await expect(page).toHaveURL(/\/settings\/agents\?status=client-created$/);
    await expect(page.getByText("OAuth client registered.")).toBeVisible();
    const registeredClient = await database.query<{ clientId: string }>(
      `
        SELECT "clientId"
        FROM "AgentOAuthClient"
        WHERE "createdById" = $1 AND name = $2 AND "revokedAt" IS NULL
        ORDER BY "createdAt" DESC
        LIMIT 1
      `,
      [employeeId, clientName],
    );
    expect(registeredClient.rowCount).toBe(1);
    publicClientId = registeredClient.rows[0].clientId;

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
      await route.fulfill({ body: "OAuth callback received", contentType: "text/plain" });
    });
    await page.goto(authorizationUrl.toString());
    await expect(
      page.getByRole("heading", { name: new RegExp(`Allow Agent E2E ${stamp}`) }),
    ).toBeVisible();
    await expect(page.getByText("Write tools cannot make a change in one step")).toBeVisible();
    await page.getByLabel("I reviewed these permissions").check();
    await page.getByRole("button", { name: "Allow Access" }).click();
    await expect(page).toHaveURL(new RegExp("^http://127\\.0\\.0\\.1:8765/oauth/callback"));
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
    expect(firstTokens.scope.split(" ")).toEqual(expect.arrayContaining(ALL_SCOPES.split(" ")));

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
      new URL("/api/agent/tools/list_meetings", authorizationMetadata.authorization_endpoint).toString(),
      {
        data: {},
        headers: { Authorization: `Bearer ${firstTokens.access_token}` },
      },
    );
    expect(rotatedTokenResponse.status()).toBe(401);

    const issuer = new URL(authorizationMetadata.authorization_endpoint).origin;
    const availability = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "get_availability",
      {
        end: new Date(visibleStart.getTime() + 60 * 60_000).toISOString(),
        start: new Date(visibleStart.getTime() - 60 * 60_000).toISOString(),
      },
    );
    const availabilityPeople = availability.people as Array<{
      busy: Array<{ start: string }>;
      userId: string;
    }>;
    expect(availabilityPeople).toHaveLength(1);
    expect(availabilityPeople[0].userId).toBe(employeeId);
    expect(availabilityPeople[0].busy.some((block) => block.start === visibleStart.toISOString())).toBe(
      true,
    );

    const meetings = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "list_meetings",
      { limit: 100, range: "all" },
    );
    expect(
      (meetings.meetings as Array<{ id: string }>).some(
        (meeting) => meeting.id === visibleMeetingId,
      ),
    ).toBe(true);

    const visibleSearch = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "search_meeting_notes",
      { query: visibleMarker },
    );
    expect((visibleSearch.results as Array<{ id: string }>).map((result) => result.id)).toContain(
      visibleMeetingId,
    );
    const hiddenSearch = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "search_meeting_notes",
      { query: outsiderMarker },
    );
    expect(hiddenSearch.results).toEqual([]);

    mcpClient = new McpClient({ name: "openmeet-e2e", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(
      new URL(protectedResource.resource),
      {
        requestInit: {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        },
      },
    );
    await mcpClient.connect(transport);
    const mcpTools = await mcpClient.listTools();
    expect(mcpTools.tools.map((tool) => tool.name)).toEqual(
      expect.arrayContaining([
        "get_availability",
        "search_meeting_notes",
        "list_meetings",
        "list_action_items",
        "book_meeting",
        "search_messages",
        "send_message",
        "update_action_item",
      ]),
    );
    const mcpActionItems = await mcpClient.callTool({
      arguments: { limit: 100, status: "all" },
      name: "list_action_items",
    });
    if (!Array.isArray(mcpActionItems.content)) {
      throw new Error("MCP action-item response content was not an array.");
    }
    const mcpText = mcpActionItems.content.find(
      (entry: unknown): entry is { text: string; type: "text" } =>
        Boolean(entry) &&
        typeof entry === "object" &&
        (entry as { type?: unknown }).type === "text" &&
        typeof (entry as { text?: unknown }).text === "string",
    );
    if (!mcpText) {
      throw new Error("MCP action-item response did not contain text content.");
    }
    const mcpPayload = JSON.parse(mcpText.text) as {
      actionItems: Array<{ id: string }>;
    };
    expect(mcpPayload.actionItems.map((item) => item.id)).toContain(actionItemId);
    await mcpClient.close();
    mcpClient = null;

    const bookingStart = new Date(Date.now() + 48 * 60 * 60_000);
    bookingStart.setSeconds(0, 0);
    const bookingTitle = `Agent booked meeting ${stamp}`;
    const bookingInput = {
      attendeeEmails: [],
      endsAt: new Date(bookingStart.getTime() + 30 * 60_000).toISOString(),
      makeMeeting: true,
      scheduledTimeZone: "Asia/Riyadh",
      startsAt: bookingStart.toISOString(),
      title: bookingTitle,
      visibility: "private",
    };
    const bookingPreview = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "book_meeting",
      { ...bookingInput, dryRun: true },
    );
    expect(bookingPreview.requiresConfirmation).toBe(true);
    const bookingIdempotencyKey = `agent-booking-${stamp}`;
    const bookingExecutionInput = {
      ...bookingInput,
      confirm: true,
      confirmationToken: bookingPreview.confirmationToken,
      dryRun: false,
      idempotencyKey: bookingIdempotencyKey,
    };
    const booked = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "book_meeting",
      bookingExecutionInput,
    );
    expect(booked.idempotentReplay).toBe(false);
    const bookingReplay = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "book_meeting",
      bookingExecutionInput,
    );
    expect(bookingReplay.idempotentReplay).toBe(true);
    const bookingRows = await database.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "CalendarEvent" WHERE "ownerId" = $1 AND title = $2`,
      [employeeId, bookingTitle],
    );
    expect(bookingRows.rows[0].count).toBe("1");

    const actionPreview = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "update_action_item",
      { actionItemId, done: true, dryRun: true },
    );
    const actionExecutionInput = {
      actionItemId,
      confirm: true,
      confirmationToken: actionPreview.confirmationToken,
      done: true,
      dryRun: false,
      idempotencyKey: `agent-action-${stamp}`,
    };
    const updatedAction = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "update_action_item",
      actionExecutionInput,
    );
    expect((updatedAction.actionItem as { done: boolean }).done).toBe(true);
    const actionReplay = await invokeRestTool(
      page.request,
      issuer,
      tokens.access_token,
      "update_action_item",
      actionExecutionInput,
    );
    expect(actionReplay.idempotentReplay).toBe(true);

    const grant = await database.query<{
      accessTokenHash: string;
      clientDatabaseId: string;
      grantId: string;
    }>(
      `
        SELECT token."accessTokenHash",
               agent_grant.id AS "grantId",
               client.id AS "clientDatabaseId"
        FROM "AgentAccessToken" token
        JOIN "AgentGrant" agent_grant ON agent_grant.id = token."grantId"
        JOIN "AgentOAuthClient" client ON client.id = agent_grant."agentClientId"
        WHERE client."clientId" = $1 AND token."revokedAt" IS NULL
        ORDER BY token."createdAt" DESC
        LIMIT 1
      `,
      [publicClientId],
    );
    expect(grant.rowCount).toBe(1);
    grantId = grant.rows[0].grantId;
    expect(grant.rows[0].accessTokenHash).toBe(sha256(tokens.access_token));

    const audit = await database.query<{
      argsHash: string;
      idempotencyKeyHash: string | null;
      outcome: string;
      tool: string;
      transport: string;
    }>(
      `
        SELECT "argsHash", "idempotencyKeyHash", outcome, tool, transport
        FROM "AgentAuditLog"
        WHERE "delegatedUserId" = $1
      `,
      [employeeId],
    );
    expect(audit.rows.some((row) => row.transport === "mcp" && row.tool === "list_action_items")).toBe(
      true,
    );
    expect(audit.rows.some((row) => row.transport === "rest" && row.tool === "book_meeting")).toBe(
      true,
    );
    expect(audit.rows.every((row) => /^[0-9a-f]{64}$/.test(row.argsHash))).toBe(true);
    expect(
      audit.rows
        .filter((row) => row.idempotencyKeyHash)
        .every((row) => /^[0-9a-f]{64}$/.test(row.idempotencyKeyHash ?? "")),
    ).toBe(true);
    expect(audit.rows.every((row) => row.outcome === "succeeded")).toBe(true);

    await page.goto(new URL("/settings/agents", issuer).toString());
    await expect(page.getByRole("heading", { name: "Recent audit activity" })).toBeVisible();
    await expect(page.getByText(`Agent E2E ${stamp}`).first()).toBeVisible();
    const desktopOverflow = await horizontalOverflow(page);
    expect(desktopOverflow.scrollWidth).toBeLessThanOrEqual(desktopOverflow.viewportWidth);
    await page.setViewportSize({ height: 844, width: 390 });
    await page.reload();
    await expect(page.getByRole("heading", { name: "Recent audit activity" })).toBeVisible();
    const mobileOverflow = await horizontalOverflow(page);
    expect(mobileOverflow.scrollWidth).toBeLessThanOrEqual(mobileOverflow.viewportWidth);

    const revokeResponse = await page.request.post(
      authorizationMetadata.revocation_endpoint,
      {
        form: { client_id: publicClientId, token: tokens.access_token },
      },
    );
    expect(revokeResponse.ok()).toBe(true);
    const revokedResponse = await page.request.post(
      new URL("/api/agent/tools/list_meetings", issuer).toString(),
      {
        data: {},
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      },
    );
    expect(revokedResponse.status()).toBe(401);

    await page.goto(new URL("/settings/agents", issuer).toString());
    await page.getByText("Revoke access", { exact: true }).click();
    await page.getByRole("button", { name: "Confirm Revocation" }).click();
    await expect(page.getByText("Revoke access", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Revoked", { exact: true })).toBeVisible();
  } finally {
    if (mcpClient) {
      await mcpClient.close().catch(() => undefined);
    }
    if (employeeId) {
      await database.query('DELETE FROM "AgentAuditLog" WHERE "delegatedUserId" = $1', [
        employeeId,
      ]);
    }
    if (publicClientId) {
      await database.query('DELETE FROM "AgentOAuthClient" WHERE "clientId" = $1', [
        publicClientId,
      ]);
    }
    if (employeeId) {
      const rateKeyHashes = [
        sha256(`user:${employeeId}`),
        ...(publicClientId && grantId
          ? [sha256(`user:agent:${publicClientId}:${grantId}`)]
          : []),
      ];
      await database.query('DELETE FROM "RateLimitCounter" WHERE "keyHash" = ANY($1::text[])', [
        rateKeyHashes,
      ]);
      await database.query('DELETE FROM "User" WHERE id = $1', [employeeId]);
    }
    await database.query('DELETE FROM "User" WHERE id = $1', [outsiderId]);
    await database.end();
  }
});
