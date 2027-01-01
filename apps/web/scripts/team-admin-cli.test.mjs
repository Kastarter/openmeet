import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { promisify } from "node:util";
import { person, prisma } from "./team-fixtures.mjs";

const execute = promisify(execFile);
const command = fileURLToPath(new URL("./make-admin.mjs", import.meta.url));

test("admin recovery requires an explicit, verified, active team membership and writes the correct audit entry", async () => {
  const user = await person("Member");
  const lead = await person("Lead");
  const team = lead.organizationId;
  const args = [user.email, "--team", team];
  const run = (args, mode = "1") => execute(process.execPath, [command, ...args], {
    env: { ...process.env, OPENMEET_MULTI_TENANT: mode },
  });
  await assert.rejects(run([user.email]), /--team/);
  await assert.rejects(run([user.email], "0"), /Shared teams are active/);
  await assert.rejects(run(args), /active member/);
  const { id } = await prisma.membership.create({
    data: { organizationId: team, userId: user.id, role: "member", deactivatedAt: new Date() },
  });
  await assert.rejects(run(args), /active member/);
  await prisma.membership.update({ where: { id }, data: { deactivatedAt: null } });
  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: false } });
  await assert.rejects(run(args), /verified email/);
  assert.equal((await prisma.membership.findUniqueOrThrow({ where: { id } })).role, "member");
  await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } });
  await run(args);
  assert.equal((await prisma.membership.findUniqueOrThrow({ where: { id } })).role, "admin");
  const entries = await prisma.orgAdminAudit.findMany({ where: { targetUserId: user.id, action: "member.promoted" } });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].organizationId, team);
  assert.equal(entries[0].meta.via, "cli");
});

test("a stale local environment cannot seed a database after activation", async () => {
  const script = fileURLToPath(new URL("./seed-demo.mjs", import.meta.url));
  await assert.rejects(
    execute(process.execPath, [script], {
      env: { ...process.env, OPENMEET_MULTI_TENANT: "0", OPENMEET_SEED_DEMO: "1" },
    }),
    /Shared teams are active/,
  );
});

test("explicit CLI recovery only restores a reviewed legacy membership after mailbox verification", async () => {
  const lead = await person("Legacy");
  const user = await person("Member");
  const organizationId = lead.organizationId;
  const { id } = await prisma.membership.create({
    data: { organizationId, role: "member", userId: user.id, requiresReview: true, deactivatedAt: new Date() },
  });
  const run = (...args) => execute(process.execPath, [command, user.email, "--team", organizationId, ...args]);
  await assert.rejects(run(), /active member/);
  await assert.rejects(run("--restore-legacy"), /verified sign-in/);
  await prisma.externalIdentity.create({ data: { ...user.externalIdentity, userId: user.id } });
  await run("--restore-legacy");
  const member = await prisma.membership.findUniqueOrThrow({ where: { id } });
  assert.equal(member.requiresReview, false);
  assert.equal(member.deactivatedAt, null);
  assert.equal(member.role, "admin");
  const audit = await prisma.orgAdminAudit.findFirstOrThrow({
    where: { organizationId, targetUserId: user.id, action: "member.reactivated" },
  });
  assert.equal(audit.meta.reviewedLegacyMembership, true);
  assert.equal(audit.meta.via, "cli");
  await prisma.membership.update({ where: { id }, data: { deactivatedAt: new Date() } });
  await assert.rejects(run("--restore-legacy"), /legacy membership/);
  await assert.rejects(run(), /active member/);
});
