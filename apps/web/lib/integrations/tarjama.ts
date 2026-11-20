import "server-only";

import {
  allamAuthorizationHeaderValue,
  createProviderHttpError,
} from "@/lib/ai/provider-http.mjs";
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

const DEFAULT_TARJAMA_REQUEST_TIMEOUT_MS = 15_000;
const MAX_TARJAMA_REQUEST_TIMEOUT_MS = 120_000;
const DISABLED_VALUES = new Set(["0", "false", "no", "off"]);

interface TarjamaConfiguration {
  apiKey: string;
  authScheme?: string;
  baseUrl: string;
  requestTimeoutMs: number;
}

interface TarjamaResponse {
  translatedText?: string;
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

function positiveIntegerEnv(key: string, fallback: number) {
  const rawValue = process.env[key]?.trim();

  if (!rawValue) {
    return fallback;
  }

  const value = Number(rawValue);

  if (
    !Number.isSafeInteger(value) ||
    value < 1 ||
    value > MAX_TARJAMA_REQUEST_TIMEOUT_MS
  ) {
    return fallback;
  }

  return value;
}

function normalizeBaseUrl(value: string) {
  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    url.hash = "";
    url.search = "";
    url.pathname = url.pathname
      .replace(/\/api\/mt\/text\/?$/u, "")
      .replace(/\/+$/u, "");

    return url.toString().replace(/\/$/u, "");
  } catch {
    return null;
  }
}

function isTarjamaDisabled() {
  const enabled = readEnv("TARJAMA_ENABLED");
  return Boolean(enabled && DISABLED_VALUES.has(enabled.toLowerCase()));
}

function readConfiguration(): TarjamaConfiguration | null {
  const apiKey = readEnv("TARJAMA_API_KEY", "TARJAMA_MT_API_KEY");
  const baseUrl = readEnv("TARJAMA_BASE_URL", "TARJAMA_ENDPOINT");

  if (!apiKey || !baseUrl) {
    return null;
  }

  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);

  if (!normalizedBaseUrl) {
    return null;
  }

  return {
    apiKey,
    authScheme: readEnv("TARJAMA_AUTH_SCHEME"),
    baseUrl: normalizedBaseUrl,
    requestTimeoutMs: positiveIntegerEnv(
      "TARJAMA_REQUEST_TIMEOUT_MS",
      DEFAULT_TARJAMA_REQUEST_TIMEOUT_MS,
    ),
  };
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

function provenanceFor(
  request: TranslationRequest,
  providerId = "tarjama",
): ProviderProvenance {
  return {
    capability: "translation",
    providerId,
    sources: [sourceReference(request.caption)],
  };
}

function nonDelivery<T>(
  reason: Extract<
    ProviderOutcome<T>,
    { status: "not-delivered" }
  >["reason"],
  retryable: boolean,
  provenance: ProviderProvenance,
): ProviderOutcome<T> {
  return {
    provenance,
    reason,
    retryable,
    status: "not-delivered",
  };
}

function tarjamaLanguage(value: string) {
  const normalized = value.trim().toLowerCase().split(/[-_]/u)[0];

  return normalized === "ar" || normalized === "en" ? normalized : null;
}

function translationModel(request: TranslationRequest) {
  const sourceLanguage = tarjamaLanguage(request.caption.sourceLanguage);
  const targetLanguage = tarjamaLanguage(request.targetLanguage);

  if (!sourceLanguage || !targetLanguage || sourceLanguage === targetLanguage) {
    return null;
  }

  return `${sourceLanguage}-${targetLanguage}`;
}

const disabledTarjamaProvider: TranslationProvider = Object.freeze({
  id: "tarjama-disabled",
  async translate(request: TranslationRequest) {
    return nonDelivery<TranslationResult>(
      "policy-blocked",
      false,
      provenanceFor(request, "tarjama-disabled"),
    );
  },
});

function createTarjamaProvider(
  configuration: TarjamaConfiguration,
): TranslationProvider {
  return Object.freeze({
    id: "tarjama",
    async translate(
      request: TranslationRequest,
    ): Promise<ProviderOutcome<TranslationResult>> {
      const provenance = provenanceFor(request);
      const model = translationModel(request);

      if (!model) {
        return nonDelivery<TranslationResult>("policy-blocked", false, provenance);
      }

      if (request.control.abortSignal?.aborted) {
        return nonDelivery<TranslationResult>("cancelled", false, provenance);
      }

      const deadlineMs = request.control.deadlineAt?.getTime();
      if (deadlineMs !== undefined && deadlineMs <= Date.now()) {
        return nonDelivery<TranslationResult>("deadline-exceeded", false, provenance);
      }

      const timeoutMs =
        deadlineMs === undefined
          ? configuration.requestTimeoutMs
          : Math.max(
              1,
              Math.min(
                configuration.requestTimeoutMs,
                deadlineMs - Date.now(),
              ),
            );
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
        controller.abort(new Error("Tarjama translation request timed out."));
      }, timeoutMs);

      try {
        const response = await fetch(
          configuration.baseUrl + "/api/mt/text/",
          {
            body: JSON.stringify({
              sourceText: request.caption.text,
              translationModel: model,
            }),
            cache: "no-store",
            headers: {
              Authorization: allamAuthorizationHeaderValue({
                apiKey: configuration.apiKey,
                authScheme: configuration.authScheme,
                baseUrl: configuration.baseUrl,
              }),
              "Content-Type": "application/json",
            },
            method: "POST",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw createProviderHttpError("Tarjama", response);
        }

        let data: TarjamaResponse;
        try {
          data = (await response.json()) as TarjamaResponse;
        } catch {
          throw new Error("Tarjama returned invalid response JSON.");
        }

        const text = data.translatedText?.trim();
        if (!text) {
          throw new Error("Tarjama returned no translated text.");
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
          return nonDelivery<TranslationResult>("cancelled", false, provenance);
        }

        if (
          timedOut ||
          (deadlineMs !== undefined && Date.now() >= deadlineMs)
        ) {
          return nonDelivery<TranslationResult>("deadline-exceeded", false, provenance);
        }

        return nonDelivery<TranslationResult>(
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

export function getTarjamaProvider(): TranslationProvider {
  if (isTarjamaDisabled()) {
    return disabledTarjamaProvider;
  }

  const configuration = readConfiguration();

  return configuration
    ? createTarjamaProvider(configuration)
    : noopTranslationProvider;
}
