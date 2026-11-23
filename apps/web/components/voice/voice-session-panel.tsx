"use client";

import { Button, cn, Sheet } from "@openmeet/ui";
import { ArrowDown, MessageSquarePlus, Mic, MicOff, PhoneOff, RotateCcw, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import {
  type VoiceAgentState,
  type VoiceError,
  type VoicePhase,
  type VoiceTranscriptEntry,
  useVoiceSession,
} from "@/components/voice/use-voice-session";

const BAR_WEIGHTS = [0.55, 0.8, 1, 0.8, 0.55];

function statusText(phase: VoicePhase, agentState: VoiceAgentState | null, muted: boolean) {
  switch (phase) {
    case "idle":
    case "requesting-mic":
      return "Waiting for microphone access…";
    case "connecting":
      return "Connecting…";
    case "waiting-agent":
      return "Waiting for OpenMeet AI to join…";
    case "ended":
      return "Conversation ended";
    case "error":
      return "Voice session stopped";
    case "active":
      if (agentState === "speaking") return "OpenMeet AI is speaking";
      if (agentState === "thinking") return "Thinking…";
      if (muted) return "You're muted";
      if (agentState === "listening") return "Listening";
      return "Getting ready…";
  }
}

/**
 * Five bars driven straight from the audio analyser on animation frames, so a
 * level change never re-renders React. Brand red while the agent speaks,
 * neutral while it listens to the user.
 */
function VoiceVisualizer({
  agentState,
  phase,
  readLevel,
}: {
  agentState: VoiceAgentState | null;
  phase: VoicePhase;
  readLevel: () => { level: number; source: "agent" | "user" };
}) {
  const barsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const orbRef = useRef<HTMLDivElement>(null);
  const live = phase === "active";

  useEffect(() => {
    if (!live) {
      for (const bar of barsRef.current) bar?.style.setProperty("--level", "0");
      orbRef.current?.style.setProperty("--level", "0");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let smoothed = 0;
    const tick = (time: number) => {
      const { level, source } = readLevel();
      // Fast attack, slow release reads as speech rather than flicker.
      smoothed = level > smoothed ? smoothed + (level - smoothed) * 0.5 : smoothed * 0.88;
      const shown = reduced ? Math.round(smoothed * 4) / 4 : smoothed;
      barsRef.current.forEach((bar, index) => {
        if (!bar) return;
        const wobble = reduced ? 1 : 0.85 + 0.15 * Math.sin(time / 140 + index * 1.7);
        bar.style.setProperty("--level", String(Math.min(1, shown * BAR_WEIGHTS[index] * wobble)));
      });
      orbRef.current?.style.setProperty("--level", String(shown));
      orbRef.current?.setAttribute("data-source", source);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [live, readLevel]);

  const speaking = live && agentState === "speaking";
  const thinking = live && agentState === "thinking";
  const pending = phase === "connecting" || phase === "waiting-agent" || phase === "requesting-mic";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex size-32 items-center justify-center rounded-full",
        "bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]",
      )}
      data-state={speaking ? "speaking" : thinking ? "thinking" : live ? "listening" : phase}
      ref={orbRef}
    >
      {/* Outer ring breathes with the level. */}
      <span
        className={cn(
          "absolute inset-2 rounded-full border transition-[border-color,opacity] duration-300 ease-out",
          speaking ? "border-primary/40" : "border-border",
          "scale-[calc(1+var(--level,0)*0.12)] motion-reduce:scale-100",
          pending && "motion-safe:animate-pulse",
        )}
      />
      <span
        className={cn(
          "absolute inset-6 rounded-full transition-colors duration-300 ease-out",
          speaking ? "bg-primary/10" : "bg-muted",
        )}
      />
      <span className={cn("relative flex h-12 items-center gap-1.5", thinking && "motion-safe:animate-pulse")}>
        {BAR_WEIGHTS.map((_, index) => (
          <span
            className={cn(
              "block w-1.5 rounded-full transition-colors duration-300 ease-out",
              "h-[calc(0.375rem+var(--level,0)*2.625rem)]",
              speaking ? "bg-primary" : live ? "bg-foreground/70" : "bg-muted-foreground/40",
            )}
            key={index}
            ref={(node) => {
              barsRef.current[index] = node;
            }}
          />
        ))}
      </span>
    </div>
  );
}

function TranscriptList({
  entries,
  scrollRef,
}: {
  entries: VoiceTranscriptEntry[];
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const [pinned, setPinned] = useState(true);
  const pinnedRef = useRef(true);
  // How much transcript the user had seen when they scrolled away from the end.
  const size = entries.reduce((total, entry) => total + entry.text.length, 0);
  const sizeRef = useRef(size);
  const [seenSize, setSeenSize] = useState(0);
  const unseen = !pinned && size > seenSize;

  // Stay on the newest line unless the user scrolled up to read.
  useLayoutEffect(() => {
    sizeRef.current = size;
    const body = scrollRef.current;
    if (body && pinned) body.scrollTop = body.scrollHeight;
  }, [size, pinned, scrollRef]);

  useEffect(() => {
    const body = scrollRef.current;
    if (!body) return;
    const onScroll = () => {
      const atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 24;
      if (pinnedRef.current && !atBottom) setSeenSize(sizeRef.current);
      pinnedRef.current = atBottom;
      setPinned(atBottom);
    };
    body.addEventListener("scroll", onScroll, { passive: true });
    return () => body.removeEventListener("scroll", onScroll);
  }, [scrollRef]);

  if (!entries.length) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        What you and OpenMeet AI say appears here.
      </p>
    );
  }

  return (
    <>
      <ol aria-label="Conversation transcript" aria-live="polite" className="flex flex-col gap-3">
        {entries.map((entry) => (
          <li
            className={cn("flex flex-col gap-0.5", entry.role === "user" ? "items-end" : "items-start")}
            data-final={entry.final ? "true" : "false"}
            data-role={entry.role}
            key={entry.id}
          >
            <span className="text-xs font-medium text-muted-foreground">
              {entry.role === "user" ? "You" : "OpenMeet AI"}
            </span>
            <p
              className={cn(
                "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 break-words whitespace-pre-wrap",
                entry.role === "user"
                  ? "rounded-ee-md bg-muted text-foreground"
                  : "rounded-es-md border border-border bg-background text-foreground",
                entry.role === "user" && !entry.final && "text-muted-foreground",
              )}
              dir="auto"
            >
              {entry.text}
            </p>
          </li>
        ))}
      </ol>
      {unseen ? (
        <div className="pointer-events-none sticky bottom-0 flex justify-center">
          <Button
            appearance="outline"
            className="pointer-events-auto bg-dialog-raised shadow-sm"
            onClick={() => {
              const body = scrollRef.current;
              if (body) body.scrollTo({ behavior: "smooth", top: body.scrollHeight });
            }}
            shape="round"
            size="xs"
            variant="secondary"
          >
            <ArrowDown aria-hidden="true" />
            Latest
          </Button>
        </div>
      ) : null}
    </>
  );
}

function ErrorNotice({ error }: { error: VoiceError }) {
  return (
    <div
      className="w-full rounded-xl border border-border bg-muted/60 px-4 py-3 text-start text-sm text-foreground"
      role="alert"
    >
      {error.message}
    </div>
  );
}

function transcriptAsText(entries: VoiceTranscriptEntry[]) {
  return entries
    .filter((entry) => entry.final && entry.text.trim())
    .map((entry) => `${entry.role === "user" ? "Me" : "OpenMeet AI"}: ${entry.text.trim()}`)
    .join("\n");
}

/**
 * Voice conversation with OpenMeet AI in a right side panel, so the page (a
 * chat, Home) stays visible beside it. Mounting starts a session; closing
 * always hangs up.
 *
 *   variant="aside"  a column the host lays out (the chat's thread/profile slot)
 *   variant="sheet"  the library Sheet, for pages without a side column
 *
 * `onUseTranscript` adds an "Add to chat" action that hands the finished
 * transcript to the host (for example the composer) without sending it.
 */
export function VoiceSessionPanel({
  className,
  finalFocus,
  onClose,
  onUseTranscript,
  open,
  variant,
}: {
  className?: string;
  finalFocus?: RefObject<HTMLElement | null>;
  onClose: () => void;
  onUseTranscript?: (text: string) => void;
  open: boolean;
  variant: "aside" | "sheet";
}) {
  const voice = useVoiceSession();
  const { reset, start } = voice;
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    void start();
    return () => reset();
  }, [open, start, reset]);

  const { agentState, error, muted, phase, transcript } = voice;
  const inCall = phase === "active" || phase === "waiting-agent" || phase === "connecting";
  const finished = phase === "ended" || phase === "error";
  const status = statusText(phase, agentState, muted);
  const transcriptText = transcriptAsText(transcript);

  const body = (
    <>
      <div className="flex shrink-0 flex-col items-center gap-3 px-5 pt-5 pb-4">
        <VoiceVisualizer agentState={agentState} phase={phase} readLevel={voice.readLevel} />
        <p
          aria-live="polite"
          className={cn(
            "text-sm font-medium",
            phase === "active" && agentState === "speaking" ? "text-primary" : "text-secondary-foreground",
          )}
          data-slot="voice-status"
          id="voice-session-status"
        >
          {status}
        </p>
        {error ? <ErrorNotice error={error} /> : null}
      </div>
      <div className="min-h-28 flex-1 overflow-y-auto overscroll-contain border-t border-border px-5 pt-4 pb-4" ref={bodyRef}>
        <TranscriptList entries={transcript} scrollRef={bodyRef} />
      </div>
    </>
  );

  const controls = finished ? (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {onUseTranscript && transcriptText ? (
        <Button
          appearance="outline"
          onClick={() => {
            onUseTranscript(transcriptText);
            onClose();
          }}
          variant="secondary"
        >
          <MessageSquarePlus aria-hidden="true" />
          Add to chat
        </Button>
      ) : null}
      <Button onClick={() => void start()} variant="primary">
        <RotateCcw aria-hidden="true" />
        {phase === "error" ? "Try again" : "Start again"}
      </Button>
    </div>
  ) : (
    <div className="flex items-center justify-end gap-2">
      <Button
        aria-pressed={muted}
        appearance="outline"
        disabled={phase !== "active" && phase !== "waiting-agent"}
        onClick={() => void voice.toggleMute()}
        variant="secondary"
      >
        {muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
        {muted ? "Unmute" : "Mute"}
      </Button>
      <Button
        appearance="outline"
        disabled={!inCall && phase !== "requesting-mic"}
        onClick={() => voice.stop()}
        variant="destructive"
      >
        <PhoneOff aria-hidden="true" />
        End
      </Button>
    </div>
  );

  if (variant === "sheet") {
    return (
      <Sheet
        className="[&>div:nth-child(2)]:flex [&>div:nth-child(2)]:flex-col [&>div:nth-child(2)]:overflow-hidden"
        finalFocus={finalFocus}
        footer={controls}
        onOpenChange={(next) => {
          if (!next) onClose();
        }}
        open={open}
        title="Talk to OpenMeet AI"
        width={420}
      >
        <div aria-describedby="voice-session-status" className="flex h-full min-h-0 flex-col" data-voice-phase={phase}>
          <p className="px-5 pt-3 text-xs text-muted-foreground">Speak naturally. Not saved to your chats.</p>
          {body}
        </div>
      </Sheet>
    );
  }

  return (
    <aside
      aria-describedby="voice-session-status"
      aria-labelledby="voice-session-title"
      className={cn("flex min-h-0 flex-col bg-background", className)}
      data-slot="voice-session-panel"
      data-voice-phase={phase}
    >
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border ps-4 pe-2">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[16px] font-bold leading-5" id="voice-session-title">
            Talk to OpenMeet AI
          </h2>
          <p className="truncate text-[12px] leading-4 text-muted-foreground">Speak naturally. Not saved to your chats.</p>
        </div>
        <Button
          appearance="ghost"
          aria-label="Close voice panel"
          className="relative after:absolute after:-inset-1.5"
          onClick={onClose}
          size="icon-sm"
          variant="secondary"
        >
          <X aria-hidden="true" />
        </Button>
      </header>
      {body}
      <footer className="shrink-0 border-t border-border px-4 py-3">{controls}</footer>
    </aside>
  );
}
