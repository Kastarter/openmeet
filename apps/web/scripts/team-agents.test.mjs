import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";
import { clients, jiti, person, prisma, twoTeams } from "./team-fixtures.mjs";

const { loadAgentPrincipal, verifyAgentAccessToken } = await jiti.import("../lib/agent-gateway/auth.ts");
const {
  createAgentOAuthClient, createManagedAgentOAuthClient, getAgentManagementData,
  revokeAgentGrantForUser, revokeManagedAgentOAuthClient,
} = await jiti.import("../lib/agent-gateway/clients.ts");
const { approveAgentAuthorization, exchangeAgentOAuthToken } = await jiti.import("../lib/agent-gateway/oauth.ts");
const { executeAgentTool } = await jiti.import("../lib/agent-gateway/tools.ts");
const { getAgentGatewayUrls } = await jiti.import("../lib/agent-gateway/urls.ts");
const { setOrgMemberDeactivated } = await jiti.import("../lib/org-admin/service.ts");

const urls = getAgentGatewayUrls(process.env.BETTER_AUTH_URL);
const request = new Request(urls.resource);
const redirect = "https://example.test/return";
const app = { name: "Calendar", redirectUris: [redirect] };

async function delegate(user, client) {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const location = await approveAgentAuthorization({
    user, urls,
    query: {
      client_id: client.clientId, redirect_uri: redirect, response_type: "code",
      scope: "meetings:read offline_access", code_challenge_method: "S256", code_challenge: challenge,
    },
  });
  const code = new URL(location).searchParams.get("code");
  assert.ok(code);
  return exchangeAgentOAuthToken(new URLSearchParams({
    grant_type: "authorization_code", client_id: client.clientId, code_verifier: verifier,
    code, redirect_uri: redirect,
  }), urls);
}

function refresh(client, token) {
  return exchangeAgentOAuthToken(new URLSearchParams({
    grant_type: "refresh_token", client_id: client.clientId, refresh_token: token.refresh_token,
  }), urls);
}

async function verify(user) {
  await prisma.externalIdentity.create({ data: { userId: user.id, ...user.externalIdentity } });
}

test("consent for one public OAuth app issues independent grants for the same user in two teams", async () => {
  const [blue, green] = await twoTeams();
  await verify(blue);
  const client = await createAgentOAuthClient(app);
  clients.add(client.id);
  const tokens = await delegate(blue, client);
  const other = await delegate(green, client);
  const before = await verifyAgentAccessToken(request, tokens.access_token);
  const after = await verifyAgentAccessToken(request, other.access_token);
  const first = await loadAgentPrincipal(before);
  const second = await loadAgentPrincipal(after);
  assert.equal(first.organizationId, blue.organizationId);
  assert.equal(second.organizationId, green.organizationId);
  assert.notEqual(first.grantId, second.grantId);
  await assert.rejects(loadAgentPrincipal({
    ...before, extra: { ...before.extra, organizationId: green.organizationId },
  }), { status: 401 });

  const event = await prisma.meeting.create({
    data: {
      organizationId: blue.organizationId, slug: randomUUID(), organizerId: blue.id,
      title: "Team meeting", scheduledAt: new Date(Date.now() + 3600_000),
    },
  });
  const list = (principal) => executeAgentTool({ principal, tool: "list_meetings", input: {}, transport: "mcp" });
  assert.equal((await list(first)).meetings[0].id, event.id);
  assert.deepEqual((await list(second)).meetings, []);
  for (const [actor, principal] of [[blue, first], [green, second]]) {
    const data = await getAgentManagementData(actor);
    assert.deepEqual(data.grants.map(({ id }) => id), [principal.grantId]);
    assert.deepEqual(data.audits.map(({ grantId }) => grantId), [principal.grantId]);
  }

  // A pre-cloud grant stays unusable even if the owner later verifies an email.
  const changeConsent = (cloudConsent) => prisma.agentGrant.update({
    where: { id: first.grantId }, data: { cloudConsent },
  });
  await changeConsent(false);
  await assert.rejects(verifyAgentAccessToken(request, tokens.access_token), { status: 401 });
  await assert.rejects(refresh(client, tokens), { code: "invalid_grant" });
  await changeConsent(true);
  await assert.rejects(revokeAgentGrantForUser(green, first.grantId), { status: 404 });
  await revokeAgentGrantForUser(blue, first.grantId);
  await assert.rejects(loadAgentPrincipal(before), { status: 401 });
  await assert.rejects(verifyAgentAccessToken(request, tokens.access_token), { status: 401 });
  await assert.rejects(refresh(client, tokens), { code: "invalid_grant" });
  const rotated = await refresh(client, other);
  assert.equal((await verifyAgentAccessToken(request, rotated.access_token)).extra.organizationId, green.organizationId);
});

test("managed clients, delegation and pending confirmations respect team suspension", async () => {
  const [blue, green] = await twoTeams();
  await verify(blue);
  const managed = await createManagedAgentOAuthClient(blue, app);
  clients.add(managed.id);
  await assert.rejects(delegate(green, managed), { code: "invalid_client" });
  await assert.rejects(revokeManagedAgentOAuthClient(green, managed.id), { status: 404 });
  assert.equal((await getAgentManagementData(green)).clients.length, 0);
  const tokens = await delegate(blue, managed);
  const auth = await verifyAgentAccessToken(request, tokens.access_token);
  const pending = await prisma.agentWriteConfirmation.create({
    data: {
      grantId: auth.extra.grantId, tool: "create_meeting", argsHash: randomBytes(32).toString("hex"),
      tokenHash: randomBytes(32).toString("hex"), expiresAt: new Date(Date.now() + 60_000),
    },
  });
  const admin = await person("Administrator");
  await prisma.membership.create({
    data: { organizationId: blue.organizationId, role: "admin", userId: admin.id },
  });
  const target = { actorUserId: admin.id, organizationId: blue.organizationId, targetUserId: blue.id };
  await setOrgMemberDeactivated({ ...target, deactivated: true });
  await assert.rejects(delegate(blue, managed), { code: "membership_required" });
  await assert.rejects(verifyAgentAccessToken(request, tokens.access_token), { status: 401 });
  await assert.rejects(loadAgentPrincipal(auth), { status: 401 });
  await assert.rejects(refresh(managed, tokens), { code: "invalid_grant" });
  const confirmation = await prisma.agentWriteConfirmation.findUniqueOrThrow({ where: { id: pending.id } });
  assert.ok(confirmation.consumedAt);
  await setOrgMemberDeactivated({ ...target, deactivated: false });
  await assert.rejects(verifyAgentAccessToken(request, tokens.access_token), { status: 401 });
  assert.ok(await delegate(blue, managed));
});
