import { openExternalUrl } from "@/lib/browser";
import { memo, useMemo, type ReactNode } from "react";
import { ScrollView, StyleSheet, Text as NativeText, View } from "react-native";
import { parseInline, parseMarkdown, type Block, type Inline } from "@/lib/markdown";
import { fonts, hairline, Icon, interFamilies, radius, space, Text, type TypeVariant, useTheme } from "@/ui";

const HEADING_VARIANT: Record<number, TypeVariant> = { 1: "title2", 2: "title3", 3: "headline", 4: "bodyStrong", 5: "bodyStrong", 6: "bodyStrong" };

function InlineNodes({ nodes }: { nodes: Inline[] }) {
  const { colors } = useTheme();
  return (
    <>
      {nodes.map((node, index) => {
        switch (node.type) {
          case "text":
            return node.text;
          case "strong":
            return (
              <NativeText key={index} style={styles.strong}>
                <InlineNodes nodes={node.children} />
              </NativeText>
            );
          case "em":
            return (
              <NativeText key={index} style={styles.em}>
                <InlineNodes nodes={node.children} />
              </NativeText>
            );
          case "strike":
            return (
              <NativeText key={index} style={styles.strike}>
                <InlineNodes nodes={node.children} />
              </NativeText>
            );
          case "code":
            return (
              <NativeText key={index} style={[styles.inlineCode, { backgroundColor: colors.codeBackground }]}>
                {node.text}
              </NativeText>
            );
          case "link":
            return (
              <NativeText
                accessibilityRole="link"
                key={index}
                onPress={() => openExternalUrl(node.url)}
                style={[styles.link, { color: colors.accentText }]}
                suppressHighlighting={false}
              >
                <InlineNodes nodes={node.children} />
              </NativeText>
            );
        }
      })}
    </>
  );
}

function Paragraph({ text, tone, variant = "body" }: { text: string; tone?: "primary" | "secondary"; variant?: TypeVariant }) {
  const nodes = useMemo(() => parseInline(text), [text]);
  return (
    <Text selectable tone={tone} variant={variant}>
      <InlineNodes nodes={nodes} />
    </Text>
  );
}

function BlockView({ block }: { block: Block }) {
  const { colors } = useTheme();
  switch (block.type) {
    case "heading":
      return (
        <View accessibilityRole="header" style={block.level <= 2 ? styles.headingLarge : styles.heading}>
          <Paragraph text={block.text} variant={HEADING_VARIANT[block.level] ?? "bodyStrong"} />
        </View>
      );
    case "paragraph":
      return <Paragraph text={block.text} />;
    case "quote":
      return (
        <View style={[styles.quote, { borderColor: colors.borderStrong }]}>
          <Paragraph text={block.text} tone="secondary" />
        </View>
      );
    case "rule":
      return <View style={[styles.rule, { backgroundColor: colors.separator }]} />;
    case "code":
      return (
        <ScrollView
          contentContainerStyle={styles.codeContent}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.code, { backgroundColor: colors.codeBackground }]}
        >
          <NativeText selectable style={[styles.codeText, { color: colors.text }]}>
            {block.text}
          </NativeText>
        </ScrollView>
      );
    case "list":
      return (
        <View style={styles.list}>
          {block.items.map((item, index) => {
            const marker = item.checked !== null ? null : block.ordered && item.depth === 0 ? `${block.start + index}.` : "•";
            return (
              <View
                accessibilityLabel={item.checked !== null ? `${item.checked ? "Done" : "To do"}: ${item.text}` : undefined}
                key={index}
                style={[styles.listItem, { paddingLeft: item.depth * space.lg }]}
              >
                <View style={styles.marker}>
                  {item.checked !== null ? (
                    <Icon
                      color={item.checked ? colors.accent : colors.textTertiary}
                      name={item.checked ? { android: "check_box", ios: "checkmark.square.fill" } : { android: "check_box_outline_blank", ios: "square" }}
                      size={17}
                    />
                  ) : (
                    <Text tabular tone="secondary">
                      {marker}
                    </Text>
                  )}
                </View>
                <View style={styles.flex}>
                  <Paragraph text={item.text} />
                </View>
              </View>
            );
          })}
        </View>
      );
    case "table":
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.table, { borderColor: colors.border }]}>
          <View>
            {[block.header, ...block.rows].map((row, rowIndex) => (
              <View
                key={rowIndex}
                style={[
                  styles.tableRow,
                  rowIndex === 0 && { backgroundColor: colors.surfaceRaised },
                  rowIndex > 0 && { borderTopColor: colors.separator, borderTopWidth: hairline },
                ]}
              >
                {row.map((cell, cellIndex) => (
                  <View key={cellIndex} style={styles.tableCell}>
                    <Paragraph text={cell} variant={rowIndex === 0 ? "subheadStrong" : "subhead"} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      );
  }
}

/** Renders Markdown (AI replies, Space docs) with the app's type scale; text is selectable. */
export const Markdown = memo(function Markdown({ children, footer }: { children: string; footer?: ReactNode }) {
  const blocks = useMemo(() => parseMarkdown(children), [children]);
  return (
    <View style={styles.blocks}>
      {blocks.map((block, index) => (
        <BlockView block={block} key={index} />
      ))}
      {footer}
    </View>
  );
});

const styles = StyleSheet.create({
  blocks: { gap: space.sm + 2 },
  code: { borderCurve: "continuous", borderRadius: radius.sm, flexGrow: 0 },
  codeContent: { padding: space.md },
  codeText: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 19 },
  em: { fontStyle: "italic" },
  flex: { flex: 1 },
  heading: { marginTop: space.xs },
  headingLarge: { marginTop: space.sm },
  inlineCode: { fontFamily: fonts.mono, fontSize: 14 },
  link: { textDecorationLine: "underline" },
  list: { gap: space.xs },
  listItem: { flexDirection: "row", gap: space.sm },
  marker: { alignItems: "flex-end", minWidth: 18, paddingTop: 1 },
  quote: { borderLeftWidth: 3, paddingLeft: space.md },
  rule: { height: hairline, marginVertical: space.xs },
  strike: { textDecorationLine: "line-through" },
  strong: { fontFamily: interFamilies.bold },
  table: { borderCurve: "continuous", borderRadius: radius.sm, borderWidth: hairline, flexGrow: 0 },
  tableCell: { minWidth: 96, paddingHorizontal: space.md, paddingVertical: space.sm, width: 160 },
  tableRow: { flexDirection: "row" },
});
