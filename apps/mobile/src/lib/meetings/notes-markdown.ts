/**
 * Block parser for AI meeting notes (Markdown from the notes pipeline):
 * headings, paragraphs, bullet and numbered lists, task items and quotes.
 * Pipe tables become bullet rows (as the web export does). Inline marks are
 * left to the renderer. Pure; unit tested.
 */

export type NotesBlock =
  | { level: 1 | 2 | 3; text: string; type: "heading" }
  | { text: string; type: "paragraph" }
  | { items: { checked: boolean | null; text: string }[]; ordered: boolean; type: "list" }
  | { text: string; type: "quote" }
  | { type: "rule" };

export function parseNotes(markdown: string): NotesBlock[] {
  const blocks: NotesBlock[] = [];
  let paragraph: string[] = [];
  let list: Extract<NotesBlock, { type: "list" }> | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ text: paragraph.join(" "), type: "paragraph" });
    paragraph = [];
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    const trimmed = line.trim();
    if (!trimmed) {
      flush();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flush();
      blocks.push({ level: Math.min(3, heading[1]!.length) as 1 | 2 | 3, text: heading[2]!.replace(/#+$/, "").trim(), type: "heading" });
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flush();
      blocks.push({ type: "rule" });
      continue;
    }
    if (/^\|.*\|$/.test(trimmed)) {
      // Table: skip the separator row, turn cells into one bullet.
      if (/^\|[\s:|-]+\|$/.test(trimmed)) continue;
      const cells = trimmed.slice(1, -1).split("|").map((cell) => cell.trim()).filter(Boolean);
      if (paragraph.length) flush();
      list ??= { items: [], ordered: false, type: "list" };
      list.items.push({ checked: null, text: cells.join(" · ") });
      continue;
    }
    const bullet = /^(?:[-*+]|(\d+)[.)])\s+(.*)$/.exec(trimmed);
    if (bullet) {
      if (paragraph.length) {
        blocks.push({ text: paragraph.join(" "), type: "paragraph" });
        paragraph = [];
      }
      const ordered = Boolean(bullet[1]);
      if (!list || list.ordered !== ordered) {
        if (list) blocks.push(list);
        list = { items: [], ordered, type: "list" };
      }
      const task = /^\[( |x|X)\]\s+(.*)$/.exec(bullet[2]!);
      list.items.push(task ? { checked: task[1] !== " ", text: task[2]! } : { checked: null, text: bullet[2]! });
      continue;
    }
    if (trimmed.startsWith(">")) {
      flush();
      blocks.push({ text: trimmed.replace(/^>\s?/, ""), type: "quote" });
      continue;
    }
    if (list && /^\s{2,}/.test(raw)) {
      // Continuation of the last list item.
      const last = list.items[list.items.length - 1]!;
      last.text = `${last.text} ${trimmed}`;
      continue;
    }
    if (list) {
      blocks.push(list);
      list = null;
    }
    paragraph.push(trimmed);
  }
  flush();
  return blocks;
}

export type InlineSpan = { bold?: boolean; code?: boolean; italic?: boolean; text: string };

/** **bold**, *italic* / _italic_ and `code`; links show their text. */
export function parseInline(text: string): InlineSpan[] {
  const spans: InlineSpan[] = [];
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\s][^*]*\*|_[^_\s][^_]*_|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const token = match[0];
    if (match.index > last) spans.push({ text: text.slice(last, match.index) });
    if (token.startsWith("**") || token.startsWith("__")) spans.push({ bold: true, text: token.slice(2, -2) });
    else if (token.startsWith("`")) spans.push({ code: true, text: token.slice(1, -1) });
    else if (token.startsWith("[")) spans.push({ text: token.slice(1, token.indexOf("]")) });
    else spans.push({ italic: true, text: token.slice(1, -1) });
    last = match.index + token.length;
  }
  if (last < text.length) spans.push({ text: text.slice(last) });
  return spans;
}
