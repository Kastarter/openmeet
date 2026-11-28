// Contract tests for connecting MCP clients (Claude Code, Cursor, VS Code,
// Codex, Claude Desktop, MCP Inspector) to the agent gateway. Service-free.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??= "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
process.env.BETTER_AUTH_URL = "https://openmeet.example.com";
process.env.BETTER_AUTH_SECRET ??= "contract-test-secret-contract-test-secret";
const jiti = createJiti(import.meta.url, {
  alias: { "@": portalRoot, "server-only": serverOnlyEmptyPath },
});

const urls = await jiti.import("../lib/agent-gateway/urls.ts");
const scopes = await jiti.import("../lib/agent-gateway/scopes.ts");
const { selectApprovedScopes } = await jiti.import("../lib/agent-gateway/oauth.ts");
const mcpHttp = await jiti.import("../lib/agent-gateway/mcp-http.ts");
const eligibility = await jiti.import("../lib/agent-gateway/eligibility.ts");
const tools = await jiti.import("../lib/agent-gateway/tools.ts");
const personalTokens = await jiti.import("../lib/agent-gateway/personal-tokens.ts");
const { mcpClientGuides } = await jiti.import("../components/agents/agent-snippets.ts");
const { postAgentMessageInputSchema } = await jiti.import("../lib/agents/conversation-tools.ts");

async function source(path) {
  return readFile(new URL(`../${path}`, import.meta.url), "utf8");
}

test("redirect URIs allow https, loopback and native-app schemes, never script schemes", () => {
  for (const ok of [
    "https://app.example.com/callback",
    "http://localhost:6274/oauth/callback",
    "http://127.0.0.1:33418",
    "http://[::1]:8080/cb",
    "cursor://anysphere.cursor-retrieval/oauth/user-1/callback",
    "vscode://vscode.github-authentication/did-authenticate",
    "com.example.agent:/callback",
  ]) {
    assert.doesNotThrow(() => urls.normalizeAgentRedirectUri(ok), ok);
  }
  for (const bad of [
    "http://example.com/callback",
    "javascript://x/%0aalert(1)",
    "data:text/html,hi",
    "file:///etc/passwd",
    "myapp://callback",
    "https://user:pass@example.com/cb",
    "https://example.com/cb#fragment",
  ]) {
    assert.throws(() => urls.normalizeAgentRedirectUri(bad), bad);
  }
});

test("redirect matching normalizes and lets loopback clients pick any port (RFC 8252)", () => {
  const registered = urls.normalizeAgentRedirectUris(["http://127.0.0.1:33418", "cursor://anysphere.cursor-retrieval/cb"]);
  assert.deepEqual(registered, ["http://127.0.0.1:33418/", "cursor://anysphere.cursor-retrieval/cb"]);
  assert.equal(urls.agentRedirectUriMatches(registered, "http://127.0.0.1:33418"), true);
  assert.equal(urls.agentRedirectUriMatches(registered, "http://127.0.0.1:50123/"), true);
  assert.equal(urls.agentRedirectUriMatches(registered, "http://127.0.0.1:50123/other"), false);
  assert.equal(urls.agentRedirectUriMatches(registered, "http://localhost:33418/"), false);
  assert.equal(urls.agentRedirectUriMatches(registered, "cursor://anysphere.cursor-retrieval/cb"), true);
  assert.equal(urls.agentRedirectUriMatches(registered, "cursor://evil.example/cb"), false);
  assert.equal(urls.agentRedirectUriMatches(registered, "https://127.0.0.1:33418/"), false);
});

test("MCP clients are offered only scopes a personal client can use", () => {
  assert.ok(!scopes.DELEGATED_AGENT_SCOPES.includes("agent-conversations:read"));
  assert.ok(!scopes.DELEGATED_AGENT_SCOPES.includes("agent-conversations:write"));
  assert.ok(scopes.DELEGATED_AGENT_SCOPES.includes("offline_access"));
});

test("the consent screen can narrow a grant but never widen it", () => {
  const requested = ["meetings:read", "messages:write", "offline_access"];
  assert.deepEqual(selectApprovedScopes(requested, null), requested);
  assert.deepEqual(selectApprovedScopes(requested, ["meetings:read"]), ["meetings:read"]);
  assert.deepEqual(
    selectApprovedScopes(requested, ["meetings:read", "calendar:write", "agent-conversations:write"]),
    ["meetings:read"],
  );
  assert.throws(() => selectApprovedScopes(requested, []), /at least one/);
  assert.throws(() => selectApprovedScopes(requested, ["calendar:write"]), /at least one/);
});

function mcpRequest(method, headers = {}) {
  return new Request("http://evil.example/api/mcp", {
    body: method === "POST" ? "{}" : undefined,
    headers: { host: "evil.example", ...headers },
    method,
  });
}

test("the MCP endpoint answers browser preflights and exposes WWW-Authenticate", async () => {
  const handler = mcpHttp.withAgentMcpAuth(async () => new Response("unreachable"));
  const preflight = await handler(mcpRequest("OPTIONS", { origin: "http://localhost:6274" }));
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), "*");
  assert.match(preflight.headers.get("access-control-allow-headers"), /Authorization/);
  assert.match(preflight.headers.get("access-control-allow-headers"), /Mcp-Protocol-Version/);
  assert.match(preflight.headers.get("access-control-expose-headers"), /WWW-Authenticate/);
});

test("a missing token gets a discovery challenge on the trusted origin, not the request host", async () => {
  const handler = mcpHttp.withAgentMcpAuth(async () => new Response("unreachable"));
  const response = await handler(mcpRequest("POST"));
  assert.equal(response.status, 401);
  const challenge = response.headers.get("www-authenticate");
  assert.match(
    challenge,
    /resource_metadata="https:\/\/openmeet\.example\.com\/\.well-known\/oauth-protected-resource\/api\/mcp"/,
  );
  assert.doesNotMatch(challenge, /error=/, "RFC 6750: no error code when no credentials were sent");
  assert.doesNotMatch(challenge, /evil\.example/);
  const body = await response.json();
  assert.match(body.error_description, /personal token/);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
});

test("bad tokens get invalid_token with an actionable message", async () => {
  const handler = mcpHttp.withAgentMcpAuth(async () => new Response("unreachable"));
  const malformed = await handler(mcpRequest("POST", { authorization: "Token abc" }));
  assert.equal(malformed.status, 401);
  assert.match(malformed.headers.get("www-authenticate"), /error="invalid_request"/);

  const invalid = await handler(mcpRequest("POST", { authorization: "Bearer not-a-real-token" }));
  assert.equal(invalid.status, 401);
  assert.match(invalid.headers.get("www-authenticate"), /error="invalid_token"/);
  assert.match((await invalid.json()).error_description, /expired or revoked/);
});

test("tools/list follows the grant: the MCP route registers only granted tools", async () => {
  const route = await source("app/api/mcp/route.ts");
  assert.match(route, /currentMcpAuth\(\)\?\.scopes/);
  assert.match(route, /if \(!granted\.has\(definition\.scope\)\) continue;/);
  assert.match(route, /instructions: MCP_SERVER_INSTRUCTIONS/);
  assert.match(route, /handler as OPTIONS/);
});

test("tool descriptions are written for a model, with parameter descriptions", () => {
  for (const tool of tools.getAgentToolCatalog()) {
    assert.doesNotMatch(tool.description, /delegated employee/, tool.name);
    if (tool.write && !tool.scope.startsWith("agent-conversations")) {
      assert.match(tool.description, /confirmationToken/, tool.name);
    }
    const schema = tools.AGENT_TOOL_DEFINITIONS[tool.name].inputSchema.toJSONSchema();
    for (const [field, property] of Object.entries(schema.properties ?? {})) {
      assert.ok(property.description, `${tool.name}.${field} needs a description`);
    }
  }
  assert.match(tools.MCP_SERVER_INSTRUCTIONS, /confirm: true/);
});

test("confirm: true executes without dryRun: false, and only with the dry run's token", async () => {
  let confirmationArgsHash = null;
  const writes = [];
  const dependencies = {
    createAgentAudit: async () => ({ id: "audit-1" }),
    enforceRateLimit: async () => {},
    inspectCalendarEventRsvp: async (viewer, eventId) => ({ currentRsvpStatus: null, eventId, respondedAt: null }),
    issueAgentWriteConfirmation: async ({ argsHash }) => {
      confirmationArgsHash = argsHash;
      return { expiresAt: "2026-12-01T12:10:00.000Z", token: "confirmation-token" };
    },
    runIdempotentAgentWrite: async (options) => {
      assert.equal(options.argsHash, confirmationArgsHash);
      assert.equal(options.confirmationToken, "confirmation-token");
      return { idempotentReplay: false, result: await options.execute() };
    },
    updateAgentAudit: async () => {},
    updateCalendarEventRsvp: async (viewer, eventId, rsvpStatus) => {
      writes.push(rsvpStatus);
      return { eventId, rsvpStatus };
    },
  };
  const principal = {
    agentClientDatabaseId: "client-db",
    clientId: "client",
    defaultNotesTemplate: "executive",
    email: "maya@example.com",
    grantId: "grant",
    name: "Maya Chen",
    organizationId: "org",
    scopes: ["calendar:write"],
    tokenId: "token",
    userId: "user",
  };
  const base = { eventId: "event-1", rsvpStatus: "accepted" };
  const preview = await tools.executeAgentTool({ input: base, principal, tool: "rsvp_calendar_event", transport: "mcp" }, dependencies);
  assert.equal(preview.dryRun, true);
  assert.match(preview.nextStep, /confirm: true/);
  assert.equal(writes.length, 0);

  const executed = await tools.executeAgentTool(
    {
      input: { ...base, confirm: true, confirmationToken: "confirmation-token", idempotencyKey: "key-12345678" },
      principal,
      tool: "rsvp_calendar_event",
      transport: "mcp",
    },
    dependencies,
  );
  assert.equal(executed.dryRun, false);
  assert.deepEqual(writes, ["accepted"]);

  const explicitPreview = await tools.executeAgentTool(
    { input: { ...base, confirm: true, dryRun: true }, principal, tool: "rsvp_calendar_event", transport: "mcp" },
    dependencies,
  );
  assert.equal(explicitPreview.dryRun, true, "an explicit dryRun: true still previews");
  await assert.rejects(
    tools.executeAgentTool(
      { input: { ...base, dryRun: false }, principal, tool: "rsvp_calendar_event", transport: "mcp" },
      dependencies,
    ),
    /confirm=true/,
  );
});

test("personal tokens: valid lifetimes and delegated scopes only", () => {
  const ok = personalTokens.normalizePersonalTokenInput({ days: 30, name: "  CI  runner ", scopes: ["meetings:read"] });
  assert.deepEqual(ok, { days: 30, name: "CI runner", scopes: ["meetings:read"] });
  assert.throws(() => personalTokens.normalizePersonalTokenInput({ days: 365, name: "x", scopes: ["meetings:read"] }), /lifetime/);
  assert.throws(() => personalTokens.normalizePersonalTokenInput({ days: 30, name: "", scopes: ["meetings:read"] }), /name/);
  assert.throws(() => personalTokens.normalizePersonalTokenInput({ days: 30, name: "x", scopes: [] }), /at least one/);
  for (const scope of ["agent-conversations:write", "offline_access", "admin:*"]) {
    assert.throws(() => personalTokens.normalizePersonalTokenInput({ days: 30, name: "x", scopes: [scope] }), /not available/, scope);
  }
  assert.equal(personalTokens.isPersonalTokenClient({ agent: null, createdById: "u", redirectUris: [] }), true);
  assert.equal(personalTokens.isPersonalTokenClient({ agent: { id: "a" }, createdById: "u", redirectUris: [] }), false);
  assert.equal(personalTokens.isPersonalTokenClient({ agent: null, createdById: null, redirectUris: ["https://x/cb"] }), false);
});

test("access-code sign-in can delegate only when the operator opts in, and only with the current code", () => {
  const restore = { ...process.env };
  try {
    process.env.OPENMEET_ACCESS_CODE = "team-code-1";
    delete process.env.OPENMEET_AGENTS_ACCESS_CODE;
    const fingerprint = eligibility.currentAccessCodeFingerprint();
    assert.match(fingerprint, /^[0-9a-f]{64}$/);
    assert.ok(!fingerprint.includes("team-code-1"));
    const row = [{ provider: "access-code", tid: fingerprint }];
    assert.equal(eligibility.isAgentEligibleIdentity(row), false, "off by default");

    process.env.OPENMEET_AGENTS_ACCESS_CODE = "1";
    assert.equal(eligibility.isAgentEligibleIdentity(row), true);

    process.env.OPENMEET_ACCESS_CODE = "team-code-2";
    assert.equal(eligibility.isAgentEligibleIdentity(row), false, "rotating the code ends delegation");

    delete process.env.OPENMEET_ACCESS_CODE;
    assert.equal(eligibility.isAgentEligibleIdentity(row), false);
    assert.equal(eligibility.isAgentEligibleIdentity([{ provider: "microsoft", tid: "tenant" }]), true);
  } finally {
    process.env = restore;
  }
});

test("settings snippets cover every client in both auth modes with the real URL", () => {
  const url = "https://meet.example.org/api/mcp";
  for (const mode of ["oauth", "token"]) {
    const guides = mcpClientGuides(url, mode);
    assert.deepEqual(
      guides.map((guide) => guide.id),
      ["claude-code", "cursor", "vscode", "codex", "claude-desktop", "other"],
    );
    for (const guide of guides) {
      assert.ok(guide.blocks.some((block) => block.code.includes(url)), `${mode}/${guide.id} uses the URL`);
      assert.ok(!guide.blocks.some((block) => /om_ac_[A-Za-z0-9]{8}/.test(block.code)), "no real token in snippets");
    }
  }
  const oauth = mcpClientGuides(url, "oauth");
  assert.match(oauth[0].blocks[0].code, /^claude mcp add --transport http --scope user openmeet https:\/\/meet\.example\.org\/api\/mcp$/);
  assert.match(oauth.find((guide) => guide.id === "codex").blocks[0].code, /codex mcp login openmeet/);
  const cursorConfig = JSON.parse(
    Buffer.from(decodeURIComponent(oauth.find((guide) => guide.id === "cursor").install.href.split("config=")[1]), "base64").toString(),
  );
  assert.deepEqual(cursorConfig, { url });
  const token = mcpClientGuides(url, "token");
  assert.match(token.find((guide) => guide.id === "codex").blocks[0].code, /--bearer-token-env-var OPENMEET_TOKEN/);
  assert.match(token.find((guide) => guide.id === "cursor").blocks[0].code, /\$\{env:OPENMEET_TOKEN\}/);
});

test("agents can pass the event's threadId straight back, null included", () => {
  assert.equal(postAgentMessageInputSchema.parse({ roomId: "GENERAL", text: "hi", threadId: null }).threadId, null);
  assert.equal(postAgentMessageInputSchema.parse({ roomId: "GENERAL", text: "hi" }).threadId, undefined);
  assert.throws(() => postAgentMessageInputSchema.parse({ roomId: "GENERAL", text: "hi", threadId: "" }));
});
