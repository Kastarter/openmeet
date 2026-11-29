import * as WebBrowser from "expo-web-browser";
import { memo, useMemo, type ReactNode } from "react";
import { StyleSheet, Text, View, type TextStyle } from "react-native";
import { isSafeUrl, parseMarkdown, type InlineNode } from "@/lib/chat/markdown";
import { useSession } from "@/lib/session";
import { fonts, radius, space, type as typeScale, useTheme, type Palette } from "@/ui";

/**
 * Chat Markdown (`src/lib/chat/markdown.ts`): paragraphs, code blocks, quotes,
 * lists, bold, italic, strike, code, links and @mentions. Links open in the
 * in-app browser; same-server paths open on the connected server. Mentions of
 * the reader are highlighted more strongly.
 */
export const MessageText = memo(function MessageText({ selfUsername, style, text }: { selfUsername?: string | null; style?: TextStyle; text: string }) {
  const { colors } = useTheme();
  const { serverUrl } = useSession();
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const ctx: InlineContext = { colors, selfUsername, serverUrl };
  const body = [styles.body, { color: colors.text }, style];
  return (
    <View style={styles.blocks}>
      {blocks.map((block, index) => {
        if (block.type === "code") {
          return (
            <View key={index} style={[styles.codeBlock, { backgroundColor: colors.codeBackground }]}>
              <Text maxFontSizeMultiplier={1.6} selectable style={[styles.codeText, { color: colors.text }]}>
                {block.text}
              </Text>
            </View>
          );
        }
        if (block.type === "quote") {
          return (
            <View key={index} style={[styles.quote, { borderColor: colors.borderStrong }]}>
              <Text maxFontSizeMultiplier={typeScale.body.maxScale} style={[body, { color: colors.textSecondary }]}>
                {renderInline(block.children, ctx)}
              </Text>
            </View>
          );
        }
        if (block.type === "list") {
          return (
            <View key={index} style={styles.list}>
              {block.items.map((item, itemIndex) => (
                <View key={itemIndex} style={styles.listItem}>
                  <Text maxFontSizeMultiplier={typeScale.body.maxScale} style={[body, { color: colors.textSecondary }]}>
                    •
                  </Text>
                  <Text maxFontSizeMultiplier={typeScale.body.maxScale} style={[body, styles.listText]}>
                    {renderInline(item, ctx)}
                  </Text>
                </View>
              ))}
            </View>
          );
        }
        return (
          <Text key={index} maxFontSizeMultiplier={typeScale.body.maxScale} style={body}>
            {renderInline(block.children, ctx)}
          </Text>
        );
      })}
    </View>
  );
});

interface InlineContext {
  colors: Palette;
  selfUsername?: string | null;
  serverUrl: string | null;
}

export function openChatLink(url: string, serverUrl: string | null) {
  if (!isSafeUrl(url)) return;
  if (url.startsWith("/")) {
    if (serverUrl) void WebBrowser.openBrowserAsync(`${serverUrl}${url}`);
    return;
  }
  if (/^mailto:/i.test(url)) {
    void import("expo-linking").then((Linking) => Linking.openURL(url));
    return;
  }
  void WebBrowser.openBrowserAsync(url, { dismissButtonStyle: "close", presentationStyle: WebBrowser.WebBrowserPresentationStyle.AUTOMATIC });
}

function renderInline(nodes: InlineNode[], ctx: InlineContext): ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.type) {
      case "text":
        return node.text;
      case "bold":
        return (
          <Text key={index} style={styles.bold}>
            {renderInline(node.children, ctx)}
          </Text>
        );
      case "italic":
        return (
          <Text key={index} style={styles.italic}>
            {renderInline(node.children, ctx)}
          </Text>
        );
      case "strike":
        return (
          <Text key={index} style={styles.strike}>
            {renderInline(node.children, ctx)}
          </Text>
        );
      case "code":
        return (
          <Text key={index} style={[styles.inlineCode, { backgroundColor: ctx.colors.codeBackground, color: ctx.colors.text }]}>
            {` ${node.text} `}
          </Text>
        );
      case "link":
        return (
          <Text
            accessibilityHint="Opens the link"
            accessibilityRole="link"
            key={index}
            onPress={() => openChatLink(node.url, ctx.serverUrl)}
            style={[styles.link, { color: ctx.colors.accentText }]}
            suppressHighlighting={false}
          >
            {node.label}
          </Text>
        );
      case "mention": {
        const me = node.username === ctx.selfUsername || node.username === "all" || node.username === "here";
        return (
          <Text
            key={index}
            style={[styles.mention, { backgroundColor: me ? ctx.colors.mentionBackground : undefined, color: ctx.colors.accentText }]}
          >
            {node.label}
          </Text>
        );
      }
    }
  });
}

const styles = StyleSheet.create({
  blocks: { gap: space.xs + 2 },
  body: { fontSize: typeScale.body.fontSize, letterSpacing: typeScale.body.letterSpacing, lineHeight: typeScale.body.lineHeight },
  bold: { fontWeight: "700" },
  codeBlock: { borderCurve: "continuous", borderRadius: radius.sm, paddingHorizontal: space.md - 2, paddingVertical: space.sm },
  codeText: { fontFamily: fonts.mono, fontSize: typeScale.footnote.fontSize, lineHeight: 18 },
  inlineCode: { fontFamily: fonts.mono, fontSize: typeScale.subhead.fontSize },
  italic: { fontStyle: "italic" },
  link: { textDecorationLine: "underline" },
  list: { gap: space.xxs },
  listItem: { flexDirection: "row", gap: space.sm },
  listText: { flex: 1 },
  mention: { fontWeight: "600" },
  quote: { borderLeftWidth: 3, paddingLeft: space.md - 2 },
  strike: { textDecorationLine: "line-through" },
});
