import { router } from "expo-router";
import { memo, type ReactNode, useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { StatusPill } from "@/components/status-pill";
import { describeError } from "@/lib/api";
import { useMeetingTimeZone } from "@/lib/queries/meetings";
import {
  filterRecordings,
  RECORDING_STATUS_BADGE,
  recordingMetaLine,
  type RecordingSummary,
  useRecordingsQuery,
} from "@/lib/queries/recordings";
import {
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  Icon,
  type IconName,
  icons,
  ListSkeleton,
  Pressable,
  radius,
  SearchField,
  space,
  Text,
  useTheme,
} from "@/ui";
import { useRefetchOnFocus } from "@/lib/use-refetch-on-focus";

const VIDEO_ICON: IconName = icons.video;
const LOCK_ICON: IconName = { android: "lock", ios: "lock.fill" };

/** Recordings section of the Meetings tab. `header` (the section switch) renders above the list, inside its one scroller. */
export function RecordingsView({ header }: { header?: ReactNode }) {
  const { colors } = useTheme();
  const { timeZone } = useMeetingTimeZone();
  const recordings = useRecordingsQuery();
  useRefetchOnFocus(recordings.refetch);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const rows = useMemo(
    () => filterRecordings(recordings.data ?? [], query),
    [query, recordings.data],
  );
  const hasQuery = query.trim().length > 0;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await recordings.refetch().finally(() => setRefreshing(false));
  }, [recordings]);

  const open = useCallback((item: RecordingSummary) => {
    router.push({
      params: { meetingId: item.meetingId, recordingId: item.id },
      pathname: "/meeting/recording",
    });
  }, []);

  const listEmpty = recordings.isPending ? (
    <ListSkeleton avatar={44} rows={6} square />
  ) : recordings.isError && !recordings.data ? (
    <ErrorState
      message={describeError(recordings.error)}
      onRetry={() => void recordings.refetch()}
      retrying={recordings.isFetching}
      title="Couldn't load recordings"
    />
  ) : hasQuery ? (
    <EmptyState
      action={{ label: "Clear search", onPress: () => setQuery("") }}
      icon={VIDEO_ICON}
      message="Try a different meeting title."
      title="No recordings match your search"
    />
  ) : (
    <EmptyState
      icon={VIDEO_ICON}
      message="Recordings from meetings you can access will appear here."
      title="No recordings yet"
    />
  );

  return (
    <FlatList
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      data={rows}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={(item) => item.id}
      ListEmptyComponent={listEmpty}
      ListHeaderComponent={
        <>
          {header}
          <View style={styles.header}>
            <Text tone="secondary" variant="subhead">
              Play back, share, and manage your meeting recordings.
            </Text>
            <SearchField
              onChangeText={setQuery}
              placeholder="Search recordings"
              testID="recordings-search"
              value={query}
            />
          </View>
        </>
      }
      refreshControl={
        <RefreshControl onRefresh={refresh} refreshing={refreshing} />
      }
      renderItem={({ index, item }) => (
        <RecordingRow
          first={index === 0}
          item={item}
          last={index === rows.length - 1}
          onOpen={open}
          timeZone={timeZone}
        />
      )}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="recordings-list"
    />
  );
}

const RecordingRow = memo(function RecordingRow({
  first,
  item,
  last,
  onOpen,
  timeZone,
}: {
  first: boolean;
  item: RecordingSummary;
  last: boolean;
  onOpen: (item: RecordingSummary) => void;
  timeZone: string;
}) {
  const { colors } = useTheme();
  const failed = item.status === "failed";
  const ready = item.status === "ready";
  const status =
    RECORDING_STATUS_BADGE[item.status] ?? RECORDING_STATUS_BADGE.processing;
  const meta = recordingMetaLine(item, timeZone);

  return (
    <Pressable
      accessibilityHint={ready ? "Plays the recording" : undefined}
      accessibilityLabel={[
        item.meetingTitle,
        meta,
        status.label,
        item.passwordProtected ? "Password protected" : null,
      ]
        .filter(Boolean)
        .join(". ")}
      accessibilityRole="button"
      accessibilityState={{ disabled: !ready }}
      disabled={!ready}
      feedback="highlight"
      onPress={() => onOpen(item)}
      style={[
        styles.row,
        { backgroundColor: colors.surface },
        first && {
          borderTopLeftRadius: radius.lg,
          borderTopRightRadius: radius.lg,
        },
        last && {
          borderBottomLeftRadius: radius.lg,
          borderBottomRightRadius: radius.lg,
        },
      ]}
      testID={`recordings-row-${item.id}`}
    >
      <View
        style={[
          styles.iconTile,
          {
            backgroundColor: failed ? colors.dangerSoft : colors.surfaceRaised,
          },
        ]}
      >
        <Icon
          color={failed ? colors.danger : colors.accentText}
          name={failed ? icons.alert : VIDEO_ICON}
          size={20}
        />
      </View>
      <View
        style={[
          styles.body,
          !last && {
            borderBottomColor: colors.separator,
            borderBottomWidth: hairline,
          },
        ]}
      >
        <View style={styles.titleLine}>
          <Text numberOfLines={1} style={styles.title} variant="headline">
            {item.meetingTitle}
          </Text>
          {item.passwordProtected ? (
            <Icon color={colors.textSecondary} name={LOCK_ICON} size={13} />
          ) : null}
        </View>
        <Text
          color={failed ? colors.danger : undefined}
          tone={failed ? undefined : "secondary"}
          variant="footnote"
        >
          {meta}
        </Text>
        <View style={styles.pills}>
          <StatusPill label={status.label} tone={status.tone} />
          {item.hasTranscript ? (
            <StatusPill label="Transcript" tone="accent" />
          ) : null}
          {item.passwordProtected ? (
            <StatusPill label="Password protected" tone="neutral" />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  body: { flex: 1, gap: 3, paddingRight: gutter, paddingVertical: space.md },
  content: { paddingBottom: space.xxxl },
  header: {
    gap: space.md,
    paddingBottom: space.lg,
    paddingHorizontal: gutter,
    paddingTop: space.xs,
  },
  iconTile: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.sm,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.xs,
    marginTop: space.xs,
  },
  row: {
    alignItems: "center",
    borderCurve: "continuous",
    flexDirection: "row",
    gap: space.md,
    marginHorizontal: gutter,
    overflow: "hidden",
    paddingLeft: gutter,
  },
  title: { flexShrink: 1 },
  titleLine: { alignItems: "center", flexDirection: "row", gap: space.xs },
});
