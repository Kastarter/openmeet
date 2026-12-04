import { useQueryClient } from "@tanstack/react-query";
import { memo, type ReactElement, useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, View } from "react-native";
import { describeError } from "@/lib/api";
import { queryKeys } from "@/lib/query/keys";
import { useMeetingTimeZone, useRsvp } from "@/lib/queries/meetings";
import {
  formatUpdateTime,
  rsvpSuccessMessage,
  UPDATE_KIND_LABELS,
  type UpdateAction,
  type UpdateCard,
  type UpdateKind,
  useOpenUpdateAction,
  useUpdatesQuery,
} from "@/lib/queries/updates";
import {
  Button,
  type ButtonVariant,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  Icon,
  icons,
  type IconName,
  ListSkeleton,
  radius,
  space,
  Tag,
  type TagTone,
  Text,
  useTheme,
  useToast,
} from "@/ui";
import { useRefetchOnFocus } from "@/lib/use-refetch-on-focus";

const KIND_ICON: Record<UpdateKind, IconName> = {
  "action-item": { android: "checklist", ios: "checklist" },
  conflict: icons.alert,
  invite: { android: "event", ios: "calendar.badge.clock" },
  meeting: { android: "event", ios: "calendar.badge.clock" },
  notes: icons.sparkles,
  notification: icons.bell,
  recording: icons.video,
};

/** The web's `kindColor`. */
const KIND_TONE: Record<UpdateKind, TagTone> = {
  "action-item": "danger",
  conflict: "warning",
  invite: "accent",
  meeting: "success",
  notes: "neutral",
  notification: "neutral",
  recording: "neutral",
};

/** Accept is the affirmative action, decline is destructive, tentative stays neutral. */
function actionVariant(action: UpdateAction): ButtonVariant {
  if (action.rsvp?.status === "accepted") return "primary";
  if (action.rsvp?.status === "declined") return "destructive";
  return "secondary";
}

/**
 * The Updates feed (the web's Home action feed). It owns the list, so the
 * Activity tab hands it its section switch as `header` instead of nesting it
 * in another vertical scroller.
 */
export function UpdatesView({ header }: { header?: ReactElement | null }) {
  const { colors } = useTheme();
  const updates = useUpdatesQuery();
  useRefetchOnFocus(updates.refetch);
  const queryClient = useQueryClient();
  const toast = useToast();
  const rsvp = useRsvp();
  const { timeZone } = useMeetingTimeZone();
  const openAction = useOpenUpdateAction();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const cards = updates.data?.cards ?? [];
  const generatedAt = updates.data?.generatedAt ?? new Date().toISOString();

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await updates.refetch().finally(() => setRefreshing(false));
  }, [updates]);

  const press = useCallback(
    (card: UpdateCard, action: UpdateAction) => {
      if (!action.rsvp) {
        void openAction(action, card);
        return;
      }
      const { meetingId, status } = action.rsvp;
      setSavingId(`${meetingId}:${status}`);
      rsvp.mutate(
        { meetingId, status },
        {
          onError: (error) =>
            toast.show({
              message: describeError(error),
              title: "Unable to update your response.",
              tone: "error",
            }),
          onSettled: () => {
            setSavingId(null);
            void queryClient.invalidateQueries({ queryKey: queryKeys.updates.all });
          },
          onSuccess: () => toast.show({ title: rsvpSuccessMessage(status) }),
        },
      );
    },
    [openAction, queryClient, rsvp, toast],
  );

  let empty;
  if (updates.isPending) empty = <ListSkeleton avatar={36} rows={6} square />;
  else if (updates.isError && !updates.data) {
    empty = (
      <ErrorState
        message={describeError(updates.error)}
        onRetry={() => void updates.refetch()}
        retrying={updates.isFetching}
        title="Couldn't load updates"
      />
    );
  } else {
    empty = (
      <EmptyState
        icon={icons.sparkles}
        message="New meeting updates, assigned tasks, recordings, and notifications will appear here when they need your attention."
        title="Nothing needs your attention"
      />
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      data={cards}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={empty}
      ListHeaderComponent={
        <View>
          {header}
          <View style={styles.header}>
            <Text tone="secondary" variant="subhead">
              Everything that needs your attention across meetings, notes, and
              notifications.
            </Text>
            {updates.data ? (
              <View style={styles.count}>
                <Tag
                  label={
                    cards.length > 0
                      ? `${cards.length} to review`
                      : "All caught up"
                  }
                  tone={cards.length > 0 ? "accent" : "success"}
                />
              </View>
            ) : null}
          </View>
        </View>
      }
      refreshControl={
        <RefreshControl onRefresh={refresh} refreshing={refreshing} />
      }
      renderItem={({ index, item }) => (
        <UpdateRow
          card={item}
          first={index === 0}
          generatedAt={generatedAt}
          last={index === cards.length - 1}
          onAction={press}
          savingId={savingId}
          timeZone={timeZone}
        />
      )}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="updates-list"
    />
  );
}

const UpdateRow = memo(function UpdateRow({
  card,
  first,
  generatedAt,
  last,
  onAction,
  savingId,
  timeZone,
}: {
  card: UpdateCard;
  first: boolean;
  generatedAt: string;
  last: boolean;
  onAction: (card: UpdateCard, action: UpdateAction) => void;
  savingId: string | null;
  timeZone: string;
}) {
  const { colors } = useTheme();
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
        !last && {
          borderBottomColor: colors.separator,
          borderBottomWidth: hairline,
        },
      ]}
      testID={`updates-card-${card.id}`}
    >
      <View
        style={[styles.iconTile, { backgroundColor: colors.surfaceRaised }]}
      >
        <Icon
          color={colors.textSecondary}
          name={KIND_ICON[card.kind] ?? icons.bell}
          size={18}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.meta}>
          <Tag
            label={UPDATE_KIND_LABELS[card.kind] ?? "Update"}
            tone={KIND_TONE[card.kind] ?? "neutral"}
          />
          <Text tone="secondary" variant="caption">
            {formatUpdateTime(card.timestamp, generatedAt, timeZone)}
          </Text>
        </View>
        <Text numberOfLines={2} variant="headline">
          {card.title}
        </Text>
        {card.body ? (
          <Text numberOfLines={3} tone="secondary" variant="subhead">
            {card.body}
          </Text>
        ) : null}
        {card.actions.length ? (
          <View style={styles.actions}>
            {card.actions.map((action) => {
              const saving =
                Boolean(action.rsvp) &&
                savingId === `${action.rsvp!.meetingId}:${action.rsvp!.status}`;
              return (
                <Button
                  disabled={saving}
                  key={`${card.id}:${action.label}`}
                  label={action.label}
                  loading={saving}
                  onPress={() => onAction(card, action)}
                  size="small"
                  testID={`updates-action-${card.id}-${action.label}`}
                  variant={actionVariant(action)}
                />
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.sm,
    paddingTop: space.sm,
  },
  body: { flex: 1, gap: 4 },
  content: { paddingBottom: space.xxxl },
  count: { alignItems: "flex-start" },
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
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  meta: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.sm,
  },
  row: {
    alignItems: "flex-start",
    borderCurve: "continuous",
    flexDirection: "row",
    gap: space.md,
    marginHorizontal: gutter,
    overflow: "hidden",
    paddingHorizontal: gutter,
    paddingVertical: space.md,
  },
});
