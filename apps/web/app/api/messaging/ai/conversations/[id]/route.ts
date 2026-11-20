import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { archiveAiConversation, renameAiConversation } from "@/lib/messaging/service";

export const runtime = "nodejs";

type AiConversationRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: AiConversationRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { id } = await params;
      const body = objectInput(await readMessagingJson(request));
      const conversation = await renameAiConversation(
        user,
        id,
        stringInput(body, "title", { max: 160 }),
      );
      return messagingJson({ data: { conversation }, ok: true });
    },
    { write: true },
  );
}

export async function DELETE(_request: Request, { params }: AiConversationRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { id } = await params;
      const conversation = await archiveAiConversation(user, id);
      return messagingJson({ data: { conversation }, ok: true });
    },
    { write: true },
  );
}
