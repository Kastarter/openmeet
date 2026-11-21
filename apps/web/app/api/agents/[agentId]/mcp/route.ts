import { handleMessagingApi, messagingJson, readMessagingJson } from "@/lib/messaging/http";
import { addAgentMcpConnection } from "@/lib/agents/service";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const result = await addAgentMcpConnection(user, agentId, await readMessagingJson(request));
    return messagingJson({ data: result, ok: true }, { status: 201 });
  }, { write: true });
}
