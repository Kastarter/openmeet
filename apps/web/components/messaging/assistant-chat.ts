"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { assistantChatPath } from "@/lib/messaging/compose-intent";
import type { MessagingAiConversationDto } from "@/lib/messaging/contracts";

const JSON_HEADERS = {
  Accept: "application/json",
  "Content-Type": "application/json",
} as const;

/**
 * A thread nobody has written in yet is indistinguishable from the one this
 * submit would create, so reuse it. Without this, every stray Home submit
 * mints another `AiConversation` row plus its own Rocket.Chat room, and the
 * chat list fills with empty threads the user never asked for.
 */
async function findEmptyConversation(): Promise<MessagingAiConversationDto | null> {
  const response = await workspaceFetch("/api/messaging/ai/conversations", {
    headers: { Accept: "application/json" },
    method: "GET",
  });
  if (!response.ok) return null;
  const payload = (await response.json().catch(() => null)) as
    | { data?: { conversations?: MessagingAiConversationDto[] } }
    | null;
  const conversations = payload?.data?.conversations;
  if (!Array.isArray(conversations)) return null;
  return (
    conversations
      .filter(
        (conversation) =>
          !conversation.archived &&
          !conversation.lastMessageAt &&
          typeof conversation.roomId === "string" &&
          conversation.roomId.length > 0,
      )
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] ??
    null
  );
}

export async function openAssistantChat(text: string, mode: "draft" | "send") {
  // A failed lookup only costs a new thread. The first exchange names it.
  const existing = await findEmptyConversation().catch(() => null);
  if (existing?.roomId) return assistantChatPath(existing.roomId, text, mode);

  const response = await workspaceFetch("/api/messaging/ai/conversations", {
    body: JSON.stringify({}),
    headers: JSON_HEADERS,
    method: "POST",
  });

  const payload = (await response.json().catch(() => null)) as
    | { data?: { room?: { id?: string } }; error?: string }
    | null;

  if (!response.ok || typeof payload?.data?.room?.id !== "string") {
    throw new Error(
      typeof payload?.error === "string"
        ? payload.error
        : "OpenMeet AI could not start a new chat. Try again.",
    );
  }

  return assistantChatPath(payload.data.room.id, text, mode);
}
