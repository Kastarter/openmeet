import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { addAgentKnowledgeFile } from "@/lib/agents/service";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) {
      throw new MessagingError("Choose a file to upload.", 400, "invalid_arguments");
    }
    return messagingJson({ data: { agent: await addAgentKnowledgeFile(user, agentId, file) }, ok: true }, { status: 201 });
  }, { rateLimit: { limit: 20, scope: "agent-knowledge" } });
}
