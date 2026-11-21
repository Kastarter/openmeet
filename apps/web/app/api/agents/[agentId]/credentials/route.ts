import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { rotateAgentCredentials } from "@/lib/agents/service";

export const runtime = "nodejs";

/** Issues a new client secret and signing secret. They are shown once. */
export async function POST(_request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: { secrets: await rotateAgentCredentials(user, agentId) }, ok: true });
  }, { write: true });
}
