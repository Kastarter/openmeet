import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { openAgentConversation } from "@/lib/agents/service";

export const runtime = "nodejs";

export async function POST(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: await openAgentConversation(user, agentId), ok: true });
  }, { write: true });
}
