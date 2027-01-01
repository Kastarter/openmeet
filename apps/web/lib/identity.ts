import "server-only";

import { isDevLoginEnabled, isMultiTenant } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";

import { DEFAULT_ORGANIZATION_ID, provisionInitialWorkspace } from "@/lib/workspaces/membership";
import { isGuestIdentityEmail } from "@/lib/guest-identity";

export { DEFAULT_ORGANIZATION_ID };
export const DEFAULT_ORGANIZATION_SLUG = "openmeet";
export const DEFAULT_ORGANIZATION_NAME = "OpenMeet";

export class ExternalIdentityConflictError extends Error {
  constructor() {
    super("This external identity is already linked to another user.");
    this.name = "ExternalIdentityConflictError";
  }
}

export interface ExternalIdentityKey {
  oid: string;
  provider: string;
  tid: string;
}

export function bootstrapAdminEmails(value = process.env.OPENMEET_ADMIN_EMAILS) {
  return new Set(
    (value ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function shouldBootstrapOrgAdmin(email: string, configured?: string) {
  return bootstrapAdminEmails(configured).has(email.trim().toLowerCase());
}

export function canBootstrapOrgAdmin(
  user: {
    email: string;
    externalIdentities: Array<{ provider: string }>;
  },
  configured?: string,
  allowDevIdentity = isDevLoginEnabled(),
) {
  if (!shouldBootstrapOrgAdmin(user.email, configured)) {
    return false;
  }

  return user.externalIdentities.some(
    ({ provider }) =>
      provider === "microsoft" || (provider === "dev" && allowDevIdentity),
  );
}

function normalizeIdentityKey(key: ExternalIdentityKey) {
  return {
    oid: key.oid.trim().toLowerCase(),
    provider: key.provider.trim().toLowerCase(),
    tid: key.tid.trim().toLowerCase(),
  };
}

export async function ensureDefaultMembership(userId: string) {
  if (isMultiTenant()) return provisionInitialWorkspace(userId);
  const [organization, user] = await Promise.all([
    prisma.organization.upsert({
      create: {
        id: DEFAULT_ORGANIZATION_ID,
        name: DEFAULT_ORGANIZATION_NAME,
        slug: DEFAULT_ORGANIZATION_SLUG,
      },
      update: { name: DEFAULT_ORGANIZATION_NAME },
      where: { id: DEFAULT_ORGANIZATION_ID },
    }),
    prisma.user.findUnique({
      select: {
        email: true,
        externalIdentities: { select: { provider: true } },
      },
      where: { id: userId },
    }),
  ]);
  if (!user || isGuestIdentityEmail(user.email)) return null;
  const bootstrapAdmin = canBootstrapOrgAdmin(user);

  await prisma.membership.upsert({
    create: {
      organizationId: organization.id,
      role: bootstrapAdmin ? "admin" : "member",
      userId,
    },
    // The environment bootstrap is intentionally one-way: matching operators
    // are promoted idempotently, while removing an email never demotes anyone.
    update: bootstrapAdmin ? { role: "admin" } : {},
    where: {
      organizationId_userId: {
        organizationId: organization.id,
        userId,
      },
    },
  });
  return organization.id;
}

export async function getExternalIdentity(key: ExternalIdentityKey) {
  const normalized = normalizeIdentityKey(key);

  return prisma.externalIdentity.findUnique({
    include: { user: true },
    where: { provider_tid_oid: normalized },
  });
}

export async function bindExternalIdentity({
  userId,
  ...key
}: ExternalIdentityKey & { userId: string }) {
  const normalized = normalizeIdentityKey(key);
  const current = await prisma.externalIdentity.findUnique({
    where: { provider_tid_oid: normalized },
  });

  if (current && current.userId !== userId) {
    throw new ExternalIdentityConflictError();
  }

  if (!current) {
    try {
      await prisma.externalIdentity.create({
        data: { ...normalized, userId },
      });
    } catch (error) {
      const racedIdentity = await prisma.externalIdentity.findUnique({
        where: { provider_tid_oid: normalized },
      });

      if (!racedIdentity || racedIdentity.userId !== userId) {
        throw error;
      }
    }
  }

  await ensureDefaultMembership(userId);
}

export async function reconcileExistingUserWithExternalIdentity({
  email,
  ...key
}: ExternalIdentityKey & { email: string }) {
  const linkedIdentity = await getExternalIdentity(key);
  if (linkedIdentity) {
    return linkedIdentity.user;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({
    include: {
      externalIdentities: {
        select: { id: true },
        where: { provider: key.provider.trim().toLowerCase() },
      },
    },
    where: { email: normalizedEmail },
  });

  if (!existingUser || existingUser.externalIdentities.length > 0) {
    return null;
  }

  await bindExternalIdentity({ ...key, userId: existingUser.id });

  // This is the one-time bridge from the old access-code identity record to the
  // verified, tenant-bound external identity. Future resolution uses tid + oid.
  const verifiedUser = await prisma.user.update({
    data: { emailVerified: true },
    where: { id: existingUser.id },
  });

  return verifiedUser;
}
