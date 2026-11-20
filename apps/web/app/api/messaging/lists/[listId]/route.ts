import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { renameMessagingConversationList } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface ConversationListRouteContext {
  params: Promise<{ listId: string }>;
}

export async function PATCH(request: Request, context: ConversationListRouteContext) {
  return handleMessagingApi(async (user) => {
    const { listId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const result = await renameMessagingConversationList(
      user,
      listId,
      stringInput(body, "name", { max: 80 }),
    );
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
