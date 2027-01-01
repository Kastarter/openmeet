import "server-only";

import type { WorkspaceUser } from "@/lib/auth";
import { issueAgentClientId } from "@/lib/agent-gateway/crypto";
import { AgentGatewayError, agentNotFound } from "@/lib/agent-gateway/errors";
import { requireAgentEligibleIdentity } from "@/lib/agent-gateway/identity";
import { normalizeAgentRedirectUris } from "@/lib/agent-gateway/urls";
import { prisma } from "@/lib/prisma";

const MAX_CLIENT_NAME_LENGTH = 120;

function normalizeClientName(value: unknown) {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

  if (!name) {
    throw new AgentGatewayError("Client name is required.");
  }

  if (name.length > MAX_CLIENT_NAME_LENGTH) {
    throw new AgentGatewayError(
      `Client names cannot exceed ${MAX_CLIENT_NAME_LENGTH} characters.`,
    );
  }

  return name;
}

export async function createAgentOAuthClient({
  owner,
  name,
  redirectUris,
}: {
  owner?: Pick<WorkspaceUser, "id" | "organizationId">;
  name: unknown;
  redirectUris: unknown;
}) {
  return prisma.agentOAuthClient.create({
    data: {
      clientId: issueAgentClientId(),
      createdById: owner?.id ?? null,
      organizationId: owner?.organizationId ?? null,
      name: normalizeClientName(name),
      redirectUris: normalizeAgentRedirectUris(redirectUris),
    },
  });
}

export async function createManagedAgentOAuthClient(
  user: WorkspaceUser,
  input: { name: unknown; redirectUris: unknown },
) {
  await requireAgentEligibleIdentity(user);
  return createAgentOAuthClient({ ...input, owner: user });
}

export async function revokeManagedAgentOAuthClient(
  user: WorkspaceUser,
  clientDatabaseId: string,
) {
  await requireAgentEligibleIdentity(user);
  const client = await prisma.agentOAuthClient.findFirst({
    select: { id: true },
    where: { createdById: user.id, id: clientDatabaseId, organizationId: user.organizationId },
  });

  if (!client) {
    throw agentNotFound("OAuth client not found.");
  }

  const revokedAt = new Date();
  await prisma.$transaction(async (transaction) => {
    await transaction.agentOAuthClient.update({
      data: { revokedAt },
      where: { id: client.id },
    });
    await transaction.agentGrant.updateMany({
      data: { revokedAt },
      where: { agentClientId: client.id, revokedAt: null },
    });
    await transaction.agentAccessToken.updateMany({
      data: { revokedAt },
      where: {
        grant: { agentClientId: client.id },
        revokedAt: null,
      },
    });
    await transaction.agentWriteConfirmation.updateMany({
      data: { consumedAt: revokedAt },
      where: {
        consumedAt: null,
        grant: { agentClientId: client.id },
      },
    });
  });
}

export async function revokeAgentGrantForUser(
  user: WorkspaceUser,
  grantId: string,
) {
  await requireAgentEligibleIdentity(user);
  const grant = await prisma.agentGrant.findFirst({
    select: { id: true },
    where: { delegatedUserId: user.id, id: grantId, organizationId: user.organizationId },
  });

  if (!grant) {
    throw agentNotFound("Agent grant not found.");
  }

  const revokedAt = new Date();
  await prisma.$transaction([
    prisma.agentGrant.update({ data: { revokedAt }, where: { id: grant.id } }),
    prisma.agentAccessToken.updateMany({
      data: { revokedAt },
      where: { grantId: grant.id, revokedAt: null },
    }),
    prisma.agentWriteConfirmation.updateMany({
      data: { consumedAt: revokedAt },
      where: { consumedAt: null, grantId: grant.id },
    }),
  ]);
}

export async function getAgentManagementData(user: WorkspaceUser) {
  const eligibility = await requireAgentEligibleIdentity(user);
  const [clients, grants, audits] = await Promise.all([
    prisma.agentOAuthClient.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        clientId: true,
        createdAt: true,
        id: true,
        name: true,
        redirectUris: true,
        revokedAt: true,
      },
      // A personal access token's client has no redirect URIs and no agent;
      // it is listed (and revoked) as an authorized app, not as a client.
      where: {
        createdById: user.id,
        organizationId: user.organizationId,
        NOT: { agent: { is: null }, redirectUris: { isEmpty: true } },
      },
    }),
    prisma.agentGrant.findMany({
      include: {
        agentClient: {
          select: { clientId: true, name: true, revokedAt: true },
        },
        accessTokens: {
          orderBy: { createdAt: "desc" },
          select: { lastUsedAt: true },
          take: 1,
        },
      },
      orderBy: { grantedAt: "desc" },
      where: { delegatedUserId: user.id, organizationId: user.organizationId },
    }),
    prisma.agentAuditLog.findMany({
      include: {
        agentClient: { select: { clientId: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
      where: { delegatedUserId: user.id, organizationId: user.organizationId },
    }),
  ]);

  return {
    audits,
    clients,
    grants,
    organization: eligibility.membership.organization,
  };
}
