import { useQueryClient } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, View } from "react-native";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { PushPrompt } from "@/components/push-prompt";
import { UpdatesView } from "@/components/updates/updates-view";
import {
  ACTIVITY_FILTERS,
  groupActivityByDay,
  unreadIn,
  type ActivityFilter,
} from "@/lib/activity";
import {
  describeError,
  type CalendarEvent,
  type NotificationItem,
} from "@/lib/api";
import { formatRelative } from "@/lib/format";
import { hrefForPush, pushDataFromNotification } from "@/lib/push/deep-link";
import {
  useMarkNotificationsRead,
  useNotificationsQuery,
} from "@/lib/queries/notifications";
import { useUpdatesQuery } from "@/lib/queries/updates";
import { queryKeys } from "@/lib/query/keys";
import {
  Dot,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  haptics,
  HeaderTextButton,
  Icon,
  type IconName,
  icons,
  ListSkeleton,
  Pressable,
  radius,
  SectionHeader,
  SectionTabs,
  SegmentedControl,
  space,
  Text,
  useTheme,
} from "@/ui";

const TYPE_ICON: Record<string, IconName> = {
  action_item_assigned: { android: "checklist", ios: "checklist" },
  ai_notes_ready: { android: "auto_awesome", ios: "sparkles" },
  call_invite: { android: "call", ios: "phone.fill" },
  meeting_cancelled: { android: "event_busy", ios: "calendar.badge.minus" },
  meeting_invited: { android: "calendar_add_on", ios: "calendar.badge.plus" },
  meeting_participant_joined: { android: "group", ios: "person.2.fill" },
  meeting_starting_soon: { android: "alarm", ios: "alarm.fill" },
  mention: { android: "alternate_email", ios: "at" },
};

const FALLBACK_ICON: IconName = { android: "notifications", ios: "bell.fill" };

const EMPTY_COPY: Record<ActivityFilter, { message: string; title: string }> = {
  all: {
    message: "Mentions, calls, meeting invites and AI notes show up here.",
    title: "You're all caught up",
  },
  calls: {
    message:
      "Calls to you from a direct message, and people joining your meetings, show up here.",
    title: "No calls",
  },
  meetings: {
    message: "Invites, reminders and AI notes for your meetings show up here.",
    title: "No meeting updates",
  },
  mentions: {
    message: "When someone @mentions you in a conversation, it shows up here.",
    title: "No mentions",
  },
};

type ActivityView = "activity" | "updates";

export default function ActivityScreen() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ view?: string }>();
  const view: ActivityView = params.view === "updates" ? "updates" : "activity";
  const updates = useUpdatesQuery();
  const updateCount = updates.data?.cards.length ?? 0;
  const queryClient = useQueryClient();
  const notifications = useNotificationsQuery();
  const markRead = useMarkNotificationsRead();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const items = useMemo(
    () => notifications.data?.notifications ?? [],
    [notifications.data],
  );
  const sections = useMemo(
    () => groupActivityByDay(items, filter),
    [filter, items],
  );
  const unread = unreadIn(items, filter);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await notifications.refetch().finally(() => setRefreshing(false));
  }, [notifications]);

  const read = useCallback(
    (item: NotificationItem) => {
      if (!item.readAt) markRead.mutate([item.id]);
    },
    [markRead],
  );

  const open = useCallback(
    (item: NotificationItem) => {
      read(item);
      const eventIdFor = (meetingId: string) => {
        for (const [, events] of queryClient.getQueriesData<CalendarEvent[]>({
          queryKey: queryKeys.calendar.all,
        })) {
          const match = events?.find(
            (event) => event.extendedProps.meetingId === meetingId,
          );
          if (match) return match.id;
        }
        return null;
      };
      const href = hrefForPush(pushDataFromNotification(item), {
        calendarEventIdForMeeting: eventIdFor,
      });
      // A row that only points back at Activity (calendar-only reminders) just turns read.
      if (href !== "/(tabs)/activity") router.push(href);
    },
    [queryClient, read],
  );

  const markAll = useCallback(() => {
    haptics.success();
    const ids =
      filter === "all"
        ? "all"
        : items
            .filter(
              (item) =>
                !item.readAt &&
                sections.some((section) => section.data.includes(item)),
            )
            .map((item) => item.id);
    if (ids === "all" || ids.length)
      markRead.mutate(ids === "all" ? "all" : ids.slice(0, 100));
  }, [filter, items, markRead, sections]);

  const sectionTabs = (
    <View style={styles.sections}>
      <SectionTabs<ActivityView>
        accessibilityLabel="Activity sections"
        onChange={(next) => router.setParams({ view: next })}
        options={[
          { label: "Activity", value: "activity" },
          {
            badge: updateCount || undefined,
            label: "Updates",
            value: "updates",
          },
        ]}
        testID="activity-sections"
        value={view}
      />
    </View>
  );

  if (view === "updates") {
    return (
      <>
        <Stack.Screen options={{ headerRight: () => null }} />
        <UpdatesView header={sectionTabs} />
      </>
    );
  }

  const listEmpty = notifications.isPending ? (
    <ListSkeleton avatar={36} rows={8} square />
  ) : notifications.isError && !notifications.data ? (
    <ErrorState
      message={describeError(notifications.error)}
      onRetry={() => void notifications.refetch()}
      retrying={notifications.isFetching}
      title="Couldn't load activity"
    />
  ) : (
    <EmptyState
      action={
        filter === "all"
          ? {
              label: "Go to Chat",
              onPress: () => router.navigate("/(tabs)/chat"),
            }
          : { label: "Show everything", onPress: () => setFilter("all") }
      }
      icon={icons.bell}
      message={EMPTY_COPY[filter].message}
      title={EMPTY_COPY[filter].title}
    />
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            unread > 0 ? (
              <HeaderTextButton
                accessibilityLabel="Mark all as read"
                label="Mark all read"
                onPress={markAll}
                strong
                testID="mark-all-read"
              />
            ) : null,
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(item) => item.id}
        ListEmptyComponent={listEmpty}
        ListHeaderComponent={
          <View>
            {sectionTabs}
            <PushPrompt />
            {items.length > 0 || filter !== "all" ? (
              <View style={styles.filters}>
                <SegmentedControl
                  accessibilityLabel="Show"
                  onChange={setFilter}
                  options={ACTIVITY_FILTERS}
                  value={filter}
                />
              </View>
            ) : null}
          </View>
        }
        refreshControl={
          <RefreshControl onRefresh={refresh} refreshing={refreshing} />
        }
        renderItem={({ index, item, section }) => (
          <ActivityRow
            item={item}
            last={index === section.data.length - 1}
            onOpen={open}
            onRead={read}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: colors.background },
            ]}
          >
            <SectionHeader title={section.title} />
          </View>
        )}
        sections={sections}
        stickySectionHeadersEnabled
        style={{ backgroundColor: colors.background }}
        testID="activity-list"
      />
    </>
  );
}

const ActivityRow = memo(function ActivityRow({
  item,
  last,
  onOpen,
  onRead,
}: {
  item: NotificationItem;
  last: boolean;
  onOpen: (item: NotificationItem) => void;
  onRead: (item: NotificationItem) => void;
}) {
  const { colors } = useTheme();
  const swipeable = useRef<SwipeableMethods>(null);
  const unread = !item.readAt;
  const when = formatRelative(item.createdAt);

  const row = (
    <Pressable
      accessibilityActions={
        unread ? [{ label: "Mark as read", name: "markRead" }] : undefined
      }
      accessibilityHint="Opens it"
      accessibilityLabel={`${unread ? "Unread. " : ""}${item.title}. ${item.body}. ${when}`}
      accessibilityRole="button"
      feedback="highlight"
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === "markRead") onRead(item);
      }}
      onPress={() => onOpen(item)}
      style={[styles.row, { backgroundColor: colors.background }]}
      testID={`activity-row-${item.id}`}
    >
      <View
        style={[
          styles.iconTile,
          {
            backgroundColor: unread ? colors.accentSoft : colors.surfaceRaised,
          },
        ]}
      >
        <Icon
          color={unread ? colors.accentText : colors.textSecondary}
          name={TYPE_ICON[item.type] ?? FALLBACK_ICON}
          size={17}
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
        <View style={styles.top}>
          <Text
            numberOfLines={2}
            style={styles.flex}
            tone={unread ? "primary" : "secondary"}
            variant={unread ? "headline" : "body"}
          >
            {item.title}
          </Text>
          <Text tabular tone="tertiary" variant="footnote">
            {when}
          </Text>
          <View style={styles.dotSlot}>{unread ? <Dot /> : null}</View>
        </View>
        {item.body ? (
          <Text
            numberOfLines={2}
            tone={unread ? "secondary" : "tertiary"}
            variant="subhead"
          >
            {item.body}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );

  if (!unread) return row;
  return (
    <ReanimatedSwipeable
      friction={1.6}
      onSwipeableOpen={() => {
        haptics.selection();
        onRead(item);
        swipeable.current?.close();
      }}
      overshootRight={false}
      ref={swipeable}
      renderRightActions={() => (
        <View style={[styles.swipeAction, { backgroundColor: colors.info }]}>
          <Icon
            color={colors.onAccent}
            name={{ android: "mark_email_read", ios: "envelope.open.fill" }}
            size={20}
          />
          <Text color={colors.onAccent} variant="footnoteStrong">
            Read
          </Text>
        </View>
      )}
      rightThreshold={56}
    >
      {row}
    </ReanimatedSwipeable>
  );
});

const styles = StyleSheet.create({
  body: { flex: 1, gap: 3, paddingRight: gutter, paddingVertical: space.md },
  dotSlot: { alignItems: "center", justifyContent: "center", width: 8 },
  filters: {
    paddingBottom: space.sm,
    paddingHorizontal: gutter,
    paddingTop: space.xs,
  },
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
  sectionHeader: { paddingTop: space.lg },
  sections: { paddingBottom: space.xs, paddingTop: space.xs },
  swipeAction: {
    alignItems: "center",
    gap: 2,
    justifyContent: "center",
    width: 88,
  },
  top: { alignItems: "center", flexDirection: "row", gap: space.sm },
});
