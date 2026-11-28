import { getSchema, type JSONContent } from "@tiptap/core";
import { Fragment, Node as PmNode, type Schema, Slice } from "@tiptap/pm/model";
import { Transform } from "@tiptap/pm/transform";
import {
  absolutePositionToRelativePosition,
  initProseMirrorDoc,
  relativePositionToAbsolutePosition,
  updateYFragment,
} from "@tiptap/y-tiptap";
import * as Y from "yjs";

import { SPACE_DOC_FIELD, spaceDocExtensions } from "./doc-schema";

/**
 * Structural doc suggestions. OpenMeet AI's replacement is ProseMirror JSON
 * in the doc editor's own schema, anchored to the exact range it replaces
 * with Yjs relative positions (so the range follows other people's edits).
 * Ranges are narrowed to what actually changes: text and marks that stay the
 * same are left untouched, so their formatting survives. Applying one runs a
 * ProseMirror replace on the current document and writes the difference back
 * into the Yjs fragment, which keeps every untouched node (and the comments
 * anchored in it). Pure: server, browser and tests.
 */

export type DocSuggestionMode = "append" | "block" | "inline";

/** Where a doc suggestion applies and what it puts there. */
export interface DocSuggestionBody {
  /** Replacement nodes (doc-level blocks; for "inline", one paragraph whose content is spliced in). */
  content: JSONContent[];
  /** base64 Yjs relative positions of the range it replaces ("" when appending). */
  from: string;
  mode: DocSuggestionMode;
  /** The text it replaces, as it was. */
  quote: string;
  /** The whole range the request was about, before narrowing (revisions start from it). */
  scopeFrom: string;
  scopeTo: string;
  to: string;
}

let cachedSchema: Schema | null = null;
export function spaceDocSchema() {
  cachedSchema ??= getSchema(spaceDocExtensions());
  return cachedSchema;
}

export function toBase64(bytes: Uint8Array) {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

export function fromBase64(value: string) {
  const text = atob(value);
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  return bytes;
}

type Mapping = Parameters<typeof relativePositionToAbsolutePosition>[3];

export function encodeRelative(pos: number, fragment: Y.XmlFragment, mapping: Mapping) {
  return toBase64(Y.encodeRelativePosition(absolutePositionToRelativePosition(pos, fragment, mapping)));
}

export function decodeRelative(ydoc: Y.Doc, fragment: Y.XmlFragment, mapping: Mapping, value: string) {
  if (!value) return null;
  try {
    return relativePositionToAbsolutePosition(ydoc, fragment, Y.decodeRelativePosition(fromBase64(value)), mapping);
  } catch {
    return null;
  }
}

/** A ProseMirror view of a Yjs doc, with the mapping that relative positions need. */
export function openPmDoc(ydoc: Y.Doc) {
  const fragment = ydoc.getXmlFragment(SPACE_DOC_FIELD);
  const { doc, mapping, meta } = initProseMirrorDoc(fragment, spaceDocSchema());
  return { doc, fragment, mapping, meta };
}

export function resolveRange(ydoc: Y.Doc, fragment: Y.XmlFragment, mapping: Mapping, doc: PmNode, from: string, to: string) {
  const start = decodeRelative(ydoc, fragment, mapping, from);
  const end = decodeRelative(ydoc, fragment, mapping, to);
  if (start === null || end === null || end < start) return null;
  const max = doc.content.size;
  return { from: Math.max(0, Math.min(start, max)), to: Math.max(0, Math.min(end, max)) };
}

/** Whitespace-insensitive, as quoted text is compared. */
export function normalizeQuote(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * Finds `find` in the doc's text (whitespace-insensitive, across blocks).
 * Returns ProseMirror positions, or null.
 */
export function findText(doc: PmNode, find: string) {
  const target = normalizeQuote(find);
  if (!target) return null;
  let text = "";
  const positions: number[] = [];
  let lastSpace = true;
  doc.descendants((node, pos) => {
    if (node.isTextblock && text && !lastSpace) {
      text += " ";
      positions.push(-1);
      lastSpace = true;
    }
    if (node.isText && node.text) {
      for (let index = 0; index < node.text.length; index += 1) {
        const char = node.text[index];
        if (/\s/.test(char)) {
          if (lastSpace) continue;
          text += " ";
          lastSpace = true;
        } else {
          text += char;
          lastSpace = false;
        }
        positions.push(pos + index);
      }
    }
    return true;
  });
  const start = text.indexOf(target);
  if (start < 0) return null;
  let from = -1;
  for (let index = start; index < start + target.length && from < 0; index += 1) if (positions[index] >= 0) from = positions[index];
  let to = -1;
  for (let index = start + target.length - 1; index >= start && to < 0; index -= 1) if (positions[index] >= 0) to = positions[index] + 1;
  if (from < 0 || to <= from) return null;
  return { from, to };
}

const SAFE_LINK = /^(https?:|mailto:)/i;

/**
 * Validates replacement JSON against the doc schema and drops what must not
 * be stored (links other than http, https and mailto). Null when invalid.
 */
export function sanitizeDocNodes(nodes: unknown): JSONContent[] | null {
  if (!Array.isArray(nodes) || !nodes.length || nodes.length > 400) return null;
  const clean = (value: JSONContent): JSONContent => {
    const next: JSONContent = { ...value };
    if (Array.isArray(value.marks)) {
      next.marks = value.marks.filter((mark) => mark?.type !== "link" || (typeof mark.attrs?.href === "string" && SAFE_LINK.test(mark.attrs.href.trim())));
      if (!next.marks.length) delete next.marks;
    }
    if (Array.isArray(value.content)) next.content = value.content.map(clean);
    return next;
  };
  try {
    const content = (nodes as JSONContent[]).map(clean);
    const doc = PmNode.fromJSON(spaceDocSchema(), { content, type: "doc" });
    doc.check();
    if (JSON.stringify(content).length > 200_000) return null;
    return content;
  } catch {
    return null;
  }
}

/** One unit per position of inline content: a character with its marks, or an inline node. */
function inlineUnits(fragment: Fragment) {
  const units: string[] = [];
  fragment.forEach((node) => {
    const marks = JSON.stringify(node.marks.map((mark) => mark.toJSON()));
    if (node.isText) for (const char of node.text ?? "") units.push(`${char}${marks}`);
    else units.push(`<${node.type.name}${JSON.stringify(node.attrs)}>${marks}`);
  });
  return units;
}

/**
 * Narrows an inline replacement inside one text block to the part that
 * changes: equal leading and trailing characters (with equal marks) stay.
 */
function narrowInline(doc: PmNode, from: number, to: number, paragraph: PmNode) {
  const $from = doc.resolve(from);
  const $to = doc.resolve(to);
  if (!$from.parent.isTextblock || !$from.sameParent($to)) return { content: paragraph.content, from, to };
  const before = inlineUnits($from.parent.content.cut($from.parentOffset, $to.parentOffset));
  const after = inlineUnits(paragraph.content);
  let head = 0;
  while (head < before.length && head < after.length && before[head] === after[head]) head += 1;
  let tail = 0;
  while (tail < before.length - head && tail < after.length - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail += 1;
  // Whole words read better in review: back off to a word edge when the cut lands mid-word.
  const isWordChar = (unit: string | undefined) => Boolean(unit && /^[\p{L}\p{N}]/u.test(unit));
  while (head > 0 && isWordChar(before[head - 1]) && (isWordChar(before[head]) || isWordChar(after[head]))) head -= 1;
  while (tail > 0 && isWordChar(before[before.length - tail]) && (isWordChar(before[before.length - tail - 1]) || isWordChar(after[after.length - tail - 1]))) tail -= 1;
  return { content: paragraph.content.cut(head, paragraph.content.size - tail), from: from + head, to: to - tail };
}

/** Widens a block replacement's range to whole blocks where it starts or ends at a block edge. */
export function widenToBlocks(doc: PmNode, from: number, to: number) {
  const $from = doc.resolve(from);
  const $to = doc.resolve(to);
  let shared = $from.sharedDepth(to);
  if (shared > 0 && $from.node(shared).isTextblock) shared -= 1;
  let start = from;
  for (let depth = $from.depth; depth > shared; depth -= 1) {
    if (start === $from.start(depth)) start = $from.before(depth);
    else break;
  }
  let end = to;
  for (let depth = $to.depth; depth > shared; depth -= 1) {
    if (end === $to.end(depth)) end = $to.after(depth);
    else break;
  }
  return { from: start, to: end };
}

/**
 * Plans a suggestion over `range` (ProseMirror positions in `pm`), or at the
 * end of the doc when `range` is null. Returns the stored body, or null when
 * the replacement changes nothing.
 */
export function planDocSuggestion(
  pm: ReturnType<typeof openPmDoc>,
  range: { from: number; to: number } | null,
  nodes: JSONContent[],
): DocSuggestionBody | null {
  const schema = spaceDocSchema();
  const { doc, fragment, mapping } = pm;
  if (!range) {
    return { content: nodes, from: "", mode: "append", quote: "", scopeFrom: "", scopeTo: "", to: "" };
  }
  const scope = { scopeFrom: encodeRelative(range.from, fragment, mapping), scopeTo: encodeRelative(range.to, fragment, mapping) };
  const quote = doc.textBetween(range.from, range.to, "\n").slice(0, 20_000);
  const single = nodes.length === 1 && nodes[0].type === "paragraph";
  const $from = doc.resolve(range.from);
  const $to = doc.resolve(range.to);
  // One paragraph replacing text inside blocks splices into them, so the block
  // (heading, list item, quote) keeps its type.
  if (single && $from.parent.isTextblock && $to.parent.isTextblock) {
    const paragraph = PmNode.fromJSON(schema, nodes[0]);
    const narrowed = narrowInline(doc, range.from, range.to, paragraph);
    if (narrowed.from === narrowed.to && narrowed.content.size === 0) return null;
    return {
      ...scope,
      content: [schema.nodes.paragraph.create(null, narrowed.content).toJSON() as JSONContent],
      from: encodeRelative(narrowed.from, fragment, mapping),
      mode: "inline",
      quote: doc.textBetween(narrowed.from, narrowed.to, "\n").slice(0, 20_000),
      to: encodeRelative(narrowed.to, fragment, mapping),
    };
  }
  const wide = widenToBlocks(doc, range.from, range.to);
  // Unchanged whole blocks at either end stay as they are.
  let blocks = nodes.map((node) => PmNode.fromJSON(schema, node));
  let { from, to } = wide;
  const $wide = doc.resolve(from);
  if ($wide.depth === doc.resolve(to).depth && from < to) {
    const parent = $wide.parent;
    const startIndex = $wide.index();
    const endIndex = doc.resolve(to).index();
    const old: PmNode[] = [];
    for (let index = startIndex; index < endIndex; index += 1) old.push(parent.child(index));
    if (old.reduce((size, node) => size + node.nodeSize, 0) === to - from) {
      while (old.length && blocks.length && old[0].eq(blocks[0])) {
        from += old[0].nodeSize;
        old.shift();
        blocks = blocks.slice(1);
      }
      while (old.length && blocks.length && old[old.length - 1].eq(blocks[blocks.length - 1])) {
        to -= old[old.length - 1].nodeSize;
        old.pop();
        blocks = blocks.slice(0, -1);
      }
      if (!old.length && !blocks.length) return null;
    }
  }
  return {
    ...scope,
    content: blocks.map((node) => node.toJSON() as JSONContent),
    from: encodeRelative(from, fragment, mapping),
    mode: "block",
    quote: doc.textBetween(from, to, "\n").slice(0, 20_000) || quote,
    to: encodeRelative(to, fragment, mapping),
  };
}

/** The replacement as a slice, ready for `replaceRange`. */
export function suggestionSlice(body: Pick<DocSuggestionBody, "content" | "mode">) {
  const schema = spaceDocSchema();
  const nodes = body.content.map((node) => PmNode.fromJSON(schema, node));
  if (body.mode === "inline") return new Slice(Fragment.from(nodes[0]), 1, 1);
  return new Slice(Fragment.fromArray(nodes), 0, 0);
}

/** Where a suggestion applies in `doc` now, or null when its text is gone. */
export function suggestionRange(
  ydoc: Y.Doc,
  fragment: Y.XmlFragment,
  mapping: Mapping,
  doc: PmNode,
  body: Pick<DocSuggestionBody, "from" | "mode" | "to">,
) {
  if (body.mode === "append") return { from: doc.content.size, to: doc.content.size };
  return resolveRange(ydoc, fragment, mapping, doc, body.from, body.to);
}

/**
 * Applies suggestions to the Yjs doc in one transaction. Returns the ids that
 * applied; the others no longer have their text.
 */
export function applyDocSuggestions(ydoc: Y.Doc, bodies: Array<DocSuggestionBody & { id: string }>, origin?: unknown) {
  const pm = openPmDoc(ydoc);
  const transform = new Transform(pm.doc);
  const applied: string[] = [];
  // Resolve every range against the same document, then map through earlier steps.
  const planned = bodies.map((body) => ({ body, range: suggestionRange(ydoc, pm.fragment, pm.mapping, pm.doc, body) }));
  for (const { body, range } of planned) {
    if (!range) continue;
    try {
      let from = transform.mapping.map(range.from, 1);
      let to = transform.mapping.map(range.to, -1);
      if (to < from) continue;
      if (body.mode === "block") ({ from, to } = widenToBlocks(transform.doc, from, to));
      transform.replaceRange(from, to, suggestionSlice(body));
      applied.push(body.id);
    } catch {
      // The range no longer fits this replacement; leave it pending.
    }
  }
  if (applied.length) {
    ydoc.transact(() => updateYFragment(ydoc, pm.fragment, transform.doc, pm.meta), origin);
  }
  return applied;
}

/** Replaces the doc's content with a stored ProseMirror JSON doc (restoring a version). */
export function replaceDocContent(ydoc: Y.Doc, json: JSONContent, origin?: unknown) {
  const pm = openPmDoc(ydoc);
  const next = PmNode.fromJSON(spaceDocSchema(), json);
  next.check();
  ydoc.transact(() => updateYFragment(ydoc, pm.fragment, next, pm.meta), origin);
}

/** The doc as ProseMirror JSON, for a version snapshot. */
export function docJson(ydoc: Y.Doc) {
  return openPmDoc(ydoc).doc.toJSON() as JSONContent;
}

/** A selection range (base64 relative positions) as ProseMirror positions in `pm`. */
export function resolveSelection(ydoc: Y.Doc, pm: ReturnType<typeof openPmDoc>, from: string, to: string) {
  const range = resolveRange(ydoc, pm.fragment, pm.mapping, pm.doc, from, to);
  return range && range.to > range.from ? range : null;
}
