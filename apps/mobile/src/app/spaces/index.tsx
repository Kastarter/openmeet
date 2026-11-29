import { router } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl } from "react-native";
import { describeError } from "@/lib/api";
import { formatListTimestamp } from "@/lib/format";
import { useSpacesQuery, type SpaceSummary } from "@/lib/queries/spaces";
import { EmptyState, ErrorState, ListRow, ListRowIcon, ListSkeleton, useTheme } from "@/ui";

function summary(space: SpaceSummary) {
  const parts = [
    space.counts.doc ? `${space.counts.doc} ${space.counts.doc === 1 ? "doc" : "docs"}` : null,
    space.counts.sheet ? `${space.counts.sheet} ${space.counts.sheet === 1 ? "sheet" : "sheets"}` : null,
    space.counts.file ? `${space.counts.file} ${space.counts.file === 1 ? "file" : "files"}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Empty canvas";
}

export default function SpacesScreen() {
  const { colors } = useTheme();
  const spaces = useSpacesQuery();
  const [refreshing, setRefreshing] = useState(false);
  const data = spaces.data ?? [];

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(space) => space.id}
      ListEmptyComponent={
        spaces.isPending ? (
          <ListSkeleton rows={6} square />
        ) : spaces.isError && !spaces.data ? (
          <ErrorState message={describeError(spaces.error)} onRetry={() => void spaces.refetch()} retrying={spaces.isFetching} title="Couldn't load Spaces" />
        ) : (
          <EmptyState
            action={{ label: "Open Meetings", onPress: () => router.navigate("/(tabs)/meetings") }}
            icon={{ android: "dashboard", ios: "square.grid.2x2" }}
            message="Each meeting has a Space for its docs, sheets and files. Open one from a meeting on the web; it shows up here to read."
            title="No Spaces yet"
          />
        )
      }
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void spaces.refetch().finally(() => setRefreshing(false));
          }}
          refreshing={refreshing}
        />
      }
      renderItem={({ index, item }) => (
        <ListRow
          chevron
          detail={summary(item)}
          last={index === data.length - 1}
          leading={<ListRowIcon color="#FF9500" icon={{ android: "dashboard", ios: "square.grid.2x2.fill" }} />}
          meta={formatListTimestamp(item.updatedAt)}
          onPress={() => router.push({ params: { meetingId: item.meeting.id, slug: item.meeting.slug, title: item.meeting.title }, pathname: "/spaces/[meetingId]" })}
          testID={`space-${index}`}
          title={item.meeting.title}
        />
      )}
      style={{ backgroundColor: colors.background }}
      testID="spaces-list"
    />
  );
}
