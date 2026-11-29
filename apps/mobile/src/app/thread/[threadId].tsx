import { useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pickAttachments, type AttachmentSource } from "@/components/chat/attachment-picker";
import { chatIcons } from "@/components/chat/chat-icons";
import { Composer } from "@/components/chat/composer";
import { MessageRow } from "@/components/chat/message-row";
import { Timeline, type TimelineHandle } from "@/components/chat/timeline";
import { TypingLine } from "@/components/chat/typing-line";
import { useMessageInteractions } from "@/components/chat/use-message-interactions";
import { describeError } from "@/lib/api";
import { draftKey } from "@/lib/chat/drafts";
import { settleStalePending, type CachedMessage } from "@/lib/chat/message-cache";
import { buildTimeline } from "@/lib/chat/timeline";
import { fetchOlderThread, useSendThreadReply, useThreadQuery, useUploadFile } from "@/lib/queries/chat";
import { useRoomEvents } from "@/lib/realtime/use-room-events";
import { useApi, useSession } from "@/lib/session";
import { EmptyState, ErrorState, hairline, ListSkeleton, space, Text, type as typeScale, useTheme, useToast } from "@/ui";

const FALLBACK_POLL_MS = 4_000;

/** A thread: the parent message on top, replies below, its own composer. */
export default function ThreadScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const api = useApi();
  const { serverUrl } = useSession();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { roomId, threadId, title } = useLocalSearchParams<{ roomId: string; threadId: string; title?: string }>();
  const timeline = useRef<TimelineHandle>(null);

  const realtime = useRoomEvents(roomId);
  const thread = useThreadQuery(roomId, threadId, { refetchInterval: realtime.live ? false : FALLBACK_POLL_MS });
  const send = useSendThreadReply(roomId, threadId);
  const uploads = useUploadFile(roomId, threadId);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const retry = useCallback(
    (message: CachedMessage) => {
      if (message.local?.upload) void uploads.retry(message).catch((error) => toast.show({ message: describeError(error), title: "Upload failed", tone: "error" }));
      else send.retry(message);
    },
    [send, toast, uploads],
  );
  const interactions = useMessageInteractions({ inThread: true, onRetry: retry, roomId });

  const loadOlder = useCallback(async () => {
    if (loadingOlder || !thread.data?.hasMore) return;
    setLoadingOlder(true);
    try {
      await fetchOlderThread(api, queryClient, roomId, threadId);
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't load older replies", tone: "error" });
    } finally {
      setLoadingOlder(false);
    }
  }, [api, loadingOlder, queryClient, roomId, thread.data?.hasMore, threadId, toast]);

  const attach = useCallback(
    async (source: AttachmentSource) => {
      const files = await pickAttachments(source).catch(() => []);
      for (const file of files) {
        void uploads.upload(file).catch((error) => toast.show({ message: describeError(error), title: `Couldn't upload ${file.name}`, tone: "error" }));
      }
    },
    [toast, uploads],
  );

  const rows = useMemo(() => buildTimeline(settleStalePending(thread.data?.messages ?? []), { thread: true }), [thread.data]);
  const parent = thread.data?.parent ?? null;
  const replies = parent?.replyCount ?? 0;

  const header = parent ? (
    <View>
      <MessageRow
        {...interactions.handlers}
        onOpenThread={undefined}
        row={{ compact: false, id: parent.id, kind: "message", message: parent }}
        selfUsername={interactions.self?.rcUsername}
        serverUrl={serverUrl}
      />
      <View style={styles.replyDivider}>
        <Text tabular tone="secondary" variant="footnoteStrong">
          {replies === 0 ? "No replies yet" : `${replies} ${replies === 1 ? "reply" : "replies"}`}
        </Text>
        <View style={[styles.line, { backgroundColor: colors.separator }]} />
      </View>
    </View>
  ) : null;

  let body;
  if (thread.isPending) {
    body = <ListSkeleton avatar={36} rows={5} />;
  } else if (thread.isError && !thread.data) {
    body = (
      <View style={[styles.flex, styles.center]}>
        <ErrorState message={describeError(thread.error)} onRetry={() => void thread.refetch()} retrying={thread.isFetching} title="Couldn't load the thread" />
      </View>
    );
  } else if (!parent) {
    body = (
      <View style={[styles.flex, styles.center]}>
        <EmptyState icon={chatIcons.reply} message="The message that started this thread was deleted." title="Thread unavailable" />
      </View>
    );
  } else {
    body = (
      <Timeline
        {...interactions.handlers}
        empty={<View style={styles.emptyThread}>{header}</View>}
        hasMore={Boolean(thread.data?.hasMore)}
        header={header}
        loadingOlder={loadingOlder}
        onLoadOlder={() => void loadOlder()}
        ref={timeline}
        rows={rows}
        selfUserId={interactions.self?.rcUserId}
        selfUsername={interactions.self?.rcUsername}
        serverUrl={serverUrl}
        testID="thread-list"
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
          headerTitle: () => (
            <View style={styles.titleWrap}>
              <Text variant="headline">Thread</Text>
              {title ? (
                <Text numberOfLines={1} tone="secondary" variant="caption">
                  {title}
                </Text>
              ) : null}
            </View>
          ),
          headerTitleStyle: { color: colors.text, fontSize: typeScale.headline.fontSize, fontWeight: "600" },
          headerTransparent: false,
          scrollEdgeEffects: { bottom: "hidden", left: "hidden", right: "hidden", top: "hidden" },
          title: "Thread",
        }}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 44 : 0}
        style={[styles.flex, { backgroundColor: colors.background }]}
      >
        {body}
        <TypingLine users={realtime.typing} />
        {parent ? (
          <Composer
            draftKey={draftKey.thread(roomId, threadId)}
            editing={interactions.editing}
            onAttach={(source) => void attach(source)}
            onCancelEdit={interactions.cancelEdit}
            onSaveEdit={interactions.saveEdit}
            onSend={(text) => {
              send.send(text);
              timeline.current?.scrollToBottom();
            }}
            placeholder="Reply…"
            roomId={roomId}
          />
        ) : null}
      </KeyboardAvoidingView>
      {interactions.sheets}
    </>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: "center" },
  emptyThread: { flex: 1, justifyContent: "flex-start", paddingTop: space.sm },
  flex: { flex: 1 },
  line: { flex: 1, height: hairline },
  replyDivider: { alignItems: "center", flexDirection: "row", gap: space.sm, paddingBottom: space.xs, paddingHorizontal: space.lg, paddingTop: space.md },
  titleWrap: { alignItems: "center" },
});
