import { router } from "expo-router";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { ActionItemEditorSheet, ActionItemRow, useActionItemEditing } from "@/components/meetings/action-items-panel";
import { describeError } from "@/lib/api";
import { useActionItems, type ActionItemMeeting, type MeetingActionItem } from "@/lib/queries/action-items";
import { Button, EmptyState, ErrorState, gutter, type IconName, ListSkeleton, Pressable, radius, SearchField, SegmentedControl, space, Text, useTheme } from "@/ui";
import { useRefetchOnFocus } from "@/lib/use-refetch-on-focus";

type TodoFilter = "all" | "done" | "open";

const FILTERS: { label: string; value: TodoFilter }[] = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Done", value: "done" },
];

const TODO_ICON: IconName = { android: "checklist", ios: "checklist" };

interface TodoSection {
  data: MeetingActionItem[];
  meeting: ActionItemMeeting;
}

/** Same match as the web's `normalizeItem`: text, owner, due and meeting title. */
function matches(item: MeetingActionItem, query: string) {
  return `${item.text} ${item.owner ?? ""} ${item.due ?? ""} ${item.meeting?.title ?? ""}`.toLowerCase().includes(query);
}

/** Items grouped by meeting, in the order meetings first appear in the list. */
export function groupTodos(items: MeetingActionItem[]): TodoSection[] {
  const sections = new Map<string, TodoSection>();
  for (const item of items) {
    const meeting = item.meeting ?? { createdAt: item.createdAt, id: item.meetingId, scheduledAt: null, slug: "", title: "Meeting" };
    const section = sections.get(item.meetingId) ?? { data: [], meeting };
    section.data.push(item);
    sections.set(item.meetingId, section);
  }
  return [...sections.values()];
}

/**
 * The To-dos section of the Notes tab: counters, filters, search and the list
 * grouped by meeting. `header` renders above the section's own header (the
 * tab's section pills), inside the list so it scrolls under the large title.
 */
export function TodosView({ header }: { header?: ReactNode }) {
  const { colors } = useTheme();
  const todos = useActionItems();
  useRefetchOnFocus(todos.refetch);
  const editing = useActionItemEditing();
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const items = useMemo(() => todos.data?.items ?? [], [todos.data]);
  const meetings = useMemo(() => todos.data?.meetings ?? [], [todos.data]);
  const openCount = items.filter((item) => !item.done).length;
  const hasQuery = query.trim().length > 0;

  const sections = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const visible = items.filter((item) => (filter === "all" ? true : filter === "open" ? !item.done : item.done) && (!normalized || matches(item, normalized)));
    return groupTodos(visible);
  }, [filter, items, query]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await todos.refetch().finally(() => setRefreshing(false));
  }, [todos]);

  const listEmpty = todos.isPending ? (
    <ListSkeleton avatar={24} rows={6} />
  ) : todos.isError && !todos.data ? (
    <ErrorState message={describeError(todos.error)} onRetry={() => void todos.refetch()} retrying={todos.isFetching} title="Couldn't load to-dos" />
  ) : (
    <EmptyState
      action={hasQuery ? { label: "Clear search", onPress: () => setQuery("") } : undefined}
      icon={TODO_ICON}
      message={hasQuery ? "Try a different task, owner, or meeting name." : "No action items match this view."}
      title={hasQuery ? "No action items match your search" : "Nothing here yet"}
    />
  );

  return (
    <>
      <SectionList
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item.id}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={
          items.length ? (
            <Text style={styles.footer} tone="tertiary" variant="footnote">
              {openCount} open / {items.length} total
            </Text>
          ) : undefined
        }
        ListHeaderComponent={
          <View>
            {header}
            <View style={styles.header}>
              <Text tone="secondary" variant="subhead">
                Action items from AI notes and manual follow-ups across meetings.
              </Text>
              <View style={styles.stats}>
                <Stat label="Open" testID="todos-open-count" value={openCount} />
                <Stat label="Done" value={items.length - openCount} />
                <Stat label="Total" value={items.length} />
              </View>
              {meetings.length > 0 ? (
                <Button icon={{ android: "add", ios: "plus" }} label="Add task" onPress={() => editing.setEditor({ item: null })} testID="todos-add" variant="secondary" />
              ) : null}
              <SegmentedControl accessibilityLabel="Filter action items" onChange={setFilter} options={FILTERS} value={filter} />
              <SearchField onChangeText={setQuery} placeholder="Search action items" testID="todos-search" value={query} />
              {editing.error ? (
                <View accessibilityRole="alert" style={[styles.error, { backgroundColor: colors.dangerSoft }]}>
                  <Text tone="danger" variant="footnote">
                    {editing.error}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ index, item, section }) => (
          <View
            style={[
              styles.rowWrap,
              { backgroundColor: colors.surface },
              index === 0 && { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
              index === section.data.length - 1 && { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
            ]}
          >
            <ActionItemRow
              editable
              item={item}
              last={index === section.data.length - 1}
              onDelete={(row) => editing.onDelete(row, item.meetingId)}
              onEdit={(row) => editing.setEditor({ item: row, meetingId: item.meetingId })}
              onToggle={(row) => editing.onToggle(row, item.meetingId)}
            />
          </View>
        )}
        renderSectionHeader={({ section }) => (
          <Pressable
            accessibilityHint="Opens the meeting notes"
            accessibilityLabel={section.meeting.title}
            accessibilityRole="button"
            feedback="opacity"
            onPress={() => router.push({ params: { meetingId: section.meeting.id, title: section.meeting.title }, pathname: "/meeting/notes" })}
            style={styles.sectionHeader}
            testID={`todos-section-${section.meeting.id}`}
          >
            <Text numberOfLines={1} style={styles.flex} tone="secondary" variant="footnoteStrong">
              {section.meeting.title}
            </Text>
            <Text tone="tertiary" variant="footnote">
              {section.data.filter((item) => !item.done).length} open
            </Text>
          </Pressable>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.groupedBackground }}
        testID="todos-list"
      />
      <ActionItemEditorSheet
        initial={editing.editor?.item ?? null}
        meetingId={editing.editor?.meetingId}
        meetings={meetings}
        onClose={() => editing.setEditor(null)}
        onSubmit={editing.submit}
        visible={Boolean(editing.editor)}
      />
    </>
  );
}

function Stat({ label, testID, value }: { label: string; testID?: string; value: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.surface }]} testID={testID}>
      <Text tone="secondary" variant="footnote">
        {label}
      </Text>
      <Text tabular variant="title3">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: space.xxxl },
  error: { borderCurve: "continuous", borderRadius: radius.md, padding: space.md },
  flex: { flex: 1 },
  footer: { paddingHorizontal: gutter, paddingTop: space.lg },
  header: { gap: space.md, paddingBottom: space.sm, paddingHorizontal: gutter, paddingTop: space.xs },
  rowWrap: { borderCurve: "continuous", marginHorizontal: gutter, overflow: "hidden", paddingLeft: space.xs },
  sectionHeader: { alignItems: "center", flexDirection: "row", gap: space.sm, minHeight: 44, paddingHorizontal: gutter + space.xs, paddingTop: space.md },
  stat: { borderCurve: "continuous", borderRadius: radius.md, flex: 1, gap: 2, paddingHorizontal: space.md, paddingVertical: space.sm },
  stats: { flexDirection: "row", gap: space.sm },
});
