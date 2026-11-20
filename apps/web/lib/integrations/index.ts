import "server-only";

import { getBedrockTranslationProvider } from "./bedrock-translation";
import type { TranslationProvider } from "./contracts";
import { getLunaTranslationProvider } from "./luna-translation";
import { getTarjamaProvider } from "./tarjama";

export { getBrainProvider } from "./brain";
export { getTarjamaProvider } from "./tarjama";
export { getBedrockTranslationProvider } from "./bedrock-translation";
export { getLunaTranslationProvider } from "./luna-translation";

function withFallback(
  primary: TranslationProvider,
  fallback: TranslationProvider,
): TranslationProvider {
  if (primary.id === "noop") {
    return fallback;
  }

  if (fallback.id === "noop") {
    return primary;
  }

  return Object.freeze({
    id: `${primary.id}+${fallback.id}`,
    async translate(request: Parameters<TranslationProvider["translate"]>[0]) {
      const outcome = await primary.translate(request);

      if (
        outcome.status === "delivered" ||
        outcome.reason === "cancelled" ||
        outcome.reason === "policy-blocked" ||
        request.control.abortSignal?.aborted
      ) {
        return outcome;
      }

      return fallback.translate(request);
    },
  });
}

/**
 * Live-caption translation resolution: Tarjama when configured (or explicitly
 * disabled), otherwise Luna (fast interpreter) with Bedrock as runtime
 * fallback, otherwise noop.
 */
export function getTranslationProvider(): TranslationProvider {
  const tarjama = getTarjamaProvider();

  if (tarjama.id !== "noop") {
    return tarjama;
  }

  return withFallback(
    getLunaTranslationProvider(),
    getBedrockTranslationProvider(),
  );
}
export type {
  AdviceCitation,
  AdvisorProvider,
  BrainAdvice,
  BrainAdvisorRequest,
  CaptionGrounding,
  Delivered,
  FreshnessMetadata,
  GroundingInput,
  IntegrationScope,
  InvocationControl,
  LanguageTag,
  NonDeliveryReason,
  NonEmptyGroundingInputs,
  NormalizedTranscriptSegment,
  NotDelivered,
  ProviderCapability,
  ProviderOutcome,
  ProviderProvenance,
  ProviderSourceReference,
  TranslationProvider,
  TranslationRequest,
  TranslationResult,
  TranscriptGrounding,
} from "./contracts";
