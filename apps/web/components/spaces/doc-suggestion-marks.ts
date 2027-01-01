"use client";

import { Extension } from "@tiptap/core";
import { DOMSerializer, Fragment, Node as PmNode } from "@tiptap/pm/model";
import { type EditorState, Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { ySyncPluginKey } from "@tiptap/y-tiptap";

import { suggestionRange } from "@/lib/spaces/doc-suggestions";
import type { DocSuggestion } from "@/lib/spaces/suggestions";

/**
 * OpenMeet AI's doc suggestions shown in place, like a code review: the text
 * a suggestion replaces is struck through, the new content (rendered with the
 * doc's own schema, so bold, lists, headings and links show) is highlighted
 * after it, with a small bar to accept, reject or ask for a change. All of it
 * is decorations; the shared document changes only when someone accepts.
 */

export type SuggestionAction = "accept" | "ask" | "reject";

export interface SuggestionMarksOptions {
  canReview: () => boolean;
  getBusy: () => ReadonlySet<string>;
  getSuggestions: () => DocSuggestion[];
}

export const suggestionMarksKey = new PluginKey("space-ai-suggestions");

const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const ASK =
  '<svg class="space-suggest-ask-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg><span class="space-suggest-ask-label">Ask to change…</span>';
const SPARK =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3 9.5 8.5 4 10l5.5 1.5L11 17l1.5-5.5L18 10l-5.5-1.5Z"/><path d="M19 15v4"/><path d="M17 17h4"/></svg>';

function button(action: SuggestionAction, id: string, label: string, html: string, busy: boolean) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = `space-suggest-action space-suggest-${action}`;
  element.dataset.suggestionAction = action;
  element.dataset.suggestionId = id;
  element.dataset.testid = `space-suggestion-${action}`;
  element.setAttribute("aria-label", label);
  element.title = label;
  element.disabled = busy;
  element.innerHTML = html;
  return element;
}

function bar(suggestion: DocSuggestion, canReview: boolean, busy: boolean, inline: boolean) {
  const element = document.createElement(inline ? "span" : "div");
  element.className = "space-suggest-bar";
  element.contentEditable = "false";
  // The canvas leaves the pointer alone here (so the buttons work before you enter the card).
  element.dataset.canvasOverlay = "";
  element.dataset.commentKeep = "";
  const label = document.createElement("span");
  label.className = "space-suggest-label";
  label.innerHTML = SPARK;
  const text = document.createElement("span");
  text.className = "space-suggest-label-text";
  text.textContent = suggestion.summary || "Suggested edit";
  label.append(text);
  element.append(label);
  if (canReview) {
    element.append(
      button("accept", suggestion.id, `Accept: ${suggestion.summary}`, CHECK, busy),
      button("reject", suggestion.id, `Reject: ${suggestion.summary}`, CROSS, busy),
    );
    const ask = button("ask", suggestion.id, "Ask to change…", ASK, busy);
    ask.setAttribute("aria-label", `Ask OpenMeet AI to change: ${suggestion.summary}`);
    element.append(ask);
  }
  return element;
}

function insertion(state: EditorState, suggestion: DocSuggestion, canReview: boolean, busy: boolean) {
  const schema = state.schema;
  const serializer = DOMSerializer.fromSchema(schema);
  const inline = suggestion.mode === "inline";
  const wrapper = document.createElement(inline ? "span" : "div");
  wrapper.className = inline ? "space-suggest" : "space-suggest space-suggest-block";
  wrapper.dataset.suggestionId = suggestion.id;
  wrapper.dataset.testid = "space-suggestion";
  wrapper.dataset.revision = String(suggestion.revision);
  const body = document.createElement(inline ? "span" : "div");
  body.className = "space-suggest-ins";
  try {
    const nodes = suggestion.content.map((json) => PmNode.fromJSON(schema, json));
    body.append(serializer.serializeFragment(inline ? nodes[0].content : Fragment.fromArray(nodes)));
  } catch {
    body.textContent = suggestion.markdown;
  }
  if (inline) {
    // Inline: only the new text here; its bar sits at the end of the line (see build).
    body.dataset.suggestionId = suggestion.id;
    body.dataset.testid = "space-suggestion-insert";
    return body;
  }
  wrapper.append(bar(suggestion, canReview, busy, false), body);
  return wrapper;
}

/** The review bar of an inline suggestion, at the end of its text block. */
function inlineBar(suggestion: DocSuggestion, canReview: boolean, busy: boolean) {
  const element = bar(suggestion, canReview, busy, true);
  element.classList.add("space-suggest");
  element.dataset.suggestionId = suggestion.id;
  element.dataset.testid = "space-suggestion";
  element.dataset.revision = String(suggestion.revision);
  return element;
}

function build(state: EditorState, options: SuggestionMarksOptions) {
  const sync = ySyncPluginKey.getState(state);
  if (!sync?.binding) return DecorationSet.empty;
  const busy = options.getBusy();
  const canReview = options.canReview();
  const decorations: Decoration[] = [];
  for (const suggestion of options.getSuggestions()) {
    const range = suggestionRange(sync.doc, sync.type, sync.binding.mapping, state.doc, suggestion);
    if (!range) continue;
    const isBusy = busy.has(suggestion.id);
    if (range.to > range.from) {
      decorations.push(Decoration.inline(range.from, range.to, { class: "space-suggest-del", "data-suggestion-del": suggestion.id }));
      // Whole blocks being replaced are struck as blocks too (lists, headings).
      state.doc.nodesBetween(range.from, range.to, (node, pos) => {
        if (node.isBlock && pos >= range.from && pos + node.nodeSize <= range.to) {
          decorations.push(Decoration.node(pos, pos + node.nodeSize, { class: "space-suggest-del-block" }));
          return false;
        }
        return true;
      });
    }
    let at = range.to;
    if (suggestion.mode !== "inline") {
      // Block content goes after the last block it touches.
      const $to = state.doc.resolve(range.to);
      at = $to.depth >= 1 ? $to.after(1) : range.to;
    }
    decorations.push(
      Decoration.widget(at, () => insertion(state, suggestion, canReview, isBusy), {
        ignoreSelection: true,
        key: `${suggestion.id}:${suggestion.revision}:${isBusy ? 1 : 0}:${canReview ? 1 : 0}`,
        side: 1,
        stopEvent: () => true,
      }),
    );
    if (suggestion.mode === "inline") {
      const $to = state.doc.resolve(range.to);
      const end = $to.parent.isTextblock ? $to.end() : range.to;
      decorations.push(
        Decoration.widget(end, () => inlineBar(suggestion, canReview, isBusy), {
          ignoreSelection: true,
          key: `bar:${suggestion.id}:${suggestion.revision}:${isBusy ? 1 : 0}:${canReview ? 1 : 0}`,
          side: 2,
          stopEvent: () => true,
        }),
      );
    }
  }
  return DecorationSet.create(state.doc, decorations);
}

export const SuggestionMarks = Extension.create<SuggestionMarksOptions>({
  name: "spaceSuggestionMarks",
  addOptions() {
    return { canReview: () => false, getBusy: () => new Set(), getSuggestions: () => [] };
  },
  addProseMirrorPlugins() {
    const options = this.options;
    return [
      new Plugin({
        key: suggestionMarksKey,
        props: {
          decorations: (state) => build(state, options),
        },
      }),
    ];
  },
});
