import {
  handleMessagingApi,
  messagingJson,
} from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { createAgent, listAgentBots, listAgentDirectory } from "@/lib/agents/service";

export const runtime = "nodejs";

export async function GET() {
  return handleMessagingApi(async (user) => {
    const [agents, bots] = await Promise.all([listAgentDirectory(user), listAgentBots(user)]);
    return messagingJson({ data: { agents, bots }, ok: true });
  });
}

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const text = await request.text();
    if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
      throw new MessagingError("Agent requests require application/json.", 415, "unsupported_media_type");
    }
    if (text.length > 600_000) {
      throw new MessagingError("The avatar image is too large.", 413, "payload_too_large");
    }
    const result = await createAgent(user, text ? JSON.parse(text) : {});
    return messagingJson({ data: result, ok: true }, { status: 201 });
  }, { write: true });
}
