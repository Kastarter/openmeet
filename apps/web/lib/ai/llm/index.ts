import "server-only";

import { createBedrockLlmProvider } from "./bedrock";
import { createOpenAiCompatibleLlmProvider } from "./openai-compatible";
import { responseText } from "./shared";
import type { LlmProvider, LlmRequest } from "./types";

export { responseText } from "./shared";
export type * from "./types";

/**
 * LLM provider selection. One provider serves every LLM call in the app.
 *
 *   LLM_PROVIDER=bedrock (default)
 *     AWS_REGION, standard AWS credential chain,
 *     BEDROCK_MODEL_ID (quality), BEDROCK_FAST_MODEL_ID (fast, defaults to quality)
 *   LLM_PROVIDER=openai-compatible
 *     LLM_OPENAI_BASE_URL, LLM_OPENAI_API_KEY (optional),
 *     LLM_OPENAI_MODEL (quality), LLM_OPENAI_FAST_MODEL (fast, defaults to quality)
 */

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }
  return undefined;
}

function requiredEnv(key: string) {
  const value = readEnv(key);
  if (!value) throw new Error(`${key} is required for the configured LLM provider.`);
  return value;
}

export function llmProviderName() {
  const requested = readEnv("LLM_PROVIDER")?.toLowerCase();
  if (requested) return requested;
  return readEnv("LLM_OPENAI_BASE_URL") && !readEnv("BEDROCK_MODEL_ID")
    ? "openai-compatible"
    : "bedrock";
}

let cached: { key: string; provider: LlmProvider } | null = null;

export function getLlmProvider(): LlmProvider {
  const name = llmProviderName();
  let provider: LlmProvider;
  let key: string;

  switch (name) {
    case "bedrock": {
      const qualityModelId = requiredEnv("BEDROCK_MODEL_ID");
      const fastModelId = readEnv("BEDROCK_FAST_MODEL_ID") ?? qualityModelId;
      const region = readEnv("AWS_REGION", "AWS_DEFAULT_REGION");
      // The SDK also honors AWS_ENDPOINT_URL_BEDROCK_RUNTIME (VPC endpoints, tests).
      key = [
        "bedrock",
        qualityModelId,
        fastModelId,
        region,
        readEnv("AWS_ENDPOINT_URL_BEDROCK_RUNTIME", "AWS_ENDPOINT_URL"),
      ].join("|");
      if (cached?.key === key) return cached.provider;
      provider = createBedrockLlmProvider({ fastModelId, qualityModelId, region });
      break;
    }
    case "openai-compatible": {
      const baseUrl = requiredEnv("LLM_OPENAI_BASE_URL");
      const model = requiredEnv("LLM_OPENAI_MODEL");
      const fastModel = readEnv("LLM_OPENAI_FAST_MODEL") ?? model;
      const apiKey = readEnv("LLM_OPENAI_API_KEY");
      key = ["openai-compatible", baseUrl, model, fastModel, apiKey ?? ""].join("|");
      if (cached?.key === key) return cached.provider;
      provider = createOpenAiCompatibleLlmProvider({ apiKey, baseUrl, fastModel, model });
      break;
    }
    default:
      throw new Error(`Unsupported LLM_PROVIDER: ${name}.`);
  }

  cached = { key, provider };
  return provider;
}

/** True when the selected provider has the settings it needs. Never throws. */
export function isLlmConfigured() {
  switch (llmProviderName()) {
    case "bedrock":
      return Boolean(readEnv("BEDROCK_MODEL_ID"));
    case "openai-compatible":
      return Boolean(readEnv("LLM_OPENAI_BASE_URL") && readEnv("LLM_OPENAI_MODEL"));
    default:
      return false;
  }
}

/** Single-turn text generation. Returns the joined text blocks, trimmed. */
export async function generateText(
  request: LlmRequest,
  provider: LlmProvider = getLlmProvider(),
) {
  const response = await provider.complete(request);
  return { model: response.model, stopReason: response.stopReason, text: responseText(response) };
}

/**
 * Structured JSON output: generates text, extracts the outermost JSON value
 * and hands it to `parse` (typically a zod schema's `parse`). Parse failures
 * are marked retryable so `generation-retry` treats them as transient.
 */
export async function generateJson<T>(
  request: LlmRequest,
  parse: (value: unknown) => T,
  provider: LlmProvider = getLlmProvider(),
) {
  const { text } = await generateText(request, provider);
  const start = text.search(/[[{]/u);
  const end = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));

  try {
    if (start < 0 || end < start) throw new Error("no JSON value in model output");
    return parse(JSON.parse(text.slice(start, end + 1)));
  } catch (error) {
    throw Object.assign(new Error("LLM returned invalid structured output.", { cause: error }), {
      retryable: true,
    });
  }
}
