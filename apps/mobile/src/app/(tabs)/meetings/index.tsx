import { router, Stack } from "expo-router";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTabSection } from "@/lib/use-tab-press-reset";
import { perfMark } from "@/lib/perf";
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  View,
} from "react-native";
import { MeetingRow } from "@/components/meetings/meeting-row";
import { RecordingsView } from "@/components/recordings/recordings-view";
import { WebinarsView } from "@/components/webinars/webinars-view";
import { WeekStrip } from "@/components/meetings/week-strip";
import { describeError, type CalendarEvent } from "@/lib/api";
import {
  countsByDay,
  groupByDay,
  rangeForDays,
  shiftAnchor,
  todayKey,
  visibleDays,
  type AgendaMode,
} from "@/lib/meetings/agenda";
import { formatDayLabel, formatMonthTitle } from "@/lib/meetings/time";
import {
  useCalendarRange,
  useMeetingTimeZone,
  useStartInstantMeeting,
} from "@/lib/queries/meetings";
import {
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  HeaderTextButton,
  Icon,
  IconButton,
  icons,
  ListSkeleton,
  Pressable,
  radius,
  SectionTabs,
  type SectionTabOption,
  SegmentedControl,
  shadow,
  space,
  Text,
  useLargeText,
  useTheme,
  useToast,
} from "@/ui";

const MODES: { label: string; value: AgendaMode }[] = [
  { label: "Day", value: "day" },
  { label: "Week", value: "week" },
];

type MeetingsSection = "meetings" | "recordings" | "webinars";

const SECTIONS: SectionTabOption<MeetingsSection>[] = [
  { label: "Meetings", value: "meetings" },
  { label: "Recordings", value: "recordings" },
  { label: "Webinars", value: "webinars" },
];

function parseSection(value: string | string[] | undefined): MeetingsSection {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "recordings" || raw === "webinars" ? raw : "meetings";
}

/** Re-render once a minute so "Now", "Starts in" and Join stay current. */
function useMinuteClock() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export default function MeetingsScreen() {
  const [section, selectSection] = useTabSection<MeetingsSection>(["meetings", "recordings", "webinars"], "meetings");
  const sectionTabs = (
    <View style={styles.sectionTabs}>
      <SectionTabs
        accessibilityLabel="Meetings section"
        onChange={(value) =>
          selectSection(value)
        }
        options={SECTIONS}
        testID="meetings-sections"
        value={section}
      />
    </View>
  );

  if (section === "recordings" || section === "webinars") {
    return (
      <>
        <Stack.Screen
          options={{ headerLeft: () => null, headerRight: () => null }}
        />
        {section === "recordings" ? (
          <RecordingsView header={sectionTabs} />
        ) : (
          <WebinarsView header={sectionTabs} />
        )}
      </>
    );
  }
  return <MeetingsAgenda sectionTabs={sectionTabs} />;
}

function MeetingsAgenda({ sectionTabs }: { sectionTabs: ReactNode }) {
  const { colors } = useTheme();
  const largeText = useLargeText();
  const toast = useToast();
  const { timeZone } = useMeetingTimeZone();
  const now = useMinuteClock();
  const today = todayKey(now, timeZone);
  const [mode, setMode] = useState<AgendaMode>("day");
  const [anchor, setAnchor] = useState(today);
  const [refreshing, setRefreshing] = useState(false);
  const start = useStartInstantMeeting();

  // The week around the anchor is always loaded, so the strip's dots and a
  // switch to Week view need no extra request.
  const week = useMemo(() => visibleDays("week", anchor), [anchor]);
  const range = useMemo(() => rangeForDays(week, timeZone), [timeZone, week]);
  const calendar = useCalendarRange(range.start, range.end);
  const grouped = useMemo(
    () => groupByDay(calendar.data ?? [], week, timeZone),
    [calendar.data, timeZone, week],
  );
  const counts = useMemo(() => countsByDay(grouped), [grouped]);

  const sections = useMemo(() => {
    const days =
      mode === "day" ? grouped.filter((day) => day.key === anchor) : grouped;
    return days.map((day) => ({
      data: day.events,
      key: day.key,
      title: formatDayLabel(day.key, today, timeZone),
    }));
  }, [anchor, grouped, mode, timeZone, today]);
  if (calendar.data) perfMark("meetings-rows");
  const dayEmpty = mode === "day" && (sections[0]?.data.length ?? 0) === 0;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await calendar.refetch().finally(() => setRefreshing(false));
  }, [calendar]);

  function startNow() {
    start.mutate("Instant meeting", {
      onError: (error) =>
        toast.show({
          message: describeError(error),
          title: "Couldn't start a meeting",
          tone: "error",
        }),
    });
  }

  function schedule() {
    router.push({ params: { day: anchor }, pathname: "/meeting/edit" });
  }

  const header = (
    <View style={styles.header}>
      {sectionTabs}
      <View style={[styles.actions, largeText && styles.actionsStacked]}>
        <Pressable
          accessibilityHint="Creates a meeting and opens the call"
          accessibilityLabel="Meet now"
          disabled={start.isPending}
          feedback="scale"
          haptic="tap"
          onPress={startNow}
          style={[
            styles.action,
            largeText && styles.actionStacked,
            shadow.raised,
            { backgroundColor: colors.accent },
          ]}
          testID="start-meeting"
        >
          <View
            style={[
              styles.actionIcon,
              { backgroundColor: colors.onAccentSubtle },
            ]}
          >
            {start.isPending ? (
              <ActivityIndicator color={colors.onAccent} />
            ) : (
              <Icon color={colors.onAccent} name={icons.video} size={18} />
            )}
          </View>
          <Text style={styles.actionLabel} tone="onAccent" variant="headline">
            Meet now
          </Text>
        </Pressable>
        <Pressable
          accessibilityHint="Opens a form to schedule a meeting"
          accessibilityLabel="Schedule"
          feedback="scale"
          haptic="tap"
          onPress={schedule}
          style={[
            styles.action,
            largeText && styles.actionStacked,
            { backgroundColor: colors.surfaceRaised },
          ]}
          testID="schedule-meeting"
        >
          <View
            style={[styles.actionIcon, { backgroundColor: colors.surface }]}
          >
            <Icon color={colors.text} name={icons.calendar} size={18} />
          </View>
          <Text style={styles.actionLabel} variant="headline">
            Schedule
          </Text>
        </Pressable>
      </View>

      <View style={styles.monthRow}>
        <Text accessibilityRole="header" style={styles.flex} variant="title3">
          {formatMonthTitle(anchor, timeZone)}
        </Text>
        <IconButton
          accessibilityLabel="Previous"
          icon={{ android: "chevron_left", ios: "chevron.left" }}
          onPress={() => setAnchor((key) => shiftAnchor(mode, key, -1))}
        />
        <IconButton
          accessibilityLabel="Next"
          icon={icons.chevronRight}
          onPress={() => setAnchor((key) => shiftAnchor(mode, key, 1))}
        />
      </View>
      <WeekStrip
        counts={counts}
        days={week}
        onSelect={(key) => {
          setAnchor(key);
          setMode("day");
        }}
        onShift={(direction) =>
          setAnchor((key) => shiftAnchor("week", key, direction))
        }
        selected={anchor}
        timeZone={timeZone}
        today={today}
      />
      <View style={styles.segment}>
        <SegmentedControl
          accessibilityLabel="Calendar view"
          onChange={setMode}
          options={MODES}
          value={mode}
        />
      </View>
      <View style={[styles.rule, { backgroundColor: colors.separator }]} />
    </View>
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () =>
            anchor !== today ? (
              <HeaderTextButton
                accessibilityLabel="Go to today"
                label="Today"
                onPress={() => setAnchor(today)}
                strong
                testID="today"
              />
            ) : null,
          headerRight: () => (
            <IconButton
              accessibilityLabel="Schedule a meeting"
              icon={icons.add}
              onPress={schedule}
              testID="new-meeting"
            />
          ),
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(event: CalendarEvent) => event.id}
        ListFooterComponent={
          calendar.isPending && !calendar.data ? (
            <ListSkeleton avatar={40} rows={4} square />
          ) : calendar.isError && !calendar.data ? (
            <ErrorState
              message={describeError(calendar.error)}
              onRetry={() => void calendar.refetch()}
              retrying={calendar.isFetching}
              title="Couldn't load your calendar"
            />
          ) : dayEmpty ? (
            <EmptyState
              action={{ label: "Schedule a meeting", onPress: schedule }}
              icon={icons.calendar}
              message={
                anchor === today
                  ? "Nothing else on your calendar today. Start a call now or schedule one."
                  : "Nothing on your calendar this day."
              }
              title="No meetings"
            />
          ) : (
            <View style={styles.footer} />
          )
        }
        ListHeaderComponent={header}
        refreshControl={
          <RefreshControl onRefresh={refresh} refreshing={refreshing} />
        }
        renderItem={({ index, item, section }) => (
          <MeetingRow
            event={item}
            last={index === section.data.length - 1}
            now={now}
            timeZone={timeZone}
          />
        )}
        renderSectionFooter={({ section }) =>
          mode === "week" && section.data.length === 0 ? (
            <Text style={styles.noneRow} tone="tertiary" variant="subhead">
              No meetings
            </Text>
          ) : null
        }
        renderSectionHeader={({ section }) =>
          mode === "week" ? (
            <Pressable
              accessibilityHint="Shows only this day"
              feedback="opacity"
              onPress={() => {
                setAnchor(section.key);
                setMode("day");
              }}
              style={[
                styles.sectionHeader,
                { backgroundColor: colors.background },
              ]}
            >
              <Text
                tone={section.key === today ? "accent" : "secondary"}
                uppercase
                variant="overline"
              >
                {section.title}
              </Text>
            </Pressable>
          ) : null
        }
        sections={calendar.data ? sections : []}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.background }}
        testID="meeting-list"
      />
    </>
  );
}

const styles = StyleSheet.create({
  action: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.lg,
    flex: 1,
    flexDirection: "row",
    gap: space.md - 2,
    paddingHorizontal: space.md + 2,
    paddingVertical: space.md + 2,
  },
  actionIcon: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.md,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  actionLabel: { flexShrink: 1 },
  actions: {
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: gutter,
    paddingTop: space.sm,
  },
  actionsStacked: { flexDirection: "column" },
  actionStacked: { flexBasis: "auto" },
  flex: { flex: 1 },
  footer: { height: space.huge },
  header: { gap: space.sm },
  monthRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: space.xs,
    paddingLeft: gutter,
    paddingRight: space.sm,
    paddingTop: space.lg,
  },
  noneRow: {
    paddingBottom: space.sm,
    paddingLeft: gutter + 64 + space.md + 3 + space.md,
  },
  sectionTabs: { paddingHorizontal: gutter, paddingTop: space.xs },
  rule: { height: hairline, marginTop: space.xs },
  sectionHeader: {
    paddingBottom: space.xs,
    paddingHorizontal: gutter,
    paddingTop: space.lg,
  },
  segment: { paddingHorizontal: gutter, paddingTop: space.xs },
});
