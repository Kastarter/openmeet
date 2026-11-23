import "server-only";

import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConverseStreamCommand,
  type ContentBlock,
  type Message,
  type StopReason,
  type Tool,
} from "@aws-sdk/client-bedrock-runtime";

import { contentBlocks, flattenToolBlocks, hasToolBlocks, withHttpStatus } from "./shared";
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

export type BedrockLlmConfig = {
  fastModelId: string;
  qualityModelId: string;
  region?: string;
};

const clients = new Map<string, BedrockRuntimeClient>();

function clientFor(region: string | undefined, sdkRetries: number) {
  const endpoint =
    process.env.AWS_ENDPOINT_URL_BEDROCK_RUNTIME ?? process.env.AWS_ENDPOINT_URL ?? "";
  const key = `${region ?? ""}:${sdkRetries}:${endpoint}`;
  let client = clients.get(key);

  if (!client) {
    // Credentials come from the standard AWS chain (env keys, profile, SSO,
    // container or instance role). maxAttempts counts the first request.
    client = new BedrockRuntimeClient({
      maxAttempts: Math.max(1, sdkRetries + 1),
      ...(region ? { region } : {}),
    });
    clients.set(key, client);
  }

  return client;
}

function toBedrockBlock(block: LlmContentBlock): ContentBlock | null {
  switch (block.type) {
    case "text":
      // Converse rejects blank text blocks.
      return block.text.trim() ? { text: block.text } : null;
    case "tool_use":
      return {
        toolUse: {
          input: (block.input ?? {}) as never,
          name: block.name,
          toolUseId: block.id,
        },
      };
    case "tool_result":
      return {
        toolResult: {
          content: [{ text: block.content || "(empty)" }],
          status: block.isError ? "error" : "success",
          toolUseId: block.toolUseId,
        },
      };
  }
}

function toBedrockMessages(messages: LlmMessage[]): Message[] {
  return messages.map((message) => {
    const content = contentBlocks(message.content)
      .map(toBedrockBlock)
      .filter((block): block is ContentBlock => block !== null);

    return {
      content: [
        ...(content.length ? content : [{ text: "(no content)" }]),
        ...(message.cache ? [{ cachePoint: { type: "default" } } as ContentBlock] : []),
      ],
      role: message.role,
    };
  });
}

function fromBedrockBlocks(blocks: ContentBlock[] | undefined): LlmContentBlock[] {
  const content: LlmContentBlock[] = [];

  for (const block of blocks ?? []) {
    if (typeof block.text === "string") {
      content.push({ text: block.text, type: "text" });
    } else if (block.toolUse) {
      content.push({
        id: block.toolUse.toolUseId ?? "",
        input: block.toolUse.input ?? {},
        name: block.toolUse.name ?? "",
        type: "tool_use",
      });
    }
  }

  return content;
}

function parseToolInput(raw: string): unknown {
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function mapStopReason(reason: StopReason | string | undefined): LlmStopReason {
  switch (reason) {
    case "end_turn":
    case "tool_use":
    case "max_tokens":
    case "stop_sequence":
      return reason;
    case "content_filtered":
    case "guardrail_intervened":
      return "content_filtered";
    default:
      return "other";
  }
}

export function createBedrockLlmProvider(config: BedrockLlmConfig): LlmProvider {
  const modelId = (tier: LlmTier = "quality") =>
    tier === "fast" ? config.fastModelId : config.qualityModelId;

  function commandInput(request: LlmRequest) {
    const tools = request.tools?.length ? request.tools : undefined;
    const messages =
      !tools && hasToolBlocks(request.messages)
        ? flattenToolBlocks(request.messages)
        : request.messages;

    return {
      inferenceConfig: {
        maxTokens: request.maxTokens,
        ...(request.temperature === undefined ? {} : { temperature: request.temperature }),
      },
      messages: toBedrockMessages(messages),
      modelId: modelId(request.tier),
      ...(request.system ? { system: [{ text: request.system }] } : {}),
      ...(tools
        ? {
            toolConfig: {
              tools: tools.map(
                (tool): Tool => ({
                  toolSpec: {
                    description: tool.description,
                    inputSchema: { json: tool.inputSchema as never },
                    name: tool.name,
                  },
                }),
              ),
            },
          }
        : {}),
    };
  }

  return Object.freeze({
    id: "bedrock" as const,
    modelId,
    async complete(request: LlmRequest): Promise<LlmResponse> {
      const input = commandInput(request);

      try {
        const response = await clientFor(config.region, request.sdkRetries ?? 0).send(
          new ConverseCommand(input),
          { abortSignal: request.signal },
        );

        return {
          content: fromBedrockBlocks(response.output?.message?.content),
          model: input.modelId,
          stopReason: mapStopReason(response.stopReason),
          usage: {
            cacheReadInputTokens: response.usage?.cacheReadInputTokens,
            cacheWriteInputTokens: response.usage?.cacheWriteInputTokens,
            inputTokens: response.usage?.inputTokens,
            outputTokens: response.usage?.outputTokens,
          },
        };
      } catch (error) {
        throw withHttpStatus(error);
      }
    },
    async *stream(request: LlmRequest): AsyncIterable<LlmStreamEvent> {
      const input = commandInput(request);
      let response;

      try {
        response = await clientFor(config.region, request.sdkRetries ?? 0).send(
          new ConverseStreamCommand(input),
          { abortSignal: request.signal },
        );
      } catch (error) {
        throw withHttpStatus(error);
      }

      // Tool input streams as JSON fragments between a block's start and stop.
      const toolBlocks = new Map<number, { id: string; input: string; name: string }>();

      try {
        for await (const event of response.stream ?? []) {
          const text = event.contentBlockDelta?.delta?.text;
          const toolStart = event.contentBlockStart?.start?.toolUse;
          const toolDelta = event.contentBlockDelta?.delta?.toolUse;

          if (text) {
            yield { text, type: "text" };
          } else if (toolStart) {
            toolBlocks.set(event.contentBlockStart?.contentBlockIndex ?? 0, {
              id: toolStart.toolUseId ?? "",
              input: "",
              name: toolStart.name ?? "",
            });
            yield { id: toolStart.toolUseId ?? "", name: toolStart.name ?? "", type: "tool_start" };
          } else if (toolDelta) {
            const block = toolBlocks.get(event.contentBlockDelta?.contentBlockIndex ?? 0);
            if (block) block.input += toolDelta.input ?? "";
          } else if (event.contentBlockStop) {
            const index = event.contentBlockStop.contentBlockIndex ?? 0;
            const block = toolBlocks.get(index);
            if (block) {
              toolBlocks.delete(index);
              yield { id: block.id, input: parseToolInput(block.input), name: block.name, type: "tool_use" };
            }
          } else if (event.messageStop) {
            yield { stopReason: mapStopReason(event.messageStop.stopReason), type: "stop" };
          } else if (event.metadata?.usage) {
            const usage = event.metadata.usage;
            yield {
              type: "usage",
              usage: {
                cacheReadInputTokens: usage.cacheReadInputTokens,
                cacheWriteInputTokens: usage.cacheWriteInputTokens,
                inputTokens: usage.inputTokens,
                outputTokens: usage.outputTokens,
              },
            };
          } else {
            const streamError =
              event.internalServerException ??
              event.modelStreamErrorException ??
              event.serviceUnavailableException ??
              event.throttlingException ??
              event.validationException;

            if (streamError) throw streamError;
          }
        }
      } catch (error) {
        throw withHttpStatus(error);
      }
    },
  });
}
