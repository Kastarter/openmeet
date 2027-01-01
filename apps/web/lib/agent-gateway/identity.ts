import "server-only";

import { activeMembership } from "@/lib/workspaces/membership";
import type { CurrentUser } from "@/lib/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { agentIdentityRequiredMessage, isAgentEligibleIdentity } from "@/lib/agent-gateway/eligibility";
import { prisma } from "@/lib/prisma";

export async function requireAgentEligibleIdentity(
  user: CurrentUser,
) {
  if (user.sessionScope !== "full") {
    throw new AgentGatewayError(
      "Agent delegation requires a full employee session.",
      403,
      "identity_required",
    );
  }

  const [identities, membership] = await Promise.all([
    prisma.externalIdentity.findMany({
      select: { id: true, provider: true, tid: true },
      where: { userId: user.id },
    }),
    activeMembership(user),
  ]);

  const identity = identities.find((row) => isAgentEligibleIdentity([row]));
  if (!identity) {
    throw new AgentGatewayError(agentIdentityRequiredMessage(), 403, "identity_required");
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
