import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { resolveAgentOrigin } from "@/lib/agent-gateway/urls";
import { sendAgentTestEvent } from "@/lib/agents/service";

export const runtime = "nodejs";

/** POSTs a signed sample event to the agent's endpoint and reports the answer. */
export async function POST(request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const result = await sendAgentTestEvent(user, agentId, resolveAgentOrigin(request.headers));
    return messagingJson({ data: { result }, ok: true });
  }, { write: true });
}
