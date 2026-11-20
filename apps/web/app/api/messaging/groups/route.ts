import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringArrayInput,
  stringInput,
} from "@/lib/messaging/http";
import { createGroupConversation } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const room = await createGroupConversation(user, {
      memberUserIds: stringArrayInput(body, "memberUserIds", { max: 200, maxItems: 20 }),
      name: stringInput(body, "name", { max: 80 }),
    });
    return messagingJson({ data: { room }, ok: true }, { status: 201 });
  }, { write: true });
}
