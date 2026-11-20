"use client";

import type { LiveCaptionsController } from "@/components/live-captions-card";

const MAX_STAGE_CAPTION_LINES = 2;

const CAPTION_LANGUAGE_LABELS: Record<string, string> = {
  ar: "Arabic",
  en: "English",
};

function captionLanguageLabel(language: string) {
  return CAPTION_LANGUAGE_LABELS[language] ?? language.toUpperCase();
}

function captionLatencyLabel(status: LiveCaptionsController["status"]) {
  switch (status) {
    case "connecting":
      return "Connecting";
    case "stopping":
      return "Stopping";
    case "error":
      return "Recovering";
    default:
      return "Low latency";
  }
}

/**
 * Centred caption bar under the video stage, using Connect's anatomy: a
 * rounded pill with a muted language/latency line above the caption text.
 *
 * This is additive: the Transcript side-panel tab keeps the full scrollback and
 * the translation controls. Both read the same `LiveCaptionsController`, so the
 * bar never opens a second relay session.
 */
export function StageCaptionsBar({
  captions,
  variant = "overlay",
}: {
  captions: LiveCaptionsController;
  /**
   * `row` is Connect's layout: the caption bar owns its own grid row between the
   * stage and the toolbar instead of floating over the video.
   */
  variant?: "overlay" | "row";
}) {
  if (!captions.active) {
    return null;
  }

  const finalSegments = captions.segments.slice(-MAX_STAGE_CAPTION_LINES);
  const lines = [
    ...finalSegments.map((segment) => ({
      id: segment.id,
      speaker: segment.speaker,
      text: captions.translatedTextByCaptionId[segment.id] ?? segment.text,
    })),
    ...(captions.partialSegment
      ? [
          {
            id: `partial:${captions.partialSegment.id}`,
            speaker: captions.partialSegment.speaker,
            text: captions.partialSegment.text,
          },
        ]
      : []),
  ]
    .filter((line) => line.text.trim().length > 0)
    .slice(-MAX_STAGE_CAPTION_LINES);

  if (lines.length === 0) {
    return null;
  }

  const languageLabel = captionLanguageLabel(
    captions.translatedTextByCaptionId[lines[lines.length - 1].id] !== undefined
      ? captions.translationTargetLanguage
      : captions.translationSourceLanguage,
  );

  return (
    <div
      aria-live="polite"
      className={
        variant === "row"
          ? "pointer-events-none flex w-full justify-center px-4"
          : "pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4"
      }
      data-testid="stage-captions-bar"
      role="status"
    >
      <div className="w-fit max-w-3xl rounded-xl bg-foreground/85 px-4 py-2.5 text-sm text-background shadow-lg backdrop-blur-md">
        <div className="mb-1 flex items-center justify-center gap-2 text-xs text-background/70">
          <span>{languageLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{captionLatencyLabel(captions.status)}</span>
        </div>
        {lines.map((line) => (
          <p className="line-clamp-2 text-center" dir="auto" key={line.id}>
            <span className="font-semibold">{line.speaker}</span>
            <span aria-hidden="true">: </span>
            {line.text}
          </p>
        ))}
      </div>
    </div>
  );
}
