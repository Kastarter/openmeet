import {
  booleanInput,
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
} from "@/lib/messaging/http";
import { publishAgent } from "@/lib/agents/service";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ agentId: string }> }) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const agent = await publishAgent(user, agentId, booleanInput(body, "published"));
    return messagingJson({ data: { agent }, ok: true });
  }, { write: true });
}
