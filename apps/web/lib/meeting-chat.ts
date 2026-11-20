export const MAX_MEETING_CHAT_MESSAGES = 16;
export const MAX_MEETING_CHAT_MESSAGE_CHARS = 4_000;

export type MeetingChatHistoryMessage = {
  content: string;
  role: "assistant" | "user";
};

export type MeetingChatHistoryRow = {
  content: string;
  role: "assistant" | "user";
  status: "aborted" | "complete" | "failed" | "streaming";
};

const TRUNCATION_MARKER = "\n[Message truncated.]";

function cleanText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

export function meetingChatThreadScope(meetingId: string, userId: string) {
  return { meetingId, userId };
}

export function clampMeetingChatContent(value: string) {
  const content = cleanText(value);

  if (content.length <= MAX_MEETING_CHAT_MESSAGE_CHARS) {
    return content;
  }

  const availableChars = MAX_MEETING_CHAT_MESSAGE_CHARS - TRUNCATION_MARKER.length;
  return `${content.slice(0, availableChars).trimEnd()}${TRUNCATION_MARKER}`;
}

export function readMeetingChatPrompt(value: unknown) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const directPrompt =
    typeof record.message === "string"
      ? record.message
      : typeof record.content === "string"
        ? record.content
        : null;

  if (directPrompt !== null) {
    return clampMeetingChatContent(directPrompt) || null;
  }

  // Compatibility with the original client payload. Only the last user prompt
  // is accepted; all client-supplied history is deliberately ignored.
  if (!Array.isArray(record.messages)) {
    return null;
  }

  const finalMessage = record.messages.at(-1);

  if (!finalMessage || typeof finalMessage !== "object") {
    return null;
  }

  const finalRecord = finalMessage as Record<string, unknown>;

  if (finalRecord.role !== "user" || typeof finalRecord.content !== "string") {
    return null;
  }

  return clampMeetingChatContent(finalRecord.content) || null;
}

export function assembleMeetingChatHistory(rows: MeetingChatHistoryRow[]) {
  const completedMessages: MeetingChatHistoryMessage[] = [];
  let pendingUser: MeetingChatHistoryMessage | null = null;

  for (const row of rows) {
    const content = clampMeetingChatContent(row.content);

    if (row.role === "user") {
      pendingUser =
        row.status === "complete" && content
          ? { content, role: "user" }
          : null;
      continue;
    }

    if (row.status === "complete" && content && pendingUser) {
      completedMessages.push(pendingUser, { content, role: "assistant" });
      pendingUser = null;
      continue;
    }

    // Failed, aborted, and in-flight answers are not reliable model context.
    pendingUser = null;
  }

  if (pendingUser) {
    completedMessages.push(pendingUser);
  }

  const boundedMessages = completedMessages.slice(-MAX_MEETING_CHAT_MESSAGES);

  if (boundedMessages[0]?.role === "assistant") {
    boundedMessages.shift();
  }

  return boundedMessages;
}

export function isMeetingChatAbort(error: unknown, signal?: AbortSignal) {
  return Boolean(
    signal?.aborted ||
      (error instanceof Error &&
        (error.name === "AbortError" || error.name === "APIUserAbortError")),
  );
}

export function sanitizeMeetingChatError(error: unknown) {
  if (isMeetingChatAbort(error)) {
    return "aborted";
  }

  if (error && typeof error === "object") {
    const status = (error as { status?: unknown }).status;

    if (status === 401 || status === 403) {
      return "provider_auth_error";
    }

    if (status === 429) {
      return "provider_rate_limited";
    }
  }

  return "provider_error";
}
