import "server-only";

import type { TranslationProvider } from "./contracts";
import { getLlmTranslationProvider } from "./llm-translation";

export { getBrainProvider } from "./brain";
export { getLlmTranslationProvider } from "./llm-translation";

/**
 * Live-caption translation goes through the configured LLM provider, or noop
 * when no provider is configured.
 */
export function getTranslationProvider(): TranslationProvider {
  return getLlmTranslationProvider();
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
