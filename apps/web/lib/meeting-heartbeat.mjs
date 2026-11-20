export const MEETING_HEARTBEAT_INTERVAL_MS = 5 * 60 * 1_000;
export const MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS = 10 * 1_000;
export const MEETING_HEARTBEAT_RETRY_BASE_MS = 5 * 1_000;
export const MEETING_HEARTBEAT_RETRY_MAX_MS = 60 * 1_000;

export function getMeetingHeartbeatDelay(
  consecutiveFailures,
  randomValue = Math.random(),
) {
  if (!Number.isFinite(consecutiveFailures) || consecutiveFailures <= 0) {
    return MEETING_HEARTBEAT_INTERVAL_MS;
  }

  const exponent = Math.min(Math.max(Math.trunc(consecutiveFailures) - 1, 0), 10);
  const backoffCeiling = Math.floor(MEETING_HEARTBEAT_RETRY_MAX_MS * 0.8);
  const backoff = Math.min(
    MEETING_HEARTBEAT_RETRY_BASE_MS * 2 ** exponent,
    backoffCeiling,
  );
  const normalizedRandom = Number.isFinite(randomValue)
    ? Math.min(Math.max(randomValue, 0), 1)
    : 0;
  const jitterWindow = Math.min(
    Math.floor(backoff * 0.25),
    MEETING_HEARTBEAT_RETRY_MAX_MS - backoff,
  );

  return Math.min(
    MEETING_HEARTBEAT_RETRY_MAX_MS,
    backoff + Math.floor(jitterWindow * normalizedRandom),
  );
}
