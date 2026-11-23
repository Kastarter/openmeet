/**
 * Provider-neutral LLM contract. Every LLM call in the app goes through an
 * `LlmProvider` (see `./index.ts`); call sites never import a vendor SDK.
 *
 * The message model follows the common denominator of Bedrock Converse and
 * OpenAI-compatible chat APIs: a system prompt, alternating user/assistant
 * turns, and tool-use / tool-result content blocks.
 */

/** `quality` for user-facing generation, `fast` for cheap low-latency work. */
export type LlmTier = "fast" | "quality";

export type LlmTextBlock = { text: string; type: "text" };

export type LlmToolUseBlock = {
  id: string;
  input: unknown;
  name: string;
  type: "tool_use";
};

export type LlmToolResultBlock = {
  content: string;
  isError?: boolean;
  toolUseId: string;
  type: "tool_result";
};

export type LlmContentBlock = LlmTextBlock | LlmToolResultBlock | LlmToolUseBlock;

export type LlmMessage = {
  /**
   * Prompt-cache breakpoint: the provider may cache everything up to and
   * including this message (tools, system, earlier messages). Bedrock emits a
   * Converse cachePoint; providers without caching ignore it.
   */
  cache?: boolean;
  content: LlmContentBlock[] | string;
  role: "assistant" | "user";
};

export type LlmTool = {
  description: string;
  /** JSON Schema object describing the tool input. */
  inputSchema: Record<string, unknown>;
  name: string;
};

export type LlmStopReason =
  | "content_filtered"
  | "end_turn"
  | "max_tokens"
  | "other"
  | "stop_sequence"
  | "tool_use";

export type LlmRequest = {
  maxTokens: number;
  messages: LlmMessage[];
  /**
   * Retries performed inside the vendor SDK. Defaults to 0 so that callers
   * own retry policy (notes enhancement, assistant deadlines).
   */
  sdkRetries?: number;
  signal?: AbortSignal;
  system?: string;
  /** Leave unset for Bedrock: current Claude models there reject `temperature`. */
  temperature?: number;
  tier?: LlmTier;
  /** When omitted the model cannot call tools; earlier tool turns are flattened to text. */
  tools?: readonly LlmTool[];
};

export type LlmResponse = {
  content: LlmContentBlock[];
  model: string;
  stopReason: LlmStopReason;
  usage?: LlmUsage;
};

export type LlmUsage = {
  /** Prompt tokens read from the provider's prompt cache. */
  cacheReadInputTokens?: number;
  /** Prompt tokens written to the provider's prompt cache. */
  cacheWriteInputTokens?: number;
  /** Uncached prompt tokens. */
  inputTokens?: number;
  outputTokens?: number;
};

/**
 * Streaming events. With `tools` set, a tool call arrives as one `tool_use`
 * event once its input is complete (providers stream the JSON in pieces).
 */
export type LlmStreamEvent =
  | { text: string; type: "text" }
  | { id: string; input: unknown; name: string; type: "tool_use" }
  /** A tool call has started streaming its input; `tool_use` follows with the input. */
  | { id: string; name: string; type: "tool_start" }
  | { type: "usage"; usage: LlmUsage }
  | { stopReason: LlmStopReason; type: "stop" };

export type LlmProviderId = "bedrock" | "openai-compatible";

export interface LlmProvider {
  readonly id: LlmProviderId;
  modelId(tier?: LlmTier): string;
  complete(request: LlmRequest): Promise<LlmResponse>;
  stream(request: LlmRequest): AsyncIterable<LlmStreamEvent>;
}
