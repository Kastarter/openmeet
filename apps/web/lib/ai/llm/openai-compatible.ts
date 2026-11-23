import "server-only";

import { createProviderHttpError } from "@/lib/ai/provider-http.mjs";

import { contentBlocks, flattenToolBlocks, hasToolBlocks } from "./shared";
import type {
  LlmContentBlock,
  LlmMessage,
  LlmProvider,
  LlmRequest,
  LlmResponse,
  LlmStopReason,
  LlmStreamEvent,
  LlmTier,
} from "./types";

export type OpenAiCompatibleLlmConfig = {
  apiKey?: string;
  baseUrl: string;
  fastModel: string;
  model: string;
};

const PROVIDER_LABEL = "OpenAI-compatible LLM";

type ChatMessage =
  | { content: string; role: "system" | "user" }
  | {
      content: string | null;
      role: "assistant";
      tool_calls?: Array<{
        function: { arguments: string; name: string };
        id: string;
        type: "function";
      }>;
    }
  | { content: string; role: "tool"; tool_call_id: string };

type ChatCompletion = {
  choices?: Array<{
    finish_reason?: string | null;
    message?: {
      content?: string | null;
      tool_calls?: Array<{
        function?: { arguments?: string; name?: string };
        id?: string;
      }>;
    };
  }>;
  usage?: { completion_tokens?: number; prompt_tokens?: number };
};

type ChatCompletionChunk = {
  choices?: Array<{
    delta?: {
      content?: string | null;
      tool_calls?: Array<{
        function?: { arguments?: string; name?: string };
        id?: string;
        index?: number;
      }>;
    };
    finish_reason?: string | null;
  }>;
};

function toChatMessages(system: string | undefined, messages: LlmMessage[]): ChatMessage[] {
  const result: ChatMessage[] = system ? [{ content: system, role: "system" }] : [];

  for (const message of messages) {
    const blocks = contentBlocks(message.content);
    const text = blocks
      .map((block) => (block.type === "text" ? block.text : ""))
      .filter(Boolean)
      .join("\n");

    if (message.role === "assistant") {
      const toolCalls = blocks.flatMap((block) =>
        block.type === "tool_use"
          ? [
              {
                function: { arguments: JSON.stringify(block.input ?? {}), name: block.name },
                id: block.id,
                type: "function" as const,
              },
            ]
          : [],
      );
      result.push({
        content: text || null,
        role: "assistant",
        ...(toolCalls.length ? { tool_calls: toolCalls } : {}),
      });
      continue;
    }

    for (const block of blocks) {
      if (block.type === "tool_result") {
        result.push({ content: block.content, role: "tool", tool_call_id: block.toolUseId });
      }
    }
    if (text) result.push({ content: text, role: "user" });
  }

  return result;
}

function parseArguments(value: string | undefined): unknown {
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

function mapFinishReason(reason: string | null | undefined): LlmStopReason {
  switch (reason) {
    case "stop":
      return "end_turn";
    case "tool_calls":
    case "function_call":
      return "tool_use";
    case "length":
      return "max_tokens";
    case "content_filter":
      return "content_filtered";
    default:
      return "other";
  }
}

export function createOpenAiCompatibleLlmProvider(
  config: OpenAiCompatibleLlmConfig,
): LlmProvider {
  const baseUrl = config.baseUrl.replace(/\/chat\/completions\/?$/u, "").replace(/\/+$/u, "");
  const modelId = (tier: LlmTier = "quality") =>
    tier === "fast" ? config.fastModel : config.model;

  function body(request: LlmRequest, stream: boolean) {
    const tools = request.tools?.length ? request.tools : undefined;
    const messages =
      !tools && hasToolBlocks(request.messages)
        ? flattenToolBlocks(request.messages)
        : request.messages;

    return JSON.stringify({
      max_tokens: request.maxTokens,
      messages: toChatMessages(request.system, messages),
      model: modelId(request.tier),
      stream,
      ...(request.temperature === undefined ? {} : { temperature: request.temperature }),
      ...(tools
        ? {
            tools: tools.map((tool) => ({
              function: {
                description: tool.description,
                name: tool.name,
                parameters: tool.inputSchema,
              },
              type: "function",
            })),
          }
        : {}),
    });
  }

  async function post(request: LlmRequest, stream: boolean) {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      body: body(request, stream),
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
      },
      method: "POST",
      signal: request.signal,
    });

    if (!response.ok) {
      throw createProviderHttpError(PROVIDER_LABEL, response);
    }

    return response;
  }

  return Object.freeze({
    id: "openai-compatible" as const,
    modelId,
    async complete(request: LlmRequest): Promise<LlmResponse> {
      const response = await post(request, false);
      let data: ChatCompletion;
      try {
        data = (await response.json()) as ChatCompletion;
      } catch (error) {
        throw Object.assign(
          new Error(`${PROVIDER_LABEL} returned invalid response JSON.`, { cause: error }),
          { retryable: true },
        );
      }

      const choice = data.choices?.[0];
      const content: LlmContentBlock[] = [];
      if (choice?.message?.content) {
        content.push({ text: choice.message.content, type: "text" });
      }
      for (const call of choice?.message?.tool_calls ?? []) {
        content.push({
          id: call.id ?? "",
          input: parseArguments(call.function?.arguments),
          name: call.function?.name ?? "",
          type: "tool_use",
        });
      }

      return {
        content,
        model: modelId(request.tier),
        stopReason: mapFinishReason(choice?.finish_reason),
        usage: {
          inputTokens: data.usage?.prompt_tokens,
          outputTokens: data.usage?.completion_tokens,
        },
      };
    },
    async *stream(request: LlmRequest): AsyncIterable<LlmStreamEvent> {
      const response = await post(request, true);
      if (!response.body) throw new Error(`${PROVIDER_LABEL} returned no stream body.`);

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      const toolCalls = new Map<number, { arguments: string; id: string; name: string }>();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += value;
          const lines = buffer.split(/\r?\n/u);
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") return;

            let chunk: ChatCompletionChunk;
            try {
              chunk = JSON.parse(payload) as ChatCompletionChunk;
            } catch {
              continue;
            }
            const choice = chunk.choices?.[0];
            if (choice?.delta?.content) yield { text: choice.delta.content, type: "text" };
            for (const call of choice?.delta?.tool_calls ?? []) {
              const index = call.index ?? 0;
              const pending = toolCalls.get(index) ?? { arguments: "", id: "", name: "" };
              const isNew = !toolCalls.has(index);
              if (call.id) pending.id = call.id;
              if (call.function?.name) pending.name += call.function.name;
              if (isNew && pending.id && pending.name) yield { id: pending.id, name: pending.name, type: "tool_start" };
              if (call.function?.arguments) pending.arguments += call.function.arguments;
              toolCalls.set(index, pending);
            }
            if (choice?.finish_reason) {
              for (const call of [...toolCalls.entries()].sort(([a], [b]) => a - b).map(([, value]) => value)) {
                yield { id: call.id, input: parseArguments(call.arguments), name: call.name, type: "tool_use" };
              }
              toolCalls.clear();
              yield { stopReason: mapFinishReason(choice.finish_reason), type: "stop" };
            }
          }
        }
      } finally {
        reader.releaseLock();
      }
    },
  });
}
