import {
  handleMessagingApi,
  messagingJson,
} from "@/lib/messaging/http";
import { MessagingError } from "@/lib/messaging/errors";
import { archiveAgent, getAgentDetail, updateAgent } from "@/lib/agents/service";

export const runtime = "nodejs";

type Context = { params: Promise<{ agentId: string }> };

export async function GET(_request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    return messagingJson({ data: { agent: await getAgentDetail(user, agentId) }, ok: true });
  });
}

export async function PATCH(request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    // Avatars arrive as data URIs, so this allows a larger body than other messaging calls.
    if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
      throw new MessagingError("Agent requests require application/json.", 415, "unsupported_media_type");
    }
    const text = await request.text();
    if (text.length > 600_000) {
      throw new MessagingError("The avatar image is too large.", 413, "payload_too_large");
    }
    const body = text ? (JSON.parse(text) as unknown) : {};
    return messagingJson({ data: { agent: await updateAgent(user, agentId, body) }, ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    await archiveAgent(user, agentId);
    return messagingJson({ data: { archived: true }, ok: true });
  }, { write: true });
}
