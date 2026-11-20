import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  createMessagingConversationList,
  listMessagingConversationLists,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET() {
  return handleMessagingApi(async (user) =>
    messagingJson({ data: await listMessagingConversationLists(user), ok: true }),
  );
}

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const result = await createMessagingConversationList(
      user,
      stringInput(body, "name", { max: 80 }),
    );
    return messagingJson({ data: result, ok: true }, { status: 201 });
  }, { write: true });
}
