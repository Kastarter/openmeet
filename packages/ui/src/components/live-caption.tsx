import { Sparkles } from "lucide-react";
import type * as React from "react";

import { cn } from "../lib/utils";

/**
 * Live caption building blocks for calls: the caption overlay shown over or
 * under the video stage, one transcript entry for the scrollback panel, and
 * the small chip that marks an AI participant (it never gets a video tile).
 */

export interface CaptionOverlayLine {
  id: string;
  speaker: string;
  text: string;
  /** Interim text is still being recognized and may change. */
  interim?: boolean;
}

export interface CaptionOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  lines: CaptionOverlayLine[];
  /** Small line above the captions, for example the caption language. */
  meta?: React.ReactNode;
}

/** High-contrast caption pill. Same look in light and dark themes, like broadcast captions. */
export function CaptionOverlay({ className, lines, meta, ...props }: CaptionOverlayProps) {
  if (lines.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className={cn(
        "w-fit max-w-[min(48rem,100%)] rounded-xl bg-neutral-950/85 px-4 py-2.5 text-sm text-white shadow-lg backdrop-blur-md",
        className,
      )}
      data-slot="caption-overlay"
      role="status"
      {...props}
    >
      {meta ? (
        <div className="mb-1 flex items-center justify-center gap-2 text-xs text-white/65">{meta}</div>
      ) : null}
      {lines.map((line) => (
        <p
          className={cn("line-clamp-2 text-center leading-snug", line.interim && "text-white/75")}
          data-interim={line.interim ? "true" : undefined}
          dir="auto"
          key={line.id}
        >
          <span className="font-semibold text-white">{line.speaker}</span>
          <span aria-hidden="true">: </span>
          {line.text}
        </p>
      ))}
    </div>
  );
}

export interface TranscriptEntryProps extends React.HTMLAttributes<HTMLDivElement> {
  speaker: string;
  /** Preformatted time label, for example "14:03". */
  time?: string;
  text: string;
  /** Secondary line, for example the original when showing a translation. */
  secondaryText?: string;
  interim?: boolean;
  /** Short language tag such as "AR" or "EN". */
  languageTag?: string;
}

export function TranscriptEntry({
  className,
  interim,
  languageTag,
  secondaryText,
  speaker,
  text,
  time,
  ...props
}: TranscriptEntryProps) {
  return (
    <div
      className={cn("flex flex-col gap-0.5 rounded-lg px-3 py-2", interim && "opacity-70", className)}
      data-interim={interim ? "true" : undefined}
      data-slot="transcript-entry"
      {...props}
    >
      <div className="flex items-baseline gap-2 text-xs">
        <span className="truncate font-semibold text-foreground">{speaker}</span>
        {time ? <span className="shrink-0 tabular-nums text-muted-foreground">{time}</span> : null}
        {languageTag ? (
          <span className="shrink-0 rounded bg-foreground/6 px-1 text-[0.65rem] font-medium uppercase text-muted-foreground">
            {languageTag}
          </span>
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-foreground" dir="auto">
        {text}
        {interim ? <span aria-hidden="true" className="ms-0.5 inline-block animate-pulse">…</span> : null}
      </p>
      {secondaryText ? (
        <p className="text-xs leading-relaxed text-muted-foreground" dir="auto">
          {secondaryText}
        </p>
      ) : null}
    </div>
  );
}

export interface AgentChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  label: string;
  /** Shows a pulsing dot while the agent is working (for example transcribing). */
  active?: boolean;
}

/** Marks an AI participant in a call instead of a video tile. */
export function AgentChip({ active, className, label, ...props }: AgentChipProps) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full border border-white/15 bg-neutral-950/70 px-2.5 text-xs font-medium text-white backdrop-blur-md",
        className,
      )}
      data-slot="agent-chip"
      {...props}
    >
      <Sparkles aria-hidden="true" className="size-3.5" />
      {label}
      {active ? (
        <span aria-hidden="true" className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
        </span>
      ) : null}
    </span>
  );
}
