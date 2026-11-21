import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { installAgentInRoom, uninstallAgentFromRoom } from "@/lib/agents/service";

export const runtime = "nodejs";

type Context = { params: Promise<{ agentId: string }> };

export async function POST(request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const agent = await installAgentInRoom(user, agentId, stringInput(body, "roomId", { max: 200 }));
    return messagingJson({ data: { agent }, ok: true }, { status: 201 });
  }, { write: true });
}

export async function DELETE(request: Request, context: Context) {
  return handleMessagingApi(async (user) => {
    const { agentId } = await context.params;
    const roomId = new URL(request.url).searchParams.get("roomId")?.trim().slice(0, 200) ?? "";
    const agent = await uninstallAgentFromRoom(user, agentId, roomId);
    return messagingJson({ data: { agent }, ok: true });
  }, { write: true });
}
