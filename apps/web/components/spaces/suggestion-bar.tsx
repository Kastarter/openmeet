"use client";

import { Button } from "@openmeet/ui";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import type * as Y from "yjs";

import { readSuggestions, SUGGESTIONS_MAP, type SpaceSuggestion } from "@/lib/spaces/suggestions";

import { useYjsVersion } from "./collab";

export function useSuggestions(doc: Y.Doc) {
  useYjsVersion(doc.getMap(SUGGESTIONS_MAP));
  return readSuggestions(doc);
}

function clip(text: string, max = 140) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/**
 * OpenMeet AI's suggestions on a card: what would change, and Accept or
 * Reject for anyone who can edit. Guests see them but cannot act.
 */
export function SuggestionBar({
  canEdit,
  onAccept,
  onReject,
  suggestions,
}: {
  canEdit: boolean;
  onAccept: (suggestion: SpaceSuggestion) => void;
  onReject: (suggestion: SpaceSuggestion) => void;
  suggestions: SpaceSuggestion[];
}) {
  if (!suggestions.length) return null;
  const suggestion = suggestions[0];
  let preview: ReactNode;
  if (suggestion.kind === "doc") {
    preview = (
      <p className="text-xs leading-relaxed text-secondary-foreground">
        {suggestion.find.trim() ? (
          <>
            <del className="bg-destructive/10 text-destructive decoration-destructive/60">{clip(suggestion.find, 90)}</del>{" "}
          </>
        ) : (
          <span className="text-muted-foreground">Add at the end: </span>
        )}
        <ins className="bg-success/10 text-success no-underline">{clip(suggestion.replace)}</ins>
      </p>
    );
  } else {
    preview = (
      <p className="truncate font-mono text-xs text-secondary-foreground">
        {suggestion.cells
          .slice(0, 4)
          .map((cell) => `${cell.address} → ${cell.value}`)
          .join("   ")}
        {suggestion.cells.length > 4 ? `   +${suggestion.cells.length - 4} more` : ""}
      </p>
    );
  }
  return (
    <div
      className="relative z-[3] shrink-0 border-t border-[#6E56CF]/40 bg-[color-mix(in_srgb,#6E56CF_7%,var(--dialog))] px-3 py-2"
      data-comment-keep=""
      data-testid="space-suggestion"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0 text-[#6E56CF]" />
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
          OpenMeet AI suggests: {suggestion.summary || "an edit"}
          {suggestions.length > 1 ? <span className="ms-1 text-xs text-muted-foreground">(1 of {suggestions.length})</span> : null}
        </p>
        {canEdit ? (
          <>
            <Button
              appearance="ghost"
              data-testid="space-suggestion-reject"
              onClick={() => onReject(suggestion)}
              size="xs"
              variant="secondary"
            >
              Reject
            </Button>
            <Button data-testid="space-suggestion-accept" onClick={() => onAccept(suggestion)} size="xs">
              Accept
            </Button>
          </>
        ) : null}
      </div>
      <div className="mt-1 ps-6">{preview}</div>
    </div>
  );
}

/** Asks OpenMeet AI about a selection (the prompt box opens with it attached). */
export function askAi(itemId: string, selection: { kind: "text"; label: string; page?: number; text: string } | { kind: "cells"; label: string; range: string; sheetId: string }) {
  window.dispatchEvent(new CustomEvent("space:ask-ai", { detail: { itemId, selection } }));
}

export function shareSelection(itemId: string, selection: Parameters<typeof askAi>[1] | null) {
  window.dispatchEvent(new CustomEvent("space:selection", { detail: { itemId, selection } }));
}
