import * as Haptics from "expo-haptics";
import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { MessageText } from "@/components/message-text";
import type { Message, MessagesResponse, SendMessageResponse } from "@/lib/api";
import { formatDayHeading, formatTime } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";

const PAGE_SIZE = 50;
/** Rocket.Chat events reach the web app over SSE; the PoC polls instead. */
const POLL_MS = 4_000;
const GROUP_WINDOW_MS = 5 * 60_000;

type Row =
  | { id: string; kind: "day"; label: string }
  | { compact: boolean; id: string; kind: "message"; message: Message; pending?: boolean; repeat?: number };

interface PendingMessage {
  id: string;
  text: string;
  sentAt: string;
}

export default function RoomScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { api, state } = useSession();
  const params = useLocalSearchParams<{ draft?: string; kind?: string; roomId: string; send?: string; title?: string }>();
  const { kind, roomId, title } = params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState<PendingMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // `openmeet://room/<id>?draft=…` opens the room with text ready to send.
  const [draft, setDraft] = useState(params.draft ?? "");
  const [sending, setSending] = useState(false);
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  const base = `/api/messaging/rooms/${encodeURIComponent(roomId)}`;

  const markRead = useCallback(() => {
    void api(`${base}/read`, { method: "POST" }).catch(() => undefined);
  }, [api, base]);

  /** Fetches the newest page and merges it with what is already loaded. */
  const loadLatest = useCallback(async () => {
    try {
      const response = await api<MessagesResponse>(`${base}/messages?count=${PAGE_SIZE}`);
      const latest = response.data.messages;
      setMessages((current) => {
        const known = new Map(current.map((message) => [message.id, message]));
        for (const message of latest) known.set(message.id, message);
        const merged = [...known.values()].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
        const grew = merged.length !== current.length || merged[0]?.id !== current[0]?.id;
        if (grew) markRead();
        return merged;
      });
      if (messagesRef.current.length === 0) setHasMore(response.data.hasMore);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, [api, base, markRead]);

  const loadOlder = useCallback(async () => {
    if (!hasMore || loadingOlder || messagesRef.current.length === 0) return;
    setLoadingOlder(true);
    try {
      const response = await api<MessagesResponse>(
        `${base}/messages?count=${PAGE_SIZE}&offset=${messagesRef.current.length}`,
      );
      setMessages((current) => {
        const known = new Set(current.map((message) => message.id));
        return [...current, ...response.data.messages.filter((message) => !known.has(message.id))].sort((a, b) =>
          b.sentAt.localeCompare(a.sentAt),
        );
      });
      setHasMore(response.data.hasMore);
    } catch {
      // Keep what is loaded; the next scroll retries.
    } finally {
      setLoadingOlder(false);
    }
  }, [api, base, hasMore, loadingOlder]);

  useEffect(() => {
    void loadLatest();
  }, [loadLatest]);

  useFocusEffect(
    useCallback(() => {
      const timer = setInterval(() => {
        if (AppState.currentState === "active") void loadLatest();
      }, POLL_MS);
      return () => clearInterval(timer);
    }, [loadLatest]),
  );

  async function send(text = draft.trim()) {
    if (!text || sending) return;
    const local: PendingMessage = { id: `local-${Date.now()}`, sentAt: new Date().toISOString(), text };
    setPending((current) => [local, ...current]);
    setDraft("");
    setSending(true);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const response = await api<SendMessageResponse>(`${base}/messages`, { body: { text }, method: "POST" });
      const sent = response.data.message;
      setMessages((current) => (current.some((message) => message.id === sent.id) ? current : [sent, ...current]));
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (caught) {
      setDraft(text);
      setError(caught instanceof Error ? caught.message : "Message not sent.");
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setPending((current) => current.filter((message) => message.id !== local.id));
      setSending(false);
    }
  }

  // Development builds only: `send=1` sends the draft once the room loads, so
  // simulator screenshots can be scripted. Release builds drop this branch.
  const autoSent = useRef(false);
  useEffect(() => {
    if (!__DEV__ || loading || autoSent.current || params.send !== "1" || !params.draft) return;
    autoSent.current = true;
    void send(params.draft.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const selfName = state.status === "signedIn" ? state.user.name : "You";
  const rows = useMemo(() => buildRows(messages, pending, selfName), [messages, pending, selfName]);
  const headerTitle = kind === "channel" && title ? `# ${title}` : (title ?? "");

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerShadowVisible: true,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text },
          headerTransparent: false,
          // The inverted list confuses iOS 26 scroll-edge blur (it blurs the
          // whole timeline), so the room uses a plain opaque bar.
          scrollEdgeEffects: { bottom: "hidden", left: "hidden", right: "hidden", top: "hidden" },
          title: headerTitle,
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 54 : 0}
        style={[styles.flex, { backgroundColor: colors.background }]}
      >
        {loading ? (
          <ActivityIndicator style={styles.flex} />
        ) : (
          <FlatList
            contentContainerStyle={styles.listContent}
            data={rows}
            inverted
            keyboardDismissMode="interactive"
            keyExtractor={(row) => row.id}
            ListFooterComponent={loadingOlder ? <ActivityIndicator style={styles.older} /> : undefined}
            onEndReached={loadOlder}
            onEndReachedThreshold={0.4}
            renderItem={({ item }) => <RowView row={item} />}
          />
        )}
        {error ? (
          <Text onPress={() => setError(null)} style={[styles.error, { color: colors.danger }]}>
            {error}
          </Text>
        ) : null}
        <View
          style={[
            styles.composerBar,
            { backgroundColor: colors.background, borderTopColor: colors.separator, paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <TextInput
            accessibilityLabel="Message"
            multiline
            onChangeText={setDraft}
            placeholder={title ? `Message ${kind === "channel" ? "#" : ""}${title}` : "Message"}
            placeholderTextColor={colors.textTertiary}
            style={[styles.composer, { backgroundColor: colors.inputBackground, color: colors.text }]}
            value={draft}
          />
          <Pressable
            accessibilityLabel="Send"
            accessibilityRole="button"
            disabled={!draft.trim() || sending}
            hitSlop={8}
            onPress={() => void send()}
            style={({ pressed }) => [
              styles.send,
              { backgroundColor: draft.trim() ? colors.accent : colors.surfaceRaised, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Icon
              color={draft.trim() ? colors.onAccent : colors.textTertiary}
              name={{ android: "arrow_upward", ios: "arrow.up" }}
              size={17}
              weight="bold"
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

function buildRows(messages: Message[], pending: PendingMessage[], selfName: string): Row[] {
  const chronological = [
    ...[...messages].filter((message) => !message.threadId).reverse(),
    ...[...pending].reverse().map<Message>((item) => ({
      editedAt: null,
      files: [],
      id: item.id,
      reactions: {},
      replyCount: 0,
      roomId: "",
      sender: { id: "self", name: selfName, username: "" },
      sentAt: item.sentAt,
      system: null,
      text: item.text,
      threadId: null,
    })),
  ];
  const rows: Row[] = [];
  let previous: Message | null = null;
  for (const message of chronological) {
    const day = formatDayHeading(message.sentAt);
    if (!previous || formatDayHeading(previous.sentAt) !== day) {
      rows.push({ id: `day-${message.sentAt.slice(0, 10)}-${message.id}`, kind: "day", label: day });
      previous = null;
    }
    // Back-to-back identical system lines ("added someone") collapse into one.
    const last = rows[rows.length - 1];
    if (
      message.system &&
      previous?.system &&
      last?.kind === "message" &&
      previous.sender.name === message.sender.name &&
      previous.text === message.text
    ) {
      last.repeat = (last.repeat ?? 1) + 1;
      previous = message;
      continue;
    }
    const compact = Boolean(
      previous &&
        !previous.system &&
        !message.system &&
        previous.sender.id === message.sender.id &&
        new Date(message.sentAt).getTime() - new Date(previous.sentAt).getTime() < GROUP_WINDOW_MS,
    );
    rows.push({ compact, id: message.id, kind: "message", message, pending: message.id.startsWith("local-") });
    previous = message;
  }
  return rows.reverse();
}

function RowView({ row }: { row: Row }) {
  const { colors } = useTheme();
  if (row.kind === "day") {
    return (
      <View style={styles.dayRow}>
        <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
        <Text style={[styles.dayLabel, { color: colors.textSecondary }]}>{row.label}</Text>
        <View style={[styles.dayLine, { backgroundColor: colors.separator }]} />
      </View>
    );
  }
  const { message } = row;
  if (message.system) {
    return (
      <Text style={[styles.system, { color: colors.textTertiary }]}>
        <Text style={styles.systemName}>{message.sender.name}</Text> {message.text}
        {row.repeat ? ` (${row.repeat}×)` : ""}
      </Text>
    );
  }
  const files = message.files.length ? (
    <View style={styles.files}>
      {message.files.map((file, index) => (
        <View key={file.id ?? index} style={[styles.file, { backgroundColor: colors.surfaceRaised }]}>
          <Icon color={colors.accentText} name={{ android: "description", ios: "doc.fill" }} size={16} />
          <Text numberOfLines={1} style={[styles.fileName, { color: colors.text }]}>
            {file.name}
          </Text>
        </View>
      ))}
    </View>
  ) : null;
  const body = message.text.trim() ? <MessageText text={message.text} /> : null;
  const thread =
    message.replyCount > 0 ? (
      <Text style={[styles.thread, { color: colors.accentText }]}>
        {message.replyCount} {message.replyCount === 1 ? "reply" : "replies"}
      </Text>
    ) : null;

  if (row.compact) {
    return (
      <View style={[styles.compact, row.pending && styles.pending]}>
        {body}
        {files}
        {thread}
      </View>
    );
  }
  return (
    <View style={[styles.message, row.pending && styles.pending]}>
      <Avatar name={message.sender.name || message.sender.username} size={36} />
      <View style={styles.messageBody}>
        <View style={styles.meta}>
          <Text numberOfLines={1} style={[styles.author, { color: colors.text }]}>
            {message.sender.name || message.sender.username}
          </Text>
          <Text style={[styles.time, { color: colors.textTertiary }]}>
            {row.pending ? "Sending…" : formatTime(message.sentAt)}
          </Text>
          {message.editedAt ? <Text style={[styles.time, { color: colors.textTertiary }]}>(edited)</Text> : null}
        </View>
        {body}
        {files}
        {thread}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  author: { flexShrink: 1, fontSize: 16, fontWeight: "700" },
  compact: { gap: 6, paddingLeft: 64, paddingRight: 16, paddingTop: 4 },
  composer: {
    borderCurve: "continuous",
    borderRadius: 20,
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    maxHeight: 140,
    minHeight: 40,
    paddingBottom: 9,
    paddingHorizontal: 16,
    paddingTop: 9,
  },
  composerBar: {
    alignItems: "flex-end",
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  dayLabel: { fontSize: 12, fontWeight: "600" },
  dayLine: { flex: 1, height: StyleSheet.hairlineWidth },
  dayRow: { alignItems: "center", flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingVertical: 14 },
  error: { fontSize: 13, paddingHorizontal: 16, paddingVertical: 6, textAlign: "center" },
  file: { alignItems: "center", alignSelf: "flex-start", borderRadius: 10, flexDirection: "row", gap: 8, maxWidth: "100%", paddingHorizontal: 12, paddingVertical: 9 },
  fileName: { flexShrink: 1, fontSize: 14, fontWeight: "500" },
  files: { gap: 6 },
  flex: { flex: 1 },
  listContent: { paddingBottom: 8, paddingTop: 8 },
  message: { flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingTop: 12 },
  messageBody: { flex: 1, gap: 4 },
  meta: { alignItems: "baseline", flexDirection: "row", gap: 8 },
  older: { paddingVertical: 16 },
  pending: { opacity: 0.55 },
  send: { alignItems: "center", borderRadius: 18, height: 36, justifyContent: "center", marginBottom: 2, width: 36 },
  system: { fontSize: 13, paddingHorizontal: 16, paddingVertical: 6, textAlign: "center" },
  systemName: { fontWeight: "600" },
  thread: { fontSize: 14, fontWeight: "600" },
  time: { fontSize: 12, fontVariant: ["tabular-nums"] },
});
