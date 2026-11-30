import { memo, type ReactNode, useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { StatusPill } from "@/components/status-pill";
import { describeError } from "@/lib/api";
import { openExternalUrl } from "@/lib/browser";
import {
  groupWebinars,
  pastWebinarMeta,
  upcomingWebinarMeta,
  useWebinarsQuery,
  webinarLivePath,
  webinarStats,
  type WebinarSummary,
} from "@/lib/queries/webinars";
import { useApi } from "@/lib/session";
import { serverUrl } from "@/lib/urls";
import {
  Button,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  type IconName,
  icons,
  ListSkeleton,
  radius,
  SearchField,
  SegmentedControl,
  space,
  Text,
  useTheme,
} from "@/ui";

type WebinarTab = "past" | "upcoming";

const WEBINAR_ICON: IconName = icons.video;
const TABS: { label: string; value: WebinarTab }[] = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

/** Webinars section of the Meetings tab. `header` (the section switch) renders above the list, inside its one scroller. */
export function WebinarsView({ header }: { header?: ReactNode }) {
  const { colors } = useTheme();
  const api = useApi();
  const webinars = useWebinarsQuery();
  const [tab, setTab] = useState<WebinarTab>("upcoming");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const hasQuery = query.trim().length > 0;
  const groups = useMemo(
    () => groupWebinars(webinars.data ?? [], query),
    [query, webinars.data],
  );
  const stats = useMemo(
    () => webinarStats(webinars.data ?? []),
    [webinars.data],
  );
  const rows = tab === "upcoming" ? groups.upcoming : groups.past;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await webinars.refetch().finally(() => setRefreshing(false));
  }, [webinars]);

  // The webinar room (registration, stage, Q&A) is web only; open it in the in-app browser.
  const join = useCallback(
    (webinar: WebinarSummary) => {
      const url = serverUrl(api.baseUrl, webinarLivePath(webinar.slug));
      if (url) openExternalUrl(url);
    },
    [api.baseUrl],
  );

  const clearSearch = hasQuery
    ? { label: "Clear search", onPress: () => setQuery("") }
    : undefined;
  const listEmpty = webinars.isPending ? (
    <ListSkeleton rows={5} />
  ) : webinars.isError && !webinars.data ? (
    <ErrorState
      message={describeError(webinars.error)}
      onRetry={() => void webinars.refetch()}
      retrying={webinars.isFetching}
      title="Couldn't load webinars"
    />
  ) : tab === "upcoming" ? (
    <EmptyState
      action={clearSearch}
      icon={WEBINAR_ICON}
      message={
        hasQuery
          ? "Try a different title or host."
          : "Schedule a webinar to reach a larger audience."
      }
      title={
        hasQuery ? "No webinars match your search" : "No upcoming webinars"
      }
    />
  ) : (
    <EmptyState
      action={clearSearch}
      icon={WEBINAR_ICON}
      message="Try a different search, or check back after your next webinar."
      title="No past webinars found"
    />
  );

  return (
    <FlatList
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      data={webinars.isPending ? [] : rows}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={(item) => item.id}
      ListEmptyComponent={listEmpty}
      ListHeaderComponent={
        <>
          {header}
          <View style={styles.header}>
            <Text tone="secondary" variant="subhead">
              {
                "Host large-scale sessions with registration, Q&A, and analytics."
              }
            </Text>
            <View style={styles.metrics}>
              <Metric title="Upcoming webinars" value={stats.upcomingCount} />
              <Metric
                title="Upcoming registrations"
                value={stats.upcomingRegistrations}
              />
              <Metric
                subtitle="Across past webinars"
                title="Attendance rate"
                value={stats.attendanceRate}
              />
              <Metric
                title="Questions answered"
                value={stats.answeredQuestions}
              />
            </View>
            <SegmentedControl
              accessibilityLabel="Webinar list"
              onChange={setTab}
              options={TABS}
              value={tab}
            />
            <SearchField
              onChangeText={setQuery}
              placeholder="Search webinars"
              testID="webinars-search"
              value={query}
            />
          </View>
        </>
      }
      refreshControl={
        <RefreshControl onRefresh={refresh} refreshing={refreshing} />
      }
      renderItem={({ index, item }) => (
        <WebinarRow
          first={index === 0}
          item={item}
          last={index === rows.length - 1}
          onJoin={join}
        />
      )}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="webinars-list"
    />
  );
}

function Metric({
  subtitle,
  title,
  value,
}: {
  subtitle?: string;
  title: string;
  value: number | string;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLabel={`${title}: ${value}`}
      accessible
      style={[styles.metric, { backgroundColor: colors.surface }]}
    >
      <Text numberOfLines={1} tone="secondary" variant="footnote">
        {title}
      </Text>
      <Text tabular variant="title2">
        {value}
      </Text>
      {subtitle ? (
        <Text tone="tertiary" variant="caption">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const WebinarRow = memo(function WebinarRow({
  first,
  item,
  last,
  onJoin,
}: {
  first: boolean;
  item: WebinarSummary;
  last: boolean;
  onJoin: (item: WebinarSummary) => void;
}) {
  const { colors } = useTheme();
  const upcoming = item.status === "upcoming" || item.status === "live";
  const meta = upcoming ? upcomingWebinarMeta(item) : pastWebinarMeta(item);

  return (
    <View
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
      testID={`webinars-row-${item.id}`}
    >
      <View
        style={[
          styles.body,
          !last && {
            borderBottomColor: colors.separator,
            borderBottomWidth: hairline,
          },
        ]}
      >
        <View style={styles.text}>
          <View style={styles.titleLine}>
            <Text style={styles.title} variant="headline">
              {item.title}
            </Text>
            {item.status === "live" ? (
              <StatusPill label="Live" tone="danger" />
            ) : null}
            {upcoming && item.isHost ? (
              <StatusPill
                label={item.canManage ? "Host" : "Co-host"}
                tone="accent"
              />
            ) : null}
            {item.status === "cancelled" ? (
              <StatusPill label="Cancelled" tone="neutral" />
            ) : null}
          </View>
          <Text tone="secondary" variant="footnote">
            {meta}
          </Text>
          {upcoming ? (
            <Text tone="secondary" variant="footnote">
              {item.registeredCount} registered
            </Text>
          ) : (
            <View style={styles.pills}>
              <StatusPill
                label={`${item.attendedCount} / ${item.registeredCount} attended`}
                tone="neutral"
              />
              {item.questionCount > 0 ? (
                <StatusPill
                  label={`${item.questionCount} question${item.questionCount === 1 ? "" : "s"}`}
                  tone="accent"
                />
              ) : null}
            </View>
          )}
        </View>
        {upcoming ? (
          <Button
            accessibilityHint="Opens the webinar in the browser"
            accessibilityLabel={`${item.isHost ? "Start" : "Join"} ${item.title}`}
            icon={icons.video}
            label={item.isHost ? "Start" : "Join"}
            onPress={() => onJoin(item)}
            size="small"
            testID={`webinars-join-${item.id}`}
          />
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  body: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: space.sm,
    paddingRight: gutter,
    paddingVertical: space.md,
  },
  content: { paddingBottom: space.xxxl },
  header: {
    gap: space.md,
    paddingBottom: space.lg,
    paddingHorizontal: gutter,
    paddingTop: space.xs,
  },
  metric: {
    borderCurve: "continuous",
    borderRadius: radius.lg,
    flexBasis: "47%",
    flexGrow: 1,
    gap: 2,
    padding: space.md,
  },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.xs,
    marginTop: space.xs,
  },
  row: {
    borderCurve: "continuous",
    flexDirection: "row",
    marginHorizontal: gutter,
    overflow: "hidden",
    paddingLeft: gutter,
  },
  text: { flex: 1, gap: 3 },
  title: { flexShrink: 1 },
  titleLine: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.xs,
  },
});
