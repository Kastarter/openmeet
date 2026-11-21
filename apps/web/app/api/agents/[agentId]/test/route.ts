import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { testAgent } from "@/lib/agents/service";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const text = await request.text();
    if (text.length > 200_000) throw new MessagingError("The test chat is too long.", 413, "payload_too_large");
    const result = await testAgent(user, agentId, text ? JSON.parse(text) : {});
    return messagingJson({ data: result, ok: true });
  }, { rateLimit: { limit: 30, scope: "agent-test-api" } });
}
