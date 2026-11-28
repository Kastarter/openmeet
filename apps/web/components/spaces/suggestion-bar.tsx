"use client";

import { Button, toast } from "@openmeet/ui";
import { Check, MessageSquareText, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type * as Y from "yjs";

import { readSuggestions, SUGGESTIONS_MAP, type SpaceSuggestion } from "@/lib/spaces/suggestions";

import { spaceFetch, type SpaceApiTarget } from "./api";
import { useYjsVersion } from "./collab";

/** Every suggestion on the card (pending and resolved), live. */
export function useSuggestions(doc: Y.Doc) {
  useYjsVersion(doc.getMap(SUGGESTIONS_MAP));
  return readSuggestions(doc);
}

/**
 * Tells you when someone else accepts or rejects a suggestion on this card
 * ("Jordan Park accepted “Shorter text”").
 */
export function useResolutionNotices(suggestions: SpaceSuggestion[], meId: string) {
  const seen = useRef<Map<string, SpaceSuggestion["status"]> | null>(null);
  useEffect(() => {
    const previous = seen.current;
    const next = new Map(suggestions.map((suggestion) => [suggestion.id, suggestion.status]));
    seen.current = next;
    if (!previous) return;
    for (const suggestion of suggestions) {
      if (previous.get(suggestion.id) !== "pending" || suggestion.status === "pending") continue;
      const by = suggestion.resolvedBy;
      if (!by || by.id === meId) continue;
      toast(`${by.name} ${suggestion.status} “${clip(suggestion.summary || "a suggestion", 60)}”`);
    }
  }, [meId, suggestions]);
}

/** Accept or reject through the server (it applies the change, records who, and keeps a version). */
export function useSuggestionReview(target: SpaceApiTarget, itemId: string) {
  const [busy, setBusy] = useState<ReadonlySet<string>>(() => new Set());
  const review = useCallback(
    async (action: "accept" | "reject", ids: string[]) => {
      setBusy((current) => new Set([...current, ...ids]));
      try {
        const result = await spaceFetch<{ resolved: string[]; stale: string[] }>(target, `/items/${encodeURIComponent(itemId)}/suggestions`, {
          json: { action, ids },
          method: "POST",
        });
        if (result.stale.length) {
          toast.error(
            result.stale.length === 1
              ? "That text changed since the suggestion was made. Ask OpenMeet AI again."
              : `${result.stale.length} suggestions no longer match the text. Ask OpenMeet AI again.`,
          );
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "That didn't go through. Try again.");
      } finally {
        setBusy((current) => new Set([...current].filter((id) => !ids.includes(id))));
      }
    },
    [itemId, target],
  );
  return { busy, review };
}

function clip(text: string, max = 140) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/**
 * The review bar at the foot of a card. Sheets show the current suggestion
 * (cells and values) with Accept, Reject and Ask to change; docs review each
 * change in the text, so their bar only appears for Accept all and Reject all
 * when there is more than one. Guests see suggestions but cannot act.
 */
export function SuggestionBar({
  busy,
  canEdit,
  kind,
  onAsk,
  onReview,
  suggestions,
}: {
  busy: ReadonlySet<string>;
  canEdit: boolean;
  kind: "doc" | "sheet";
  onAsk: (suggestion: SpaceSuggestion) => void;
  onReview: (action: "accept" | "reject", ids: string[]) => void;
  suggestions: SpaceSuggestion[];
}) {
  if (!suggestions.length || (kind === "doc" && suggestions.length < 2)) return null;
  const all = suggestions.map((suggestion) => suggestion.id);
  const anyBusy = all.some((id) => busy.has(id));
  const first = suggestions[0];
  const many = suggestions.length > 1;
  const label = (text: string, wide: string) => (
    <>
      <span className="@md:hidden">{text}</span>
      <span className="hidden @md:inline">{wide}</span>
    </>
  );
  return (
    // A container: in a narrow card the buttons drop their words, never wrap.
    <div
      className="@container relative z-[3] shrink-0 border-t border-[#6E56CF]/40 bg-[color-mix(in_srgb,#6E56CF_7%,var(--dialog))] px-3 py-2"
      data-canvas-overlay=""
      data-comment-keep=""
      data-testid="space-suggestion-bar"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Sparkles aria-hidden="true" className="size-4 shrink-0 text-[#6E56CF]" />
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
          {kind === "doc" ? (
            label(`${suggestions.length} suggestions`, `OpenMeet AI suggests ${suggestions.length} changes`)
          ) : (
            <>
              {first.summary || "Suggested edit"}
              {many ? <span className="ms-1 text-xs text-muted-foreground">(1 of {suggestions.length})</span> : null}
            </>
          )}
        </p>
        {canEdit && kind === "doc" ? (
          <div className="flex shrink-0 items-center gap-1">
            <Button
              appearance="ghost"
              data-testid="space-suggestion-reject-all"
              disabled={anyBusy}
              onClick={() => onReview("reject", all)}
              size="xs"
              variant="secondary"
            >
              Reject all
            </Button>
            <Button data-testid="space-suggestion-accept-all" disabled={anyBusy} onClick={() => onReview("accept", all)} size="xs">
              Accept all
            </Button>
          </div>
        ) : null}
      </div>
      {kind === "sheet" && first.kind === "sheet" ? (
        <p className="mt-1 truncate ps-6 font-mono text-xs text-secondary-foreground" data-testid="space-suggestion-preview">
          {first.cells
            .slice(0, 4)
            .map((cell) => `${cell.address} → ${cell.value}`)
            .join("   ")}
          {first.cells.length > 4 ? `   +${first.cells.length - 4} more` : ""}
        </p>
      ) : null}
      {canEdit && kind === "sheet" ? (
        <div className="mt-1.5 flex flex-nowrap items-center justify-end gap-1">
          <Button
            appearance="ghost"
            aria-label="Ask OpenMeet AI to change this suggestion"
            className="@max-md:gap-0"
            data-testid="space-suggestion-ask"
            disabled={anyBusy}
            onClick={() => onAsk(first)}
            size="xs"
            startIcon={<MessageSquareText className="size-3.5" />}
            variant="secondary"
          >
            <span className="hidden @md:inline">Ask to change…</span>
          </Button>
          <Button
            appearance="ghost"
            aria-label={`Reject: ${first.summary}`}
            className="@max-md:gap-0"
            data-testid="space-suggestion-reject"
            disabled={anyBusy}
            onClick={() => onReview("reject", [first.id])}
            size="xs"
            startIcon={<X className="size-3.5" />}
            variant="secondary"
          >
            <span className="hidden @md:inline">Reject</span>
          </Button>
          <Button
            aria-label={`Accept: ${first.summary}`}
            className="@max-md:gap-0"
            data-testid="space-suggestion-accept"
            disabled={anyBusy}
            onClick={() => onReview("accept", [first.id])}
            size="xs"
            startIcon={<Check className="size-3.5" />}
          >
            <span className="hidden @md:inline">Accept</span>
          </Button>
          {many ? (
            <>
              <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-border" />
              <Button
                appearance="ghost"
                data-testid="space-suggestion-reject-all"
                disabled={anyBusy}
                onClick={() => onReview("reject", all)}
                size="xs"
                variant="secondary"
              >
                Reject all
              </Button>
              <Button
                appearance="outline"
                data-testid="space-suggestion-accept-all"
                disabled={anyBusy}
                onClick={() => onReview("accept", all)}
                size="xs"
                variant="secondary"
              >
                Accept all
              </Button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export type AiSelectionDetail =
  | { from?: string; kind: "text"; label: string; page?: number; text: string; to?: string }
  | { kind: "cells"; label: string; range: string; sheetId: string };

/** Asks OpenMeet AI about a selection (the prompt box opens with it attached). */
export function askAi(itemId: string, selection: AiSelectionDetail) {
  window.dispatchEvent(new CustomEvent("space:ask-ai", { detail: { itemId, selection } }));
}

/** "Ask to change…": the prompt box opens attached to a suggestion, which the answer revises in place. */
export function askAiToRevise(itemId: string, suggestion: { id: string; summary: string }) {
  window.dispatchEvent(new CustomEvent("space:ask-ai", { detail: { itemId, selection: null, suggestion } }));
}

export function shareSelection(itemId: string, selection: AiSelectionDetail | null) {
  window.dispatchEvent(new CustomEvent("space:selection", { detail: { itemId, selection } }));
}
