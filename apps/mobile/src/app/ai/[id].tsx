import { useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { AiBubble, AiComposer, PromptSuggestions } from "@/components/ai-chat";
import { describeError, type Message } from "@/lib/api";
import type { CachedMessage } from "@/lib/chat/message-cache";
import { useAiConversationsQuery, useAiTurn } from "@/lib/queries/ai";
import { fetchOlderMessages, markRoomRead, useRoomMessagesQuery } from "@/lib/queries/rooms";
import { useRoomEvents } from "@/lib/realtime/use-room-events";
import { useApi } from "@/lib/session";
import { Banner, EmptyState, ErrorState, gutter, icons, Skeleton, SkeletonGroup, space, Text, useTheme } from "@/ui";

const SUGGESTIONS = ["What did I miss today?", "What's on my calendar this week?", "Summarize my latest meeting", "Draft a status update for my team"];

type AiMessage = CachedMessage & { ai?: { status?: string } | null };

function isAssistant(message: AiMessage) {
  return Boolean(message.ai) || message.sender.id === "openmeet-ai";
}

export default function AiChatScreen() {
  const { colors } = useTheme();
  const api = useApi();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ id: string; roomId: string; title?: string }>();
  const conversations = useAiConversationsQuery();
  const conversation = conversations.data?.find((entry) => entry.id === params.id);
  const realtime = useRoomEvents(params.roomId);
  const messages = useRoomMessagesQuery(params.roomId, { refetchInterval: realtime.live ? false : 4000 });
  const turn = useAiTurn(params.id, params.roomId);
  const list = useMemo(() => (messages.data?.messages ?? []) as AiMessage[], [messages.data]);
  const title = conversation?.title ?? params.title ?? "OpenMeet AI";

  // A reply is "streaming" while the request is open, or while the newest assistant message is still the placeholder.
  const newest = list[0];
  const streaming = turn.pending || Boolean(newest && isAssistant(newest) && newest.ai?.status === "streaming");

  useEffect(() => {
    void markRoomRead(api, queryClient, params.roomId);
  }, [api, params.roomId, queryClient]);

  const retry = useCallback((message: Message) => void turn.send(message.text), [turn]);

  const renderItem = useCallback(
    ({ index, item }: { index: number; item: AiMessage }) => (
      <AiBubble
        failed={item.local?.status === "failed"}
        onRetry={() => retry(item)}
        role={isAssistant(item) ? "assistant" : "user"}
        streaming={index === 0 && turn.pending}
        text={item.text}
      />
    ),
    [retry, turn.pending],
  );

  const waitingForReply = turn.pending && newest && !isAssistant(newest);

  let body;
  if (messages.isPending) {
    body = (
      <SkeletonGroup style={styles.skeleton}>
        <Skeleton height={44} radius={16} style={styles.skeletonUser} width="60%" />
        <Skeleton height={14} width="90%" />
        <Skeleton height={14} width="80%" />
        <Skeleton height={14} width="50%" />
      </SkeletonGroup>
    );
  } else if (messages.isError && !messages.data) {
    body = <ErrorState message={describeError(messages.error)} onRetry={() => void messages.refetch()} retrying={messages.isFetching} title="Couldn't load this chat" />;
  } else if (list.length === 0) {
    body = (
      <View style={styles.empty}>
        <EmptyState icon={icons.sparkles} message="Ask about your meetings, messages, people and plans. Answers come from your workspace." title="Ask OpenMeet AI" />
        <PromptSuggestions onPick={(prompt) => void turn.send(prompt)} prompts={SUGGESTIONS} />
      </View>
    );
  } else {
    body = (
      <FlatList
        contentContainerStyle={styles.list}
        data={list}
        inverted
        keyboardDismissMode="interactive"
        keyExtractor={(item) => item.id}
        ListHeaderComponent={waitingForReply ? <AiBubble role="assistant" streaming text="" /> : undefined}
        onEndReached={() => void fetchOlderMessages(api, queryClient, params.roomId)}
        onEndReachedThreshold={0.4}
        renderItem={renderItem}
        style={{ backgroundColor: colors.background }}
        testID="ai-messages"
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0} style={[styles.flex, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerShadowVisible: true,
          headerStyle: { backgroundColor: colors.background },
          headerTransparent: false,
          headerTitle: () => (
            <View style={styles.header}>
              <Text numberOfLines={1} variant="headline">
                {title}
              </Text>
              <Text tone="tertiary" variant="caption">
                {streaming ? "Writing…" : "OpenMeet AI"}
              </Text>
            </View>
          ),
        }}
      />
      <View style={styles.flex}>{body}</View>
      {turn.error ? <Banner icon={icons.alert} message={turn.error} style={styles.banner} title="OpenMeet AI couldn't answer" tone="danger" /> : null}
      <AiComposer onSend={(text) => void turn.send(text)} onStop={turn.stop} streaming={turn.pending} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  banner: { marginHorizontal: gutter, marginVertical: space.sm },
  empty: { flex: 1, gap: space.lg, justifyContent: "center", paddingBottom: space.xxl },
  flex: { flex: 1 },
  header: { alignItems: "center", maxWidth: 260 },
  list: { paddingVertical: space.md },
  skeleton: { gap: space.md, padding: gutter },
  skeletonUser: { alignSelf: "flex-end" },
});
