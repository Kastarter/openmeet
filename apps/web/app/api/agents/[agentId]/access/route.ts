import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { allowAgentAccess, revokeAgentAccess } from "@/lib/agents/service";

export const runtime = "nodejs";

/** The signed-in person allows (POST) or withdraws (DELETE) an agent's access to their data. */
export async function POST(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: { agent: await allowAgentAccess(user, agentId) }, ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: { agent: await revokeAgentAccess(user, agentId) }, ok: true });
  }, { write: true });
}
