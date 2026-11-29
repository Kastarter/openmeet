import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactElement } from "react";
import { ActivityIndicator, FlatList, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import type { TimelineRow } from "@/lib/chat/timeline";
import { haptics, Icon, Pressable, radius, shadow, space, Text, useMotion, useTheme } from "@/ui";
import { chatIcons } from "./chat-icons";
import { MessageRow, type MessageRowHandlers } from "./message-row";

export interface TimelineHandle {
  scrollToBottom: () => void;
  /** Scrolls a message into view and flashes it; false when it isn't loaded. */
  scrollToMessage: (id: string) => boolean;
}

export interface TimelineProps extends MessageRowHandlers {
  empty: ReactElement;
  /** Shown above the oldest message (thread parent). */
  header?: ReactElement | null;
  hasMore: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  rows: TimelineRow[];
  selfUserId?: string | null;
  selfUsername?: string | null;
  serverUrl: string | null;
  testID?: string;
}

const JUMP_THRESHOLD = 480;

/**
 * The inverted message list shared by rooms and threads: newest at the
 * bottom, older pages load on scroll up, a "New messages" pill jumps to the
 * unread divider, and a jump-to-latest button counts what arrived while you
 * read history.
 */
export const Timeline = forwardRef<TimelineHandle, TimelineProps>(function Timeline(props, ref) {
  const { empty, hasMore, header, loadingOlder, onLoadOlder, rows, selfUserId, selfUsername, serverUrl, testID, ...handlers } = props;
  const { colors } = useTheme();
  const { reduced } = useMotion();
  const list = useRef<FlatList<TimelineRow>>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [awayFromBottom, setAwayFromBottom] = useState(false);
  const [unreadVisible, setUnreadVisible] = useState(true);
  const [unreadDismissed, setUnreadDismissed] = useState(false);
  const [missed, setMissed] = useState(0);

  const unreadIndex = useMemo(() => rows.findIndex((row) => row.kind === "unread"), [rows]);
  const unreadRow = unreadIndex >= 0 ? rows[unreadIndex] : undefined;
  const unreadCount = unreadRow?.kind === "unread" ? unreadRow.count : 0;

  // Count messages from others that land while the reader is up in history.
  const newestId = rows.find((row) => row.kind === "message")?.id;
  const lastNewest = useRef(newestId);
  useEffect(() => {
    if (newestId === lastNewest.current) return;
    const previous = lastNewest.current;
    lastNewest.current = newestId;
    if (!awayFromBottom || !previous) return;
    const newest = rows.find((row) => row.kind === "message");
    if (newest?.kind === "message" && newest.message.sender.id !== selfUserId && !newest.message.local) setMissed((count) => count + 1);
  }, [awayFromBottom, newestId, rows, selfUserId]);

  const flash = useCallback((id: string) => {
    setHighlight(id);
    setTimeout(() => setHighlight((current) => (current === id ? null : current)), 1600);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      scrollToBottom: () => list.current?.scrollToOffset({ animated: !reduced, offset: 0 }),
      scrollToMessage: (id) => {
        const index = rows.findIndex((row) => row.id === id);
        if (index < 0) return false;
        list.current?.scrollToIndex({ animated: !reduced, index, viewPosition: 0.5 });
        flash(id);
        return true;
      },
    }),
    [flash, reduced, rows],
  );

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const away = event.nativeEvent.contentOffset.y > JUMP_THRESHOLD;
    setAwayFromBottom((current) => (current === away ? current : away));
    if (!away) setMissed(0);
  }, []);

  const viewability = useRef({ itemVisiblePercentThreshold: 10 });
  const onViewable = useRef(({ viewableItems }: { viewableItems: { item: TimelineRow }[] }) => {
    const visible = viewableItems.some((item) => item.item.kind === "unread");
    setUnreadVisible(visible);
    if (visible) setUnreadDismissed(true);
  });

  const renderItem = useCallback(
    ({ item }: { item: TimelineRow }) => (
      <MessageRow {...handlers} highlighted={item.id === highlight} row={item} selfUsername={selfUsername} serverUrl={serverUrl} />
    ),
    // Handlers are stable callbacks from the screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handlers.onAddReaction, handlers.onLongPress, handlers.onOpenThread, handlers.onRetry, handlers.onToggleReaction, highlight, selfUsername, serverUrl],
  );

  const showUnreadPill = unreadIndex >= 0 && !unreadVisible && !unreadDismissed && unreadCount > 0;

  return (
    <View style={styles.flex}>
      <FlatList
        automaticallyAdjustContentInsets={false}
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="never"
        data={rows}
        initialNumToRender={18}
        inverted
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(row) => row.id}
        ListEmptyComponent={<View style={styles.flip}>{empty}</View>}
        ListFooterComponent={
          <View>
            {loadingOlder ? <ActivityIndicator style={styles.older} /> : null}
            {!hasMore && rows.length > 0 ? header : null}
            {/* Breathing room under the header for the oldest row. */}
            <View style={styles.topSpacer} />
          </View>
        }
        maintainVisibleContentPosition={{ autoscrollToTopThreshold: 120, minIndexForVisible: 0 }}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={40}
        onEndReached={() => {
          if (hasMore && !loadingOlder) onLoadOlder();
        }}
        onEndReachedThreshold={0.6}
        onScroll={onScroll}
        onScrollToIndexFailed={(info) => {
          list.current?.scrollToOffset({ animated: false, offset: info.averageItemLength * info.index });
          setTimeout(() => list.current?.scrollToIndex({ animated: !reduced, index: info.index, viewPosition: 0.5 }), 120);
        }}
        onViewableItemsChanged={onViewable.current}
        ref={list}
        removeClippedSubviews={false}
        renderItem={renderItem}
        scrollEventThrottle={64}
        testID={testID}
        viewabilityConfig={viewability.current}
        windowSize={9}
      />
      {showUnreadPill ? (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(160)} exiting={reduced ? undefined : FadeOut.duration(120)} style={styles.unreadPillWrap}>
          <Pressable
            accessibilityHint="Scrolls to the first unread message"
            accessibilityLabel={`${unreadCount} new ${unreadCount === 1 ? "message" : "messages"}`}
            feedback="scale"
            haptic="selection"
            onPress={() => {
              setUnreadDismissed(true);
              list.current?.scrollToIndex({ animated: !reduced, index: unreadIndex, viewPosition: 0.15 });
            }}
            style={[styles.pill, shadow.floating, { backgroundColor: colors.accent }]}
            testID="jump-unread"
          >
            <Icon color={colors.onAccent} name={chatIcons.up} size={13} weight="bold" />
            <Text tone="onAccent" variant="footnoteStrong">
              {unreadCount} new {unreadCount === 1 ? "message" : "messages"}
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
      {awayFromBottom ? (
        <Animated.View entering={reduced ? undefined : FadeIn.duration(160)} exiting={reduced ? undefined : FadeOut.duration(120)} style={styles.jumpWrap}>
          <Pressable
            accessibilityLabel={missed ? `Jump to latest, ${missed} new` : "Jump to latest"}
            feedback="scale"
            onPress={() => {
              haptics.selection();
              setMissed(0);
              list.current?.scrollToOffset({ animated: !reduced, offset: 0 });
            }}
            style={[styles.jump, shadow.floating, { backgroundColor: colors.elevated, borderColor: colors.border }]}
            testID="jump-latest"
          >
            <Icon color={colors.text} name={chatIcons.down} size={16} weight="semibold" />
            {missed ? (
              <View style={[styles.missed, { backgroundColor: colors.accent }]}>
                <Text tabular tone="onAccent" variant="micro">
                  {missed > 99 ? "99+" : missed}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: space.sm },
  flex: { flex: 1 },
  // ListEmptyComponent renders inside the inverted list; flip it back upright.
  flip: { flex: 1, transform: [{ scaleY: -1 }] },
  jump: { alignItems: "center", borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, height: 40, justifyContent: "center", width: 40 },
  jumpWrap: { bottom: space.md, position: "absolute", right: space.lg },
  missed: { alignItems: "center", borderRadius: 9, height: 18, justifyContent: "center", minWidth: 18, paddingHorizontal: 4, position: "absolute", right: -4, top: -6 },
  older: { paddingVertical: space.lg },
  pill: { alignItems: "center", borderRadius: radius.pill, flexDirection: "row", gap: space.xs + 2, paddingHorizontal: space.md + 2, paddingVertical: space.sm },
  topSpacer: { height: space.md },
  unreadPillWrap: { alignItems: "center", left: 0, position: "absolute", right: 0, top: space.md },
});
