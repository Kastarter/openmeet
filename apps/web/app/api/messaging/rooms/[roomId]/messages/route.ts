import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { after } from "next/server";
import {
  listMessagingMessagesAround,
  listMessagingMessages,
  createMessagingMentionNotifications,
  resolveDirectMessagePushRecipients,
  sendMessagingMessage,
} from "@/lib/messaging/service";
import { pushDirectMessageBestEffort } from "@/lib/push/service";
import { displayMentionText } from "@/lib/messaging/system-names";
import { scheduleAgentTriggers } from "@/lib/agents/after-message";
import { checkMeetingAgentAsk, startMeetingAgentRun } from "@/lib/meeting-agent/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const url = new URL(request.url);
    const around = url.searchParams.get("around")?.trim();
    const count = integerQuery(url.searchParams.get("count"), around ? 51 : 50, 1, 100);
    if (around) {
      if (around.length > 200) {
        return messagingJson(
          { error: "invalid_arguments", message: "around must be a valid message ID.", ok: false },
          { status: 400 },
        );
      }
      const window = await listMessagingMessagesAround(user, roomId, around, count);
      return messagingJson({ data: window, ok: true });
    }
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const latest = url.searchParams.get("latest") ?? undefined;
    if (
      latest &&
      (latest.length > 80 || !Number.isFinite(new Date(latest).getTime()))
    ) {
      return messagingJson(
        { error: "invalid_arguments", message: "latest must be an ISO date.", ok: false },
        { status: 400 },
      );
    }
    const page = await listMessagingMessages(user, roomId, { count, latest, offset });
    return messagingJson({ data: page, ok: true });
  });
}

export async function POST(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const text = stringInput(body, "text", { max: 5_000 });
    const threadId = stringInput(body, "threadId", { max: 200, optional: true });
    // "@agent" / "/agent" in a meeting's chat asks the shared meeting agent.
    // Link guests are refused before their message is posted.
    const agentAsk = threadId ? null : await checkMeetingAgentAsk({ roomId, text, user });
    const message = await sendMessagingMessage(user, roomId, text, threadId);
    scheduleAgentTriggers(request, user, roomId, message);
    const agent = agentAsk
      ? await startMeetingAgentRun({ ...agentAsk, prompt: message, request, roomId, user })
      : undefined;
    try {
      await createMessagingMentionNotifications(user, roomId, text, message);
    } catch (error) {
      // The Rocket.Chat write already succeeded. Keep the response successful and
      // let the dedupe key make a later repair safe instead of encouraging a resend.
      console.error("Could not create mention notifications:", error);
    }
    // Phones of the other people in a DM; after the response so sending stays fast.
    after(async () => {
      try {
        const recipientUserIds = await resolveDirectMessagePushRecipients(user, roomId, text);
        if (recipientUserIds.length === 0) return;
        await pushDirectMessageBestEffort({
          organizationId: user.organizationId,
          messageId: message.id,
          recipientUserIds,
          roomId,
          senderName: user.name,
          text: await displayMentionText(user.organizationId, text),
        });
      } catch (error) {
        console.error("Could not push a direct message:", error);
      }
    });
    return messagingJson({ data: { agent, message }, ok: true }, { status: 201 });
  }, { write: true });
}
