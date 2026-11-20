import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { createAiConversation, listAiConversations } from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET() {
  return handleMessagingApi(async (user) => {
    const conversations = await listAiConversations(user);
    return messagingJson({ data: { conversations }, ok: true });
  });
}

export async function POST(request: Request) {
  return handleMessagingApi(
    async (user) => {
      const body = objectInput(await readMessagingJson(request));
      const room = await createAiConversation(
        user,
        stringInput(body, "title", { max: 160, optional: true }) || undefined,
      );
      return messagingJson({ data: { room }, ok: true }, { status: 201 });
    },
    {
      // Each thread provisions a Rocket.Chat room, so creation is budgeted more
      // tightly than ordinary writes.
      rateLimit: { limit: 20, scope: "messaging-ai-conversation", windowMs: 60 * 60_000 },
      write: true,
    },
  );
}
