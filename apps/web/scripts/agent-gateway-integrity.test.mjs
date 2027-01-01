import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  hashAgentArguments,
  hashAgentSecret,
  issueAgentSecret,
  verifyPkceS256,
} from "../lib/agent-gateway/crypto.ts";
import {
  AGENT_SCOPES,
  DEFAULT_AGENT_SCOPES,
  normalizeAgentScopes,
} from "../lib/agent-gateway/scopes.ts";

const migrationUrl = new URL(
  "../prisma/migrations/20260713190000_phase2_agent_gateway/migration.sql",
  import.meta.url,
);
const messagingScopesMigrationUrl = new URL(
  "../prisma/migrations/20260713201000_phase3_agent_messaging_scopes/migration.sql",
  import.meta.url,
);
const expandedScopesMigrationUrl = new URL(
  "../prisma/migrations/20260721120000_agent_gateway_expanded_scopes/migration.sql",
  import.meta.url,
);

function sourceUrl(path) {
  return new URL(`../${path}`, import.meta.url);
}

async function source(path) {
  return readFile(sourceUrl(path), "utf8");
}

test("agent secrets, argument hashes, and PKCE use stable SHA-256 boundaries", () => {
  assert.equal(
    hashAgentArguments({ a: 1, nested: { c: 3, b: 2 } }),
    hashAgentArguments({ nested: { b: 2, c: 3 }, a: 1 }),
  );
  assert.notEqual(hashAgentArguments({ a: 1 }), hashAgentArguments({ a: 2 }));
  assert.match(hashAgentSecret("sensitive"), /^[0-9a-f]{64}$/);

  for (const prefix of ["ac", "code", "confirm", "rf"]) {
    const secret = issueAgentSecret(prefix);
    assert.match(secret, new RegExp(`^om_${prefix}_[A-Za-z0-9_-]{43}$`));
    assert.notEqual(secret, issueAgentSecret(prefix));
  }

  const verifier = "phase2-pkce-verifier-abcdefghijklmnopqrstuvwxyz-0123456789";
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  assert.equal(verifyPkceS256(verifier, challenge), true);
  assert.equal(verifyPkceS256(`${verifier}x`, challenge), false);
});

test("the scope registry rejects unknown or overbroad delegation", () => {
  assert.deepEqual(normalizeAgentScopes(undefined), DEFAULT_AGENT_SCOPES);
  assert.deepEqual(
    normalizeAgentScopes("meetings:read meetings:read notes:read"),
    ["meetings:read", "notes:read"],
  );
  assert.throws(() => normalizeAgentScopes("admin:*"), /not supported/);
  assert.deepEqual(new Set(AGENT_SCOPES), new Set([
    "availability:read",
    "meetings:read",
    "notes:read",
    "action-items:read",
    "messages:read",
    "people:read",
    "notifications:read",
    "meetings:write",
    "calendar:write",
    "action-items:write",
    "messages:write",
    "agent-conversations:read",
    "agent-conversations:write",
    "offline_access",
  ]));
});

test("the agents migration admits the agent conversation scopes and audit transports", async () => {
  const sql = await source(
    "prisma/migrations/20261120230200_agent_conversation_scopes/migration.sql",
  );
  assert.equal([...sql.matchAll(/cardinality\("scopes"\) BETWEEN 1 AND 14/g)].length, 3);
  assert.equal([...sql.matchAll(/'agent-conversations:write'/g)].length, 3);
  const audit = await source(
    "prisma/migrations/20261120230300_agent_audit_transports/migration.sql",
  );
  assert.match(audit, /'mcp', 'rest', 'agent', 'webhook'/);
});

test("agent test scripts preserve externally supplied Node heap caps", async () => {
  const packageJson = JSON.parse(await source("package.json"));

  for (const scriptName of ["test:agent-gateway", "test:messaging"]) {
    const script = packageJson.scripts[scriptName];
    assert.doesNotMatch(script, /NODE_OPTIONS=/);
    assert.match(script, /node --conditions=react-server/);
  }
});

test("the Phase 2 migration is atomic and persists only hashed credentials", async () => {
  const sql = await readFile(migrationUrl, "utf8");

  assert.match(sql, /^(?:--[^\n]*\n)*\s*BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  for (const table of [
    "AgentOAuthClient",
    "AgentGrant",
    "AgentAuthorizationCode",
    "AgentAccessToken",
    "AgentWriteConfirmation",
    "AgentIdempotencyRecord",
    "AgentAuditLog",
  ]) {
    assert.match(sql, new RegExp(`CREATE TABLE "${table}"`));
  }

  assert.match(sql, /"accessTokenHash" TEXT NOT NULL/);
  assert.match(sql, /"refreshTokenHash" TEXT/);
  assert.match(sql, /"codeHash" TEXT NOT NULL/);
  assert.match(sql, /"tokenHash" TEXT NOT NULL/);
  assert.doesNotMatch(sql, /"(?:accessToken|refreshToken|code|token)"\s+TEXT/);
  assert.match(sql, /AgentIdempotencyRecord_status_check/);
  assert.match(sql, /'indeterminate'/);
  assert.match(sql, /AgentAuditLog_transport_check/);
  assert.match(sql, /ON DELETE RESTRICT/);
});

test("the Phase 3 migration atomically admits only the two messaging scopes", async () => {
  const sql = await readFile(messagingScopesMigrationUrl, "utf8");

  assert.match(sql, /^(?:--[^\n]*\n)*\s*BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  assert.equal([...sql.matchAll(/cardinality\("scopes"\) BETWEEN 1 AND 9/g)].length, 3);
  assert.equal([...sql.matchAll(/'messages:read'/g)].length, 3);
  assert.equal([...sql.matchAll(/'messages:write'/g)].length, 3);
  for (const constraint of [
    "AgentGrant_scopes_nonempty_check",
    "AgentAuthorizationCode_scopes_check",
    "AgentAccessToken_scopes_check",
  ]) {
    assert.match(sql, new RegExp(`DROP CONSTRAINT "${constraint}"`));
    assert.match(sql, new RegExp(`ADD CONSTRAINT "${constraint}"`));
  }
});

test("the expanded tool-surface migration atomically admits the three new scopes", async () => {
  const sql = await readFile(expandedScopesMigrationUrl, "utf8");

  assert.match(sql, /^(?:--[^\n]*\n)*\s*BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  assert.equal([...sql.matchAll(/cardinality\("scopes"\) BETWEEN 1 AND 12/g)].length, 3);
  for (const scope of ["people:read", "notifications:read", "calendar:write"]) {
    assert.equal([...sql.matchAll(new RegExp(`'${scope}'`, "g"))].length, 3);
  }
});

test("MCP and REST expose one audited, permissioned tool executor", async () => {
  const [tools, actionItems, messaging, mcpRoute, restRoute, restAdapter, auth, oauth, writeSafety] = await Promise.all([
    source("lib/agent-gateway/tools.ts"),
    source("lib/action-items.ts"),
    source("lib/messaging/service.ts"),
    source("app/api/mcp/route.ts"),
    source("app/api/agent/tools/[tool]/route.ts"),
    source("lib/agent-gateway/rest.ts"),
    source("lib/agent-gateway/auth.ts"),
    source("lib/agent-gateway/oauth.ts"),
    source("lib/agent-gateway/write-safety.ts"),
  ]);

  for (const tool of [
    "add_channel_members",
    "create_action_item",
    "create_calendar_event",
    "create_channel",
    "delete_calendar_event",
    "get_availability",
    "get_meeting_notes",
    "search_meeting_notes",
    "list_meetings",
    "list_action_items",
    "list_notifications",
    "list_org_directory",
    "book_meeting",
    "rsvp_calendar_event",
    "search_messages",
    "send_message",
    "update_calendar_event",
    "update_action_item",
  ]) {
    assert.match(tools, new RegExp(`\\n  ${tool}: \\{`));
  }

  assert.match(tools, /getFreeBusy/);
  assert.match(tools, /getMeetingNotesForUser/);
  assert.match(tools, /searchVisibleMeetings/);
  assert.match(tools, /getMeetingSummariesForUser/);
  assert.match(tools, /getOwnedActionItemsForUser/);
  assert.match(tools, /createCalendarEvent/);
  assert.match(tools, /setOwnedActionItemDone/);
  assert.match(tools, /searchMessagingMessages/);
  assert.match(tools, /sendMessagingToDestination/);
  assert.match(tools, /createMessagingChannel/);
  assert.match(tools, /addChannelMembers/);
  assert.match(tools, /listNotificationsForUser/);
  assert.match(tools, /createManualActionItemForVisibleMeeting/);
  assert.match(tools, /updateCalendarEventRsvp/);
  assert.match(tools, /resolvedRoomId: destination\.roomId/);
  assert.match(tools, /resolvedTargetUserId: destination\.targetUserId/);
  assert.match(tools, /inspectMessagingDestination/);
  assert.match(
    tools,
    /sendMessagingToDestination\(\s*currentUserFromPrincipal\(principal\),\s*destination,/,
  );
  assert.match(tools, /agentAuditLog\.create/);
  assert.match(tools, /agentAuditLog\.update/);
  assert.match(actionItems, /actionItemBelongsToUser/);
  assert.match(actionItems, /canUseActionItemDisplayName/);
  assert.match(actionItems, /memberships: \{ some: \{ deactivatedAt: null, organizationId: user\.organizationId \} \}/);
  assert.match(actionItems, /owner: actionItem\.owner/);
  assert.match(actionItems, /meeting: visibleMeetingWhereForUser\(user\)/);
  assert.match(messaging, /findJoinedRoom/);
  assert.match(messaging, /requiresDmConsent/);
  assert.match(messaging, /externalIdentity/);

  assert.match(mcpRoute, /withAgentMcpAuth/);
  assert.match(mcpRoute, /currentMcpAuth\(\)\?\.scopes/);
  assert.match(mcpRoute, /disableSse: true/);
  assert.match(mcpRoute, /executeAgentTool/);
  assert.match(mcpRoute, /transport: "mcp"/);
  assert.match(restRoute, /handleAgentRestTool/);
  assert.match(restAdapter, /executeAgentTool/);
  assert.match(restAdapter, /transport: "rest"/);

  assert.match(auth, /grant\.revokedAt/);
  assert.match(auth, /agentClient\.revokedAt/);
  assert.match(auth, /externalIdentities/);
  assert.match(auth, /memberships/);
  assert.match(oauth, /verifyPkceS256/);
  assert.match(oauth, /hashAgentSecret\(accessToken\)/);
  assert.match(oauth, /hashAgentSecret\(refreshToken\)/);
  assert.match(oauth, /agentWriteConfirmation\.updateMany/);
  assert.match(writeSafety, /consumeAgentWriteConfirmation/);
  assert.match(writeSafety, /idempotency_in_progress/);
  assert.match(writeSafety, /status: "indeterminate"/);
});

test("OAuth discovery and consent advertise PKCE, revocation, and employee approval", async () => {
  const [metadata, authorization, consentActions, registration] = await Promise.all([
    source("app/.well-known/oauth-authorization-server/route.ts"),
    source("app/agent/authorize/page.tsx"),
    source("app/agent/authorize/actions.ts"),
    source("app/api/agent/oauth/register/route.ts"),
  ]);

  assert.match(metadata, /code_challenge_methods_supported: \["S256"\]/);
  assert.match(metadata, /revocation_endpoint/);
  assert.match(metadata, /registration_endpoint/);
  assert.match(registration, /token_endpoint_auth_method/);
  assert.match(registration, /"none"/);
  assert.match(authorization, /wants to access your OpenMeet account/);
  assert.match(authorization, /Every action is logged/);
  assert.match(authorization, /Show technical details/);
  assert.match(authorization, /settings#connected-apps/);
  assert.match(consentActions, /requireCurrentUser/);
  assert.match(consentActions, /getAll\("approved_scope"\)/);
  assert.match(consentActions, /approveAgentAuthorization/);
  assert.match(consentActions, /denyAgentAuthorization/);
});
