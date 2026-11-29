import { router, Stack } from "expo-router";
import { memo, useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { describeError, meetingSlugFromPath, type NotificationItem } from "@/lib/api";
import { formatRelative } from "@/lib/format";
import { useMarkNotificationsRead, useNotificationsQuery } from "@/lib/queries/notifications";
import {
  Dot,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  Icon,
  icons,
  type IconName,
  ListSkeleton,
  Pressable,
  radius,
  space,
  Text,
  useTheme,
} from "@/ui";

const TYPE_ICON: Record<string, IconName> = {
  ai_notes_ready: { android: "auto_awesome", ios: "sparkles" },
  meeting_invited: { android: "calendar_add_on", ios: "calendar.badge.plus" },
  meeting_participant_joined: { android: "group", ios: "person.2.fill" },
  meeting_starting_soon: { android: "alarm", ios: "alarm.fill" },
  mention: { android: "alternate_email", ios: "at" },
};

const FALLBACK_ICON: IconName = { android: "notifications", ios: "bell.fill" };

export default function ActivityScreen() {
  const { colors } = useTheme();
  const notifications = useNotificationsQuery();
  const markRead = useMarkNotificationsRead();
  const [refreshing, setRefreshing] = useState(false);
  const items = notifications.data?.notifications ?? [];
  const unread = notifications.data?.unreadCount ?? 0;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await notifications.refetch().finally(() => setRefreshing(false));
  }, [notifications]);

  const open = useCallback(
    (item: NotificationItem) => {
      if (!item.readAt) markRead.mutate([item.id]);
      if (meetingSlugFromPath(item.href)) router.navigate("/(tabs)/meetings");
    },
    [markRead],
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            unread > 0 ? (
              <Pressable accessibilityLabel="Mark all as read" feedback="opacity" haptic="selection" hitSlop={10} onPress={() => markRead.mutate("all")}>
                <Text tone="accent" variant="bodyStrong">
                  Mark all read
                </Text>
              </Pressable>
            ) : null,
        }}
      />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          notifications.isPending ? (
            <ListSkeleton avatar={36} rows={8} square />
          ) : notifications.isError && !notifications.data ? (
            <ErrorState
              message={describeError(notifications.error)}
              onRetry={() => void notifications.refetch()}
              retrying={notifications.isFetching}
              title="Couldn't load activity"
            />
          ) : (
            <EmptyState icon={icons.bell} message="Mentions, meeting invites and AI notes show up here." title="You're all caught up" />
          )
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ index, item }) => <ActivityRow item={item} last={index === items.length - 1} onPress={open} />}
        style={{ backgroundColor: colors.background }}
        testID="activity-list"
      />
    </>
  );
}

const ActivityRow = memo(function ActivityRow({ item, last, onPress }: { item: NotificationItem; last: boolean; onPress: (item: NotificationItem) => void }) {
  const { colors } = useTheme();
  const unread = !item.readAt;
  return (
    <Pressable
      accessibilityLabel={`${unread ? "Unread. " : ""}${item.title}. ${item.body}. ${formatRelative(item.createdAt)}`}
      feedback="highlight"
      onPress={() => onPress(item)}
      style={styles.row}
    >
      <View style={[styles.iconTile, { backgroundColor: unread ? colors.accentSoft : colors.surfaceRaised }]}>
        <Icon color={unread ? colors.accentText : colors.textSecondary} name={TYPE_ICON[item.type] ?? FALLBACK_ICON} size={17} />
      </View>
      <View style={[styles.body, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.top}>
          <Text numberOfLines={2} style={styles.flex} variant={unread ? "headline" : "bodyStrong"}>
            {item.title}
          </Text>
          <Text tabular tone="tertiary" variant="footnote">
            {formatRelative(item.createdAt)}
          </Text>
          <View style={styles.dotSlot}>{unread ? <Dot /> : null}</View>
        </View>
        {item.body ? (
          <Text numberOfLines={2} tone="secondary" variant="subhead">
            {item.body}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  body: { flex: 1, gap: 3, paddingRight: gutter, paddingVertical: space.md },
  dotSlot: { alignItems: "center", justifyContent: "center", width: 8 },
  flex: { flex: 1 },
  iconTile: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderCurve: "continuous",
    borderRadius: radius.md - 2,
    height: 36,
    justifyContent: "center",
    marginTop: space.md,
    width: 36,
  },
  row: { flexDirection: "row", gap: space.md, paddingLeft: gutter },
  top: { alignItems: "center", flexDirection: "row", gap: space.sm },
});
