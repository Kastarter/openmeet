import "server-only";

import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { sendPortalNotificationEmail } from "@/lib/email";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { requireOrgAdmin } from "@/lib/org-admin/access";
import { lockOrganization } from "@/lib/org-admin/service";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import type { TeamAction, TeamsView } from "./contracts";
import {
  activeMembership,
  createOrganization,
  workspaceSessionIsCurrent,
  type WorkspaceActor,
  type WorkspaceSession,
} from "./membership";

const id = z.string().min(1).max(128);
const invitation = { invitationId: id };
const envelope = { activeId: id };

export const teamCommand = z.discriminatedUnion("action", [
  z.strictObject({ ...envelope, action: z.literal("switch"), teamId: id }),
  z.strictObject({
    ...envelope,
    action: z.literal("create"),
    name: z.string().trim().min(2).max(80).regex(/^[^\p{Cc}\p{Cf}]+$/u),
  }),
  z.strictObject({
    ...envelope,
    action: z.literal("invite"),
    email: z.string().trim().toLowerCase().max(254).email().refine((email) => !isGuestIdentityEmail(email)),
  }),
  z.strictObject({ ...envelope, ...invitation, action: z.literal("accept") }),
  z.strictObject({ ...envelope, ...invitation, action: z.literal("decline") }),
  z.strictObject({ ...envelope, ...invitation, action: z.literal("revoke") }),
]);

const WEEK = 7 * 24 * 60 * 60_000;

export class TeamError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

function unavailable() {
  return new TeamError(404, "This team or invitation is unavailable.");
}

function pending(now: Date) {
  return { acceptedAt: null, expiresAt: { gt: now }, revokedAt: null };
}

async function verifiedEmail(actor: WorkspaceActor, db: Prisma.TransactionClient) {
  const user = await db.user.findUnique({
    select: { email: true },
    where: { deactivatedAt: null, emailVerified: true, id: actor.id },
  });
  if (!user || isGuestIdentityEmail(user.email)) throw unavailable();
  return user.email.toLowerCase();
}

export async function getTeamsView(actor: WorkspaceActor): Promise<TeamsView> {
  const email = await verifiedEmail(actor, prisma);
  const memberships = await prisma.membership.findMany({
    orderBy: [{ createdAt: "asc" }, { organizationId: "asc" }],
    select: { organization: { select: { id: true, name: true } }, role: true },
    where: { deactivatedAt: null, userId: actor.id },
  });
  const active = memberships.find((m) => m.organization.id === actor.organizationId);
  if (!active) throw unavailable();

  const open = pending(new Date());
  const [received, sent] = await Promise.all([
    prisma.teamInvitation.findMany({
      orderBy: { createdAt: "desc" },
      select: { expiresAt: true, id: true, organization: { select: { name: true } } },
      where: { ...open, email },
    }),
    active.role === "admin"
      ? prisma.teamInvitation.findMany({
          orderBy: { createdAt: "desc" },
          select: { email: true, expiresAt: true, id: true },
          where: { ...open, organizationId: actor.organizationId },
        })
      : [],
  ]);
  return {
    activeId: actor.organizationId,
    invitations: received.map(({ expiresAt, id, organization }) => ({
      expiresAt: expiresAt.toISOString(), id, name: organization.name,
    })),
    sent: sent.map(({ expiresAt, ...rest }) => ({ ...rest, expiresAt: expiresAt.toISOString() })),
    teams: memberships.map(({ organization, role }) => ({ ...organization, role })),
  };
}

async function selectTeam(tx: Prisma.TransactionClient, actor: WorkspaceSession, organizationId: string) {
  if (!await activeMembership({ id: actor.id, organizationId }, tx)) throw unavailable();
  const changed = await tx.session.updateMany({
    data: { activeOrganizationId: organizationId },
    where: {
      activeOrganizationId: actor.organizationId,
      expiresAt: { gt: new Date() },
      id: actor.sessionId,
      userId: actor.id,
    },
  });
  if (changed.count !== 1) throw new TeamError(409, "Your active team changed. Reload and try again.");
  return { activeId: organizationId };
}

async function invite(
  tx: Prisma.TransactionClient,
  actor: WorkspaceSession,
  email: string,
) {
  const { organizationId } = actor;
  await lockOrganization(tx, organizationId);
  await requireOrgAdmin(actor.id, organizationId, tx);
  const now = new Date();
  const member = await tx.membership.findFirst({
    select: { id: true },
    where: { organizationId, user: { email } },
  });
  if (member) throw new TeamError(409, "That person is already on this team. Check the member list.");
  await tx.teamInvitation.updateMany({
    data: { revokedAt: now },
    where: { acceptedAt: null, email, expiresAt: { lte: now }, organizationId, revokedAt: null },
  });
  const existing = await tx.teamInvitation.findFirst({
    select: { id: true },
    where: { ...pending(now), email, organizationId },
  });
  if (existing) throw new TeamError(409, "There is already an invitation for that email.");
  const created = await tx.teamInvitation.create({
    data: { email, expiresAt: new Date(now.getTime() + WEEK), invitedById: actor.id, organizationId },
    select: { id: true, organization: { select: { name: true } } },
  });
  await auditInvitation(tx, actor.id, organizationId, created.id, "invited");
  return created;
}

async function auditInvitation(
  tx: Prisma.TransactionClient,
  actorUserId: string,
  organizationId: string,
  invitationId: string,
  event: "invited" | "accepted" | "declined" | "revoked",
) {
  // No directory lookup is needed to invite someone. They may not have an account yet.
  await tx.orgAdminAudit.create({
    data: {
      action: `team.invitation.${event}`,
      actorUserId,
      meta: { invitationId },
      organizationId,
      targetUserId: actorUserId,
    },
  });
}

async function respond(
  tx: Prisma.TransactionClient,
  actor: WorkspaceSession,
  action: "accept" | "decline" | "revoke",
  invitationId: string,
) {
  const email = await verifiedEmail(actor, tx);
  const filter = action === "revoke" ? { organizationId: actor.organizationId } : { email };
  const row = await tx.teamInvitation.findFirst({
    select: { invitedById: true, organizationId: true },
    where: { id: invitationId, ...filter },
  });
  if (!row) throw unavailable();
  const { organizationId } = row;
  await lockOrganization(tx, organizationId);
  if (action === "revoke") await requireOrgAdmin(actor.id, organizationId, tx);
  const now = new Date();
  const claimed = await tx.teamInvitation.updateMany({
    data: action === "accept" ? { acceptedAt: now } : { revokedAt: now },
    where: { ...pending(now), ...filter, id: invitationId, organizationId },
  });
  if (claimed.count !== 1) throw unavailable();

  if (action !== "accept") {
    await auditInvitation(tx, actor.id, organizationId, invitationId, action === "decline" ? "declined" : "revoked");
    return { activeId: actor.organizationId };
  }
  await requireOrgAdmin(row.invitedById, organizationId, tx);
  // Never reactivate a suspended membership or change a role via an invitation.
  const inserted = await tx.membership.createMany({
    data: { organizationId, role: "member", userId: actor.id },
    skipDuplicates: true,
  });
  if (inserted.count !== 1) throw unavailable();
  await auditInvitation(tx, actor.id, organizationId, invitationId, "accepted");
  return selectTeam(tx, actor, organizationId);
}

export async function runTeamAction(actor: WorkspaceSession, input: TeamAction & { activeId: string }) {
  if (input.activeId !== actor.organizationId) throw new TeamError(409, "Your active team changed. Reload and try again.");
  const heavy = input.action === "invite" || input.action === "create";
  await enforceRateLimit({
    limit: input.action === "create" ? 5 : heavy ? 30 : 60,
    scope: `teams-${input.action}`,
    userId: actor.id,
    windowMs: heavy ? 3_600_000 : 60_000,
  });

  const result = await prisma.$transaction(async (tx) => {
    if (!(await workspaceSessionIsCurrent(actor, tx))) throw unavailable();
    switch (input.action) {
      case "create":
        return selectTeam(tx, actor, await createOrganization(tx, actor.id, input.name));
      case "switch":
        await lockOrganization(tx, input.teamId);
        return selectTeam(tx, actor, input.teamId);
      case "invite":
        return { activeId: actor.organizationId, invitation: await invite(tx, actor, input.email) };
      default:
        return respond(tx, actor, input.action, input.invitationId);
    }
  });
  if ("invitation" in result && input.action === "invite") {
    // An email is a courtesy notification. It contains no sign-in credentials,
    // and delivery failure leaves the verified recipient's invitation usable.
    const delivery = await sendPortalNotificationEmail({
      body: `You have been invited to join ${result.invitation.organization.name}. Sign in with this email address and open Teams to review your invitation within seven days.`,
      href: "/teams",
      messageId: `team-${result.invitation.id}`,
      subject: "You're invited to a team on OpenMeet",
      to: input.email,
    }).catch(() => ({ skipped: true }));
    return { activeId: result.activeId, emailed: !delivery.skipped };
  }
  return { activeId: result.activeId };
}
