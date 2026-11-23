"use client";

import { cn, toast, Tooltip } from "@openmeet/ui";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { useEffect, useRef } from "react";

import { useDictation } from "@/components/voice/dictation";
import { COMPOSER_ICON_BUTTON_CLASS } from "@/components/voice/voice-mode-button";

const COPY = {
  ar: {
    cancel: "إلغاء الإملاء",
    start: "إملاء",
    startHint: "تحدّث ليُكتب كلامك في المربع",
    stop: "إيقاف الإملاء وتحويله إلى نص",
    transcribing: "جارٍ التحويل إلى نص…",
  },
  en: {
    cancel: "Cancel dictation",
    start: "Dictate",
    startHint: "Speak and your words are typed into the box",
    stop: "Stop and transcribe",
    transcribing: "Transcribing…",
  },
} as const;

const BARS = [0.5, 0.85, 1, 0.75, 0.55];

/** Five tiny bars driven from the mic level on animation frames (no re-renders). */
function LiveBars({ readLevel }: { readLevel: () => number }) {
  const bars = useRef<Array<HTMLSpanElement | null>>([]);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let smoothed = 0;
    const tick = (time: number) => {
      const level = readLevel();
      smoothed = level > smoothed ? smoothed + (level - smoothed) * 0.5 : smoothed * 0.85;
      bars.current.forEach((bar, index) => {
        if (!bar) return;
        const wobble = reduced ? 1 : 0.8 + 0.2 * Math.sin(time / 120 + index * 1.9);
        bar.style.transform = `scaleY(${Math.max(0.18, Math.min(1, smoothed * BARS[index] * wobble))})`;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [readLevel]);
  return (
    <span aria-hidden className="flex h-3.5 items-center gap-[3px]">
      {BARS.map((_, index) => (
        <span
          className="block h-3.5 w-[3px] origin-center scale-y-[0.18] rounded-full bg-foreground/70 transition-transform duration-75"
          key={index}
          ref={(node) => {
            bars.current[index] = node;
          }}
        />
      ))}
    </span>
  );
}

/**
 * Mic button for any composer. While recording it becomes a small pill with
 * live bars and a stop square; stopping transcribes on the server and hands
 * the text to `onTranscript` for editing. It never sends anything itself.
 */
export function DictationButton({
  appearance = "prompt",
  disabled = false,
  isArabic = false,
  onTranscript,
}: {
  appearance?: "composer" | "prompt";
  disabled?: boolean;
  isArabic?: boolean;
  onTranscript: (text: string) => void;
}) {
  const copy = COPY[isArabic ? "ar" : "en"];
  const dictation = useDictation({ language: "codeswitch", onTranscript });
  const { cancel, clearError, error, phase } = dictation;

  useEffect(() => {
    if (!error) return;
    toast(error, { duration: 4000 });
    clearError();
  }, [clearError, error]);

  // Escape cancels while listening.
  useEffect(() => {
    if (phase !== "recording") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancel();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cancel, phase]);

  if (phase === "recording" || phase === "transcribing") {
    const transcribing = phase === "transcribing";
    const seconds = dictation.elapsed;
    return (
      <span
        className="flex h-8 shrink-0 items-center gap-2 rounded-full border border-border bg-background ps-2.5 pe-1 text-xs tabular-nums text-muted-foreground shadow-xs"
        data-slot="dictation"
        data-state={phase}
        role="status"
      >
        {transcribing ? (
          <>
            <LoaderCircle aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />
            <span className="pe-2">{copy.transcribing}</span>
          </>
        ) : (
          <>
            <LiveBars readLevel={dictation.readLevel} />
            <span aria-label={`${seconds} s`} className="max-sm:hidden">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
            <button
              aria-label={copy.stop}
              className="relative flex size-6 items-center justify-center rounded-full text-foreground transition-colors after:absolute after:-inset-2.5 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              onClick={dictation.stop}
              title={copy.stop}
              type="button"
            >
              <Square aria-hidden className="size-2.5 fill-current" />
            </button>
          </>
        )}
      </span>
    );
  }

  return (
    <Tooltip
      content={copy.start}
      subtitle={copy.startHint}
      trigger={
        <button
          aria-label={copy.start}
          className={cn(
            appearance === "prompt"
              ? "relative flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out after:absolute after:-inset-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
              : COMPOSER_ICON_BUTTON_CLASS,
          )}
          data-slot="dictation-button"
          disabled={disabled || phase === "starting"}
          onClick={() => void dictation.start()}
          type="button"
        >
          <Mic aria-hidden size={18} />
        </button>
      }
    />
  );
}
