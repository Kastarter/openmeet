import "server-only";

import type {
  AdvisorProvider,
  BrainAdvisorRequest,
  GroundingInput,
  IntegrationScope,
  InvocationControl,
  NotDelivered,
  ProviderCapability,
  ProviderProvenance,
  ProviderSourceReference,
  TranslationProvider,
  TranslationRequest,
} from "./contracts";

const NOOP_PROVIDER_ID = "noop";

interface NoopRequestContext {
  scope: IntegrationScope;
  grounding: readonly GroundingInput[];
  control: InvocationControl;
}

function noDeliveryOutcome(
  capability: ProviderCapability,
  request: NoopRequestContext,
): NotDelivered {
  const provenance: ProviderProvenance = {
    capability,
    providerId: NOOP_PROVIDER_ID,
    sources: request.grounding.map((grounding): ProviderSourceReference => {
      if (grounding.kind === "caption") {
        return {
          sourceKind: grounding.kind,
          sourceId: grounding.captionId,
          ...(grounding.freshness.revision === undefined
            ? {}
            : { revision: grounding.freshness.revision }),
          ...(grounding.freshness.digest === undefined
            ? {}
            : { digest: grounding.freshness.digest }),
          observedAt: grounding.freshness.observedAt,
        };
      }

      return {
        sourceKind: grounding.kind,
        sourceId: grounding.digest,
        revision: grounding.revision,
        digest: grounding.digest,
        observedAt: grounding.freshness.observedAt,
      };
    }),
  };

  // Scope is intentionally accepted with every invocation but is never echoed in
  // provider provenance, which is limited to implementation and source references.
  void request.scope;

  if (request.control.abortSignal?.aborted) {
    return {
      status: "not-delivered",
      reason: "cancelled",
      retryable: false,
      provenance,
    };
  }

  const deadlineAt = request.control.deadlineAt;
  if (
    deadlineAt instanceof Date &&
    Number.isFinite(deadlineAt.getTime()) &&
    deadlineAt.getTime() < Date.now()
  ) {
    return {
      status: "not-delivered",
      reason: "deadline-exceeded",
      retryable: false,
      provenance,
    };
  }

  return {
    status: "not-delivered",
    reason: "not-configured",
    retryable: false,
    provenance,
  };
}

export const noopTranslationProvider: TranslationProvider = Object.freeze({
  id: NOOP_PROVIDER_ID,
  async translate(request: TranslationRequest) {
    return noDeliveryOutcome("translation", {
      scope: request.scope,
      grounding: [request.caption],
      control: request.control,
    });
  },
});

export const noopAdvisorProvider: AdvisorProvider = Object.freeze({
  id: NOOP_PROVIDER_ID,
  async advise(request: BrainAdvisorRequest) {
    return noDeliveryOutcome("advisor", {
      scope: request.scope,
      grounding: request.grounding,
      control: request.control,
    });
  },
});
