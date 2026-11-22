import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { listAgentDeliveries } from "@/lib/agents/service";

export const runtime = "nodejs";

/** The latest 50 event deliveries to an external agent. Creator only. */
export async function GET(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: { deliveries: await listAgentDeliveries(user, agentId) }, ok: true });
  });
}
