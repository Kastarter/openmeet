"use client";

import { AgentChip, CaptionOverlay } from "@openmeet/ui";

import type { LiveCaptionsController } from "@/components/live-captions-card";

const MAX_STAGE_CAPTION_LINES = 2;

const DISPLAY_LABELS = { ar: "Arabic", en: "English", original: "Original" } as const;

/**
 * Caption bar under (or over) the video stage. The Transcript panel keeps the
 * full scrollback and the language settings; both read the same controller.
 */
export function StageCaptionsBar({
  captions,
  variant = "overlay",
}: {
  captions: LiveCaptionsController;
  variant?: "overlay" | "row";
}) {
  if (!captions.active) {
    return null;
  }

  const finals = captions.segments.slice(-MAX_STAGE_CAPTION_LINES).map((segment) => ({
    id: segment.id,
    speaker: segment.speakerName,
    text: captions.textFor(segment),
  }));
  const interim = captions.interim.map((segment) => ({
    id: `interim:${segment.id}`,
    interim: true,
    speaker: segment.speakerName,
    // Interim text is only available in the spoken language.
    text: segment.text,
  }));
  const lines = [...finals, ...interim]
    .filter((line) => line.text.trim().length > 0)
    .slice(-MAX_STAGE_CAPTION_LINES);

  return (
    <div
      className={
        variant === "row"
          ? "pointer-events-none flex w-full justify-center px-4"
          : "pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4"
      }
      data-testid="stage-captions-bar"
    >
      <CaptionOverlay
        lines={lines}
        meta={
          // Say nothing for plain captions; name the language only when it differs.
          captions.displayLanguage !== "original" || captions.listenLanguage ? (
            <>
              {captions.displayLanguage !== "original" ? (
                <span>{DISPLAY_LABELS[captions.displayLanguage]}</span>
              ) : null}
              {captions.displayLanguage !== "original" && captions.listenLanguage ? (
                <span aria-hidden="true">·</span>
              ) : null}
              {captions.listenLanguage ? (
                <span>Hearing {DISPLAY_LABELS[captions.listenLanguage]}</span>
              ) : null}
            </>
          ) : undefined
        }
      />
    </div>
  );
}

/** Small "OpenMeet AI" chip shown on the stage while the meeting agent is in the call. */
export function StageAgentChip({ captions }: { captions: LiveCaptionsController }) {
  if (!captions.agentPresent) return null;
  return (
    <div className="pointer-events-none absolute start-3 top-3" data-testid="meeting-agent-chip">
      <AgentChip active label="OpenMeet AI" title="OpenMeet AI is transcribing this meeting" />
    </div>
  );
}
