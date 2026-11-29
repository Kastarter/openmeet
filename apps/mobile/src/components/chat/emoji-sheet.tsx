import { memo, useEffect, useMemo, useState } from "react";
import { Keyboard, SectionList, StyleSheet, Text as NativeText, useWindowDimensions, View } from "react-native";
import { EMOJI_CATEGORIES, type EmojiEntry } from "@/lib/chat/emoji-data";
import { searchEmoji } from "@/lib/chat/message-content";
import { gutter, Pressable, radius, SearchField, Sheet, space, Text, useTheme } from "@/ui";

const CELL = 44;

interface Props {
  onClose: () => void;
  onPick: (shortname: string) => void;
  visible: boolean;
}

function chunk<T>(items: T[], size: number) {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += size) rows.push(items.slice(index, index + size));
  return rows;
}

/** The full reaction picker: search by name or keyword, then by category. */
export function EmojiSheet({ onClose, onPick, visible }: Props) {
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState("");
  const columns = Math.max(6, Math.floor((width - gutter * 2) / CELL));
  // Cells share the row evenly so the grid lines up with the search field.
  const cellWidth = Math.floor((width - gutter * 2) / columns);
  // The sheet sits on the screen's bottom edge; keep the grid above the keyboard while searching.
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    const show = Keyboard.addListener("keyboardWillShow", (event) => setKeyboard(event.endCoordinates.height));
    const hide = Keyboard.addListener("keyboardWillHide", () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const pick = (shortname: string) => {
    setQuery("");
    onPick(shortname);
  };

  const sections = useMemo(() => {
    const found = searchEmoji(query);
    if (query.trim()) return [{ data: chunk(found, columns), key: "results", title: found.length ? "Results" : "No emoji match" }];
    return EMOJI_CATEGORIES.map((category) => ({
      data: chunk(
        found.filter((entry) => entry.category === category.key),
        columns,
      ),
      key: category.key,
      title: category.label,
    }));
  }, [columns, query]);

  return (
    <Sheet
      maxHeight={0.75}
      onClose={() => {
        setQuery("");
        onClose();
      }}
      testID="emoji-sheet"
      title="Add reaction"
      visible={visible}
    >
      <View style={styles.search}>
        <SearchField onChangeText={setQuery} placeholder="Search emoji" testID="emoji-search" value={query} />
      </View>
      <SectionList
        initialNumToRender={8}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(row, index) => `${row[0]?.shortname ?? index}`}
        maxToRenderPerBatch={8}
        renderItem={({ item }) => <EmojiRow cellWidth={cellWidth} onPick={pick} row={item} />}
        renderSectionHeader={({ section }) => <SectionTitle title={section.title} />}
        sections={sections}
        stickySectionHeadersEnabled
        style={styles.list}
        windowSize={7}
      />
      {keyboard ? <View style={{ height: Math.max(0, keyboard - 24) }} /> : null}
    </Sheet>
  );
}

function SectionTitle({ title }: { title: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.sectionTitle, { backgroundColor: colors.elevated }]}>
      <Text tone="secondary" uppercase variant="overline">
        {title}
      </Text>
    </View>
  );
}

const EmojiRow = memo(function EmojiRow({ cellWidth, onPick, row }: { cellWidth: number; onPick: (shortname: string) => void; row: EmojiEntry[] }) {
  return (
    <View style={styles.row}>
      {row.map((entry) => (
        <Pressable
          accessibilityLabel={entry.shortname.replace(/_/g, " ")}
          feedback="highlight"
          haptic="selection"
          key={entry.shortname}
          onPress={() => onPick(entry.shortname)}
          style={[styles.cell, { width: cellWidth }]}
          testID={`emoji-${entry.shortname}`}
        >
          <NativeText allowFontScaling={false} style={styles.emoji}>
            {entry.character}
          </NativeText>
        </Pressable>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  cell: { alignItems: "center", borderRadius: radius.sm, height: CELL, justifyContent: "center", width: CELL },
  emoji: { fontSize: 28, lineHeight: 34 },
  list: { flexGrow: 0, minHeight: 320 },
  row: { flexDirection: "row", paddingHorizontal: gutter },
  search: { paddingBottom: space.sm, paddingHorizontal: gutter, paddingTop: space.md },
  sectionTitle: { paddingBottom: space.xs, paddingHorizontal: gutter, paddingTop: space.md },
});
