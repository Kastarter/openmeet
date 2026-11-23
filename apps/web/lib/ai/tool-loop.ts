import "server-only";

import type {
  LlmMessage,
  LlmProvider,
  LlmRequest,
  LlmStopReason,
  LlmTool,
  LlmUsage,
} from "./llm";

/**
 * A streaming tool-calling loop over `LlmProvider.stream`. Text deltas are
 * forwarded as they arrive; when the model stops for tools, every call is run
 * (in order) and the results go back as one user turn. The last round has no
 * tools, so the model must answer in text.
 */

export type ToolHandler = {
  definition: LlmTool;
  /** Returns the text the model sees. Throwing reports an error result. */
  run: (input: unknown, context: { signal?: AbortSignal; toolUseId: string }) => Promise<string>;
};

export type ToolLoopOptions = Omit<LlmRequest, "messages" | "tools"> & {
  maxRounds?: number;
  messages: LlmMessage[];
  onText: (text: string) => void | Promise<void>;
  /** A tool call began streaming; long inputs (a whole document) take a while to arrive. */
  onToolStart?: (call: { id: string; name: string }) => void;
  provider: LlmProvider;
  tools: readonly ToolHandler[];
};

const MAX_TOOL_RESULT_CHARS = 24_000;

export async function runToolLoop(options: ToolLoopOptions) {
  const { maxRounds = 6, messages: initial, onText, onToolStart, provider, tools, ...request } = options;
  const byName = new Map(tools.map((tool) => [tool.definition.name, tool]));
  const messages = [...initial];
  let stopReason: LlmStopReason = "other";
  let text = "";
  // Summed over every round, for cost and cache measurement.
  const usage: Required<LlmUsage> = {
    cacheReadInputTokens: 0,
    cacheWriteInputTokens: 0,
    inputTokens: 0,
    outputTokens: 0,
  };

  for (let round = 0; round < maxRounds; round += 1) {
    const lastRound = round === maxRounds - 1 || tools.length === 0;
    const calls: Array<{ id: string; input: unknown; name: string }> = [];
    let roundText = "";

    for await (const event of provider.stream({
      ...request,
      messages,
      ...(lastRound ? {} : { tools: tools.map((tool) => tool.definition) }),
    })) {
      if (event.type === "text" && event.text) {
        // Separate text written before and after a tool round.
        const piece = !roundText && text && !/\s$/.test(text) ? `\n\n${event.text}` : event.text;
        roundText += piece;
        text += piece;
        await onText(piece);
      } else if (event.type === "tool_start") {
        onToolStart?.({ id: event.id, name: event.name });
      } else if (event.type === "tool_use") {
        calls.push({ id: event.id, input: event.input, name: event.name });
      } else if (event.type === "usage") {
        for (const key of Object.keys(usage) as Array<keyof LlmUsage>) usage[key] += event.usage[key] ?? 0;
      } else if (event.type === "stop") {
        stopReason = event.stopReason;
      }
    }

    if (!calls.length || lastRound) break;

    messages.push({
      content: [
        ...(roundText.trim() ? [{ text: roundText, type: "text" as const }] : []),
        ...calls.map((call) => ({ id: call.id, input: call.input, name: call.name, type: "tool_use" as const })),
      ],
      role: "assistant",
    });
    const results = [];
    for (const call of calls) {
      const tool = byName.get(call.name);
      let content: string;
      let isError = false;
      try {
        if (!tool) throw new Error(`Unknown tool ${call.name}.`);
        content = await tool.run(call.input, { signal: request.signal, toolUseId: call.id });
      } catch (error) {
        if (request.signal?.aborted) throw error;
        isError = true;
        content = error instanceof Error ? error.message : "The tool failed.";
      }
      results.push({
        content: content.slice(0, MAX_TOOL_RESULT_CHARS),
        isError,
        toolUseId: call.id,
        type: "tool_result" as const,
      });
    }
    messages.push({ content: results, role: "user" });
  }

  return { stopReason, text, usage };
}
