import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { removeAgentKnowledgeFile } from "@/lib/agents/service";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ agentId: string; fileId: string }> },
) {
  return handleMessagingApi(async (user) => {
    const { agentId, fileId } = await context.params;
    return messagingJson({ data: { agent: await removeAgentKnowledgeFile(user, agentId, fileId) }, ok: true });
  }, { write: true });
}
