import { useQueryClient } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import { Stack, useLocalSearchParams } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageText } from "@/components/message-text";
import { describeError } from "@/lib/api";
import { settleStalePending, type CachedMessage } from "@/lib/chat/message-cache";
import { buildTimeline, type TimelineRow as Row } from "@/lib/chat/timeline";
import { formatTime } from "@/lib/format";
import { fetchOlderMessages, findRoom, markRoomRead, useRoomMessagesQuery, useSendMessage } from "@/lib/queries/rooms";
import { useRoomEvents, type TypingUser } from "@/lib/realtime/use-room-events";
import { useApi } from "@/lib/session";
import {
  Avatar,
  ErrorState,
  hairline,
  Icon,
  IconButton,
  icons,
  ListSkeleton,
  Pressable,
  radius,
  space,
  Text,
  type as typeScale,
  useMenu,
  useTheme,
  useToast,
} from "@/ui";

/** Poll the open room this often only while its live stream is down. */
const FALLBACK_POLL_MS = 4_000;

export default function RoomScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const api = useApi();
  const queryClient = useQueryClient();
  const toast = useToast();
  const params = useLocalSearchParams<{ draft?: string; kind?: string; roomId: string; send?: string; title?: string }>();
  const { roomId } = params;
  const room = findRoom(queryClient, roomId);
  const kind = params.kind ?? room?.kind;
  const title = params.title ?? room?.displayName ?? "";

  const realtime = useRoomEvents(roomId);
  const messages = useRoomMessagesQuery(roomId, { refetchInterval: realtime.live ? false : FALLBACK_POLL_MS });
  const send = useSendMessage(roomId);
  const [loadingOlder, setLoadingOlder] = useState(false);
  // `openmeet://room/<id>?draft=…` opens the room with text ready to send.
  const [draft, setDraft] = useState(params.draft ?? "");

  const newestId = messages.data?.messages.find((message) => !message.local)?.id;
  useEffect(() => {
    if (newestId) void markRoomRead(api, queryClient, roomId);
  }, [api, newestId, queryClient, roomId]);

  const loadOlder = useCallback(async () => {
    if (loadingOlder || !messages.data?.hasMore) return;
    setLoadingOlder(true);
    try {
      await fetchOlderMessages(api, queryClient, roomId);
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't load older messages", tone: "error" });
    } finally {
      setLoadingOlder(false);
    }
  }, [api, loadingOlder, messages.data?.hasMore, queryClient, roomId, toast]);

  const submit = useCallback(
    (text = draft.trim()) => {
      if (!text) return;
      setDraft("");
      send.send(text);
    },
    [draft, send],
  );

  // Development builds only: `send=1` sends the draft once the room loads, so
  // simulator flows can be scripted. Release builds drop this branch.
  const autoSent = useRef(false);
  useEffect(() => {
    if (!__DEV__ || messages.isPending || autoSent.current || params.send !== "1" || !params.draft) return;
    autoSent.current = true;
    submit(params.draft.trim());
  }, [messages.isPending, params.draft, params.send, submit]);

  const rows = useMemo(() => buildTimeline(settleStalePending(messages.data?.messages ?? [])), [messages.data]);
  const headerTitle = kind === "channel" && title ? `# ${title}` : title;

  let body;
  if (messages.isPending) {
    body = (
      <View style={styles.flex}>
        <ListSkeleton avatar={36} rows={7} />
      </View>
    );
  } else if (messages.isError && !messages.data) {
    body = (
      <View style={[styles.flex, styles.center]}>
        <ErrorState message={describeError(messages.error)} onRetry={() => void messages.refetch()} retrying={messages.isFetching} title="Couldn't load messages" />
      </View>
    );
  } else {
    body = (
      <FlatList
        contentContainerStyle={styles.listContent}
        data={rows}
        inverted
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(row) => row.id}
        ListEmptyComponent={
          <View style={[styles.emptyRoom, { transform: [{ scaleY: -1 }] }]}>
            <Text style={styles.centerText} variant="title3">
              {title ? `This is the start of ${headerTitle}` : "No messages yet"}
            </Text>
            <Text style={styles.centerText} tone="secondary" variant="callout">
              Say hello. Messages you send appear here for everyone in the conversation.
            </Text>
          </View>
        }
        ListFooterComponent={loadingOlder ? <ActivityIndicator style={styles.older} /> : undefined}
        onEndReached={() => void loadOlder()}
        onEndReachedThreshold={0.5}
        renderItem={({ item }) => <RowView onRetry={send.retry} row={item} />}
        testID="message-list"
      />
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerShadowVisible: true,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontSize: typeScale.headline.fontSize, fontWeight: "600" },
          headerTransparent: false,
          // The inverted list confuses iOS 26 scroll-edge blur (it blurs the
          // whole timeline), so the room uses a plain opaque bar.
          scrollEdgeEffects: { bottom: "hidden", left: "hidden", right: "hidden", top: "hidden" },
          title: headerTitle,
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 44 : 0}
        style={[styles.flex, { backgroundColor: colors.background }]}
      >
        {body}
        <TypingLine users={realtime.typing} />
        <Composer
          draft={draft}
          onChange={setDraft}
          onSubmit={() => submit()}
          placeholder={title ? `Message ${kind === "channel" ? "#" : ""}${title}` : "Message"}
        />
      </KeyboardAvoidingView>
    </>
  );
}

function Composer({ draft, onChange, onSubmit, placeholder }: { draft: string; onChange: (text: string) => void; onSubmit: () => void; placeholder: string }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const canSend = draft.trim().length > 0;
  // With the keyboard up the home indicator is covered, so drop its inset.
  const [keyboardUp, setKeyboardUp] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", () => setKeyboardUp(true));
    const hide = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setKeyboardUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return (
    <View
      style={[
        styles.composerBar,
        { backgroundColor: colors.background, borderTopColor: colors.separator, paddingBottom: keyboardUp ? space.md : Math.max(insets.bottom, space.sm) },
      ]}
    >
      <View style={[styles.composerField, { backgroundColor: colors.inputBackground }]}>
        <TextInput
          accessibilityLabel="Message"
          maxFontSizeMultiplier={typeScale.body.maxScale}
          multiline
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.accent}
          style={[styles.composerInput, { color: colors.text }]}
          testID="composer-input"
          value={draft}
        />
      </View>
      <IconButton
        accessibilityLabel="Send"
        disabled={!canSend}
        icon={icons.send}
        iconSize={16}
        onPress={onSubmit}
        size={34}
        style={styles.send}
        testID="composer-send"
        variant="filled"
      />
    </View>
  );
}

function TypingLine({ users }: { users: TypingUser[] }) {
  if (users.length === 0) return null;
  const names = users.map((user) => user.name.split(" ")[0] || user.name);
  const label =
    names.length === 1 ? `${names[0]} is typing…` : names.length === 2 ? `${names[0]} and ${names[1]} are typing…` : "Several people are typing…";
  return (
    <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(160)} style={styles.typing}>
      <Text accessibilityLiveRegion="polite" tone="secondary" variant="footnote">
        {label}
      </Text>
    </Animated.View>
  );
}

const RowView = memo(function RowView({ onRetry, row }: { onRetry: (message: CachedMessage) => void; row: Row }) {
  const { colors } = useTheme();
  const menu = useMenu();
  const toast = useToast();
  if (row.kind === "day") {
    return (
      <View accessibilityRole="header" style={styles.dayRow}>
        <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
        <Text tone="secondary" variant="captionStrong">
          {row.label}
        </Text>
        <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
      </View>
    );
  }
  const { message } = row;
  if (message.system) {
    return (
      <Text style={styles.system} tone="tertiary" variant="footnote">
        <Text tone="secondary" variant="footnoteStrong">
          {message.sender.name}
        </Text>{" "}
        {message.text}
        {row.repeat ? ` (${row.repeat}×)` : ""}
      </Text>
    );
  }
  const failed = message.local?.status === "failed";
  const sending = message.local?.status === "sending";
  const author = message.sender.name || message.sender.username;

  const openMenu = () =>
    menu.open({
      actions: [
        ...(failed ? [{ icon: icons.refresh, label: "Try again", onPress: () => onRetry(message) }] : []),
        {
          label: "Copy text",
          onPress: () => {
            void Clipboard.setStringAsync(message.text).then(() => toast.show({ title: "Copied", tone: "success" }));
          },
        },
      ],
      message: `${author} · ${formatTime(message.sentAt)}`,
    });

  const files = message.files.length ? (
    <View style={styles.files}>
      {message.files.map((file, index) => (
        <View key={file.id ?? index} style={[styles.file, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
          <Icon color={colors.accentText} name={{ android: "description", ios: "doc.fill" }} size={16} />
          <Text numberOfLines={1} style={styles.fileName} variant="subheadStrong">
            {file.name}
          </Text>
        </View>
      ))}
    </View>
  ) : null;
  const text = message.text.trim() ? <MessageText text={message.text} /> : null;
  const thread =
    message.replyCount > 0 ? (
      <Text tone="accent" variant="subheadStrong">
        {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
      </Text>
    ) : null;
  const status = failed ? (
    <View style={styles.failed}>
      <Icon color={colors.danger} name={icons.alert} size={12} />
      <Text tone="danger" variant="footnoteStrong">
        Not sent · Tap to retry
      </Text>
    </View>
  ) : null;

  const accessibilityLabel = `${author}, ${formatTime(message.sentAt)}. ${message.text}${failed ? ". Not sent" : sending ? ". Sending" : ""}`;
  const content = row.compact ? (
    <View style={styles.compactBody}>
      {text}
      {files}
      {thread}
      {status}
    </View>
  ) : (
    <View style={styles.message}>
      <Avatar name={author} size={36} />
      <View style={styles.messageBody}>
        <View style={styles.meta}>
          <Text numberOfLines={1} style={styles.author} variant="headline">
            {author}
          </Text>
          <Text tabular tone="tertiary" variant="caption">
            {sending ? "Sending…" : formatTime(message.sentAt)}
          </Text>
          {message.editedAt ? (
            <Text tone="tertiary" variant="caption">
              (edited)
            </Text>
          ) : null}
        </View>
        {text}
        {files}
        {thread}
        {status}
      </View>
    </View>
  );

  return (
    <Pressable
      accessibilityHint={failed ? "Double tap to send again" : "Long press for actions"}
      accessibilityLabel={accessibilityLabel}
      delayLongPress={300}
      feedback="highlight"
      onLongPress={openMenu}
      onPress={failed ? () => onRetry(message) : undefined}
      style={[row.compact ? styles.compactRow : styles.messageRow, sending && styles.sending]}
      testID={message.local ? "message-pending" : `message-${message.id}`}
    >
      {content}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  author: { flexShrink: 1 },
  center: { justifyContent: "center" },
  centerText: { textAlign: "center" },
  compactBody: { gap: space.xs + 2, paddingLeft: 64 - space.lg, paddingRight: space.lg },
  compactRow: { paddingLeft: space.lg, paddingVertical: 3 },
  composerBar: {
    alignItems: "flex-end",
    borderTopWidth: hairline,
    flexDirection: "row",
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingTop: space.sm,
  },
  composerField: { borderCurve: "continuous", borderRadius: radius.xl - 2, flex: 1, justifyContent: "center", minHeight: 38 },
  composerInput: {
    fontSize: typeScale.body.fontSize,
    lineHeight: 21,
    maxHeight: 140,
    paddingBottom: Platform.OS === "ios" ? 9 : 6,
    paddingHorizontal: space.lg - 2,
    paddingTop: Platform.OS === "ios" ? 9 : 6,
  },
  dayLine: { flex: 1, height: hairline },
  dayRow: { alignItems: "center", flexDirection: "row", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  emptyRoom: { gap: space.sm, paddingHorizontal: space.xxxl, paddingVertical: space.huge },
  failed: { alignItems: "center", flexDirection: "row", gap: space.xs },
  file: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderCurve: "continuous",
    borderRadius: radius.md - 2,
    borderWidth: hairline,
    flexDirection: "row",
    gap: space.sm,
    maxWidth: "100%",
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 1,
  },
  fileName: { flexShrink: 1 },
  files: { gap: space.xs + 2 },
  flex: { flex: 1 },
  listContent: { flexGrow: 1, paddingBottom: space.sm, paddingTop: space.sm },
  message: { flexDirection: "row", gap: space.md },
  messageBody: { flex: 1, gap: space.xs },
  messageRow: { paddingHorizontal: space.lg, paddingBottom: 3, paddingTop: space.md - 2 },
  meta: { alignItems: "baseline", flexDirection: "row", gap: space.sm },
  older: { paddingVertical: space.lg },
  send: { marginBottom: 2 },
  sending: { opacity: 0.6 },
  system: { paddingHorizontal: space.lg, paddingVertical: space.sm - 2, textAlign: "center" },
  typing: { paddingBottom: space.xs, paddingHorizontal: space.lg },
});
