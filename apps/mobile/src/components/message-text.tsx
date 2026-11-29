import * as WebBrowser from "expo-web-browser";
import { Fragment, type ReactNode } from "react";
import { StyleSheet, Text, View, type TextStyle } from "react-native";
import { fonts, useTheme, type Palette } from "@/lib/theme";

/**
 * Light Markdown for chat messages: paragraphs, ``` code blocks, > quotes,
 * "-" lists, and inline **bold**, *italic*, ~~strike~~, `code`, links and
 * @mentions. Anything else renders as plain text. Only http(s) and mailto
 * links open, matching the web renderer's allowlist.
 */
export function MessageText({ text, style }: { style?: TextStyle; text: string }) {
  const { colors } = useTheme();
  const blocks = parseBlocks(prettifyMentions(text));
  return (
    <View style={styles.blocks}>
      {blocks.map((block, index) => {
        if (block.type === "code") {
          return (
            <View key={index} style={[styles.codeBlock, { backgroundColor: colors.codeBackground }]}>
              <Text style={[styles.codeText, { color: colors.text }]}>{block.text}</Text>
            </View>
          );
        }
        if (block.type === "quote") {
          return (
            <View key={index} style={[styles.quote, { borderColor: colors.separator }]}>
              <Text style={[styles.body, { color: colors.textSecondary }, style]}>{renderInline(block.text, colors)}</Text>
            </View>
          );
        }
        if (block.type === "list") {
          return (
            <View key={index} style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.listItem}>
                  <Text style={[styles.body, { color: colors.textSecondary }]}>•</Text>
                  <Text style={[styles.body, styles.listText, { color: colors.text }, style]}>
                    {renderInline(item, colors)}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        return (
          <Text key={index} style={[styles.body, { color: colors.text }, style]}>
            {renderInline(block.text, colors)}
          </Text>
        );
      })}
    </View>
  );
}

type Block =
  | { type: "code"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string };

/** Rocket.Chat mentions use generated `om_<name>_<hex>` usernames; show the name part. */
function prettifyMentions(text: string) {
  return text.replace(/@om_([a-z0-9.]+?)(?:_[0-9a-f]{8,})?\b/gi, (_, name: string) => {
    const clean = name.replace(/[._]+/g, " ");
    return `@${clean.charAt(0).toUpperCase()}${clean.slice(1)}`;
  });
}

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ text: paragraph.join("\n"), type: "paragraph" });
    paragraph = [];
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (line.trimStart().startsWith("```")) {
      flush();
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").trimStart().startsWith("```")) {
        code.push(lines[index] ?? "");
        index += 1;
      }
      blocks.push({ text: code.join("\n"), type: "code" });
      continue;
    }
    if (/^\s*>\s?/.test(line)) {
      flush();
      const quote = [line.replace(/^\s*>\s?/, "")];
      while (index + 1 < lines.length && /^\s*>\s?/.test(lines[index + 1] ?? "")) {
        index += 1;
        quote.push((lines[index] ?? "").replace(/^\s*>\s?/, ""));
      }
      blocks.push({ text: quote.join("\n"), type: "quote" });
      continue;
    }
    if (/^\s*[-*•]\s+/.test(line)) {
      flush();
      const items = [line.replace(/^\s*[-*•]\s+/, "")];
      while (index + 1 < lines.length && /^\s*[-*•]\s+/.test(lines[index + 1] ?? "")) {
        index += 1;
        items.push((lines[index] ?? "").replace(/^\s*[-*•]\s+/, ""));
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
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\)|https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"]|(?<![\w*])\*[^*\n]+\*(?!\w)|(?<![\w_])_[^_\n]+_(?!\w)|@[A-Z][\w.-]*(?: [A-Z][\w-]*)?)/g;

function openLink(url: string) {
  if (/^(https?:|mailto:)/i.test(url)) void WebBrowser.openBrowserAsync(url);
}

function renderInline(text: string, colors: Palette): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const key = `${start}`;
    if (token.startsWith("**") || token.startsWith("__")) {
      nodes.push(
        <Text key={key} style={styles.bold}>
          {renderInline(token.slice(2, -2), colors)}
        </Text>,
      );
    } else if (token.startsWith("~~")) {
      nodes.push(
        <Text key={key} style={styles.strike}>
          {token.slice(2, -2)}
        </Text>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <Text key={key} style={[styles.inlineCode, { backgroundColor: colors.codeBackground }]}>
          {token.slice(1, -1)}
        </Text>,
      );
    } else if (token.startsWith("[")) {
      const label = token.slice(1, token.indexOf("]("));
      const url = token.slice(token.indexOf("](") + 2, -1);
      nodes.push(
        <Text key={key} style={{ color: colors.accentText }} onPress={() => openLink(url)}>
          {label}
        </Text>,
      );
    } else if (token.startsWith("http")) {
      nodes.push(
        <Text key={key} style={{ color: colors.accentText }} onPress={() => openLink(token)}>
          {token}
        </Text>,
      );
    } else if (token.startsWith("@")) {
      nodes.push(
        <Text key={key} style={[styles.mention, { backgroundColor: colors.accentSoft, color: colors.accentText }]}>
          {token}
        </Text>,
      );
    } else {
      nodes.push(
        <Text key={key} style={styles.italic}>
          {token.slice(1, -1)}
        </Text>,
      );
    }
    last = start + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.map((node, index) => (typeof node === "string" ? <Fragment key={`t${index}`}>{node}</Fragment> : node));
}

const styles = StyleSheet.create({
  blocks: { gap: 6 },
  body: { fontSize: 16, lineHeight: 22 },
  bold: { fontWeight: "600" },
  codeBlock: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 },
  codeText: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18 },
  inlineCode: { fontFamily: fonts.mono, fontSize: 14 },
  italic: { fontStyle: "italic" },
  list: { gap: 2 },
  listItem: { flexDirection: "row", gap: 8 },
  listText: { flex: 1 },
  mention: { fontWeight: "600" },
  quote: { borderLeftWidth: 3, paddingLeft: 10 },
  strike: { textDecorationLine: "line-through" },
});
