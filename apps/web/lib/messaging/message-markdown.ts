import type { Root } from "mdast";

export const MESSAGE_MARKDOWN_ELEMENTS = [
  "a",
  "blockquote",
  "br",
  "code",
  "del",
  "em",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "input",
  "li",
  "ol",
  "p",
  "pre",
  "span",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "ul",
] as const;

const SHORTCODE_EMOJI: Readonly<Record<string, string>> = {
  "+1": "👍",
  angry: "😠",
  check: "✅",
  clap: "👏",
  cry: "😢",
  eyes: "👀",
  fire: "🔥",
  heart: "❤️",
  joy: "😂",
  laughing: "😆",
  pray: "🙏",
  rocket: "🚀",
  smile: "😄",
  sob: "😭",
  tada: "🎉",
  thinking: "🤔",
  thumbsup: "👍",
  wave: "👋",
  white_check_mark: "✅",
  wink: "😉",
  x: "❌",
};

const TOKEN_PATTERN =
  /(?<![\p{L}\p{N}._-])(@[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}|#[\p{L}\p{N}][\p{L}\p{N}._-]{0,79}|:[a-zA-Z0-9_+-]{1,64}:)(?![\p{L}\p{N}._-])/gu;
const BLOCKED_MARKDOWN_PARENTS = new Set([
  "code",
  "inlineCode",
  "link",
  "linkReference",
]);

interface MutableMarkdownNode {
  children?: MutableMarkdownNode[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
  type: string;
  value?: string;
}

function textNode(value: string): MutableMarkdownNode {
  return { type: "text", value };
}

function tokenNode(value: string): MutableMarkdownNode {
  if (value.startsWith("@")) {
    return {
      data: {
        hName: "span",
        hProperties: { className: ["portal-messaging-mention-token"] },
      },
      type: "text",
      value,
    };
  }
  if (value.startsWith("#")) {
    return {
      data: {
        hName: "span",
        hProperties: { className: ["portal-messaging-channel-token"] },
      },
      type: "text",
      value,
    };
  }

  const name = value.slice(1, -1).toLocaleLowerCase("en");
  const emoji = SHORTCODE_EMOJI[name];
  return {
    data: {
      hName: "span",
      hProperties: {
        "aria-label": emoji ? name : undefined,
        className: [
          emoji
            ? "portal-messaging-emoji-token"
            : "portal-messaging-custom-emoji-token",
        ],
        role: emoji ? "img" : undefined,
      },
    },
    type: "text",
    value: emoji ?? value,
  };
}

function tokenizeText(value: string) {
  const nodes: MutableMarkdownNode[] = [];
  let cursor = 0;
  for (const match of value.matchAll(TOKEN_PATTERN)) {
    const index = match.index;
    if (index > cursor) nodes.push(textNode(value.slice(cursor, index)));
    nodes.push(tokenNode(match[0]));
    cursor = index + match[0].length;
  }
  if (cursor < value.length) nodes.push(textNode(value.slice(cursor)));
  return nodes.length ? nodes : [textNode(value)];
}

function sanitizeMarkdownTree(parent: MutableMarkdownNode) {
  if (!parent.children) return;
  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children[index];
    if (child.type === "html") {
      // HTML is deliberately converted back to text. React then escapes it, so
      // Rocket.Chat payloads can never introduce elements or event handlers.
      parent.children.splice(index, 1, textNode(child.value ?? ""));
      continue;
    }
    if (
      child.type === "text" &&
      !BLOCKED_MARKDOWN_PARENTS.has(parent.type) &&
      child.value
    ) {
      const tokens = tokenizeText(child.value);
      parent.children.splice(index, 1, ...tokens);
      index += tokens.length - 1;
      continue;
    }
    if (!BLOCKED_MARKDOWN_PARENTS.has(child.type)) sanitizeMarkdownTree(child);
  }
}

export function remarkSafeMessagingMarkdown() {
  return (tree: Root) => sanitizeMarkdownTree(tree as MutableMarkdownNode);
}

export function safeMessagingHref(href: string | undefined) {
  const value = href?.trim();
  if (!value || /[\u0000-\u001F\u007F]/u.test(value)) return null;
  if (
    (value.startsWith("/") && !value.startsWith("//")) ||
    value.startsWith("#") ||
    value.startsWith("?")
  ) {
    return value;
  }
  try {
    const url = new URL(value);
    return new Set(["http:", "https:", "mailto:"]).has(url.protocol)
      ? value
      : null;
  } catch {
    return null;
  }
}
