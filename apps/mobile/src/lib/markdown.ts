/**
 * A small GitHub-flavoured Markdown parser for AI replies and Space docs:
 * headings, paragraphs, bullet / numbered / task lists (nested by indent),
 * fenced code, quotes, tables and rules; inline bold, italic, strike, code
 * and links. Raw HTML is shown as text. Pure, so it is unit tested and the
 * renderer (`components/markdown.tsx`) only maps nodes to views.
 */

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "strike"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; children: Inline[]; url: string };

export interface ListItem {
  checked: boolean | null;
  depth: number;
  text: string;
}

export type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: ListItem[]; ordered: boolean; start: number }
  | { type: "code"; language: string; text: string }
  | { type: "quote"; text: string }
  | { type: "table"; header: string[]; rows: string[][] }
  | { type: "rule" };

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const LIST = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
const TASK = /^\[([ xX])\]\s+(.*)$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const FENCE = /^\s*(```|~~~)\s*([\w+-]*)/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

function splitRow(line: string) {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1);
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length) blocks.push({ text: paragraph.join("\n").trim(), type: "paragraph" });
    paragraph = [];
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";

    const fence = line.match(FENCE);
    if (fence) {
      flush();
      const marker = fence[1] ?? "```";
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").trimStart().startsWith(marker)) {
        body.push(lines[index] ?? "");
        index += 1;
      }
      blocks.push({ language: fence[2] ?? "", text: body.join("\n"), type: "code" });
      continue;
    }

    if (!line.trim()) {
      flush();
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      flush();
      blocks.push({ level: (heading[1]?.length ?? 1) as 1, text: heading[2] ?? "", type: "heading" });
      continue;
    }

    if (RULE.test(line)) {
      flush();
      blocks.push({ type: "rule" });
      continue;
    }

    if (line.includes("|") && TABLE_DIVIDER.test(lines[index + 1] ?? "") && !paragraph.length) {
      const header = splitRow(line);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && (lines[index] ?? "").includes("|") && (lines[index] ?? "").trim()) {
        const cells = splitRow(lines[index] ?? "");
        rows.push(header.map((_, column) => cells[column] ?? ""));
        index += 1;
      }
      index -= 1;
      blocks.push({ header, rows, type: "table" });
      continue;
    }

    if (/^\s*>/.test(line)) {
      flush();
      const body: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index] ?? "")) {
        body.push((lines[index] ?? "").replace(/^\s*>\s?/, ""));
        index += 1;
      }
      index -= 1;
      blocks.push({ text: body.join("\n"), type: "quote" });
      continue;
    }

    const list = line.match(LIST);
    if (list) {
      flush();
      const ordered = /\d/.test(list[2] ?? "");
      const items: ListItem[] = [];
      const start = ordered ? Number.parseInt(list[2] ?? "1", 10) : 1;
      while (index < lines.length) {
        const current = lines[index] ?? "";
        const match = current.match(LIST);
        if (match) {
          const depth = Math.min(4, Math.floor((match[1] ?? "").replace(/\t/g, "  ").length / 2));
          const task = (match[3] ?? "").match(TASK);
          items.push({ checked: task ? task[1] !== " " : null, depth, text: task ? (task[2] ?? "") : (match[3] ?? "") });
        } else if (current.trim() && /^\s{2,}/.test(current) && items.length) {
          const last = items[items.length - 1];
          if (last) last.text += ` ${current.trim()}`;
        } else {
          break;
        }
        index += 1;
      }
      index -= 1;
      blocks.push({ items, ordered, start, type: "list" });
      continue;
    }

    paragraph.push(line);
  }
  flush();
  return blocks;
}

const SAFE_URL = /^(https?:|mailto:)/i;

/** Only http(s) and mailto links are live, as in the web renderer. */
export function safeLinkUrl(url: string) {
  const trimmed = url.trim();
  return SAFE_URL.test(trimmed) ? trimmed : null;
}

/** Inline formatting. Unclosed markers stay literal. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let buffer = "";
  const pushText = () => {
    if (buffer) out.push({ text: buffer, type: "text" });
    buffer = "";
  };
  let index = 0;
  while (index < text.length) {
    const rest = text.slice(index);
    const char = text[index] ?? "";

    if (char === "\\" && index + 1 < text.length && /[\\`*_~[\]()#|>-]/.test(text[index + 1] ?? "")) {
      buffer += text[index + 1];
      index += 2;
      continue;
    }

    if (char === "`") {
      const end = text.indexOf("`", index + 1);
      if (end > index) {
        pushText();
        out.push({ text: text.slice(index + 1, end), type: "code" });
        index = end + 1;
        continue;
      }
    }

    if (char === "[") {
      const link = rest.match(/^\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/);
      if (link) {
        const url = safeLinkUrl(link[2] ?? "");
        pushText();
        if (url) out.push({ children: parseInline(link[1] ?? ""), type: "link", url });
        else out.push(...parseInline(link[1] ?? ""));
        index += link[0].length;
        continue;
      }
    }

    const auto = rest.match(/^https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"]/);
    if (auto && (index === 0 || /\s|\(/.test(text[index - 1] ?? ""))) {
      pushText();
      out.push({ children: [{ text: auto[0], type: "text" }], type: "link", url: auto[0] });
      index += auto[0].length;
      continue;
    }

    const delimiters: [string, "strong" | "em" | "strike"][] = [
      ["**", "strong"],
      ["__", "strong"],
      ["~~", "strike"],
      ["*", "em"],
      ["_", "em"],
    ];
    let matched = false;
    for (const [marker, type] of delimiters) {
      if (!rest.startsWith(marker)) continue;
      // `_` inside a word (snake_case) is not emphasis.
      if (marker.startsWith("_") && index > 0 && /\w/.test(text[index - 1] ?? "")) continue;
      const end = text.indexOf(marker, index + marker.length);
      if (end <= index + marker.length) continue;
      const inner = text.slice(index + marker.length, end);
      if (inner.startsWith(" ") || inner.endsWith(" ")) continue;
      pushText();
      out.push({ children: parseInline(inner), type });
      index = end + marker.length;
      matched = true;
      break;
    }
    if (matched) continue;

    buffer += char;
    index += 1;
  }
  pushText();
  return out;
}

/** Plain text of inline Markdown (accessibility labels, previews). */
export function inlineText(nodes: Inline[]): string {
  return nodes.map((node) => (node.type === "text" || node.type === "code" ? node.text : inlineText(node.children))).join("");
}
