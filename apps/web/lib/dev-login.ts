import "server-only";

import { createHmac } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { getBetterAuthSecret } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";

export const DEV_IDENTITY_PROVIDER = "dev";
export const DEV_IDENTITY_TENANT = "openmeet-local";

function devCredentialPassword(email: string) {
  const secret = getBetterAuthSecret();
  if (!secret) {
    throw new Error("A Better Auth secret is required for developer sign-in.");
  }

  return createHmac("sha256", secret)
    .update(`openmeet-dev-login:${email}`)
    .digest("base64url");
}

export async function provisionDevIdentity({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const normalizedEmail = email.trim().toLowerCase();
  const password = devCredentialPassword(normalizedEmail);
  const passwordHash = await hashPassword(password);

  const user = await prisma.$transaction(async (transaction) => {
    const provisionedUser = await transaction.user.upsert({
      create: {
        email: normalizedEmail,
        emailVerified: true,
        name,
      },
      update: {
        emailVerified: true,
        name,
      },
      where: { email: normalizedEmail },
    });
    await transaction.externalIdentity.upsert({
      create: {
        oid: provisionedUser.id,
        provider: DEV_IDENTITY_PROVIDER,
        tid: DEV_IDENTITY_TENANT,
        userId: provisionedUser.id,
      },
      update: {},
      where: {
        provider_tid_oid: {
          oid: provisionedUser.id,
          provider: DEV_IDENTITY_PROVIDER,
          tid: DEV_IDENTITY_TENANT,
        },
      },
    });
    await transaction.account.upsert({
      create: {
        accountId: provisionedUser.id,
        password: passwordHash,
        providerId: "credential",
        userId: provisionedUser.id,
      },
      update: { password: passwordHash },
      where: {
        providerId_accountId: {
          accountId: provisionedUser.id,
          providerId: "credential",
        },
      },
    });

    return provisionedUser;
  });

  return { email: user.email, password };
}
