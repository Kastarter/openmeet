import "server-only";

import { shouldRetryAiGenerationError } from "@/lib/ai/generation-retry.mjs";
import type {
  CaptionGrounding,
  ProviderOutcome,
  ProviderProvenance,
  ProviderSourceReference,
  TranslationProvider,
  TranslationRequest,
  TranslationResult,
} from "./contracts";
import { noopTranslationProvider } from "./noop";

const DEFAULT_REQUEST_TIMEOUT_MS = 4_000;
const MAX_REQUEST_TIMEOUT_MS = 120_000;
const DEFAULT_MODEL = "gpt-5.6-luna";

const LANGUAGE_NAMES: Record<string, string> = {
  ar: "Arabic",
  en: "English",
};

interface LunaChatResponse {
  choices?: Array<{ message?: { content?: string | null } }>;
}

function readEnv(...keys: string[]) {
  for (const key of keys) {
    const value = process.env[key]?.trim();

    if (value) {
      return value;
    }
  }

  return undefined;
}

function requestTimeoutMs() {
  const rawValue = process.env.TRANSLATION_OPENAI_TIMEOUT_MS?.trim();

  if (!rawValue) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value < 1 || value > MAX_REQUEST_TIMEOUT_MS) {
    return DEFAULT_REQUEST_TIMEOUT_MS;
  }

  return value;
}

function baseLanguage(value: string) {
  const normalized = value.trim().toLowerCase().split(/[-_]/u)[0];

  return normalized && normalized in LANGUAGE_NAMES ? normalized : null;
}

function sourceReference(caption: CaptionGrounding): ProviderSourceReference {
  return {
    sourceId: caption.captionId,
    sourceKind: caption.kind,
    ...(caption.freshness.revision === undefined
      ? {}
      : { revision: caption.freshness.revision }),
    ...(caption.freshness.digest === undefined
      ? {}
      : { digest: caption.freshness.digest }),
    observedAt: caption.freshness.observedAt,
  };
}

function provenanceFor(request: TranslationRequest): ProviderProvenance {
  return {
    capability: "translation",
    providerId: "luna-translation",
    sources: [sourceReference(request.caption)],
  };
}

function nonDelivery(
  reason: Extract<
    ProviderOutcome<TranslationResult>,
    { status: "not-delivered" }
  >["reason"],
  retryable: boolean,
  provenance: ProviderProvenance,
): ProviderOutcome<TranslationResult> {
  return {
    provenance,
    reason,
    retryable,
    status: "not-delivered",
  };
}

function systemPrompt(sourceName: string, targetName: string) {
  return [
    `You are a professional simultaneous interpreter translating live meeting captions from ${sourceName} to ${targetName}.`,
    "The captions come from real-time speech recognition and may be partial clauses mid-sentence; translate the fragment naturally without completing or padding it.",
    "Tolerate recognition noise and dialectal phrasing (including Gulf and Saudi Arabic) and translate the intended meaning.",
    "Preserve proper names, numbers, dates, URLs, and technical terms exactly.",
    "Match the speaker's register; keep it natural spoken language, not literary prose.",
    `Reply with ONLY the ${targetName} translation of the caption. No quotes, no preamble, no notes, no source text.`,
  ].join("\n");
}

export function getLunaTranslationProvider(): TranslationProvider {
  const apiKey = readEnv("TRANSLATION_OPENAI_API_KEY", "OPENAI_API_KEY");

  if (!apiKey) {
    return noopTranslationProvider;
  }

  const model = readEnv("TRANSLATION_OPENAI_MODEL") ?? DEFAULT_MODEL;
  const baseUrl =
    readEnv("TRANSLATION_OPENAI_BASE_URL")?.replace(/\/+$/u, "") ??
    "https://api.openai.com/v1";

  return Object.freeze({
    id: "luna-translation",
    async translate(
      request: TranslationRequest,
    ): Promise<ProviderOutcome<TranslationResult>> {
      const provenance = provenanceFor(request);
      const sourceLanguage = baseLanguage(request.caption.sourceLanguage);
      const targetLanguage = baseLanguage(request.targetLanguage);

      if (!sourceLanguage || !targetLanguage || sourceLanguage === targetLanguage) {
        return nonDelivery("policy-blocked", false, provenance);
      }

      if (request.control.abortSignal?.aborted) {
        return nonDelivery("cancelled", false, provenance);
      }

      const deadlineMs = request.control.deadlineAt?.getTime();

      if (deadlineMs !== undefined && deadlineMs <= Date.now()) {
        return nonDelivery("deadline-exceeded", false, provenance);
      }

      const timeoutMs =
        deadlineMs === undefined
          ? requestTimeoutMs()
          : Math.max(1, Math.min(requestTimeoutMs(), deadlineMs - Date.now()));
      const controller = new AbortController();
      let callerCancelled = false;
      let timedOut = false;
      const abortFromCaller = () => {
        callerCancelled = true;
        controller.abort(request.control.abortSignal?.reason);
      };
      request.control.abortSignal?.addEventListener("abort", abortFromCaller, {
        once: true,
      });
      const timer = setTimeout(() => {
        timedOut = true;
        controller.abort(new Error("Luna translation request timed out."));
      }, timeoutMs);

      try {
        const userContent = request.continuation
          ? [
              "Earlier in this same utterance you already translated:",
              `SOURCE SO FAR: ${request.continuation.sourceText}`,
              `YOUR TRANSLATION SO FAR: ${request.continuation.translatedText}`,
              "Now translate ONLY the next fragment so it reads as a natural continuation of your translation so far. Do not repeat anything already translated.",
              `NEXT FRAGMENT: ${request.caption.text}`,
            ].join("\n")
          : request.caption.text;
        const response = await fetch(`${baseUrl}/chat/completions`, {
          body: JSON.stringify({
            messages: [
              {
                content: systemPrompt(
                  LANGUAGE_NAMES[sourceLanguage],
                  LANGUAGE_NAMES[targetLanguage],
                ),
                role: "system",
              },
              {
                content: userContent,
                role: "user",
              },
            ],
            model,
            // Default reasoning adds ~300ms TTFT and occasionally spikes to
            // tens of seconds; live captions need the direct path.
            reasoning_effort: "none",
          }),
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Luna translation returned HTTP ${String(response.status)}.`);
        }

        let data: LunaChatResponse;
        try {
          data = (await response.json()) as LunaChatResponse;
        } catch {
          throw new Error("Luna translation returned invalid response JSON.");
        }

        const text = data.choices?.[0]?.message?.content?.trim();

        if (!text) {
          throw new Error("Luna translation returned no text.");
        }

        return {
          provenance,
          status: "delivered",
          value: {
            sourceCaptionId: request.caption.captionId,
            targetLanguage: request.targetLanguage,
            text,
          },
        };
      } catch (error) {
        if (callerCancelled || request.control.abortSignal?.aborted) {
          return nonDelivery("cancelled", false, provenance);
        }

        if (timedOut || (deadlineMs !== undefined && Date.now() >= deadlineMs)) {
          return nonDelivery("deadline-exceeded", true, provenance);
        }

        console.error(
          `Luna caption translation failed: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
        return nonDelivery(
          "provider-unavailable",
          shouldRetryAiGenerationError(error),
          provenance,
        );
      } finally {
        clearTimeout(timer);
        request.control.abortSignal?.removeEventListener(
          "abort",
          abortFromCaller,
        );
      }
    },
  });
}
