import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icon";
import { meetingSlugFromPath, type CalendarEvent, type CalendarEventsResponse } from "@/lib/api";
import { formatDayHeading, formatTime } from "@/lib/format";
import { isJoinable, rememberEvents } from "@/lib/meetings";
import { useSession } from "@/lib/session";
import { openCall, startInstantMeeting } from "@/lib/start-meeting";
import { useTheme } from "@/lib/theme";
import { useApiQuery } from "@/lib/use-api-query";

const DAYS_AHEAD = 14;
function windowPath() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start.getTime() + DAYS_AHEAD * 86_400_000);
  return `/api/calendar/events?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
}

export default function MeetingsScreen() {
  const { colors } = useTheme();
  const { api } = useSession();
  const [path] = useState(windowPath);
  const [starting, setStarting] = useState(false);
  const { data, error, loading, refresh, refreshing } = useApiQuery<CalendarEventsResponse>(path, { pollMs: 60_000 });

  const sections = useMemo(() => {
    const now = Date.now();
    const events = (data?.events ?? [])
      .filter((event) => !event.allDay && new Date(event.end).getTime() >= now)
      .sort((a, b) => a.start.localeCompare(b.start));
    rememberEvents(events);
    const byDay = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const label = formatDayHeading(event.start);
      byDay.set(label, [...(byDay.get(label) ?? []), event]);
    }
    return [...byDay.entries()].map(([title, items]) => ({ data: items, title }));
  }, [data]);

  async function startNow() {
    setStarting(true);
    try {
      await startInstantMeeting(api);
    } catch (caught) {
      Alert.alert("Could not start a meeting", caught instanceof Error ? caught.message : "Try again.");
    } finally {
      setStarting(false);
    }
  }

  return (
    <SectionList
      contentInsetAdjustmentBehavior="automatic"
      keyExtractor={(event) => event.id}
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator style={styles.loading} />
        ) : (
          <EmptyState
            icon={{ android: "calendar_today", ios: "calendar" }}
            message={error ? error.message : `Nothing scheduled in the next ${DAYS_AHEAD} days.`}
            title={error ? "Could not load meetings" : "No upcoming meetings"}
          />
        )
      }
      ListHeaderComponent={
        <Pressable
          accessibilityRole="button"
          disabled={starting}
          onPress={startNow}
          style={({ pressed }) => [styles.startCard, { backgroundColor: colors.accent, opacity: pressed || starting ? 0.85 : 1 }]}
        >
          <View style={[styles.startIcon, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
            {starting ? (
              <ActivityIndicator color={colors.onAccent} />
            ) : (
              <Icon color={colors.onAccent} name={{ android: "videocam", ios: "video.fill" }} size={22} />
            )}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.startTitle, { color: colors.onAccent }]}>Start a meeting</Text>
            <Text style={[styles.startSubtitle, { color: colors.onAccent }]}>Open a call now and share the link</Text>
          </View>
          <Icon color={colors.onAccent} name={{ android: "chevron_right", ios: "chevron.right" }} size={15} weight="semibold" />
        </Pressable>
      }
      refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
      renderItem={({ item }) => <MeetingRow event={item} />}
      renderSectionHeader={({ section }) => (
        <Text style={[styles.sectionHeader, { color: section.title === "Today" ? colors.accentText : colors.textSecondary }]}>
          {section.title}
        </Text>
      )}
      sections={sections}
      stickySectionHeadersEnabled={false}
      style={{ backgroundColor: colors.background }}
    />
  );
}

function MeetingRow({ event }: { event: CalendarEvent }) {
  const { colors } = useTheme();
  const now = Date.now();
  const live = new Date(event.start).getTime() <= now && now <= new Date(event.end).getTime();
  const joinable = isJoinable(event, now);
  const people = event.extendedProps.attendees.length;
  const subtitle = [
    event.extendedProps.isOwner ? null : event.extendedProps.ownerName,
    people ? `${people + 1} people` : null,
    event.extendedProps.meetingId ? "Video call" : "No video",
  ]
    .filter(Boolean)
    .join(" · ");
  const slug = meetingSlugFromPath(event.extendedProps.meetingPath);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ params: { id: event.id }, pathname: "/meeting/[id]" })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceRaised }]}
    >
      <View style={styles.timeColumn}>
        <Text style={[styles.start, { color: colors.text }]}>{formatTime(event.start)}</Text>
        <Text style={[styles.end, { color: colors.textTertiary }]}>{formatTime(event.end)}</Text>
      </View>
      <View style={[styles.bar, { backgroundColor: event.extendedProps.meetingId ? colors.accent : colors.separator }]} />
      <View style={[styles.rowBody, { borderBottomColor: colors.separator }]}>
        <View style={styles.flex}>
          <View style={styles.titleRow}>
            {live ? (
              <View style={[styles.livePill, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.liveText, { color: colors.accentText }]}>NOW</Text>
              </View>
            ) : null}
            <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
              {event.title}
            </Text>
          </View>
          <Text numberOfLines={1} style={[styles.subtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        </View>
        {joinable && slug && event.extendedProps.meetingId ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={6}
            onPress={() => openCall(event.extendedProps.meetingId!, slug, event.title)}
            style={({ pressed }) => [styles.join, { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 }]}
          >
            <Text style={[styles.joinText, { color: colors.onAccent }]}>Join</Text>
          </Pressable>
        ) : (
          <Icon color={colors.textTertiary} name={{ android: "chevron_right", ios: "chevron.right" }} size={13} weight="semibold" />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { alignSelf: "stretch", borderRadius: 2, marginVertical: 12, width: 3 },
  end: { fontSize: 13, fontVariant: ["tabular-nums"] },
  flex: { flex: 1 },
  join: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 7 },
  joinText: { fontSize: 15, fontWeight: "600" },
  livePill: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  liveText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  loading: { marginTop: 48 },
  row: { alignItems: "center", flexDirection: "row", gap: 12, paddingLeft: 16 },
  rowBody: {
    alignItems: "center",
    alignSelf: "stretch",
    borderBottomWidth: StyleSheet.hairlineWidth,
    flex: 1,
    flexDirection: "row",
    gap: 10,
    paddingRight: 16,
    paddingVertical: 14,
  },
  sectionHeader: { fontSize: 13, fontWeight: "600", letterSpacing: 0.2, paddingBottom: 4, paddingHorizontal: 16, paddingTop: 22, textTransform: "uppercase" },
  start: { fontSize: 15, fontVariant: ["tabular-nums"], fontWeight: "600" },
  startCard: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 18,
    flexDirection: "row",
    gap: 14,
    marginHorizontal: 16,
    marginTop: 8,
    padding: 16,
  },
  startIcon: { alignItems: "center", borderRadius: 14, height: 44, justifyContent: "center", width: 44 },
  startSubtitle: { fontSize: 14, marginTop: 2, opacity: 0.85 },
  startTitle: { fontSize: 17, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 3 },
  timeColumn: { alignItems: "flex-end", width: 64 },
  title: { flexShrink: 1, fontSize: 16, fontWeight: "600" },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 6 },
});
