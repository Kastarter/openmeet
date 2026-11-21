import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { refreshAgentMcpConnection, removeAgentMcpConnection } from "@/lib/agents/service";

export const runtime = "nodejs";
export const maxDuration = 30;

type Context = { params: Promise<{ agentId: string; connectionId: string }> };

/** Re-reads the server's tool list. */
export async function POST(_request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId, connectionId } = await context.params;
    return messagingJson({ data: await refreshAgentMcpConnection(user, agentId, connectionId), ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId, connectionId } = await context.params;
    return messagingJson({ data: { agent: await removeAgentMcpConnection(user, agentId, connectionId) }, ok: true });
  }, { write: true });
}
