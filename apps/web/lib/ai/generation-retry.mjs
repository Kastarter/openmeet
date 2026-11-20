export const AI_GENERATION_MAX_ATTEMPTS = 3;
export const AI_GENERATION_RETRY_BASE_MS = 30_000;
export const AI_GENERATION_RETRY_MAX_MS = 10 * 60_000;

const TRANSIENT_HTTP_STATUSES = new Set([408, 409, 425, 429]);
const TRANSIENT_ERROR_CODES = new Set([
  "40001",
  "40P01",
  "EAI_AGAIN",
  "ECONNABORTED",
  "ECONNREFUSED",
  "ECONNRESET",
  "EHOSTUNREACH",
  "ENETDOWN",
  "ENETUNREACH",
  "ENOTFOUND",
  "EPIPE",
  "ETIMEDOUT",
  "P2034",
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "P2024",
  "P2028",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_SOCKET",
]);
const TRANSIENT_ERROR_NAMES = new Set([
  "AbortError",
  "APIConnectionError",
  "APIConnectionTimeoutError",
  "InternalServerError",
  "ModelNotReadyException",
  "ModelTimeoutException",
  "RateLimitError",
  "ServiceUnavailableException",
  "ThrottlingException",
  "TimeoutError",
]);
const TRANSIENT_MESSAGE_PATTERN =
  /\b(?:connection (?:closed|failed|lost|refused|reset)|deadline|fetch failed|network|rate.?limit(?:ed|ing)?|service unavailable|socket|temporar(?:y|ily)|throttl|timed?\s*out|timeout)\b|\b(?:EAI_AGAIN|ECONNABORTED|ECONNREFUSED|ECONNRESET|EHOSTUNREACH|ENETDOWN|ENETUNREACH|ENOTFOUND|EPIPE|ETIMEDOUT|P2034|UND_ERR_[A-Z_]+)\b/iu;
const RETRYABLE_VALIDATION_PATTERN =
  /meeting notes enhancement failed validation after retry/iu;

function finiteHttpStatus(error) {
  const candidates = [
    error?.status,
    error?.statusCode,
    error?.$metadata?.httpStatusCode,
    error?.response?.status,
  ];

  for (const candidate of candidates) {
    const status = Number(candidate);

    if (Number.isInteger(status) && status >= 100 && status <= 599) {
      return status;
    }
  }

  return null;
}

function finiteAttempts(value, fallback) {
  const attempts = Number(value);
  return Number.isSafeInteger(attempts) && attempts >= 0 ? attempts : fallback;
}

function classifyOneError(error) {
  if (error && typeof error === "object") {
    const status = finiteHttpStatus(error);

    if (status !== null) {
      if (TRANSIENT_HTTP_STATUSES.has(status) || status >= 500) {
        return "transient";
      }

      if (status >= 400) {
        return "permanent";
      }
    }

    if (error.retryable === true || error.$retryable) {
      return "transient";
    }

    const code = typeof error.code === "string" ? error.code.toUpperCase() : "";
    const name = typeof error.name === "string" ? error.name : "";

    if (TRANSIENT_ERROR_CODES.has(code) || TRANSIENT_ERROR_NAMES.has(name)) {
      return "transient";
    }
  }

  const message =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && typeof error.message === "string"
        ? error.message
        : "";

  if (
    RETRYABLE_VALIDATION_PATTERN.test(message) ||
    TRANSIENT_MESSAGE_PATTERN.test(message)
  ) {
    return "transient";
  }

  return "unknown";
}

export function classifyAiGenerationError(error) {
  const seen = new Set();
  let current = error;

  while (current !== undefined && current !== null && !seen.has(current)) {
    if (current && typeof current === "object") {
      seen.add(current);
    }

    const classification = classifyOneError(current);

    if (classification !== "unknown") {
      return classification;
    }

    current = current && typeof current === "object" ? current.cause : undefined;
  }

  return "permanent";
}

export function shouldRetryAiGenerationError(error) {
  return classifyAiGenerationError(error) === "transient";
}

export function aiGenerationRetryDelayMs(
  attempts,
  {
    baseDelayMs = AI_GENERATION_RETRY_BASE_MS,
    maximumDelayMs = AI_GENERATION_RETRY_MAX_MS,
  } = {},
) {
  const completedAttempts = Math.max(1, finiteAttempts(attempts, 1));
  const base = Math.max(0, Number(baseDelayMs) || 0);
  const maximum = Math.max(base, Number(maximumDelayMs) || 0);
  const exponent = Math.min(30, completedAttempts - 1);

  return Math.min(maximum, base * 2 ** exponent);
}

export function decideAiGenerationDisposition({
  attempts,
  error,
  leaseExpired = false,
  maxAttempts = AI_GENERATION_MAX_ATTEMPTS,
  nowMs = Date.now(),
} = {}) {
  const completedAttempts = finiteAttempts(attempts, 0);
  const attemptLimit = Math.max(1, finiteAttempts(maxAttempts, AI_GENERATION_MAX_ATTEMPTS));
  const classification = leaseExpired ? "transient" : classifyAiGenerationError(error);
  const exhausted = completedAttempts >= attemptLimit;
  const retry = classification === "transient" && !exhausted;

  return {
    classification,
    exhausted,
    nextRunAtMs: retry ? nowMs + aiGenerationRetryDelayMs(completedAttempts) : null,
    retry,
    status: retry ? "queued" : "failed",
  };
}
