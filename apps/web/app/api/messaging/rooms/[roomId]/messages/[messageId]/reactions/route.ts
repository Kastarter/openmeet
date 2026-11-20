import {
  booleanInput,
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { setMessagingReaction } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface ReactionRouteContext {
  params: Promise<{ messageId: string; roomId: string }>;
}

export async function POST(request: Request, context: ReactionRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const emoji = stringInput(body, "emoji", { max: 66 });
    const react = booleanInput(body, "react");
    const reaction = await setMessagingReaction(user, roomId, messageId, emoji, react);
    return messagingJson({ data: reaction, ok: true });
  }, { write: true });
}
