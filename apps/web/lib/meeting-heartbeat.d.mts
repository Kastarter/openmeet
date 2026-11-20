export const MEETING_HEARTBEAT_INTERVAL_MS: number;
export const MEETING_HEARTBEAT_REQUEST_TIMEOUT_MS: number;
export const MEETING_HEARTBEAT_RETRY_BASE_MS: number;
export const MEETING_HEARTBEAT_RETRY_MAX_MS: number;

export function getMeetingHeartbeatDelay(
  consecutiveFailures: number,
  randomValue?: number,
): number;
