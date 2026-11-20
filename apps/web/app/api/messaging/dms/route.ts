import { MessagingError } from "@/lib/messaging/errors";
import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringArrayInput,
  stringInput,
} from "@/lib/messaging/http";
import {
  createGroupConversation,
  openMessagingDirectMessage,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const targetUserIds = stringArrayInput(body, "targetUserIds", {
      max: 200,
      maxItems: 20,
    });
    const groupName = stringInput(body, "groupName", { max: 80, optional: true });
    if (groupName && targetUserIds.length < 2) {
      throw new MessagingError(
        "groupName requires at least two targetUserIds.",
        400,
        "invalid_arguments",
      );
    }
    const room = groupName
      ? await createGroupConversation(user, {
          memberUserIds: targetUserIds,
          name: groupName,
        })
      : await openMessagingDirectMessage(user, targetUserIds);
    return messagingJson({ data: { room }, ok: true }, { status: 201 });
  }, { write: true });
}
