import { router } from "expo-router";
import { memo, useCallback, useMemo, useState } from "react";
import { ActivityIndicator, RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { describeError, meetingSlugFromPath, type CalendarEvent } from "@/lib/api";
import { formatDayHeading, formatTime } from "@/lib/format";
import { isJoinable, openCall, UPCOMING_DAYS, upcomingRange, useCalendarRange, useStartInstantMeeting } from "@/lib/queries/meetings";
import {
  Button,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  Icon,
  icons,
  ListSkeleton,
  Pressable,
  radius,
  SectionHeader,
  shadow,
  space,
  Tag,
  Text,
  useTheme,
  useToast,
} from "@/ui";

export default function MeetingsScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const [range] = useState(() => upcomingRange());
  const calendar = useCalendarRange(range.start, range.end);
  const start = useStartInstantMeeting();
  const [refreshing, setRefreshing] = useState(false);

  const sections = useMemo(() => {
    const now = Date.now();
    const events = (calendar.data ?? [])
      .filter((event) => !event.allDay && new Date(event.end).getTime() >= now)
      .sort((a, b) => a.start.localeCompare(b.start));
    const byDay = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const label = formatDayHeading(event.start);
      byDay.set(label, [...(byDay.get(label) ?? []), event]);
    }
    return [...byDay.entries()].map(([title, data]) => ({ data, title }));
  }, [calendar.data]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await calendar.refetch().finally(() => setRefreshing(false));
  }, [calendar]);

  function startNow() {
    start.mutate("Instant meeting", {
      onError: (error) => toast.show({ message: describeError(error), title: "Couldn't start a meeting", tone: "error" }),
    });
  }

  return (
    <SectionList
      contentInsetAdjustmentBehavior="automatic"
      keyExtractor={(event) => event.id}
      ListEmptyComponent={
        calendar.isPending ? (
          <ListSkeleton avatar={40} rows={5} square />
        ) : calendar.isError && !calendar.data ? (
          <ErrorState message={describeError(calendar.error)} onRetry={() => void calendar.refetch()} retrying={calendar.isFetching} title="Couldn't load meetings" />
        ) : (
          <EmptyState
            icon={icons.calendar}
            message={`Nothing on your calendar for the next ${UPCOMING_DAYS} days. Start a call now and share the link.`}
            title="No upcoming meetings"
          />
        )
      }
      ListFooterComponent={<View style={styles.footer} />}
      ListHeaderComponent={
        <Pressable
          accessibilityHint="Creates a meeting and joins its call"
          accessibilityLabel="Start a meeting"
          disabled={start.isPending}
          haptic="tap"
          onPress={startNow}
          style={[styles.startCard, shadow.raised, { backgroundColor: colors.accent }]}
          testID="start-meeting"
        >
          <View style={styles.startIcon}>
            {start.isPending ? <ActivityIndicator color={colors.onAccent} /> : <Icon color={colors.onAccent} name={icons.video} size={20} />}
          </View>
          <View style={styles.flex}>
            <Text tone="onAccent" variant="headline">
              Start a meeting
            </Text>
            <Text style={styles.startSubtitle} tone="onAccent" variant="subhead">
              Open a call now and share the link
            </Text>
          </View>
          <Icon color={colors.onAccent} name={icons.chevronRight} size={14} weight="semibold" />
        </Pressable>
      }
      refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
      renderItem={({ index, item, section }) => <MeetingRow event={item} last={index === section.data.length - 1} />}
      renderSectionHeader={({ section }) => (
        <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
          <SectionHeader title={section.title} />
        </View>
      )}
      sections={sections}
      stickySectionHeadersEnabled={false}
      style={{ backgroundColor: colors.background }}
      testID="meeting-list"
    />
  );
}

const MeetingRow = memo(function MeetingRow({ event, last }: { event: CalendarEvent; last: boolean }) {
  const { colors } = useTheme();
  const now = Date.now();
  const live = new Date(event.start).getTime() <= now && now <= new Date(event.end).getTime();
  const joinable = isJoinable(event, now);
  const people = event.extendedProps.attendees.length;
  const subtitle = [
    event.extendedProps.isOwner ? null : event.extendedProps.ownerName,
    people ? `${people + 1} people` : null,
    event.extendedProps.meetingId ? "Video call" : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const slug = meetingSlugFromPath(event.extendedProps.meetingPath);
  const hasCall = Boolean(event.extendedProps.meetingId);

  return (
    <Pressable
      accessibilityHint="Shows the meeting details"
      accessibilityLabel={`${event.title}, ${formatTime(event.start)} to ${formatTime(event.end)}${live ? ", happening now" : ""}`}
      feedback="highlight"
      onPress={() => router.push({ params: { id: event.id }, pathname: "/meeting/[id]" })}
      style={styles.row}
      testID={`meeting-${event.id}`}
    >
      <View style={styles.timeColumn}>
        <Text tabular variant="subheadStrong">
          {formatTime(event.start)}
        </Text>
        <Text tabular tone="tertiary" variant="footnote">
          {formatTime(event.end)}
        </Text>
      </View>
      <View style={[styles.bar, { backgroundColor: hasCall ? colors.accent : colors.borderStrong }]} />
      <View style={[styles.rowBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.flex}>
          <View style={styles.titleRow}>
            {live ? <Tag label="Now" tone="accent" /> : null}
            <Text numberOfLines={1} style={styles.flexShrink} variant="headline">
              {event.title}
            </Text>
          </View>
          {subtitle ? (
            <Text numberOfLines={1} tone="secondary" variant="subhead">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {joinable && slug && event.extendedProps.meetingId ? (
          <Button
            accessibilityLabel={`Join ${event.title}`}
            label="Join"
            onPress={() => openCall(event.extendedProps.meetingId!, slug, event.title)}
            size="small"
          />
        ) : (
          <Icon color={colors.textTertiary} name={icons.chevronRight} size={13} weight="semibold" />
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  bar: { alignSelf: "stretch", borderRadius: 2, marginVertical: space.md, width: 3 },
  flex: { flex: 1, gap: 2 },
  flexShrink: { flexShrink: 1 },
  footer: { height: space.xxxl },
  row: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  rowBody: {
    alignItems: "center",
    alignSelf: "stretch",
    flex: 1,
    flexDirection: "row",
    gap: space.md,
    minHeight: 64,
    paddingRight: gutter,
    paddingVertical: space.md,
  },
  sectionHeader: { paddingTop: space.xl },
  startCard: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.lg,
    flexDirection: "row",
    gap: space.md + 2,
    marginHorizontal: gutter,
    marginTop: space.sm,
    padding: space.lg,
  },
  startIcon: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderCurve: "continuous",
    borderRadius: radius.md,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  startSubtitle: { opacity: 0.88 },
  timeColumn: { alignItems: "flex-end", minWidth: 62 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: space.sm - 2 },
});
