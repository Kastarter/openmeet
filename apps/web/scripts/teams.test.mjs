import assert from "node:assert/strict";
import { test } from "node:test";
import {
  act, activeMembership, getTeamsView, jiti, organizations, person, prisma, session,
  sessionMembership, teamCommand,
} from "./team-fixtures.mjs";

const { getAdminOrganizationForUser, OrgAdminAuthorizationError } = await jiti.import("../lib/org-admin/access.ts");
const { setOrgMemberDeactivated, setOrgMemberRole } = await jiti.import("../lib/org-admin/service.ts");

test("team commands reject forged roles, control characters and extra fields", () => {
  const activeId = "team";
  for (const payload of [
    { action: "invite", email: "a@example.test", role: "admin" },
    { action: "invite", email: "a@guest.openmeet.local" },
    { action: "create", name: "Bad\nName" },
    { action: "switch", teamId: "a", userId: "b" },
    { action: "accept", invitationId: "a", email: "a@example.test" },
  ]) assert.equal(teamCommand.safeParse({ activeId, ...payload }).success, false);
});

test("independent logins, active roles, invitation races and team suspension", async () => {
  const owner = await person("Blue owner");
  const member = await person("Green owner");
  const other = await person("Third member");
  const otherSession = await session(member);
  const blue = owner.organizationId;
  const green = member.organizationId;
  assert.notEqual(blue, green);
  assert.deepEqual((await getTeamsView(owner)).teams.map((team) => team.id), [blue]);
  assert.equal(await activeMembership({ ...member, organizationId: blue }), null);
  await assert.rejects(act(member, { action: "switch", teamId: blue }), { status: 404 });

  const send = () => act(owner, { action: "invite", email: member.email.toUpperCase() });
  const attempts = await Promise.allSettled([send(), send()]);
  assert.equal(attempts.filter((a) => a.status === "fulfilled").length, 1);
  const [invite] = (await getTeamsView(member)).invitations;
  assert.ok(invite.id);
  assert.deepEqual((await getTeamsView(other)).invitations, []);
  await assert.rejects(act(other, { action: "accept", invitationId: invite.id }), { status: 404 });
  await prisma.user.update({ where: { id: member.id }, data: { emailVerified: false } });
  await assert.rejects(act(member, { action: "accept", invitationId: invite.id }), { status: 404 });
  await prisma.user.update({ where: { id: member.id }, data: { emailVerified: true } });

  const join = () => act(member, { action: "accept", invitationId: invite.id });
  const joins = await Promise.allSettled([join(), join()]);
  assert.equal(joins.filter((a) => a.status === "fulfilled").length, 1);
  assert.equal((await sessionMembership(member.id, otherSession)).organizationId, green);
  assert.equal((await sessionMembership(member.id, member.sessionId)).organizationId, blue);
  assert.equal(await sessionMembership(other.id, member.sessionId), null);
  assert.equal(await getAdminOrganizationForUser(member.id, blue), null);
  assert.equal((await getAdminOrganizationForUser(member.id, green)).role, "admin");

  const inBlue = { ...member, organizationId: blue };
  await assert.rejects(act(inBlue, { action: "invite", email: other.email }), OrgAdminAuthorizationError);
  await assert.rejects(act(inBlue, { action: "accept", invitationId: invite.id }), { status: 404 });
  assert.deepEqual((await getTeamsView(inBlue)).sent, []);
  await assert.rejects(act(member, { action: "create", name: "Stale browser" }), { status: 404 });
  await assert.rejects(setOrgMemberRole({
    organizationId: blue, actorUserId: owner.id, targetUserId: owner.id, role: "member",
  }), { code: "last_admin" });

  const target = { actorUserId: owner.id, organizationId: blue, targetUserId: member.id };
  await setOrgMemberRole({ ...target, role: "admin" });
  await act(inBlue, { action: "invite", email: other.email });
  const pending = (await getTeamsView(other)).invitations[0];
  await setOrgMemberDeactivated({ ...target, deactivated: true });
  assert.equal(await sessionMembership(member.id, member.sessionId), null);
  assert.equal(await activeMembership(inBlue), null);
  assert.equal((await sessionMembership(member.id, otherSession)).organizationId, green);
  assert.equal((await prisma.user.findUniqueOrThrow({ where: { id: member.id } })).deactivatedAt, null);
  await assert.rejects(act(other, { action: "accept", invitationId: pending.id }), { status: 404 });
  await assert.rejects(send(), { status: 409 });
  await setOrgMemberDeactivated({ ...target, deactivated: false });
  assert.equal((await activeMembership(inBlue)).role, "admin");
  assert.equal(await sessionMembership(member.id, member.sessionId), null);
  assert.equal(await prisma.orgAdminAudit.count({ where: { organizationId: blue, action: "team.invitation.accepted" } }), 1);
});

test("team creation and switching change only the requesting session", async () => {
  const actor = await person("Owner");
  const original = actor.organizationId;
  const otherSession = await session(actor);
  const { activeId } = await act(actor, { action: "create", name: "Shared design" });
  organizations.add(activeId);
  assert.equal((await sessionMembership(actor.id, actor.sessionId)).organizationId, activeId);
  assert.equal((await sessionMembership(actor.id, otherSession)).organizationId, original);
  const inTeam = { ...actor, organizationId: activeId };
  assert.equal((await activeMembership(inTeam)).role, "admin");
  await act(inTeam, { action: "switch", teamId: original });
  assert.equal((await sessionMembership(actor.id, actor.sessionId)).organizationId, original);
  await prisma.membership.updateMany({ where: { userId: actor.id, organizationId: original }, data: { deactivatedAt: new Date() } });
  assert.equal(await sessionMembership(actor.id, actor.sessionId), null, "no fallback after suspension");
});

test("expired, declined and revoked invitations cannot be claimed", async () => {
  const owner = await person("Team");
  const target = await person("Invitee");
  for (const action of ["expire", "decline", "revoke"]) {
    await act(owner, { action: "invite", email: target.email });
    const [invitation] = (await getTeamsView(target)).invitations;
    const invitationId = invitation.id;
    if (action === "expire") {
      await prisma.teamInvitation.update({
        data: { createdAt: new Date(Date.now() - 2000), expiresAt: new Date(Date.now() - 1000) },
        where: { id: invitationId },
      });
    } else {
      await act(action === "decline" ? target : owner, { action, invitationId });
    }
    await assert.rejects(act(target, { action: "accept", invitationId }), { status: 404 });
  }
});

test("legacy membership review requires verified sign-in and approval of the current role", async () => {
  const owner = await person("Owner");
  const target = await person("Member");
  const organizationId = owner.organizationId;
  const actor = { actorUserId: owner.id, organizationId, targetUserId: target.id };
  const restore = (reviewRole) => setOrgMemberDeactivated({ ...actor, deactivated: false, reviewRole });
  const { id } = await prisma.membership.create({
    data: { organizationId, role: "member", userId: target.id, deactivatedAt: new Date(), requiresReview: true },
  });
  assert.equal(await activeMembership({ id: target.id, organizationId }), null);
  await assert.rejects(act(target, { action: "switch", teamId: organizationId }), { status: 404 });
  await assert.rejects(restore("member"), { code: "verification_required" });
  await prisma.externalIdentity.create({ data: { ...target.externalIdentity, userId: target.id } });
  await assert.rejects(restore(), { code: "review_changed" });
  await setOrgMemberRole({ ...actor, role: "admin" });
  await assert.rejects(restore("member"), { code: "review_changed" });
  await prisma.user.update({ where: { id: target.id }, data: { deactivatedAt: new Date() } });
  await assert.rejects(restore("admin"), { code: "member_not_found" });
  await prisma.user.update({ where: { id: target.id }, data: { deactivatedAt: null } });
  await assert.rejects(
    setOrgMemberDeactivated({ ...actor, actorUserId: target.id, deactivated: false, reviewRole: "admin" }),
    OrgAdminAuthorizationError,
  );
  await restore("admin");
  const membership = await prisma.membership.findUniqueOrThrow({ where: { id } });
  assert.equal(membership.requiresReview, false);
  assert.equal(membership.deactivatedAt, null);
  const audit = await prisma.orgAdminAudit.findFirstOrThrow({
    where: { organizationId, actorUserId: owner.id, targetUserId: target.id, action: "member.reactivated" },
  });
  assert.equal(audit.meta.reviewedLegacyMembership, true);
  assert.equal(audit.meta.role, "admin");
  await setOrgMemberDeactivated({ ...actor, deactivated: true });
  await assert.rejects(restore("admin"), { code: "review_changed" });
  assert.equal(await activeMembership({ id: target.id, organizationId }), null);
});
