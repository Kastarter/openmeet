export interface LiveCaptionSegmentValue {
  digest?: unknown;
  epochId?: unknown;
  id?: unknown;
  sequence?: unknown;
  speaker?: unknown;
  text?: unknown;
  timestamp?: unknown;
  ts?: unknown;
}

export interface NormalizedLiveCaptionSegment {
  id: string;
  speaker: string;
  text: string;
  ts: string;
}

export function normalizeLiveCaptionSegment(
  value: LiveCaptionSegmentValue,
): NormalizedLiveCaptionSegment | null;

export function mergeLiveCaptionSegments(
  currentSegments: LiveCaptionSegmentValue[],
  incomingSegments: LiveCaptionSegmentValue[],
  limit?: number,
): NormalizedLiveCaptionSegment[];

export function liveCaptionReconnectDelay(input: {
  attempt: number;
  baseMs?: number;
  code: number;
  currentGeneration?: number;
  desiredRunning?: boolean;
  intentional?: boolean;
  maximumMs?: number;
  reconnectEnabled?: boolean;
  socketGeneration?: number;
}): number | null;

export function classifyLiveCaptionSocketClose(input: {
  code: number;
  reason?: string;
}): {
  errorText: string;
  status: "access-denied" | "error" | "unavailable";
};
