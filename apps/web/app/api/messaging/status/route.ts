import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  getMessagingSelfStatus,
  setMessagingPresenceStatus,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

export async function GET() {
  return handleMessagingApi(async (user) => {
    const result = await getMessagingSelfStatus(user);
    return messagingJson({ data: result, ok: true });
  });
}

export async function PATCH(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const result = await setMessagingPresenceStatus(
      user,
      stringInput(body, "status", { max: 20 }),
      stringInput(body, "statusText", {
        allowEmpty: true,
        max: 120,
        optional: true,
      }) ?? "",
    );
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
