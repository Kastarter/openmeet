import { Fragment } from "react";
import { StyleSheet, View } from "react-native";
import { parseInline, parseNotes } from "@/lib/meetings/notes-markdown";
import { fonts, hairline, Icon, interFamilies, space, Text, useTheme } from "@/ui";

function Inline({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <>
      {parseInline(text).map((span, index) => (
        <Text
          key={index}
          style={[
            span.bold && styles.bold,
            span.italic && styles.italic,
            span.code && { backgroundColor: colors.codeBackground, fontFamily: fonts.mono },
          ]}
          variant="body"
        >
          {span.text}
        </Text>
      ))}
    </>
  );
}

/** AI notes Markdown, rendered with the app's type scale. */
export function NotesMarkdown({ markdown }: { markdown: string }) {
  const { colors } = useTheme();
  const blocks = parseNotes(markdown);
  return (
    <View style={styles.blocks}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return (
              <Text accessibilityRole="header" key={index} style={index > 0 && styles.headingGap} variant={block.level === 1 ? "title3" : "headline"}>
                {block.text}
              </Text>
            );
          case "paragraph":
            return (
              <Text key={index} selectable variant="body">
                <Inline text={block.text} />
              </Text>
            );
          case "quote":
            return (
              <View key={index} style={[styles.quote, { borderColor: colors.borderStrong }]}>
                <Text tone="secondary" variant="body">
                  <Inline text={block.text} />
                </Text>
              </View>
            );
          case "rule":
            return <View key={index} style={[styles.rule, { backgroundColor: colors.separator }]} />;
          case "list":
            return (
              <View key={index} style={styles.list}>
                {block.items.map((item, itemIndex) => (
                  <View key={itemIndex} style={styles.item}>
                    {item.checked !== null ? (
                      <Icon
                        color={item.checked ? colors.success : colors.textTertiary}
                        name={item.checked ? { android: "check_box", ios: "checkmark.square.fill" } : { android: "check_box_outline_blank", ios: "square" }}
                        size={16}
                        style={styles.marker}
                      />
                    ) : (
                      <Text style={styles.bullet} tabular tone="tertiary" variant="body">
                        {block.ordered ? `${itemIndex + 1}.` : "•"}
                      </Text>
                    )}
                    <Text selectable style={styles.flex} variant="body">
                      <Inline text={item.text} />
                    </Text>
                  </View>
                ))}
              </View>
            );
          default:
            return <Fragment key={index} />;
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: space.sm + 2 },
  bold: { fontFamily: interFamilies.semibold },
  bullet: { minWidth: 16 },
  flex: { flex: 1 },
  headingGap: { marginTop: space.sm },
  italic: { fontStyle: "italic" },
  item: { flexDirection: "row", gap: space.sm },
  list: { gap: space.xs + 2 },
  marker: { marginTop: 3 },
  quote: { borderLeftWidth: 3, paddingLeft: space.md },
  rule: { height: hairline, marginVertical: space.xs },
});
