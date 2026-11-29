import { router, Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { describeError } from "@/lib/api";
import { formatListTimestamp } from "@/lib/format";
import { formatBytes, useSpaceQuery, type SpaceItem, type SpaceItemKind } from "@/lib/queries/spaces";
import { useSession } from "@/lib/session";
import { EmptyState, ErrorState, gutter, IconButton, type IconName, ListRow, ListRowIcon, ListSkeleton, space, Tag, Text, type TileTint, useTheme } from "@/ui";

const KIND: Record<SpaceItemKind, { icon: IconName; tint: TileTint; title: string }> = {
  doc: { tint: "blue", icon: { android: "description", ios: "doc.text.fill" }, title: "Docs" },
  file: { tint: "gray", icon: { android: "attach_file", ios: "paperclip" }, title: "Files" },
  sheet: { tint: "green", icon: { android: "table_chart", ios: "tablecells.fill" }, title: "Sheets" },
};

export default function SpaceScreen() {
  const { colors } = useTheme();
  const { serverUrl } = useSession();
  const { meetingId, slug, title } = useLocalSearchParams<{ meetingId: string; slug: string; title?: string }>();
  const space_ = useSpaceQuery(meetingId, slug);
  const [refreshing, setRefreshing] = useState(false);
  const sections = useMemo(() => {
    const items = space_.data?.items ?? [];
    return (["doc", "sheet", "file"] as const)
      .map((kind) => ({ data: items.filter((item) => item.kind === kind), key: kind, title: KIND[kind].title }))
      .filter((section) => section.data.length > 0);
  }, [space_.data]);
  const webUrl = serverUrl ? `${serverUrl}/m/${encodeURIComponent(slug)}/space` : null;

  const open = (item: SpaceItem) =>
    router.push({ params: { itemId: item.id, kind: item.kind, meetingId, slug, title: item.title }, pathname: "/spaces/item" });

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: webUrl
            ? () => <IconButton accessibilityLabel="Open the canvas on the web" icon={{ android: "open_in_new", ios: "safari" }} onPress={() => void WebBrowser.openBrowserAsync(webUrl)} />
            : undefined,
          title: space_.data?.meeting.title ?? title ?? "Space",
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          space_.isPending ? (
            <ListSkeleton rows={5} square />
          ) : space_.isError && !space_.data ? (
            <ErrorState message={describeError(space_.error)} onRetry={() => void space_.refetch()} retrying={space_.isFetching} title="Couldn't open this Space" />
          ) : (
            <EmptyState
              action={webUrl ? { label: "Open on the web", onPress: () => void WebBrowser.openBrowserAsync(webUrl) } : undefined}
              icon={{ android: "dashboard", ios: "square.grid.2x2" }}
              message="Docs, sheets and files added to this meeting's canvas show up here."
              title="Nothing on the canvas yet"
            />
          )
        }
        ListHeaderComponent={
          space_.data ? (
            <View style={styles.header}>
              <Tag label={space_.data.role === "edit" ? "Read only here · edit on the web" : "View and comment on the web"} />
            </View>
          ) : undefined
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              setRefreshing(true);
              void space_.refetch().finally(() => setRefreshing(false));
            }}
            refreshing={refreshing}
          />
        }
        renderItem={({ index, item, section }) => (
          <ListRow
            chevron
            detail={
              item.kind === "file" && item.attachment
                ? [item.attachment.filename, formatBytes(item.attachment.sizeBytes)].filter(Boolean).join(" · ")
                : item.createdBy
                  ? `Added by ${item.createdBy.name}`
                  : undefined
            }
            last={index === section.data.length - 1}
            leading={<ListRowIcon tint={KIND[item.kind].tint} icon={KIND[item.kind].icon} />}
            meta={formatListTimestamp(item.updatedAt)}
            onPress={() => open(item)}
            testID={`space-item-${item.kind}-${index}`}
            title={item.title}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text accessibilityRole="header" tone="secondary" variant="footnoteStrong">
              {section.title}
            </Text>
          </View>
        )}
        sections={sections}
        style={{ backgroundColor: colors.background }}
        testID="space-items"
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "flex-start", paddingHorizontal: gutter, paddingTop: space.sm },
  sectionHeader: { paddingBottom: space.xs, paddingHorizontal: gutter, paddingTop: space.lg },
});
