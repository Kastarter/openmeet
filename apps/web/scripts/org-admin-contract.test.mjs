import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";
import {
  canDeactivateOrgMember,
  canDemoteOrgAdmin,
} from "../lib/org-admin/policy.ts";

const portalRoot = fileURLToPath(new URL("..", import.meta.url));
process.env.DATABASE_URL ??=
  "postgresql://contract-test:contract-test@127.0.0.1:1/contract-test";
const jiti = createJiti(import.meta.url, {
  alias: {
    "@": portalRoot,
    "server-only": serverOnlyEmptyPath,
  },
});
const { OrgAdminAuthorizationError, requireOrgAdmin } = await jiti.import(
  "../lib/org-admin/access.ts",
);
const {
  bootstrapAdminEmails,
  canBootstrapOrgAdmin,
  shouldBootstrapOrgAdmin,
} = await jiti.import(
  "../lib/identity.ts",
);
const { RocketChatClient } = await jiti.import(
  "../lib/messaging/rocketchat.ts",
);
const { setMessagingUserActiveStatusBestEffort } = await jiti.import(
  "../lib/messaging/identity.ts",
);

function sourceUrl(path) {
  return new URL(`../${path}`, import.meta.url);
}

async function source(path) {
  return readFile(sourceUrl(path), "utf8");
}

test("membership roles are limited to admin and member with a member default", async () => {
  const [schema, migration] = await Promise.all([
    source("prisma/schema.prisma"),
    source(
      "prisma/migrations/20260721150000_plat1_org_admin_lifecycle/migration.sql",
    ),
  ]);
  const roleBlock = schema.match(/enum MembershipRole \{([\s\S]+?)\}/)?.[1] ?? "";

  assert.match(roleBlock, /\badmin\b/);
  assert.match(roleBlock, /\bmember\b/);
  assert.doesNotMatch(roleBlock, /\bowner\b/);
  assert.match(schema, /role\s+MembershipRole\s+@default\(member\)/);
  assert.match(migration, /SET "role" = 'admin'::"MembershipRole"/);
  assert.match(migration, /WHERE "role" = 'owner'::"MembershipRole"/);
  assert.match(migration, /Membership_role_admin_member_only/);
  assert.match(migration, /IN \('admin', 'member'\)/);
});

test("requireOrgAdmin fails closed and scopes its lookup to the exact organization", async () => {
  const calls = [];
  const database = {
    membership: {
      findUnique: async (args) => {
        calls.push(args);
        return {
          id: "membership-1",
          organizationId: "org-1",
          role: "admin",
          user: { deactivatedAt: null },
          userId: "user-1",
        };
      },
    },
  };

  const membership = await requireOrgAdmin("user-1", "org-1", database);
  assert.equal(membership.role, "admin");
  assert.deepEqual(calls[0].where, {
    organizationId_userId: {
      organizationId: "org-1",
      userId: "user-1",
    },
  });

  await assert.rejects(
    requireOrgAdmin("user-1", "org-1", {
      membership: { findUnique: async () => null },
    }),
    OrgAdminAuthorizationError,
  );
  await assert.rejects(
    requireOrgAdmin("user-1", "org-1", {
      membership: {
        findUnique: async () => ({
          role: "member",
          user: { deactivatedAt: null },
        }),
      },
    }),
    OrgAdminAuthorizationError,
  );
  await assert.rejects(
    requireOrgAdmin("user-1", "org-1", {
      membership: {
        findUnique: async () => ({
          role: "admin",
          user: { deactivatedAt: new Date() },
        }),
      },
    }),
    OrgAdminAuthorizationError,
  );
  await assert.rejects(
    requireOrgAdmin("", "org-1", {
      membership: {
        findUnique: async () => assert.fail("blank IDs must not query"),
      },
    }),
    OrgAdminAuthorizationError,
  );
});

test("last-admin demotion and self-deactivation policies fail closed", async () => {
  assert.equal(canDemoteOrgAdmin(0), false);
  assert.equal(canDemoteOrgAdmin(1), false);
  assert.equal(canDemoteOrgAdmin(2), true);
  assert.equal(canDemoteOrgAdmin(Number.NaN), false);
  assert.equal(canDeactivateOrgMember("admin-1", "admin-1"), false);
  assert.equal(canDeactivateOrgMember("admin-1", "member-1"), true);
  assert.equal(canDeactivateOrgMember("", "member-1"), false);

  const service = await source("lib/org-admin/service.ts");
  assert.match(service, /SELECT "id"[\s\S]+FOR UPDATE/);
  assert.match(service, /user: \{ deactivatedAt: null \}/);
  assert.match(service, /!canDemoteOrgAdmin\(adminCount\)/);
  assert.match(service, /!canDeactivateOrgMember\(actorUserId, targetUserId\)/);
  assert.match(service, /"last_admin"/);
  assert.match(service, /"self_deactivation"/);
});

test("admin mutations validate the target inside the actor organization", async () => {
  const [service, actions] = await Promise.all([
    source("lib/org-admin/service.ts"),
    source("app/(portal)/admin/actions.ts"),
  ]);

  assert.match(
    service,
    /organizationId_userId: \{ organizationId, userId: targetUserId \}/,
  );
  assert.match(
    service,
    /requireOrgAdmin\(actorUserId, organizationId, transaction\)/,
  );
  assert.match(service, /That member does not belong to this organization/);
  assert.match(actions, /organizationId:[\s\S]+targetUserId/);
  assert.match(actions, /setOrgMemberRole/);
  assert.match(actions, /setOrgMemberDeactivated/);
});

test("every role and lifecycle mutation writes an organization admin audit row", async () => {
  const [schema, service] = await Promise.all([
    source("prisma/schema.prisma"),
    source("lib/org-admin/service.ts"),
  ]);

  assert.match(schema, /model OrgAdminAudit \{/);
  for (const field of [
    "organizationId String",
    "actorUserId    String",
    "targetUserId   String",
    "action         String",
    "meta           Json?",
  ]) {
    assert.match(schema, new RegExp(field.replaceAll("?", "\\?")));
  }
  assert.ok(
    [...service.matchAll(/transaction\.orgAdminAudit\.create/g)].length >= 4,
    "changed and idempotent role/lifecycle requests must be audited",
  );
  for (const action of [
    "member.deactivated",
    "member.demoted",
    "member.promoted",
    "member.reactivated",
  ]) {
    assert.match(service, new RegExp(action.replace(".", "\\.")));
  }
  assert.match(service, /changed: false/);
  assert.match(service, /changed: true/);
});

test("the Allow recording switch is admin-only, locked, audited, and stops live recordings after commit", async () => {
  const [service, actions, page, settings] = await Promise.all([
    source("lib/org-admin/service.ts"),
    source("app/(portal)/admin/actions.ts"),
    source("app/(portal)/admin/page.tsx"),
    source("app/(portal)/admin/org-settings.tsx"),
  ]);
  const fn = service.slice(service.indexOf("export async function setOrgRecordingAllowed"));
  assert.match(fn, /await lockOrganization\(transaction, organizationId\)/);
  assert.match(fn, /await requireOrgAdmin\(actorUserId, organizationId, transaction\)/);
  assert.match(fn, /transaction\.orgAdminAudit\.create/);
  assert.match(fn, /action: ORG_ADMIN_ACTIONS\.recordingSetting/);
  assert.match(service, /recordingSetting: "settings\.recording_allowed"/);
  // Idempotent saves are audited too (changed: false), like role changes.
  assert.match(fn, /const changed = current\.recordingAllowed !== allowed/);
  // Live recordings are stopped only after the transaction committed.
  assert.ok(
    fn.indexOf("await prisma.$transaction") < fn.indexOf("stopOrganizationRecordings(organizationId)"),
  );
  assert.match(service.slice(service.indexOf("export async function getOrgSettings")), /await requireOrgAdmin\(userId, organizationId\)/);
  // The action re-derives the actor from the session and runs finalize after the response.
  assert.match(actions, /setOrgRecordingAllowedAction[\s\S]+requireCurrentUser\(\)/);
  assert.match(actions, /typeof allowed !== "boolean"/);
  assert.match(actions, /after\(finalize\)/);
  assert.match(page, /getOrgSettings\(/);
  assert.match(settings, /label="Allow recording"/);
  assert.match(settings, /notifySaved\(\)/);
});

test("admin email bootstrap normalizes input, promotes idempotently, and never demotes", async () => {
  assert.deepEqual(
    [...bootstrapAdminEmails(" Operator@Example.com, second@example.com,operator@example.com ")],
    ["operator@example.com", "second@example.com"],
  );
  assert.equal(
    shouldBootstrapOrgAdmin(
      "OPERATOR@Example.com",
      "operator@example.com, second@example.com",
    ),
    true,
  );
  assert.equal(
    shouldBootstrapOrgAdmin("member@example.com", "operator@example.com"),
    false,
  );
  const bootstrapUser = {
    email: "operator@example.com",
    externalIdentities: [{ provider: "microsoft" }],
  };
  assert.equal(canBootstrapOrgAdmin(bootstrapUser, "operator@example.com"), true);
  assert.equal(
    canBootstrapOrgAdmin(
      { ...bootstrapUser, externalIdentities: [] },
      "operator@example.com",
    ),
    false,
  );
  assert.equal(
    canBootstrapOrgAdmin(
      { ...bootstrapUser, externalIdentities: [{ provider: "dev" }] },
      "operator@example.com",
      false,
    ),
    false,
  );
  assert.equal(
    canBootstrapOrgAdmin(
      { ...bootstrapUser, externalIdentities: [{ provider: "dev" }] },
      "operator@example.com",
      true,
    ),
    true,
  );

  const [identity, productionEnvironment] = await Promise.all([
    source("lib/identity.ts"),
    source(".env.production.example"),
  ]);
  assert.match(identity, /process\.env\.OPENMEET_ADMIN_EMAILS/);
  assert.match(identity, /prisma\.membership\.upsert/);
  assert.match(identity, /externalIdentities: \{ select: \{ provider: true \} \}/);
  assert.match(identity, /provider === "microsoft"/);
  assert.match(identity, /role: bootstrapAdmin \? "admin" : "member"/);
  assert.match(identity, /update: bootstrapAdmin \? \{ role: "admin" \} : \{\}/);
  assert.doesNotMatch(identity, /update:[^\n]+role: "member"/);
  assert.match(productionEnvironment, /OPENMEET_ADMIN_EMAILS=/);
});

test("deactivated accounts are rejected by access-code, Better Auth, and current-session paths", async () => {
  const [auth, betterAuth, loginActions, signInPage, ssoPage] = await Promise.all([
    source("lib/auth.ts"),
    source("lib/better-auth.ts"),
    source("app/login/actions.ts"),
    source("app/login/sign-in/page.tsx"),
    source("app/login/sso/page.tsx"),
  ]);
  const accessCodeLogin = auth.slice(
    auth.indexOf("export async function loginWithFormData"),
  );

  assert.match(auth, /DEACTIVATED_ACCOUNT_MESSAGE/);
  assert.ok(
    accessCodeLogin.indexOf("isUserDeactivatedByEmail(email)") <
      accessCodeLogin.indexOf("prisma.user.upsert"),
    "access-code login must reject before changing the user record",
  );
  assert.match(auth, /if \(!user \|\| user\.deactivatedAt\) \{\s*return null/);
  assert.match(auth, /betterAuthUser && !betterAuthUser\.deactivatedAt/);
  assert.match(betterAuth, /session:[\s\S]+create:[\s\S]+before:/);
  assert.match(betterAuth, /if \(!user \|\| user\.deactivatedAt \|\| isGuestIdentityEmail\(user\.email\)\) return false/);
  assert.match(loginActions, /isUserDeactivatedByEmail\(email\)/);
  assert.match(loginActions, /DEACTIVATED_ACCOUNT_MESSAGE/);
  for (const loginPage of [signInPage, ssoPage]) {
    assert.match(loginPage, /unable_to_create_session/);
    assert.match(loginPage, /DEACTIVATED_ACCOUNT_MESSAGE/);
  }
});

test("agent access tokens, principals, auth codes, and refresh tokens reject deactivated users", async () => {
  const [eligibility, auth, oauth] = await Promise.all([
    source("lib/agent-gateway/eligibility.ts"),
    source("lib/agent-gateway/auth.ts"),
    source("lib/agent-gateway/oauth.ts"),
  ]);

  assert.ok(
    [...auth.matchAll(/!isActiveAgentGrant\(/g)].length >= 2,
    "token validation and principal loading must both reject deactivation",
  );
  assert.ok(
    [...oauth.matchAll(/!isActiveAgentGrant\(/g)].length >= 2,
    "authorization-code and refresh-token exchange must both reject deactivation",
  );
  assert.ok(
    [...auth.matchAll(/deactivatedAt: true/g)].length >= 2,
    "deactivation status must be selected for both auth queries",
  );
  assert.ok([...oauth.matchAll(/deactivatedAt: true/g)].length >= 2);
  assert.match(eligibility, /!delegatedUser\.deactivatedAt/);
  assert.match(eligibility, /membership\.organizationId === organizationId/);
  for (const file of [auth, oauth]) {
    assert.equal([...file.matchAll(/memberships: \{ select: \{ organizationId: true \}, where: \{ deactivatedAt: null \}/g)].length, 2);
  }
});

test("Rocket.Chat lifecycle sync uses users.setActiveStatus and isolates provider failure", async () => {
  const calls = [];
  const client = new RocketChatClient(
    {
      adminPassword: "password",
      adminUsername: "admin",
      baseUrl: "https://chat.internal.example",
      requestTimeoutMs: 1_000,
    },
    async (input, init = {}) => {
      calls.push({
        body: JSON.parse(init.body),
        method: init.method,
        pathname: new URL(input).pathname,
      });
      return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" },
      });
    },
  );

  await client.setUserActiveStatus(
    { authToken: "admin-token", userId: "admin-id" },
    { active: false, userId: "rc-user-1" },
  );
  assert.deepEqual(calls, [
    {
      body: { activeStatus: false, userId: "rc-user-1" },
      method: "POST",
      pathname: "/api/v1/users.setActiveStatus",
    },
  ]);

  const [identity, service] = await Promise.all([
    source("lib/messaging/identity.ts"),
    source("lib/org-admin/service.ts"),
  ]);
  assert.ok(
    identity.indexOf("invalidateMessagingUserCredentials(rcUserId)") <
      identity.indexOf("client.setUserActiveStatus"),
  );
  assert.match(identity, /try \{[\s\S]+setUserActiveStatus[\s\S]+\} catch \(error\) \{/);
  assert.match(identity, /console\.error\("\[org-admin\] Rocket\.Chat account status sync failed/);
  assert.match(service, /active: !deactivated/);
  assert.ok(
    service.indexOf("const result = await prisma.$transaction") <
      service.indexOf("await setMessagingUserActiveStatusBestEffort"),
    "the portal transaction must commit before the provider sync begins",
  );
  assert.match(service, /const rcUserId = target\.user\.messagingIdentities\[0\]/);
  assert.match(service, /messagingIdentities: \{[\s\S]{0,140}where: \{ organizationId \}/);
  assert.match(service, /messagingSync: rcUserId/);
  assert.match(service, /prisma\.orgAdminAudit\.update/);
  assert.match(service, /\.\.\.result\.auditMeta,[\s\S]+messagingSync/);
  assert.match(service, /Rocket\.Chat sync audit enrichment failed/);
  assert.doesNotMatch(service, /delete.*messagingIdentity/i);

  const environmentKeys = [
    "ROCKETCHAT_ADMIN_PASS",
    "ROCKETCHAT_ADMIN_USER",
    "ROCKETCHAT_REQUEST_TIMEOUT_MS",
    "ROCKETCHAT_URL",
  ];
  const originalEnvironment = Object.fromEntries(
    environmentKeys.map((key) => [key, process.env[key]]),
  );
  const originalConsoleError = console.error;
  const originalFetch = globalThis.fetch;
  const logged = [];

  try {
    process.env.ROCKETCHAT_ADMIN_PASS = "password";
    process.env.ROCKETCHAT_ADMIN_USER = "admin";
    process.env.ROCKETCHAT_REQUEST_TIMEOUT_MS = "1000";
    process.env.ROCKETCHAT_URL = "https://chat.internal.example";
    console.error = (...args) => logged.push(args);
    globalThis.fetch = async () => {
      throw new Error("provider offline");
    };

    const failed = await setMessagingUserActiveStatusBestEffort({
      active: false,
      rcUserId: "rc-user-failure",
    });
    assert.deepEqual(failed, {
      code: "rocketchat_unreachable",
      status: "failed",
    });
    assert.ok(
      logged.some(([message]) =>
        String(message).includes("Rocket.Chat account status sync failed"),
      ),
      "provider failure must be logged",
    );

    delete process.env.ROCKETCHAT_ADMIN_PASS;
    delete process.env.ROCKETCHAT_ADMIN_USER;
    delete process.env.ROCKETCHAT_URL;
    const skipped = await setMessagingUserActiveStatusBestEffort({
      active: false,
      rcUserId: "rc-user-unconfigured",
    });
    assert.deepEqual(skipped, {
      code: "messaging_not_configured",
      status: "skipped",
    });
  } finally {
    console.error = originalConsoleError;
    globalThis.fetch = originalFetch;
    for (const key of environmentKeys) {
      const value = originalEnvironment[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("deactivation invalidates sessions but preserves historical business records", async () => {
  const service = await source("lib/org-admin/service.ts");

  assert.match(service, /transaction\.session\.deleteMany\(\{\s*where: \{ userId: targetUserId, \.\.\.\(teamOnly \? \{ activeOrganizationId: organizationId \}/);
  assert.match(service, /transaction\.membership\.update/);
  assert.match(service, /transaction\.agentGrant\.updateMany/);
  assert.match(service, /data: \{ deactivatedAt: deactivated \? now : null \}/);
  assert.match(service, /setMessagingUserActiveStatusBestEffort/);
  for (const model of ["meeting", "meetingNote", "message", "user", "membership"]) {
    assert.doesNotMatch(
      service,
      new RegExp(`transaction\\.${model}\\.(?:delete|deleteMany)`),
    );
  }
});

test("the admin surface is server-gated and provides search, pagination, and confirmations", async () => {
  const [layout, accountMenu, page, shell] = await Promise.all([
    source("app/(portal)/layout.tsx"),
    source("components/connect/sidebar-account-menu.tsx"),
    source("app/(portal)/admin/page.tsx"),
    source("app/(portal)/admin/admin-shell.tsx"),
  ]);

  assert.match(layout, /getAdminOrganizationForUser\(user\.id, user\.organizationId\)/);
  assert.match(layout, /isAdmin=\{Boolean\(adminMembership\)\}/);
  assert.match(accountMenu, /\{isAdmin \? \(\s*<NavAccountMenuItem[\s\S]{0,120}?router\.push\("\/admin"\)/);
  assert.match(page, /getAdminOrganizationForUser\(user\.id, user\.organizationId\)/);
  assert.match(page, /if \(!adminMembership\) redirect\("\/"\)/);
  assert.match(page, /listOrgAdminMembers/);
  assert.match(shell, /name="q"/);
  assert.match(shell, /Page \{page\} of \{totalPages\}/);
  assert.match(shell, /<AlertDialog/);
  assert.match(shell, /!member\.self/);
});

test("the PLAT-1 migration is atomic, additive, and installs the audit/deactivation schema", async () => {
  const sql = await source(
    "prisma/migrations/20260721150000_plat1_org_admin_lifecycle/migration.sql",
  );

  assert.match(sql, /^(?:--[^\n]*\n)*\s*BEGIN;/);
  assert.match(sql, /COMMIT;\s*$/);
  assert.match(sql, /ADD COLUMN "deactivatedAt" TIMESTAMPTZ\(3\)/);
  assert.match(sql, /CREATE TABLE "OrgAdminAudit"/);
  assert.match(sql, /OrgAdminAudit_action_check/);
  for (const action of [
    "member.deactivated",
    "member.demoted",
    "member.promoted",
    "member.reactivated",
  ]) {
    assert.match(sql, new RegExp(action.replace(".", "\\.")));
  }
  assert.match(sql, /OrgAdminAudit_organizationId_fkey/);
  assert.match(sql, /OrgAdminAudit_actorUserId_fkey/);
  assert.match(sql, /OrgAdminAudit_targetUserId_fkey/);
  assert.doesNotMatch(sql, /\b(?:DROP|TRUNCATE)\b/i);
  assert.doesNotMatch(sql, /DELETE\s+FROM/i);
  assert.doesNotMatch(sql, /ALTER\s+COLUMN[^;]+\bTYPE\b/i);
});
