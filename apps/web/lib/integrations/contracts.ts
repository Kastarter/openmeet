import "server-only";

/** A server-derived meeting and organization boundary for a provider invocation. */
export interface IntegrationScope {
  meetingId: string;
  organizationId: string;
}

/**
 * A provider-neutral BCP-47-shaped language tag. Capability approval determines
 * which tags a concrete provider can actually accept or produce.
 */
export type LanguageTag = string;

/** The source state a caller observed when it constructed grounding. */
export interface FreshnessMetadata {
  capturedAt: Date;
  observedAt: Date;
  finality: "partial" | "final" | "unknown";
  revision?: number;
  digest?: string;
}

/** One live-caption utterance deliberately selected as provider grounding. */
export interface CaptionGrounding {
  kind: "caption";
  captionId: string;
  text: string;
  speakerId?: string;
  speakerLabel?: string;
  sourceProvider: string;
  sourceLanguage: LanguageTag;
  occurredAt: Date;
  freshness: FreshnessMetadata;
}

/** A normalized text segment optionally carried with a transcript. */
export interface NormalizedTranscriptSegment {
  segmentId: string;
  text: string;
  speakerId?: string;
  speakerLabel?: string;
  occurredAt?: Date;
}

/** A persisted transcript deliberately selected as provider grounding. */
export interface TranscriptGrounding {
  kind: "transcript";
  provider: string;
  revision: number;
  digest: string;
  text: string;
  segments?: readonly NormalizedTranscriptSegment[];
  sourceLanguage: LanguageTag;
  freshness: FreshnessMetadata;
}

export type GroundingInput = CaptionGrounding | TranscriptGrounding;

/** An explicit non-empty grounding collection for advisor calls. */
export type NonEmptyGroundingInputs = readonly [
  GroundingInput,
  ...GroundingInput[],
];

/** Standard future cancellation and deadline controls without a prescribed timeout. */
export interface InvocationControl {
  abortSignal?: AbortSignal;
  deadlineAt?: Date;
}

export type ProviderCapability = "translation" | "advisor";

/** A source-only reference that never repeats caption or transcript text. */
export interface ProviderSourceReference {
  sourceKind: GroundingInput["kind"];
  sourceId: string;
  revision?: number;
  digest?: string;
  observedAt: Date;
}

/** The capability, implementation identity, and bounded source references used. */
export interface ProviderProvenance {
  capability: ProviderCapability;
  providerId: string;
  sources: readonly ProviderSourceReference[];
}

export type NonDeliveryReason =
  | "not-configured"
  | "cancelled"
  | "deadline-exceeded"
  | "policy-blocked"
  | "provider-unavailable";

export interface Delivered<T> {
  status: "delivered";
  value: T;
  provenance: ProviderProvenance;
}

export interface NotDelivered {
  status: "not-delivered";
  reason: NonDeliveryReason;
  retryable: boolean;
  provenance: ProviderProvenance;
}

export type ProviderOutcome<T> = Delivered<T> | NotDelivered;

export interface TranslationRequest {
  scope: IntegrationScope;
  caption: CaptionGrounding;
  targetLanguage: LanguageTag;
  control: InvocationControl;
  /**
   * Earlier text of the same utterance, so clause-by-clause speculative
   * translation can continue naturally across chunk boundaries.
   */
  continuation?: {
    sourceText: string;
    translatedText: string;
  };
}

export interface TranslationResult {
  sourceCaptionId: string;
  targetLanguage: LanguageTag;
  text: string;
}

export interface BrainAdvisorRequest {
  scope: IntegrationScope;
  questionOrTask: string;
  outputLanguage: LanguageTag;
  grounding: NonEmptyGroundingInputs;
  control: InvocationControl;
}

/** A citation may point only at a source included in the advisor request. */
export type AdviceCitation = ProviderSourceReference;

export interface BrainAdvice {
  text: string;
  citations: readonly AdviceCitation[];
}

export interface TranslationProvider {
  readonly id: string;
  translate(request: TranslationRequest): Promise<ProviderOutcome<TranslationResult>>;
}

export interface AdvisorProvider {
  readonly id: string;
  advise(request: BrainAdvisorRequest): Promise<ProviderOutcome<BrainAdvice>>;
}
