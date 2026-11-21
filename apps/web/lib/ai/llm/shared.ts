import type { LlmContentBlock, LlmMessage, LlmResponse } from "./types";

export function contentBlocks(content: LlmMessage["content"]): LlmContentBlock[] {
  return typeof content === "string" ? [{ text: content, type: "text" }] : content;
}

function stringifyInput(input: unknown) {
  try {
    return JSON.stringify(input ?? {});
  } catch {
    return "{}";
  }
}

/**
 * Providers reject tool blocks in a request that declares no tools. A
 * tool-free request (for example the assistant's forced final answer) keeps
 * the earlier tool exchange as plain text so the model still sees it.
 */
export function flattenToolBlocks(messages: LlmMessage[]): LlmMessage[] {
  return messages.map((message) => {
    if (typeof message.content === "string") return message;
    if (!message.content.some((block) => block.type !== "text")) return message;

    const text = message.content
      .map((block) => {
        if (block.type === "text") return block.text;
        if (block.type === "tool_use") {
          return `[tool call ${block.name} ${stringifyInput(block.input)}]`;
        }
        return `[tool result${block.isError ? " (error)" : ""}]\n${block.content}`;
      })
      .filter((value) => value.trim())
      .join("\n\n");

    return { content: text || "(no content)", role: message.role };
  });
}

export function hasToolBlocks(messages: LlmMessage[]) {
  return messages.some(
    (message) =>
      typeof message.content !== "string" &&
      message.content.some((block) => block.type !== "text"),
  );
}

export function responseText(
  response: Pick<LlmResponse, "content">,
  separator = "\n",
) {
  return response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .filter(Boolean)
    .join(separator)
    .trim();
}

/** Copies an SDK HTTP status onto `status` so error classifiers see it. */
export function withHttpStatus(error: unknown) {
  if (error && typeof error === "object") {
    const candidate = error as {
      $metadata?: { httpStatusCode?: number };
      status?: unknown;
    };
    const status = candidate.$metadata?.httpStatusCode;

    if (candidate.status === undefined && typeof status === "number") {
      try {
        candidate.status = status;
      } catch {
        // Frozen error objects keep their original shape.
      }
    }
  }

  return error;
}
