"use client";

import { BrandIcon, ChatMessageRow } from "@openmeet/ui";
import { Sparkles, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { MeetingAgentAskResult, MeetingAgentRunDto } from "@/lib/meeting-agent/contracts";
import {
  MEETING_AGENT_DISPLAY_NAME,
  type MeetingAgentSuggestion,
} from "@/lib/meeting-agent/trigger";

/**
 * Composer and timeline pieces for the shared meeting agent, used by the
 * in-call chat and the meeting's channel in Chat: the `@agent` / `/agent`
 * suggestion, and Stop on an answer the viewer asked for while it runs.
 */

type TrackedRun = { meetingId: string; runId: string; stopping: boolean };

const POLL_MS = 2_000;

/** Answers this viewer asked for, keyed by the answer's message id, while they run. */
export function useMeetingAgentRuns() {
  const [runs, setRuns] = useState<Record<string, TrackedRun>>({});
  // A question is on its way and the answer's placeholder is not back yet.
  const [pending, setPending] = useState(false);
  const runsRef = useRef(runs);
  useEffect(() => {
    runsRef.current = runs;
  }, [runs]);

  const forget = useCallback((replyMessageId: string) => {
    setRuns((current) => {
      if (!current[replyMessageId]) return current;
      const next = { ...current };
      delete next[replyMessageId];
      return next;
    });
  }, []);

  /** Call when a message that asks the agent is sent; `track` or `cancel` ends it. */
  const begin = useCallback(() => setPending(true), []);
  const cancel = useCallback(() => setPending(false), []);

  const track = useCallback((agent: MeetingAgentAskResult | undefined) => {
    setPending(false);
    if (agent?.status !== "running") return;
    setRuns((current) => ({
      ...current,
      [agent.replyMessageId]: { meetingId: agent.meetingId, runId: agent.runId, stopping: false },
    }));
  }, []);

  const hasRuns = Object.keys(runs).length > 0;
  useEffect(() => {
    if (!hasRuns) return;
    const interval = window.setInterval(() => {
      for (const [replyMessageId, run] of Object.entries(runsRef.current)) {
        void fetch(
          `/api/meetings/${encodeURIComponent(run.meetingId)}/agent-runs/${encodeURIComponent(run.runId)}`,
          { cache: "no-store" },
        )
          .then(async (response) => {
            if (response.status === 404) return forget(replyMessageId);
            if (!response.ok) return;
            const payload = (await response.json()) as { run?: MeetingAgentRunDto };
            if (payload.run && payload.run.status !== "running") forget(replyMessageId);
          })
          .catch(() => undefined);
      }
    }, POLL_MS);
    return () => window.clearInterval(interval);
  }, [forget, hasRuns]);

  const stop = useCallback(
    async (replyMessageId: string) => {
      const run = runsRef.current[replyMessageId];
      if (!run || run.stopping) return;
      setRuns((current) => ({ ...current, [replyMessageId]: { ...run, stopping: true } }));
      try {
        await fetch(
          `/api/meetings/${encodeURIComponent(run.meetingId)}/agent-runs/${encodeURIComponent(run.runId)}`,
          {
            body: JSON.stringify({ action: "stop" }),
            headers: { "Content-Type": "application/json" },
            method: "PATCH",
          },
        );
      } finally {
        forget(replyMessageId);
      }
    },
    [forget],
  );

  /**
   * True from the moment the question is sent until its answer's message is in
   * `messageIds`, so a working row can stand in for it.
   */
  const awaitingReply = useCallback(
    (messageIds: ReadonlySet<string>) =>
      pending || Object.keys(runs).some((replyMessageId) => !messageIds.has(replyMessageId)),
    [pending, runs],
  );

  return { active: pending || hasRuns, awaitingReply, begin, cancel, runs, stop, track };
}

/** OpenMeet AI's avatar in chat: the brand mark on a soft brand square. */
export function OpenMeetAiAvatar() {
  return (
    <span className="flex size-9 items-center justify-center rounded-lg bg-soft-primary">
      <BrandIcon className="text-primary" icon="mark" size="md" />
    </span>
  );
}

/** Animated dots and what OpenMeet AI is doing ("Working on it…", "Writing Plan.pdf…"). */
export function MeetingAgentStatusLine({ label }: { label: string }) {
  return (
    <span
      className="flex min-w-0 items-center gap-2 text-secondary-foreground"
      data-testid="meeting-agent-status"
    >
      <span aria-hidden="true" className="portal-messaging-typing-dots text-primary">
        <i />
        <i />
        <i />
      </span>
      <span className="min-w-0 truncate" dir="auto">
        {label.replace(/…$/u, "")}…
      </span>
    </span>
  );
}

/**
 * Stands in for OpenMeet AI's answer from the moment the question is sent
 * until its placeholder message arrives, drawn like that message so the swap
 * does not jump.
 */
export function MeetingAgentWorkingRow({ className, time }: { className?: string; time?: string }) {
  return (
    <ChatMessageRow
      aria-label={`${MEETING_AGENT_DISPLAY_NAME} is working`}
      author={MEETING_AGENT_DISPLAY_NAME}
      avatar={<OpenMeetAiAvatar />}
      className={className}
      data-testid="meeting-agent-working"
      role="status"
      time={time}
    >
      <MeetingAgentStatusLine label="Working on it" />
    </ChatMessageRow>
  );
}

/** The inline note for an ask the server refused (rate limit, not set up). */
export function meetingAgentNotice(agent: MeetingAgentAskResult | undefined) {
  return agent && agent.status !== "running" ? agent.message : "";
}

export function MeetingAgentStopButton({
  onStop,
  stopping,
}: {
  onStop: () => void;
  stopping: boolean;
}) {
  return (
    <button
      aria-label="Stop OpenMeet AI's answer"
      // Small like a chat action, with a 44px hit area around it.
      className="relative mt-1 inline-flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-[12px] font-medium text-secondary-foreground outline-none transition-colors after:absolute after:-inset-2 hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      data-testid="meeting-agent-stop"
      disabled={stopping}
      onClick={onStop}
      type="button"
    >
      <Square aria-hidden="true" size={12} />
      {stopping ? "Stopping…" : "Stop"}
    </button>
  );
}

/** One-option listbox above the composer: `@agent` or `/agent`. */
export function MeetingAgentSuggestionMenu({
  onChoose,
  suggestion,
}: {
  onChoose: () => void;
  suggestion: MeetingAgentSuggestion | null;
}) {
  if (!suggestion) return null;
  const command = suggestion.kind === "command";
  return (
    <div
      aria-label={command ? "Commands" : "People"}
      className="portal-messaging-mention-popover"
      data-testid="meeting-agent-suggestion"
      role="listbox"
    >
      <button
        aria-selected="true"
        data-active="true"
        onClick={onChoose}
        onMouseDown={(event) => event.preventDefault()}
        role="option"
        tabIndex={-1}
        type="button"
      >
        <span aria-hidden="true" className="portal-messaging-mention-avatar">
          <Sparkles size={15} />
        </span>
        <span>
          <strong>{command ? "/agent" : MEETING_AGENT_DISPLAY_NAME}</strong>
          <small>
            {command
              ? `Ask ${MEETING_AGENT_DISPLAY_NAME}. Everyone here sees the answer.`
              : "@agent · Everyone here sees the answer"}
          </small>
        </span>
      </button>
    </div>
  );
}
