import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageText } from "@/components/message-text";
import { describeError } from "@/lib/api";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { formatTimeIn } from "@/lib/meetings/time";
import { useRoomMessagesQuery, useSendMessage } from "@/lib/queries/rooms";
import { useRoomEvents } from "@/lib/realtime/use-room-events";
import { useSignedInUser } from "@/lib/session";
import { useKeyboardHeight } from "@/lib/use-keyboard-height";
import { Avatar, gutter, IconButton, icons, INPUT_MAX_SCALE, interFamilies, radius, space, Text, useTheme } from "@/ui";

/**
 * The call's chat is the meeting's chat room (the same room as in Chat), as
 * on the web. The watcher is mounted for the whole call: it keeps the room's
 * event stream open and counts messages that arrive while the chat is closed.
 */
export function ChatWatcher({ onUnread, open, roomId }: { onUnread: (count: number) => void; open: boolean; roomId: string }) {
  const me = useSignedInUser();
  const realtime = useRoomEvents(roomId);
  const messages = useRoomMessagesQuery(roomId, { refetchInterval: realtime.live ? false : 5000 });
  useUnreadCounter(messages.data?.messages, open, me?.id, onUnread);
  return null;
}

/** The chat inside the call sheet: history (the watcher keeps it fresh) and the composer. */
export function ChatPanel({ roomId, timeZone }: { roomId: string; timeZone: string }) {
  const { colors } = useTheme();
  const me = useSignedInUser();
  const messages = useRoomMessagesQuery(roomId, { refetchInterval: false });
  const send = useSendMessage(roomId);
  const [draft, setDraft] = useState("");
  const list = messages.data?.messages.filter((message) => !message.system) ?? [];
  const keyboard = useKeyboardHeight();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // The sheet sits on the bottom edge: lift the composer over the keyboard and shrink the list.
  const lift = Math.max(0, keyboard - insets.bottom);
  const bodyHeight = Math.max(180, Math.min(520, screenHeight * 0.82 - 90 - lift));

  function submit() {
    const text = draft.trim();
    if (!text) return;
    send.send(text);
    setDraft("");
  }

  return (
    <View style={{ paddingBottom: lift }} testID="call-chat">
      <View style={{ height: bodyHeight }}>
        {messages.isError && !messages.data ? (
          <Text style={styles.state} tone="secondary" variant="callout">
            {describeError(messages.error)}
          </Text>
        ) : messages.isPending ? (
          <ActivityIndicator style={styles.state} />
        ) : (
          <FlatList
            data={list}
            inverted
            keyboardShouldPersistTaps="handled"
            keyExtractor={(message) => message.id}
            ListEmptyComponent={
              <Text style={[styles.state, styles.flip]} tone="secondary" variant="callout">
                Messages here go to everyone in the meeting and stay in the meeting's chat. Start with /agent to ask OpenMeet AI.
              </Text>
            }
            renderItem={({ index, item }) => (
              <ChatRow
                grouped={list[index + 1]?.sender.id === item.sender.id && !item.local}
                message={item}
                mine={Boolean(item.local) || item.sender.name === me?.name}
                onRetry={() => send.retry(item)}
                timeZone={timeZone}
              />
            )}
            style={styles.list}
          />
        )}
        <View style={[styles.composer, { borderTopColor: colors.separator }]}>
          <TextInput
            accessibilityLabel="Message"
            keyboardAppearance="dark"
            maxFontSizeMultiplier={INPUT_MAX_SCALE}
            multiline
            onChangeText={setDraft}
            placeholder="Message everyone"
            placeholderTextColor={colors.placeholder}
            selectionColor={colors.accent}
            style={[styles.input, { backgroundColor: colors.inputBackground, color: colors.text }]}
            testID="call-chat-input"
            value={draft}
          />
          <IconButton accessibilityLabel="Send" disabled={!draft.trim()} icon={icons.send} onPress={submit} testID="call-chat-send" variant="filled" />
        </View>
      </View>
    </View>
  );
}

function ChatRow({ grouped, message, mine, onRetry, timeZone }: { grouped: boolean; message: CachedMessage; mine: boolean; onRetry: () => void; timeZone: string }) {
  const { colors } = useTheme();
  const failed = message.local?.status === "failed";
  return (
    <View style={[styles.row, grouped && styles.rowGrouped]}>
      <View style={styles.avatar}>{grouped ? null : <Avatar name={message.sender.name} seed={message.sender.username || message.sender.name} size={28} />}</View>
      <View style={styles.flex}>
        {grouped ? null : (
          <View style={styles.meta}>
            <Text numberOfLines={1} style={styles.shrink} variant="footnoteStrong">
              {mine ? "You" : message.sender.name}
            </Text>
            <Text tabular tone="tertiary" variant="caption">
              {formatTimeIn(message.sentAt, timeZone)}
            </Text>
          </View>
        )}
        <View style={{ opacity: message.local?.status === "sending" ? 0.6 : 1 }}>
          <MessageText text={message.text} />
        </View>
        {failed ? (
          <Text onPress={onRetry} style={{ color: colors.danger }} variant="caption">
            Not sent. Tap to retry.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Counts messages from others that arrive while the chat is closed. */
function useUnreadCounter(messages: CachedMessage[] | undefined, open: boolean, selfId: string | undefined, onNew: (count: number) => void) {
  // undefined: history not loaded yet; null: loaded and empty.
  const seen = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!messages) return;
    const confirmed = messages.filter((message) => !message.local && !message.system);
    const newest = confirmed[0];
    if (seen.current === undefined || open) {
      seen.current = newest?.id ?? null;
      return;
    }
    if (!newest || newest.id === seen.current) return;
    const index = seen.current === null ? confirmed.length : confirmed.findIndex((message) => message.id === seen.current);
    const fresh = (index < 0 ? confirmed.slice(0, 1) : confirmed.slice(0, index)).filter((message) => message.sender.id !== selfId);
    seen.current = newest.id;
    if (fresh.length) onNew(fresh.length);
  }, [messages, onNew, open, selfId]);
}

const styles = StyleSheet.create({
  avatar: { width: 28 },
  composer: { alignItems: "flex-end", borderTopWidth: StyleSheet.hairlineWidth, flexDirection: "row", gap: space.sm, paddingHorizontal: gutter, paddingTop: space.sm },
  flex: { flex: 1, gap: 2 },
  flip: { transform: [{ scaleY: -1 }] },
  input: { fontFamily: interFamilies.regular, borderCurve: "continuous", borderRadius: radius.lg, flex: 1, fontSize: 16, maxHeight: 120, minHeight: 38, paddingHorizontal: space.md, paddingVertical: space.sm },
  list: { flex: 1 },
  meta: { alignItems: "baseline", flexDirection: "row", gap: space.sm },
  row: { flexDirection: "row", gap: space.sm + 2, paddingHorizontal: gutter, paddingTop: space.md },
  rowGrouped: { paddingTop: space.xs },
  shrink: { flexShrink: 1 },
  state: { padding: gutter, textAlign: "center" },
});
