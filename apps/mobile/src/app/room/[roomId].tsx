import { useQueryClient } from "@tanstack/react-query";
import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pickAttachments, type AttachmentSource } from "@/components/chat/attachment-picker";
import { chatIcons } from "@/components/chat/chat-icons";
import { Composer } from "@/components/chat/composer";
import { Timeline, type TimelineHandle } from "@/components/chat/timeline";
import { TypingLine } from "@/components/chat/typing-line";
import { openThread, useMessageInteractions } from "@/components/chat/use-message-interactions";
import { describeError } from "@/lib/api";
import { draftKey } from "@/lib/chat/drafts";
import { settleStalePending, type CachedMessage } from "@/lib/chat/message-cache";
import { buildTimeline, firstUnreadMessageId } from "@/lib/chat/timeline";
import { useStartRoomCall, useUploadFile } from "@/lib/queries/chat";
import { fetchOlderMessages, findRoom, markRoomRead, trimRoomCache, useRoomMessagesQuery, useSendMessage } from "@/lib/queries/rooms";
import { useRoomEvents } from "@/lib/realtime/use-room-events";
import { queryKeys } from "@/lib/query/keys";
import { perfMark, perfValue, timed } from "@/lib/perf";
import { useApi, useSession } from "@/lib/session";
import { EmptyState, ErrorState, IconButton, icons, ListSkeleton, interFamilies, type as typeScale, useMenu, useTheme, useToast } from "@/ui";

/** Poll the open room this often only while its live stream is down. */
const FALLBACK_POLL_MS = 4_000;
/** How many older pages to read looking for a message to jump to. */
const JUMP_PAGES = 8;

export default function RoomScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const api = useApi();
  const { serverUrl } = useSession();
  const queryClient = useQueryClient();
  const toast = useToast();
  const menu = useMenu();
  const params = useLocalSearchParams<{ draft?: string; kind?: string; messageId?: string; roomId: string; send?: string; title?: string }>();
  const { roomId } = params;
  const room = findRoom(queryClient, roomId);
  const kind = params.kind ?? room?.kind;
  const title = params.title ?? room?.displayName ?? "";
  const timeline = useRef<TimelineHandle>(null);

  // The stream closes while another screen (a thread) is on top; that
  // screen opens its own, so one room never holds two.
  const [focused, setFocused] = useState(true);
  const regained = useRef(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      if (regained.current) void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.messages(roomId) });
      regained.current = true;
      return () => setFocused(false);
    }, [queryClient, roomId]),
  );
  // Leaving the room drops the older pages read into memory (they reload on scroll).
  useEffect(() => () => trimRoomCache(queryClient, roomId), [queryClient, roomId]);
  const realtime = useRoomEvents(roomId, { enabled: focused });
  const messages = useRoomMessagesQuery(roomId, { refetchInterval: realtime.live ? false : FALLBACK_POLL_MS });
  const send = useSendMessage(roomId);
  const uploads = useUploadFile(roomId);
  const call = useStartRoomCall(roomId);
  const [loadingOlder, setLoadingOlder] = useState(false);

  // Unread divider: where the room stood when it opened, before it is marked read.
  // The cached room list can be up to a poll old, so ask the server once (at
  // most ~2.5 s) before placing the divider and marking the room read.
  const openedUnread = useRef(room?.unread ?? 0);
  const [unreadKnown, setUnreadKnown] = useState(false);
  const [firstUnreadId, setFirstUnreadId] = useState<string | null>(null);
  const dividerSet = useRef(false);
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      openedUnread.current = findRoom(queryClient, roomId)?.unread ?? openedUnread.current;
      setUnreadKnown(true);
    };
    const timer = setTimeout(finish, 2_500);
    void queryClient.refetchQueries({ exact: true, queryKey: queryKeys.rooms.list() }).finally(finish);
    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, [queryClient, roomId]);

  const retry = useCallback(
    (message: CachedMessage) => {
      if (message.local?.upload) {
        void uploads.retry(message).catch((error) => toast.show({ message: describeError(error), title: "Upload failed", tone: "error" }));
      } else {
        send.retry(message);
      }
    },
    [send, toast, uploads],
  );
  const interactions = useMessageInteractions({ onRetry: retry, roomId, roomTitle: title });
  const selfId = interactions.self?.rcUserId;

  useEffect(() => {
    if (dividerSet.current || !unreadKnown || !messages.data || !interactions.self) return;
    dividerSet.current = true;
    setFirstUnreadId(firstUnreadMessageId(messages.data.messages, openedUnread.current, interactions.self.rcUserId));
  }, [interactions.self, messages.data, unreadKnown]);

  // Read state follows what is on screen: mark read on open and on each new message while focused.
  const newestId = messages.data?.messages.find((message) => !message.local)?.id;
  useEffect(() => {
    if (newestId && focused && unreadKnown) void markRoomRead(api, queryClient, roomId);
  }, [api, focused, newestId, queryClient, roomId, unreadKnown]);

  const loadOlder = useCallback(async () => {
    if (loadingOlder || !messages.data?.hasMore) return;
    setLoadingOlder(true);
    const started = Date.now();
    try {
      await fetchOlderMessages(api, queryClient, roomId);
      perfValue("older", Date.now() - started, queryClient.getQueryData<{ messages: unknown[] }>(queryKeys.rooms.messages(roomId))?.messages.length ?? 0);
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't load older messages", tone: "error" });
    } finally {
      setLoadingOlder(false);
    }
  }, [api, loadingOlder, messages.data?.hasMore, queryClient, roomId, toast]);

  // `?messageId=` (search, copied link): page back until the message is loaded, then show it.
  const jumped = useRef(false);
  useEffect(() => {
    const target = params.messageId;
    if (!target || jumped.current || !messages.data) return;
    jumped.current = true;
    void (async () => {
      for (let page = 0; page < JUMP_PAGES; page += 1) {
        const loaded = queryClient.getQueryData<{ messages: CachedMessage[] }>(queryKeys.rooms.messages(roomId))?.messages ?? [];
        const found = loaded.find((message) => message.id === target);
        if (found) {
          if (found.threadId && !found.showInChannel) {
            openThread(roomId, { id: found.threadId }, title);
            return;
          }
          setTimeout(() => timeline.current?.scrollToMessage(target), 250);
          return;
        }
        const more = await fetchOlderMessages(api, queryClient, roomId).catch(() => false);
        if (!more) break;
      }
      toast.show({ message: "It may be too far back or deleted.", title: "Couldn't find that message" });
    })();
  }, [api, messages.data, params.messageId, queryClient, roomId, title, toast]);

  const submit = useCallback(
    (text: string) => {
      setFirstUnreadId(null);
      send.send(text);
      timeline.current?.scrollToBottom();
    },
    [send],
  );

  const attach = useCallback(
    async (source: AttachmentSource) => {
      try {
        const files = await pickAttachments(source);
        for (const file of files) {
          void uploads.upload(file).catch((error) => toast.show({ message: describeError(error), title: `Couldn't upload ${file.name}`, tone: "error" }));
        }
        if (files.length) timeline.current?.scrollToBottom();
      } catch (error) {
        toast.show({ message: describeError(error), title: "Couldn't add the file", tone: "error" });
      }
    },
    [toast, uploads],
  );

  // Development builds only: `send=1` sends the draft once the room loads, so
  // simulator flows can be scripted. Release builds drop this branch.
  const autoSent = useRef(false);
  useEffect(() => {
    if (!__DEV__ || messages.isPending || autoSent.current || params.send !== "1" || !params.draft) return;
    autoSent.current = true;
    submit(params.draft.trim());
  }, [messages.isPending, params.draft, params.send, submit]);

  const rows = useMemo(
    () => timed("timeline", () => buildTimeline(settleStalePending(messages.data?.messages ?? []), { firstUnreadId }), (built) => built.length),
    [firstUnreadId, messages.data],
  );
  if (rows.length) perfMark(`room-rows-${roomId}`);
  const headerTitle = kind === "channel" && title ? `# ${title}` : title;
  const canCall = kind !== "ai" && Boolean(room || params.kind);

  const startCall = () =>
    menu.open({
      actions: [
        { icon: chatIcons.video, label: "Start video call", onPress: () => call.mutate("video", { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't start the call", tone: "error" }) }) },
        { icon: chatIcons.phone, label: "Start audio call", onPress: () => call.mutate("audio", { onError: (error) => toast.show({ message: describeError(error), title: "Couldn't start the call", tone: "error" }) }) },
      ],
      message: "Everyone here gets a call card to join.",
      title: headerTitle,
    });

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
      <Timeline
        {...interactions.handlers}
        empty={
          <EmptyState
            icon={kind === "channel" ? chatIcons.hash : icons.chat}
            message="Messages you send appear here for everyone in the conversation."
            title={title ? `This is the start of ${headerTitle}` : "No messages yet"}
          />
        }
        hasMore={Boolean(messages.data?.hasMore)}
        loadingOlder={loadingOlder}
        onLoadOlder={() => void loadOlder()}
        ref={timeline}
        rows={rows}
        selfUserId={selfId}
        selfUsername={interactions.self?.rcUsername}
        serverUrl={serverUrl}
        testID="message-list"
      />
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerRight: canCall
            ? () => <IconButton accessibilityLabel="Start a call" icon={chatIcons.video} iconSize={18} onPress={startCall} testID="room-call" variant="plain" />
            : undefined,
          headerShadowVisible: true,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text, fontFamily: interFamilies.semibold, fontSize: typeScale.headline.fontSize },
          headerTransparent: false,
          // The inverted list confuses iOS 26 scroll-edge blur (it blurs the
          // whole timeline), so the room uses a plain opaque bar.
          scrollEdgeEffects: { bottom: "hidden", left: "hidden", right: "hidden", top: "hidden" },
          title: headerTitle,
        }}
      />
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={insets.top + (Platform.OS === "ios" ? 44 : 56)}
        style={[styles.flex, { backgroundColor: colors.background }]}
      >
        {body}
        <TypingLine users={realtime.typing} />
        {messages.isError && !messages.data ? null : (
          <Composer
            draftKey={draftKey.room(roomId)}
            editing={interactions.editing}
            initialText={params.send === "1" ? undefined : params.draft}
            onAttach={(source) => void attach(source)}
            onCancelEdit={interactions.cancelEdit}
            onSaveEdit={interactions.saveEdit}
            onSend={submit}
            placeholder={title ? `Message ${kind === "channel" ? "#" : ""}${title}` : "Message"}
            roomId={roomId}
          />
        )}
      </KeyboardAvoidingView>
      {interactions.sheets}
    </>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: "center" },
  flex: { flex: 1 },
});
