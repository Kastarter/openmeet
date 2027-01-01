import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

// Never inherit an operator's live DATABASE_URL, SMTP relay or Resend credentials.
const testUrl = process.env.TEAM_TEST_DATABASE_URL;
if (!testUrl) throw new Error("Set TEAM_TEST_DATABASE_URL to a disposable, migrated PostgreSQL database.");
process.env.DATABASE_URL = testUrl;
process.env.NODE_ENV = "production";
process.env.OPENMEET_MULTI_TENANT = "1";
process.env.OPENMEET_EMAIL_OTP = "1";
process.env.OPENMEET_TRUSTED_IP_HEADER = "X-OpenMeet-Client-IP";
process.env.BETTER_AUTH_URL = "https://openmeet.example.test";
process.env.OPENMEET_PORTAL_URL = process.env.BETTER_AUTH_URL;
process.env.BETTER_AUTH_SECRET = randomUUID();
process.env.OPENMEET_SESSION_SECRET = randomUUID();
delete process.env.NEXT_PUBLIC_PORTAL_URL;
delete process.env.ENTRA_CLIENT_SECRET;
delete process.env.ROCKETCHAT_URL;
delete process.env.OPENMEET_SMTP_HOST;
delete process.env.RESEND_API_KEY;

const jiti = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("..", import.meta.url)), "server-only": serverOnlyEmptyPath },
});
const { prisma } = await jiti.import("../lib/prisma.ts");
const { activeMembership, provisionInitialWorkspace, sessionMembership } = await jiti.import("../lib/workspaces/membership.ts");
const { getTeamsView, runTeamAction, teamCommand } = await jiti.import("../lib/workspaces/service.ts");
const people = [];
const organizations = new Set();
const clients = new Set();

async function person(name) {
  const email = `team-${randomUUID()}@example.test`;
  const user = await prisma.user.create({ data: { name, email, emailVerified: true } });
  people.push(user.id);
  const [first, second] = await Promise.all([provisionInitialWorkspace(user.id), provisionInitialWorkspace(user.id)]);
  assert.ok(first);
  assert.equal(first, second);
  organizations.add(first);
  const actor = {
    id: user.id, email, name, organizationId: first, defaultNotesTemplate: "general",
    externalIdentity: { provider: "email-otp", oid: user.id, tid: "openmeet" },
    sessionScope: "full",
  };
  return { ...actor, sessionId: await session(actor) };
}

async function session(actor) {
  const id = randomUUID();
  await prisma.session.create({
    data: {
      id, token: randomUUID(), userId: actor.id, workspaceProvider: "email-otp",
      activeOrganizationId: actor.organizationId, expiresAt: new Date(Date.now() + 3600_000),
    },
  });
  return id;
}

function act(actor, action) {
  return runTeamAction(actor, teamCommand.parse({ activeId: actor.organizationId, ...action }));
}

async function twoTeams() {
  const first = await person("Team lead");
  const { activeId } = await act(first, { action: "create", name: "Product" });
  organizations.add(activeId);
  return [first, { ...first, organizationId: activeId }];
}

function scope({ id, organizationId }) {
  return { userId: id, organizationId };
}

after(async () => {
  const organizationId = { in: [...organizations] };
  await prisma.session.deleteMany({ where: { userId: { in: people } } });
  await prisma.agentAuditLog.deleteMany({ where: { organizationId } });
  const grants = await prisma.agentGrant.findMany({
    select: { id: true, agentClient: { select: { clientId: true } } },
    where: { organizationId },
  });
  const subjects = [...people, ...grants.map(({ id, agentClient }) => `agent:${agentClient.clientId}:${id}`)];
  await prisma.agentOAuthClient.deleteMany({ where: { id: { in: [...clients] } } });
  await prisma.rateLimitCounter.deleteMany({
    where: { keyHash: { in: subjects.map((id) => createHash("sha256").update("user:" + id).digest("hex")) } },
  });
  await prisma.orgAdminAudit.deleteMany({ where: { organizationId } });
  await prisma.calendarEvent.deleteMany({ where: { organizationId } });
  await prisma.meeting.deleteMany({ where: { organizationId } });
  await prisma.organization.deleteMany({ where: { id: organizationId } });
  await prisma.user.deleteMany({ where: { id: { in: people } } });
  await prisma.$disconnect();
});

export {
  act, activeMembership, clients, getTeamsView, jiti, organizations, people, person, prisma, scope,
  session, sessionMembership, teamCommand, twoTeams,
};
