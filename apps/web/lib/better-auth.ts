import "server-only";

import { expo } from "@better-auth/expo";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import type { MicrosoftEntraIDProfile } from "better-auth/social-providers";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import {
  assertCloudAuthConfiguration,
  BETTER_AUTH_COOKIE_PREFIX,
  ENTRA_PROVIDER_ID,
  getBetterAuthBaseUrl,
  getBetterAuthSecret,
  getBetterAuthTrustedOrigins,
  getEntraConfig,
  isDevLoginEnabled,
  isEmailOtpEnabled,
  isMultiTenant,
  trustedIpHeader,
  verifiedEntraMailbox,
} from "@/lib/identity-config";
import {
  bindExternalIdentity,
  ensureDefaultMembership,
  ExternalIdentityConflictError,
  getExternalIdentity,
  reconcileExistingUserWithExternalIdentity,
} from "@/lib/identity";
import { prisma } from "@/lib/prisma";
import { workspaceAuthPolicy, workspaceEmailOtp } from "@/lib/workspaces/email-otp";
import { isGuestIdentityEmail } from "@/lib/guest-identity";

interface EntraIdTokenClaims extends JWTPayload {
  email?: string;
  email_verified?: boolean;
  name?: string;
  oid?: string;
  preferred_username?: string;
  tid?: string;
}

assertCloudAuthConfiguration();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const entraConfig = getEntraConfig();
const betterAuthBaseUrl = getBetterAuthBaseUrl();
const betterAuthSecret = getBetterAuthSecret();
const ipHeader = isMultiTenant() ? trustedIpHeader() : null;
const entraJwks = entraConfig
  ? createRemoteJWKSet(
      new URL(
        `https://login.microsoftonline.com/${entraConfig.tenantId}/discovery/v2.0/keys`,
      ),
    )
  : null;

function normalizeClaim(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readEntraIdentity(claims: EntraIdTokenClaims) {
  const tid = normalizeClaim(claims.tid)?.toLowerCase();
  const oid = normalizeClaim(claims.oid)?.toLowerCase();

  if (!tid || !oid || !entraConfig || tid !== entraConfig.tenantId) {
    return null;
  }

  return { oid, provider: ENTRA_PROVIDER_ID, tid } as const;
}

async function verifyEntraIdToken(idToken: string) {
  if (!entraConfig || !entraJwks) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(idToken, entraJwks, {
      algorithms: ["RS256"],
      audience: entraConfig.clientId,
      issuer: `https://login.microsoftonline.com/${entraConfig.tenantId}/v2.0`,
    });
    const claims = payload as EntraIdTokenClaims;

    return readEntraIdentity(claims) ? claims : null;
  } catch {
    return null;
  }
}

function claimedEntraEmail(claims: EntraIdTokenClaims) {
  const candidates = [claims.email, claims.preferred_username];

  for (const candidate of candidates) {
    const email = normalizeClaim(candidate)?.toLowerCase();
    if (email && EMAIL_PATTERN.test(email)) {
      return email;
    }
  }

  return null;
}

async function mapEntraUser(idToken: string) {
  const claims = await verifyEntraIdToken(idToken);
  const identity = claims ? readEntraIdentity(claims) : null;
  if (!claims || !identity) {
    return null;
  }

  const linkedIdentity = await getExternalIdentity(identity);
  const assertedEmail = isMultiTenant()
    ? verifiedEntraMailbox(claims, linkedIdentity?.user.email)
    : claimedEntraEmail(claims);
  if (isMultiTenant() && (!assertedEmail || isGuestIdentityEmail(assertedEmail))) return null;
  const reconciledUser =
    linkedIdentity?.user ??
    (assertedEmail
      ? await reconcileExistingUserWithExternalIdentity({
          ...identity,
          email: assertedEmail,
        })
      : null);
  const email =
    reconciledUser?.email ??
    assertedEmail ??
    `${identity.oid}.${identity.tid}@entra.openmeet.invalid`;
  const name =
    normalizeClaim(claims.name) ??
    reconciledUser?.name ??
    email.slice(0, email.indexOf("@"));

  return {
    // Verified ID-token claims; oid and tid were checked above. Better Auth reads
    // profile.oid from here as the account id.
    data: claims as unknown as MicrosoftEntraIDProfile,
    user: {
      email,
      emailVerified:
        reconciledUser?.emailVerified || claims.email_verified === true,
      name,
    },
  };
}

async function validateMicrosoftAccount(
  account: {
    accountId: string;
    idToken?: string | null;
    providerId: string;
    userId: string;
  },
  persist: boolean,
) {
  if (account.providerId !== ENTRA_PROVIDER_ID) {
    return;
  }

  const claims = account.idToken
    ? await verifyEntraIdToken(account.idToken)
    : null;
  const identity = claims ? readEntraIdentity(claims) : null;
  // Better Auth 1.7 keys Microsoft accounts by the token's oid. Accounts linked
  // before that used "tid:oid". readEntraIdentity already pins tid to our tenant.
  const accountIdMatches =
    identity &&
    (account.accountId === identity.oid ||
      account.accountId === `${identity.tid}:${identity.oid}`);
  if (!identity || !accountIdMatches) {
    throw new Error("The Microsoft identity token is invalid for this tenant.");
  }

  const existingIdentity = await getExternalIdentity(identity);
  if (isMultiTenant() && (!claims || !verifiedEntraMailbox(claims, existingIdentity?.user.email))) {
    throw new Error("Microsoft could not verify the account's email address.");
  }
  if (existingIdentity && existingIdentity.userId !== account.userId) {
    throw new ExternalIdentityConflictError();
  }

  const userProviderIdentity = await prisma.externalIdentity.findFirst({
    where: {
      provider: ENTRA_PROVIDER_ID,
      userId: account.userId,
    },
  });
  if (
    userProviderIdentity &&
    (userProviderIdentity.tid !== identity.tid ||
      userProviderIdentity.oid !== identity.oid)
  ) {
    throw new ExternalIdentityConflictError();
  }

  if (persist) {
    await bindExternalIdentity({ ...identity, userId: account.userId });
  }
}

const socialProviders = entraConfig
  ? {
      microsoft: {
        clientId: entraConfig.clientId,
        clientSecret: entraConfig.clientSecret,
        disableDefaultScope: true,
        disableProfilePhoto: true,
        getUserInfo: async (tokens: { idToken?: string }) =>
          tokens.idToken ? mapEntraUser(tokens.idToken) : null,
        redirectURI: entraConfig.callbackUrl,
        scope: ["openid", "profile", "email", "User.Read"],
        tenantId: entraConfig.tenantId,
      },
    }
  : {};

function workspaceProvider(context?: { path?: string; params?: Record<string, unknown> } | null) {
  if (!isMultiTenant()) return null;
  if (isEmailOtpEnabled() && context?.path === "/sign-in/email-otp") return "email-otp";
  if (entraConfig && context?.path?.startsWith("/callback/") && context.params?.id === ENTRA_PROVIDER_ID) {
    return `microsoft:${entraConfig.tenantId}`;
  }
  return null;
}

export const auth = betterAuth({
  account: {
    accountLinking: {
      trustedProviders: entraConfig ? [ENTRA_PROVIDER_ID] : [],
      updateUserInfoOnLink: true,
    },
  },
  advanced: {
    cookiePrefix: BETTER_AUTH_COOKIE_PREFIX,
    ...(isMultiTenant() ? { ipAddress: { ipAddressHeaders: ipHeader ? [ipHeader] : [] } } : {}),
  },
  appName: "OpenMeet",
  ...(betterAuthBaseUrl ? { baseURL: betterAuthBaseUrl } : {}),
  database: prismaAdapter(prisma, {
    provider: "postgresql",
    transaction: true,
  }),
  databaseHooks: {
    account: {
      create: {
        after: async (account) => {
          await validateMicrosoftAccount(account, true);
        },
        before: async (account) => {
          await validateMicrosoftAccount(account, false);
        },
      },
    },
    session: {
      create: {
        after: async (session, context) => {
          const provider = workspaceProvider(context);
          if (provider === "email-otp") {
            const identity = { provider: "email-otp", userId: session.userId };
            await prisma.externalIdentity.upsert({
              create: { ...identity, oid: session.userId, tid: "openmeet" },
              update: {},
              where: { provider_userId: identity },
            });
          }
          const organizationId = await ensureDefaultMembership(session.userId);
          if (organizationId) {
            await prisma.session.updateMany({
              data: { activeOrganizationId: organizationId, workspaceProvider: provider },
              where: { activeOrganizationId: null, id: session.id, userId: session.userId },
            });
          }
        },
        before: async (session, context) => {
          const user = await prisma.user.findUnique({
            select: { deactivatedAt: true, email: true, emailVerified: true },
            where: { id: session.userId },
          });

          // A missing user or a deactivated account must never receive a new
          // Better Auth session. Returning false makes session creation fail.
          if (!user || user.deactivatedAt || isGuestIdentityEmail(user.email)) return false;
          return !isMultiTenant() || (user.emailVerified && Boolean(workspaceProvider(context)));
        },
      },
    },
  },
  emailAndPassword: {
    disableSignUp: true,
    enabled: isDevLoginEnabled(),
  },
  // expo() lets the mobile app sign in: it maps its `expo-origin` header to
  // Origin. nextCookies() must stay last.
  hooks: isMultiTenant() ? { before: workspaceAuthPolicy } : undefined,
  plugins: [expo(), ...(isEmailOtpEnabled() ? [workspaceEmailOtp] : []), nextCookies()],
  ...(betterAuthSecret ? { secret: betterAuthSecret } : {}),
  socialProviders,
  trustedOrigins: getBetterAuthTrustedOrigins(),
});
