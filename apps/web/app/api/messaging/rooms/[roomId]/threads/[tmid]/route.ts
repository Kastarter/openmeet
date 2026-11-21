import {
  booleanInput,
  handleMessagingApi,
  integerQuery,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  listMessagingThread,
  sendMessagingThreadReply,
  setMessagingThreadFollow,
} from "@/lib/messaging/service";
import { scheduleAgentTriggers } from "@/lib/agents/after-message";

export const runtime = "nodejs";

interface ThreadRouteContext {
  params: Promise<{ roomId: string; tmid: string }>;
}

export async function GET(request: Request, context: ThreadRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId, tmid } = await context.params;
    const url = new URL(request.url);
    const count = integerQuery(url.searchParams.get("count"), 50, 1, 100);
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const thread = await listMessagingThread(user, roomId, tmid, { count, offset });
    return messagingJson({ data: thread, ok: true });
  });
}

export async function POST(request: Request, context: ThreadRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId, tmid } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const text = stringInput(body, "text", { max: 5_000 });
    const broadcast = body.broadcast == null ? false : booleanInput(body, "broadcast");
    const message = await sendMessagingThreadReply(user, roomId, tmid, text, {
      broadcast,
    });
    scheduleAgentTriggers(request, user, roomId, message);
    return messagingJson({ data: { message }, ok: true }, { status: 201 });
  }, { write: true });
}

export async function PATCH(request: Request, context: ThreadRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId, tmid } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const follow = booleanInput(body, "follow");
    const thread = await setMessagingThreadFollow(user, roomId, tmid, follow);
    return messagingJson({ data: thread, ok: true });
  }, { write: true });
}
