import { getCurrentUser } from "@/lib/auth";
import {
  refineMessagingDraft,
  summarizeMessagingRoom,
  translateMessagingText,
  type MessagingAiLanguage,
} from "@/lib/messaging/ai";
import { MessagingError } from "@/lib/messaging/errors";
import { objectInput, readMessagingJson, stringInput } from "@/lib/messaging/http";
import {
  getMessagingAiMessage,
  getMessagingAiRoomHistory,
  requireFullMessagingSession,
} from "@/lib/messaging/service";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";

export const runtime = "nodejs";

type MessagingAiRequest =
  | { action: "refine"; outputLanguage: MessagingAiLanguage; text: string }
  | {
      action: "translate";
      messageId: string;
      outputLanguage: MessagingAiLanguage;
      roomId: string;
    }
  | { action: "summarize"; outputLanguage: MessagingAiLanguage; roomId: string };

const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
  Pragma: "no-cache",
} as const;

function aiJson(body: unknown, init: ResponseInit = {}) {
  return Response.json(body, {
    ...init,
    headers: { ...PRIVATE_NO_STORE_HEADERS, ...init.headers },
  });
}

function outputLanguageInput(body: Record<string, unknown>) {
  const outputLanguage = stringInput(body, "outputLanguage", { max: 2 });
  if (outputLanguage !== "ar" && outputLanguage !== "en") {
    throw new MessagingError("outputLanguage must be ar or en.", 400, "invalid_arguments");
  }
  return outputLanguage;
}

function requireOnlyFields(body: Record<string, unknown>, fields: readonly string[]) {
  if (Object.keys(body).some((key) => !fields.includes(key))) {
    throw new MessagingError("Request body contains unsupported fields.", 400, "invalid_arguments");
  }
}

function parseRequest(body: Record<string, unknown>): MessagingAiRequest {
  const action = stringInput(body, "action", { max: 24 });
  const outputLanguage = outputLanguageInput(body);

  switch (action) {
    case "refine":
      requireOnlyFields(body, ["action", "outputLanguage", "text"]);
      return {
        action,
        outputLanguage,
        text: stringInput(body, "text", { max: 5_000 }),
      };
    case "translate":
      requireOnlyFields(body, ["action", "messageId", "outputLanguage", "roomId"]);
      return {
        action,
        messageId: stringInput(body, "messageId", { max: 200 }),
        outputLanguage,
        roomId: stringInput(body, "roomId", { max: 200 }),
      };
    case "summarize":
      requireOnlyFields(body, ["action", "outputLanguage", "roomId"]);
      return {
        action,
        outputLanguage,
        roomId: stringInput(body, "roomId", { max: 200 }),
      };
    default:
      throw new MessagingError("Unknown messaging AI action.", 400, "invalid_arguments");
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return aiJson({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.sessionScope === "invite") {
      return aiJson({ error: "Full portal access is required." }, { status: 403 });
    }

    await requireFullMessagingSession(user);
    const input = parseRequest(objectInput(await readMessagingJson(request)));
    const rateLimit = await consumeRateLimit({
      headers: request.headers,
      limit: 10,
      scope: "messaging-ai",
      userId: user.id,
      windowMs: 60_000,
    });
    if (!rateLimit.allowed) {
      return aiJson(
        {
          error: "rate_limited",
          message: "AI actions are temporarily rate limited. Try again shortly.",
          ok: false,
        },
        { headers: rateLimitResponseHeaders(rateLimit), status: 429 },
      );
    }

    if (input.action === "refine") {
      const result = await refineMessagingDraft(input);
      return aiJson({ data: { action: input.action, text: result.text }, ok: true });
    }
    if (input.action === "translate") {
      const message = await getMessagingAiMessage(user, input.roomId, input.messageId);
      const result = await translateMessagingText({
        outputLanguage: input.outputLanguage,
        text: message.text,
      });
      return aiJson({ data: { action: input.action, text: result.text }, ok: true });
    }

    const history = await getMessagingAiRoomHistory(user, input.roomId);
    const result = await summarizeMessagingRoom({
      history,
      outputLanguage: input.outputLanguage,
    });
    return aiJson({
      data: { action: input.action, range: result.range, text: result.text },
      ok: true,
    });
  } catch (error) {
    if (error instanceof MessagingError) {
      return aiJson(
        { error: error.code, message: error.message, ok: false },
        { status: error.status },
      );
    }
    if (error instanceof SyntaxError) {
      return aiJson(
        { error: "invalid_json", message: "Request body must be valid JSON.", ok: false },
        { status: 400 },
      );
    }

    console.error("Messaging AI action failed", error);
    return aiJson(
      {
        error: "messaging_ai_unavailable",
        message: "The AI action is unavailable right now. Try again.",
        ok: false,
      },
      { status: 503 },
    );
  }
}
