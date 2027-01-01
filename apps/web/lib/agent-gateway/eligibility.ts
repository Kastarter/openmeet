import "server-only";

import { DEFAULT_ORGANIZATION_ID } from "@/lib/workspaces/membership";
import { createHmac } from "node:crypto";
import { getBetterAuthSecret, getEntraConfig, isDevLoginEnabled, isMultiTenant, isEmailOtpEnabled } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";

/**
 * Who may delegate OpenMeet to an MCP client, CLI or external agent.
 *
 * A verified Microsoft sign-in always qualifies, and developer sign-in does
 * where dev login is enabled. Team access-code sign-in proves only that the
 * person knows the shared code, not that they own the email they typed, so it
 * qualifies only when the operator opts in with OPENMEET_AGENTS_ACCESS_CODE=1
 * (the installer sets it, like OPENMEET_MESSAGING_PILOT). Such a person can
 * already act as that account in the browser; delegation gives a client the
 * same reach, under the same scopes, consent, audit log and rate limits.
 *
 * The access-code identity is bound to the code it was proven with (an HMAC
 * of the code, never the code itself). Rotating OPENMEET_ACCESS_CODE, or
 * turning the flag off, stops every token and refresh token minted through
 * it at once, until the person signs in with the new code.
 */
export const ACCESS_CODE_IDENTITY_PROVIDER = "access-code";

export interface AgentIdentityRow {
  provider: string;
  tid: string;
}

function configuredAccessCode() {
  return process.env.OPENMEET_ACCESS_CODE?.trim() || null;
}

export function isAccessCodeDelegationEnabled() {
  return !isMultiTenant() && process.env.OPENMEET_AGENTS_ACCESS_CODE === "1" && Boolean(configuredAccessCode());
}

/** HMAC of the current team access code, or null when none is configured. */
export function currentAccessCodeFingerprint() {
  const code = configuredAccessCode();
  const secret = getBetterAuthSecret();
  if (!code || !secret) return null;
  return createHmac("sha256", secret).update(`openmeet-agent-access-code:${code}`).digest("hex");
}

export function isAgentEligibleIdentity(identities: readonly AgentIdentityRow[]) {
  const accessCodeFingerprint = isAccessCodeDelegationEnabled() ? currentAccessCodeFingerprint() : null;
  return identities.some(
    ({ provider, tid }) =>
      (provider === "microsoft" && (!isMultiTenant() || getEntraConfig()?.tenantId === tid)) ||
      (provider === "email-otp" && isEmailOtpEnabled()) ||
      (provider === "dev" && isDevLoginEnabled()) ||
      (provider === ACCESS_CODE_IDENTITY_PROVIDER && accessCodeFingerprint !== null && tid === accessCodeFingerprint),
  );
}

/**
 * Called after a successful team access-code sign-in with an email. Records
 * (or re-binds to the current code) the access-code identity. It grants
 * nothing by itself: `isAgentEligibleIdentity` decides at use time.
 */
export async function recordAccessCodeIdentity(userId: string) {
  const fingerprint = currentAccessCodeFingerprint();
  if (!fingerprint) return;
  await prisma.externalIdentity.upsert({
    create: { oid: userId, provider: ACCESS_CODE_IDENTITY_PROVIDER, tid: fingerprint, userId },
    update: { tid: fingerprint },
    where: { provider_userId: { provider: ACCESS_CODE_IDENTITY_PROVIDER, userId } },
  });
}

/** The message shown when someone cannot delegate yet. */
export function agentIdentityRequiredMessage() {
  if (isMultiTenant()) return "Sign in with a verified account before connecting an agent.";
  if (isAccessCodeDelegationEnabled()) {
    return "Sign out and sign in again with the team access code (or Microsoft) before connecting an agent. The code may have changed since you last signed in.";
  }
  if (configuredAccessCode()) {
    return "Connecting agents needs a Microsoft sign-in. To let team access-code members connect them, an admin sets OPENMEET_AGENTS_ACCESS_CODE=1.";
  }
  return "Connect a verified OpenMeet Microsoft account before delegating an agent.";
}

/** Re-evaluate the same workspace boundary on every credential path. */
export function isActiveAgentGrant(grant: {
  cloudConsent: boolean;
  agentClient: { createdById: string | null; organizationId: string | null };
  delegatedUser: {
    deactivatedAt: Date | null;
    externalIdentities: AgentIdentityRow[];
    memberships: { organizationId: string }[];
  };
  organizationId: string;
}) {
  const { agentClient, delegatedUser, organizationId } = grant;
  if (grant.cloudConsent !== isMultiTenant()) return false;
  if (!isMultiTenant() && organizationId !== DEFAULT_ORGANIZATION_ID) return false;
  const publicClient = agentClient.createdById === null && agentClient.organizationId === null;
  return (publicClient || agentClient.organizationId === organizationId) &&
    !delegatedUser.deactivatedAt &&
    delegatedUser.memberships.some((membership) => membership.organizationId === organizationId) &&
    isAgentEligibleIdentity(delegatedUser.externalIdentities);
}
