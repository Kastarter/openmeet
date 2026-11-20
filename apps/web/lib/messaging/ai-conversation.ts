import "server-only";

import { MessagingError } from "@/lib/messaging/errors";

const MAX_TEXT_LENGTH = 5_000;

export function normalizeMessagingAiConversationText(text: string) {
  const normalized = text.trim();
  if (!normalized || normalized.length > MAX_TEXT_LENGTH) {
    throw new MessagingError(
      `Message text must be between 1 and ${MAX_TEXT_LENGTH} characters.`,
      400,
      "invalid_message",
    );
  }
  return normalized;
}
