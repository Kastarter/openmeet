import "server-only";

import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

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
    membership.user.deactivatedAt
  ) {
    throw new OrgAdminAuthorizationError();
  }

  return membership;
}

export const getAdminOrganizationForUser = cache(async function (
  userId: string,
) {
  if (!userId) return null;

  return prisma.membership.findFirst({
    orderBy: { createdAt: "asc" },
    select: {
      organization: {
        select: { id: true, name: true, slug: true },
      },
      organizationId: true,
      role: true,
    },
    where: { role: "admin", userId },
  });
});
