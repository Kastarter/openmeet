/** What a message send returns as `data.agent` when the message asked the meeting agent. */
export type MeetingAgentAskResult =
  | { meetingId: string; replyMessageId: string; runId: string; status: "running" }
  | { message: string; retryAfterSeconds?: number; status: "rate_limited" | "unavailable" };

export type MeetingAgentRunStatus = "complete" | "failed" | "running" | "stopped";

/** `GET|PATCH /api/meetings/[id]/agent-runs/[runId]`. */
export type MeetingAgentRunDto = {
  id: string;
  replyMessageId: string | null;
  status: MeetingAgentRunStatus;
};
