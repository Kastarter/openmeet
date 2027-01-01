import "server-only";

import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { activeMembership } from "@/lib/workspaces/membership";

type MembershipReader = Pick<Prisma.TransactionClient, "membership">;

export class OrgAdminAuthorizationError extends Error {
  readonly code = "org_admin_required";

  constructor() {
    super("Organization administrator access is required.");
    this.name = "OrgAdminAuthorizationError";
  }
}

export async function requireOrgAdmin(
  userId: string,
  organizationId: string,
  database: MembershipReader = prisma,
) {
  if (!userId || !organizationId) {
    throw new OrgAdminAuthorizationError();
  }

  const membership = await database.membership.findUnique({
    select: {
      deactivatedAt: true,
      id: true,
      organizationId: true,
      role: true,
      user: { select: { deactivatedAt: true } },
      userId: true,
    },
    where: {
      organizationId_userId: { organizationId, userId },
    },
  });

  if (
    !membership ||
    membership.role !== "admin" ||
    membership.deactivatedAt ||
    membership.user.deactivatedAt
  ) {
    throw new OrgAdminAuthorizationError();
  }

  return membership;
}

export const getAdminOrganizationForUser = cache(async function (
  userId: string,
  organizationId: string,
) {
  const membership = await activeMembership({ id: userId, organizationId });
  return membership?.role === "admin" ? membership : null;
});
