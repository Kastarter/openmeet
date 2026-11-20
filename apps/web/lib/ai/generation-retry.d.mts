export const AI_GENERATION_MAX_ATTEMPTS: number;
export const AI_GENERATION_RETRY_BASE_MS: number;
export const AI_GENERATION_RETRY_MAX_MS: number;

export type AiGenerationFailureClassification = "permanent" | "transient";

export interface AiGenerationDisposition {
  classification: AiGenerationFailureClassification;
  exhausted: boolean;
  nextRunAtMs: number | null;
  retry: boolean;
  status: "failed" | "queued";
}

export function classifyAiGenerationError(
  error: unknown,
): AiGenerationFailureClassification;

export function shouldRetryAiGenerationError(error: unknown): boolean;

export function aiGenerationRetryDelayMs(
  attempts: number,
  options?: {
    baseDelayMs?: number;
    maximumDelayMs?: number;
  },
): number;

export function decideAiGenerationDisposition(options?: {
  attempts?: number;
  error?: unknown;
  leaseExpired?: boolean;
  maxAttempts?: number;
  nowMs?: number;
}): AiGenerationDisposition;
