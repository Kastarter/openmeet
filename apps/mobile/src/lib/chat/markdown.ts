/**
 * Chat Markdown, the subset OpenMeet's web chat renders: paragraphs, ``` code
 * blocks, > quotes, "-" lists, and inline **bold**, *italic*, ~~strike~~,
 * `code`, [links](url), bare URLs and @mentions. Parsing is pure (unit tested);
 * `MessageText` renders the tree. Anything else stays plain text.
 */

export type InlineNode =
  | { type: "text"; text: string }
  | { children: InlineNode[]; type: "bold" | "italic" | "strike" }
  | { text: string; type: "code" }
  | { label: string; type: "link"; url: string }
  | { label: string; type: "mention"; username: string };

export type Block =
  | { text: string; type: "code" }
  | { items: InlineNode[][]; type: "list" }
  | { children: InlineNode[]; type: "paragraph" }
  | { children: InlineNode[]; type: "quote" };

const FENCE = /^\s*```/;
const QUOTE = /^\s*>\s?/;
const BULLET = /^\s*[-*•]\s+/;

export function parseMarkdown(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ children: parseInline(paragraph.join("\n")), type: "paragraph" });
    paragraph = [];
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (FENCE.test(line)) {
      flush();
      const code: string[] = [];
      // ```js on the opening line names a language; it isn't content.
      const rest = line.trimStart().slice(3);
      if (rest.includes("```")) {
        blocks.push({ text: rest.slice(0, rest.indexOf("```")), type: "code" });
        continue;
      }
      index += 1;
      while (index < lines.length && !FENCE.test(lines[index] ?? "")) {
        code.push(lines[index] ?? "");
        index += 1;
      }
      blocks.push({ text: code.join("\n"), type: "code" });
      continue;
    }
    if (QUOTE.test(line)) {
      flush();
      const quote = [line.replace(QUOTE, "")];
      while (index + 1 < lines.length && QUOTE.test(lines[index + 1] ?? "")) {
        index += 1;
        quote.push((lines[index] ?? "").replace(QUOTE, ""));
      }
      blocks.push({ children: parseInline(quote.join("\n")), type: "quote" });
      continue;
    }
    if (BULLET.test(line)) {
      flush();
      const items = [parseInline(line.replace(BULLET, ""))];
      while (index + 1 < lines.length && BULLET.test(lines[index + 1] ?? "")) {
        index += 1;
        items.push(parseInline((lines[index] ?? "").replace(BULLET, "")));
      }
      blocks.push({ items, type: "list" });
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    paragraph.push(line.replace(/^#{1,6}\s+/, ""));
  }
  flush();
  return blocks;
}

const INLINE =
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"]|(?<![\w*])\*[^*\n]+\*(?!\w)|(?<![\w_@])_[^_\n]+_(?!\w)|(?<![\w@])@[A-Za-z0-9][\w.-]*[A-Za-z0-9_]|(?<![\w@])@[A-Za-z0-9])/g;

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let last = 0;
  const pushText = (value: string) => {
    if (!value) return;
    const previous = nodes[nodes.length - 1];
    if (previous?.type === "text") previous.text += value;
    else nodes.push({ text: value, type: "text" });
  };
  for (const match of text.matchAll(INLINE)) {
    const token = match[0];
    const start = match.index ?? 0;
    pushText(text.slice(last, start));
    last = start + token.length;
    if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push({ children: parseInline(token.slice(2, -2)), type: "bold" });
    } else if (token.startsWith("~~")) {
      nodes.push({ children: parseInline(token.slice(2, -2)), type: "strike" });
    } else if (token.startsWith("`")) {
      nodes.push({ text: token.slice(1, -1), type: "code" });
    } else if (token.startsWith("[")) {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const url = token.slice(split + 2, -1);
      if (isSafeUrl(url)) nodes.push({ label, type: "link", url });
      else pushText(label);
    } else if (token.startsWith("http")) {
      nodes.push({ label: token, type: "link", url: token });
    } else if (token.startsWith("@")) {
      const username = token.slice(1);
      nodes.push({ label: `@${mentionLabel(username)}`, type: "mention", username });
    } else {
      nodes.push({ children: parseInline(token.slice(1, -1)), type: "italic" });
    }
  }
  pushText(text.slice(last));
  return nodes;
}

/** Only http(s), mailto and same-server paths open, matching the web renderer's allowlist. */
export function isSafeUrl(url: string) {
  return /^(https?:|mailto:)/i.test(url) || (url.startsWith("/") && !url.startsWith("//"));
}

/**
 * Rocket.Chat usernames for portal people are generated as
 * `om_<first name>_<hex>`; show the name part ("@om_maya_8dfc3a70ca" → "Maya").
 * Other usernames (`all`, `here`, bots) stay as they are.
 */
export function mentionLabel(username: string) {
  const match = /^om_([a-z0-9.]+?)(?:_[0-9a-z]{6,})?$/i.exec(username);
  if (!match?.[1]) return username;
  const clean = match[1].replace(/[._]+/g, " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/** Plain text for previews and VoiceOver: markup stripped, mentions as names. */
export function plainText(text: string) {
  return parseMarkdown(text)
    .map((block) => {
      if (block.type === "code") return block.text;
      if (block.type === "list") return block.items.map(inlineText).join(", ");
      return inlineText(block.children);
    })
    .join(" ")
    .trim();
}

function inlineText(nodes: InlineNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text" || node.type === "code") return node.text;
      if (node.type === "link" || node.type === "mention") return node.label;
      return inlineText(node.children);
    })
    .join("");
}
