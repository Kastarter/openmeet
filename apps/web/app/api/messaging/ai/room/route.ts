import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  getAiConversation,
  sendAiConversationMessage,
} from "@/lib/messaging/service";

export const runtime = "nodejs";
export const maxDuration = 90;

function conversationIdParam(request: Request) {
  const value = new URL(request.url).searchParams.get("conversationId")?.trim();
  return value && value.length <= 200 ? value : undefined;
}

export async function GET(request: Request) {
  return handleMessagingApi(async (user) => {
    const room = await getAiConversation(user, conversationIdParam(request));
    return messagingJson({ data: { room }, ok: true });
  });
}

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const result = await sendAiConversationMessage(
      user,
      stringInput(body, "text", { max: 5_000 }),
      stringInput(body, "conversationId", { max: 200, optional: true }) || undefined,
      // Closing the request (Stop in the app) ends the reply where it is.
      request.signal,
    );
    return messagingJson({ data: result, ok: true }, { status: 201 });
  }, {
    rateLimit: { limit: 10, scope: "messaging-ai", windowMs: 60_000 },
    write: true,
  });
}
