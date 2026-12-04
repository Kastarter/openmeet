import { router } from "expo-router";
import { memo, type ReactNode, useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { TodosView } from "@/components/todos/todos-view";
import { useTabSection } from "@/lib/use-tab-press-reset";
import { describeError } from "@/lib/api";
import { useActionItems } from "@/lib/queries/action-items";
import { useMeetingTimeZone } from "@/lib/queries/meetings";
import {
  NOTES_SEARCH_DEBOUNCE_MS,
  normalizeNotesStatus,
  notesMetaLine,
  notesStatusLabel,
  useDebouncedValue,
  useNotesQuery,
  useNotesSearch,
  type NotesRowItem,
} from "@/lib/queries/notes";
import { EmptyState, ErrorState, gutter, hairline, Icon, type IconName, ListSkeleton, Pressable, radius, SearchField, SectionTabs, type SectionTabOption, space, Text, useTheme } from "@/ui";
import { useRefetchOnFocus } from "@/lib/use-refetch-on-focus";

const FILE_ICON: IconName = { android: "description", ios: "doc.text" };

type NotesSection = "notes" | "todos";

/** Notes tab: Notes | To-dos, kept in the `view` route param so `openmeet:///notes?view=todos` deep links work. */
export default function NotesScreen() {
  const [view, selectView] = useTabSection<NotesSection>(["notes", "todos"], "notes");
  const todos = useActionItems();
  const openTodos = useMemo(() => (todos.data?.items ?? []).filter((item) => !item.done).length, [todos.data]);
  const options = useMemo<SectionTabOption<NotesSection>[]>(
    () => [
      { label: "Notes", value: "notes" },
      { badge: openTodos, label: "To-dos", value: "todos" },
    ],
    [openTodos],
  );
  const tabs = (
    <View style={styles.tabs}>
      <SectionTabs accessibilityLabel="Notes sections" onChange={selectView} options={options} testID="notes-sections" value={view} />
    </View>
  );
  return view === "todos" ? <TodosView header={tabs} /> : <NotesList header={tabs} />;
}

function NotesList({ header }: { header: ReactNode }) {
  const { colors } = useTheme();
  const { timeZone } = useMeetingTimeZone();
  const notes = useNotesQuery();
  useRefetchOnFocus(notes.refetch);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const debouncedQuery = useDebouncedValue(query, NOTES_SEARCH_DEBOUNCE_MS);
  const hasQuery = query.trim().length > 0;
  const search = useNotesSearch(hasQuery ? debouncedQuery : "");
  // Between a keystroke and its debounced request the web shows "Searching…", not stale rows.
  const searchLoading = hasQuery && (debouncedQuery.trim() !== query.trim() || search.isPending || (search.isFetching && search.isPlaceholderData));
  const searchError = hasQuery && !searchLoading && search.isError;

  const rows = useMemo<NotesRowItem[]>(() => (hasQuery ? (search.data ?? []) : (notes.data ?? [])), [hasQuery, notes.data, search.data]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([notes.refetch(), hasQuery ? search.refetch() : null]).finally(() => setRefreshing(false));
  }, [hasQuery, notes, search]);

  const open = useCallback((item: NotesRowItem) => {
    router.push({ params: { meetingId: item.id, title: item.title }, pathname: "/meeting/notes" });
  }, []);

  const showRows = !(hasQuery && (searchLoading || searchError));
  const listEmpty = hasQuery ? (
    searchLoading ? (
      <View style={[styles.notice, { backgroundColor: colors.surface, borderColor: colors.separator }]}>
        <Text tone="secondary" variant="subhead">
          Searching meeting notes and transcripts…
        </Text>
      </View>
    ) : searchError ? (
      <View accessibilityRole="alert" style={[styles.notice, { backgroundColor: colors.surface, borderColor: colors.danger }]} testID="notes-search-error">
        <Text color={colors.danger} variant="subhead">
          Search is temporarily unavailable. Try again in a moment.
        </Text>
      </View>
    ) : (
      <EmptyState
        action={{ label: "Clear search", onPress: () => setQuery("") }}
        icon={FILE_ICON}
        message="Try a different title, note, or transcript phrase."
        title="No notes match your search"
      />
    )
  ) : notes.isPending ? (
    <ListSkeleton avatar={44} rows={8} square />
  ) : notes.isError && !notes.data ? (
    <ErrorState message={describeError(notes.error)} onRetry={() => void notes.refetch()} retrying={notes.isFetching} title="Couldn't load notes" />
  ) : (
    <EmptyState icon={FILE_ICON} message="Summaries from your meetings will appear here." title="No notes yet" />
  );

  return (
    <FlatList
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      data={showRows ? rows : []}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={(item) => item.id}
      ListEmptyComponent={listEmpty}
      ListHeaderComponent={
        <View>
          {header}
          <View style={styles.header}>
            <Text tone="secondary" variant="subhead">
              Every meeting summary, in one place.
            </Text>
            <SearchField onChangeText={setQuery} placeholder="Search notes" testID="notes-search" value={query} />
          </View>
        </View>
      }
      refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
      renderItem={({ index, item }) => (
        <NoteRow first={index === 0} item={item} last={index === rows.length - 1} onOpen={open} timeZone={timeZone} />
      )}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="notes-list"
    />
  );
}

const NoteRow = memo(function NoteRow({
  first,
  item,
  last,
  onOpen,
  timeZone,
}: {
  first: boolean;
  item: NotesRowItem;
  last: boolean;
  onOpen: (item: NotesRowItem) => void;
  timeZone: string;
}) {
  const { colors } = useTheme();
  const ready = normalizeNotesStatus(item).filter === "ready";
  const status = notesStatusLabel(item);
  const meta = notesMetaLine(item, timeZone);

  return (
    <Pressable
      accessibilityHint="Opens the meeting notes"
      accessibilityLabel={[item.title, meta, status].filter(Boolean).join(". ")}
      accessibilityRole="button"
      feedback="highlight"
      onPress={() => onOpen(item)}
      style={[
        styles.row,
        { backgroundColor: colors.surface },
        first && { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
        last && { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
      ]}
      testID={`notes-row-${item.id}`}
    >
      <View style={[styles.iconTile, { backgroundColor: colors.surfaceRaised }]}>
        <Icon color={colors.accentText} name={FILE_ICON} size={20} />
      </View>
      <View style={[styles.body, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.text}>
          <Text numberOfLines={1} variant="headline">
            {item.title}
          </Text>
          {meta ? (
            <Text tone="secondary" variant="footnote">
              {meta}
            </Text>
          ) : null}
        </View>
        {ready ? (
          <View style={[styles.badge, { backgroundColor: colors.successSoft }]}>
            <Text color={colors.success} variant="captionStrong">
              {status}
            </Text>
          </View>
        ) : (
          <Text tone="secondary" variant="caption">
            {status}
          </Text>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  badge: { borderCurve: "continuous", borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 3 },
  body: { alignItems: "center", flex: 1, flexDirection: "row", gap: space.sm, paddingRight: gutter, paddingVertical: space.md },
  content: { paddingBottom: space.xxxl },
  header: { gap: space.md, paddingBottom: space.lg, paddingHorizontal: gutter, paddingTop: space.xs },
  iconTile: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.sm,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  notice: { borderCurve: "continuous", borderRadius: radius.lg, borderWidth: hairline, marginHorizontal: gutter, padding: space.xl },
  row: { alignItems: "center", borderCurve: "continuous", flexDirection: "row", gap: space.md, marginHorizontal: gutter, overflow: "hidden", paddingLeft: gutter },
  tabs: { paddingBottom: space.sm, paddingTop: space.xs },
  text: { flex: 1, gap: 3 },
});
