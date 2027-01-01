"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Button, FileTypeIcon, cn, safeMarkdownUrl } from "@openmeet/ui";
import { Check, CircleAlert, LoaderCircle, Sparkles, X } from "lucide-react";
import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { AiPromptBox } from "@/components/connect/home/ai-prompt-bar";
import type { MeetingAiStep } from "@/lib/meeting-ai/protocol";
import type { SpaceItemDto } from "@/lib/spaces/types";

import { spaceApiUrl, type SpaceApiTarget } from "./api";
import type { AiSelectionDetail } from "./suggestion-bar";

/** What the prompt box knows about where you are. */
export interface SpaceAiContext {
  item: SpaceItemDto;
  selection: AiSelectionDetail | null;
  /** "Ask to change…": the suggestion this request revises in place. */
  suggestion?: { id: string; summary: string } | null;
}

type Entry =
  | { kind: "answer"; steps: MeetingAiStep[]; text: string }
  | { kind: "item"; item: SpaceItemDto }
  | { itemId: string; kind: "suggestion"; revised: boolean; suggestionId: string; summary: string };

interface Turn {
  entries: Entry[];
  prompt: string;
  status: "done" | "failed" | "streaming";
}

export interface SpaceAiHandle {
  focus: (draft?: string) => void;
}

function extension(kind: SpaceItemDto["kind"]) {
  return kind === "sheet" ? "xlsx" : kind === "doc" ? "docx" : "";
}

/**
 * OpenMeet AI on the canvas: the same prompt box as Home, floating above the
 * tool bar, aware of the card in focus and its selection (shown as a chip).
 * Answers stream into a small panel that grows up from the box; edits land
 * on cards as suggestions and new files appear on the canvas.
 */
export const SpaceAiBox = forwardRef<SpaceAiHandle, {
  at: () => { x: number; y: number } | undefined;
  context: SpaceAiContext | null;
  onClearContext: () => void;
  /** The request went out; a one-off attachment (the suggestion being revised) is used up. */
  onContextUsed?: () => void;
  onItemCreated: (item: SpaceItemDto) => void;
  /** Centres a card; with a suggestion id it also scrolls the card to that suggestion. */
  onShowItem: (itemId: string, suggestionId?: string) => void;
  target: SpaceApiTarget;
}>(function SpaceAiBox({ at, context, onClearContext, onContextUsed, onItemCreated, onShowItem, target }, ref) {
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [open, setOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const streaming = turns.at(-1)?.status === "streaming";

  useImperativeHandle(ref, () => ({
    focus: (value) => {
      if (value !== undefined) setDraft(value);
      // Focus now, so the next keystroke goes to the box and not a canvas shortcut.
      boxRef.current?.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input")?.focus();
      requestAnimationFrame(() => {
        const field = boxRef.current?.querySelector<HTMLTextAreaElement | HTMLInputElement>("textarea, input");
        field?.focus();
        if (field && value) field.setSelectionRange(field.value.length, field.value.length);
      });
    },
  }));

  const update = useCallback((fn: (turn: Turn) => Turn) => {
    setTurns((current) => (current.length ? [...current.slice(0, -1), fn(current[current.length - 1])] : current));
  }, []);

  const ask = useCallback(
    async (prompt: string) => {
      const text = prompt.trim();
      if (!text || streaming) return;
      setDraft("");
      setOpen(true);
      setTurns((current) => [...current.slice(-4), { entries: [{ kind: "answer", steps: [], text: "" }], prompt: text, status: "streaming" }]);
      const controller = new AbortController();
      abortRef.current = controller;
      const focus = context
        ? {
            itemId: context.item.id,
            selection: context.selection
              ? context.selection.kind === "text"
                ? {
                    from: context.selection.from ?? null,
                    kind: "text" as const,
                    page: context.selection.page ?? null,
                    text: context.selection.text.slice(0, 8000),
                    to: context.selection.to ?? null,
                  }
                : { kind: "cells" as const, range: context.selection.range, sheetId: context.selection.sheetId }
              : null,
            suggestionId: context.suggestion?.id ?? null,
          }
        : null;
      if (context?.suggestion) onContextUsed?.();
      try {
        const response = await workspaceFetch(spaceApiUrl(target, "/ai"), {
          body: JSON.stringify({ at: at(), focus, prompt: text }),
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          method: "POST",
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          const body = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error ?? "OpenMeet AI could not answer. Try again.");
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line) as
              | { text: string; type: "text" }
              | { step: MeetingAiStep; type: "step" }
              | { item: SpaceItemDto; type: "item" }
              | { itemId: string; revised: boolean; suggestionId: string; summary: string; type: "suggestion" }
              | { status: "complete" | "failed"; type: "done" };
            if (event.type === "text") {
              update((turn) => {
                const entries = [...turn.entries];
                const last = entries[entries.length - 1];
                if (last?.kind === "answer") entries[entries.length - 1] = { ...last, text: last.text + event.text };
                else entries.push({ kind: "answer", steps: [], text: event.text });
                return { ...turn, entries };
              });
            } else if (event.type === "step") {
              update((turn) => ({
                ...turn,
                entries: turn.entries.map((entry, index) =>
                  index === 0 && entry.kind === "answer"
                    ? { ...entry, steps: [...entry.steps.filter((step) => step.id !== event.step.id), event.step] }
                    : entry,
                ),
              }));
            } else if (event.type === "item") {
              onItemCreated(event.item);
              update((turn) => ({ ...turn, entries: [...turn.entries, { item: event.item, kind: "item" }] }));
            } else if (event.type === "suggestion") {
              update((turn) => ({
                ...turn,
                entries: [...turn.entries, { itemId: event.itemId, kind: "suggestion", revised: event.revised, suggestionId: event.suggestionId, summary: event.summary }],
              }));
            } else if (event.type === "done") {
              update((turn) => ({ ...turn, status: event.status === "complete" ? "done" : "failed" }));
            }
          }
        }
        update((turn) => (turn.status === "streaming" ? { ...turn, status: "done" } : turn));
      } catch (error) {
        const aborted = controller.signal.aborted;
        update((turn) => ({
          ...turn,
          entries: aborted
            ? turn.entries
            : [...turn.entries, { kind: "answer", steps: [], text: error instanceof Error ? error.message : "OpenMeet AI could not answer." }],
          status: aborted ? "done" : "failed",
        }));
      } finally {
        abortRef.current = null;
      }
    },
    [at, context, onContextUsed, onItemCreated, streaming, target, update],
  );

  // On a phone the chip stays narrow, or it leaves no room to type the question.
  const chip = context ? (
    <span
      className="ms-1 inline-flex max-w-[8.5rem] shrink-0 items-center gap-1.5 rounded-full bg-soft-primary sm:max-w-[16rem] py-1 ps-2 pe-1 text-xs font-medium text-soft-primary-foreground"
      data-testid="space-ai-context"
    >
      <FileTypeIcon extension={extension(context.item.kind)} size="xs" variant="accent" />
      <span className="truncate">
        {context.item.title}
        {context.suggestion ? ` · Changing “${context.suggestion.summary}”` : context.selection ? ` · ${context.selection.label}` : ""}
      </span>
      <button
        aria-label="Remove context"
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-ring dark:hover:bg-white/10"
        onClick={onClearContext}
        type="button"
      >
        <X className="size-3" />
      </button>
    </span>
  ) : (
    <Sparkles aria-hidden="true" className="ms-2 size-4 shrink-0 text-primary" />
  );

  return (
    <div className="pointer-events-auto flex w-full flex-col gap-2" data-canvas-overlay="" data-testid="space-ai">
      {open && turns.length ? (
        <section
          aria-label="OpenMeet AI"
          aria-live="polite"
          className="flex max-h-[min(46vh,420px)] flex-col overflow-hidden rounded-2xl border border-border bg-dialog shadow-[0_4px_12px_var(--shadow-ink-soft),0_16px_40px_var(--shadow-ink)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
          data-testid="space-ai-panel"
        >
          <header className="flex h-10 shrink-0 items-center gap-2 border-b border-border-subtle ps-3 pe-1.5">
            <Sparkles className="size-4 text-primary" />
            <h2 className="flex-1 text-[13px] font-semibold text-foreground">OpenMeet AI</h2>
            <Button
              appearance="ghost"
              aria-label="Close answers"
              className="size-8"
              iconOnly
              onClick={() => setOpen(false)}
              size="icon-sm"
              variant="secondary"
            >
              <X className="size-4" />
            </Button>
          </header>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3" data-canvas-scroll="">
            {turns.map((turn, index) => (
              <div className="space-y-2" key={index}>
                <p className="ms-auto w-fit max-w-[85%] rounded-2xl bg-surface-2 px-3 py-1.5 text-sm text-foreground">{turn.prompt}</p>
                {turn.entries.map((entry, entryIndex) => {
                  if (entry.kind === "answer") {
                    return (
                      <div className="space-y-1.5" key={entryIndex}>
                        {entry.steps.map((step) => (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground" key={step.id}>
                            {step.status === "running" ? (
                              <LoaderCircle className="size-3.5 animate-spin" />
                            ) : step.status === "error" ? (
                              <CircleAlert className="size-3.5 text-destructive" />
                            ) : (
                              <Check className="size-3.5 text-success" />
                            )}
                            {step.label}
                          </p>
                        ))}
                        {entry.text ? (
                          <div className="prose-sm text-sm leading-relaxed text-foreground [&_li]:ms-4 [&_ol]:list-decimal [&_p+p]:mt-2 [&_ul]:list-disc" data-testid="space-ai-answer">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} urlTransform={(url) => safeMarkdownUrl(url) ?? ""}>
                              {entry.text}
                            </ReactMarkdown>
                          </div>
                        ) : turn.status === "streaming" && entryIndex === 0 && !entry.steps.length ? (
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <LoaderCircle className="size-3.5 animate-spin" />
                            Thinking
                          </p>
                        ) : null}
                      </div>
                    );
                  }
                  if (entry.kind === "item") {
                    return (
                      <button
                        className="flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2 text-start text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                        data-testid="space-ai-created"
                        key={entryIndex}
                        onClick={() => onShowItem(entry.item.id)}
                        type="button"
                      >
                        <FileTypeIcon extension={extension(entry.item.kind)} size="sm" variant="accent" />
                        <span className="min-w-0 flex-1 truncate font-medium text-foreground">{entry.item.title}</span>
                        <span className="text-xs text-muted-foreground">Show</span>
                      </button>
                    );
                  }
                  return (
                    <button
                      className="flex w-full items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-soft-primary/40 px-3 py-2 text-start text-sm hover:bg-soft-primary focus-visible:outline-2 focus-visible:outline-ring"
                      data-testid="space-ai-suggested"
                      key={entryIndex}
                      onClick={() => {
                        // The answers panel covered the card being reviewed.
                        setOpen(false);
                        onShowItem(entry.itemId, entry.suggestionId);
                      }}
                      type="button"
                    >
                      <Sparkles className="size-4 shrink-0 text-primary" />
                      <span className="min-w-0 flex-1 truncate text-foreground">
                        {entry.revised ? "Revised" : "Suggested"}: {entry.summary}
                      </span>
                      <span className="text-xs text-muted-foreground">Review</span>
                    </button>
                  );
                })}
                {turn.status === "failed" ? <p className="text-xs text-destructive">Something went wrong. Try again.</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <div className={cn("transition-shadow", !open && turns.length ? "cursor-text" : undefined)} onFocusCapture={() => turns.length && setOpen(true)}>
        <AiPromptBox
          autoGrow
          className="w-full rounded-[22px] bg-dialog shadow-[0_2px_6px_var(--shadow-ink-soft),0_12px_32px_var(--shadow-ink-faint)]"
          inputRef={boxRef}
          leading={chip}
          onChange={(next) => setDraft((current) => (typeof next === "function" ? next(current) : next))}
          onStop={() => abortRef.current?.abort()}
          onSubmit={(message) => void ask(message)}
          placeholder={
            context?.suggestion
              ? "Say what to change in this suggestion"
              : context
                ? `Ask about ${context.item.title}, or to change it`
                : "Ask OpenMeet AI, or ask it to make a doc or sheet"
          }
          streaming={streaming}
          value={draft}
        />
      </div>
    </div>
  );
});
