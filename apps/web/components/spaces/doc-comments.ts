"use client";

import { Extension, type Editor } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import {
  absolutePositionToRelativePosition,
  relativePositionToAbsolutePosition,
  ySyncPluginKey,
} from "@tiptap/y-tiptap";
import * as Y from "yjs";

import type { TextAnchor } from "@/lib/spaces/anchors";
import type { SpaceThreadDto } from "@/lib/spaces/types";

/**
 * Doc comments are anchored with Yjs relative positions, so a highlighted
 * range keeps covering the same words while people (or an agent) edit around
 * it. The highlights are decorations only; nothing about comments is written
 * into the shared document.
 */

function toBase64(bytes: Uint8Array) {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

function fromBase64(value: string) {
  const text = atob(value);
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  return bytes;
}

export function selectionTextAnchor(editor: Editor): TextAnchor | null {
  const { from, to } = editor.state.selection;
  if (from === to) return null;
  const sync = ySyncPluginKey.getState(editor.state);
  if (!sync?.binding) return null;
  const start = absolutePositionToRelativePosition(from, sync.type, sync.binding.mapping);
  const end = absolutePositionToRelativePosition(to, sync.type, sync.binding.mapping);
  return {
    from: toBase64(Y.encodeRelativePosition(start)),
    kind: "text",
    quote: editor.state.doc.textBetween(from, to, " ").replace(/\s+/g, " ").trim().slice(0, 300),
    to: toBase64(Y.encodeRelativePosition(end)),
  };
}

export function resolveTextAnchor(state: EditorState, anchor: TextAnchor) {
  const sync = ySyncPluginKey.getState(state);
  if (!sync?.binding) return null;
  try {
    const from = relativePositionToAbsolutePosition(
      sync.doc,
      sync.type,
      Y.decodeRelativePosition(fromBase64(anchor.from)),
      sync.binding.mapping,
    );
    const to = relativePositionToAbsolutePosition(
      sync.doc,
      sync.type,
      Y.decodeRelativePosition(fromBase64(anchor.to)),
      sync.binding.mapping,
    );
    if (from === null || to === null || to <= from) return null;
    const max = state.doc.content.size;
    return { from: Math.max(0, Math.min(from, max)), to: Math.max(0, Math.min(to, max)) };
  } catch {
    return null;
  }
}

export interface CommentHighlightOptions {
  getActiveId: () => string | null;
  getDraft: () => TextAnchor | null;
  getThreads: () => SpaceThreadDto[];
  onActivate: (threadId: string) => void;
}

export const commentHighlightKey = new PluginKey("space-comment-highlights");

export const CommentHighlights = Extension.create<CommentHighlightOptions>({
  name: "spaceCommentHighlights",
  addOptions() {
    return {
      getActiveId: () => null,
      getDraft: () => null,
      getThreads: () => [],
      onActivate: () => undefined,
    };
  },
  addProseMirrorPlugins() {
    const options = this.options;
    const ranges = (state: EditorState) =>
      options
        .getThreads()
        .filter((thread) => thread.anchor.kind === "text")
        .map((thread) => ({ range: resolveTextAnchor(state, thread.anchor as TextAnchor), thread }))
        .filter((entry): entry is { range: { from: number; to: number }; thread: SpaceThreadDto } => entry.range !== null);
    return [
      new Plugin({
        key: commentHighlightKey,
        props: {
          decorations(state) {
            const active = options.getActiveId();
            const decorations = ranges(state).map(({ range, thread }) =>
              Decoration.inline(range.from, range.to, {
                class: thread.id === active ? "space-comment-mark space-comment-mark-active" : "space-comment-mark",
                "data-thread-id": thread.id,
              }),
            );
            const draft = options.getDraft();
            const draftRange = draft ? resolveTextAnchor(state, draft) : null;
            if (draftRange) {
              decorations.push(Decoration.inline(draftRange.from, draftRange.to, { class: "space-comment-mark space-comment-mark-active", "data-draft-anchor": "" }));
            }
            return DecorationSet.create(state.doc, decorations);
          },
          handleClick(view, pos) {
            const hit = ranges(view.state).find(({ range }) => pos >= range.from && pos <= range.to);
            if (!hit) return false;
            options.onActivate(hit.thread.id);
            return false;
          },
          // A quick second click on a highlight still opens its thread.
          handleDoubleClick(view, pos) {
            const hit = ranges(view.state).find(({ range }) => pos >= range.from && pos <= range.to);
            if (hit) options.onActivate(hit.thread.id);
            return false;
          },
        },
      }),
    ];
  },
});
