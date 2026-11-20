import "server-only";

import type { CurrentUser } from "@/lib/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { isDevLoginEnabled } from "@/lib/identity-config";
import { prisma } from "@/lib/prisma";

export async function requireAgentEligibleIdentity(
  user: Pick<CurrentUser, "id" | "sessionScope">,
) {
  if (user.sessionScope !== "full") {
    throw new AgentGatewayError(
      "Agent delegation requires a full employee session.",
      403,
      "identity_required",
    );
  }

  const allowedProviders = isDevLoginEnabled()
    ? ["microsoft", "dev"]
    : ["microsoft"];
  const [identity, membership] = await Promise.all([
    prisma.externalIdentity.findFirst({
      select: { id: true, provider: true },
      where: { provider: { in: allowedProviders }, userId: user.id },
    }),
    prisma.membership.findFirst({
      orderBy: { createdAt: "asc" },
      select: {
        organization: { select: { id: true, name: true, slug: true } },
        organizationId: true,
        role: true,
      },
      where: { userId: user.id },
    }),
  ]);

  if (!identity) {
    throw new AgentGatewayError(
      "Connect a verified OpenMeet Microsoft account before delegating an agent.",
      403,
      "identity_required",
    );
  }

  if (!membership) {
    throw new AgentGatewayError(
      "Agent delegation requires an active organization membership.",
      403,
      "membership_required",
    );
  }

  return { identity, membership };
}
