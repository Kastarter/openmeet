import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { isMultiTenant, workspaceSessionProviders } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";
import { DEFAULT_ORGANIZATION_ID } from "./database-mode.mjs";

export { DEFAULT_ORGANIZATION_ID };

const selection = {
  organization: { select: { id: true, name: true, slug: true } },
  organizationId: true,
  personalRoomSlug: true,
  role: true,
  userId: true,
} as const;

export type WorkspaceActor = { id: string; organizationId: string };
export type WorkspaceSession = WorkspaceActor & { sessionId: string };

/** Recheck a captured session in one query. A session id alone is never a
 * credential. Call this only with an authenticated request or a signed grant. */
export async function workspaceSessionIsCurrent(
  actor: WorkspaceSession,
  db: Pick<Prisma.TransactionClient, "session"> = prisma,
) {
  if (!actor.id || !actor.organizationId || !actor.sessionId) return false;
  const session = await db.session.findUnique({
    select: { id: true },
    where: {
      activeOrganizationId: actor.organizationId,
      expiresAt: { gt: new Date() },
      id: actor.sessionId,
      userId: actor.id,
      user: {
        deactivatedAt: null,
        emailVerified: true,
        memberships: { some: { deactivatedAt: null, organizationId: actor.organizationId } },
      },
      workspaceProvider: { in: workspaceSessionProviders() },
    },
  });
  return session !== null;
}

/** A resource, agent grant or authenticated session supplies the id. Never guess here. */
export function activeMembership(
  actor: WorkspaceActor,
  db: Pick<Prisma.TransactionClient, "membership"> = prisma,
) {
  if (!actor.id || !actor.organizationId) return Promise.resolve(null);
  return db.membership.findUnique({
    select: selection,
    where: {
      organizationId_userId: { organizationId: actor.organizationId, userId: actor.id },
      deactivatedAt: null,
      user: { deactivatedAt: null },
    },
  });
}

export async function createOrganization(
  tx: Prisma.TransactionClient,
  userId: string,
  name: string,
) {
  const organization = await tx.organization.create({
    data: {
      memberships: { create: { role: "admin", userId } },
      name,
      slug: `team-${randomUUID()}`,
    },
    select: { id: true },
  });
  await tx.orgAdminAudit.create({
    data: {
      action: "team.created",
      actorUserId: userId,
      meta: {},
      organizationId: organization.id,
      targetUserId: userId,
    },
  });
  return organization.id;
}

/** Only sign-in can provision a starter workspace. Concurrent first sign-ins
 * serialize on the account and a suspended member never rejoins a team here. */
export async function provisionInitialWorkspace(userId: string) {
  return prisma.$transaction(async (tx) => {
    const [user] = await tx.$queryRaw<Array<{ email: string; name: string }>>`
      SELECT email, name FROM "User"
      WHERE id = ${userId} AND "deactivatedAt" IS NULL FOR UPDATE
    `;
    if (!user || isGuestIdentityEmail(user.email)) return null;
    const existing = await tx.membership.findFirst({
      orderBy: [{ createdAt: "asc" }, { organizationId: "asc" }],
      select: { organizationId: true },
      where: { deactivatedAt: null, userId },
    });
    if (existing) return existing.organizationId;
    const name = user.name.trim().slice(0, 60);
    return createOrganization(tx, userId, name ? `${name}'s workspace` : "My workspace");
  });
}

/** Never infer a cloud workspace from the first membership on a request.
 * A disabled provider, expired session or suspended team denies access. */
export async function sessionMembership(userId: string, sessionId: string) {
  const cloud = isMultiTenant();
  const session = await prisma.session.findUnique({
    select: { activeOrganizationId: true },
    where: {
      id: sessionId,
      userId,
      expiresAt: { gt: new Date() },
      workspaceProvider: cloud ? { in: workspaceSessionProviders() } : null,
    },
  });
  if (!session) return null;
  const organizationId = session.activeOrganizationId ?? (cloud ? null : DEFAULT_ORGANIZATION_ID);
  if (!organizationId || (!cloud && organizationId !== DEFAULT_ORGANIZATION_ID)) return null;
  return activeMembership({ id: userId, organizationId });
}
