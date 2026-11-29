import * as WebBrowser from "expo-web-browser";
import { Stack, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { AiBubble, AiComposer, PromptSuggestions, ThinkingDots } from "@/components/ai-chat";
import { stripCitationMarkers, type MeetingAiMessage, type MeetingAiParts } from "@/lib/ai/meeting-ai";
import { describeError } from "@/lib/api";
import { useMeetingAiAsk, useMeetingAiThread } from "@/lib/queries/ai";
import { Banner, EmptyState, ErrorState, gutter, hairline, icons, Pressable, radius, Skeleton, SkeletonGroup, space, Text, useTheme } from "@/ui";

const SUGGESTIONS = ["What was decided?", "List the action items and owners", "What did I miss?", "Write a short recap I can share"];

/** Steps, sources and cited transcript lines under an answer. */
function AnswerExtras({ parts }: { parts: MeetingAiParts | null }) {
  const { colors } = useTheme();
  if (!parts) return null;
  const steps = parts.steps?.filter((step) => step.status === "running") ?? [];
  return (
    <View style={styles.extras}>
      {steps.map((step) => (
        <ThinkingDots key={step.id} label={step.label} />
      ))}
      {parts.citations?.length ? (
        <View style={[styles.citations, { borderColor: colors.separator }]}>
          {parts.citations.map((citation) => (
            <Text key={citation.index} tone="secondary" variant="footnote">
              [{citation.index}] {citation.speaker ? `${citation.speaker}: ` : ""}
              {citation.text}
              {citation.timestamp ? ` (${citation.timestamp})` : ""}
            </Text>
          ))}
        </View>
      ) : null}
      {parts.sources?.map((source) => (
        <Pressable accessibilityRole="link" feedback="opacity" key={source.url} onPress={() => void WebBrowser.openBrowserAsync(source.url)}>
          <Text numberOfLines={1} tone="accent" variant="footnote">
            {source.title || source.url}
          </Text>
        </Pressable>
      ))}
      {parts.files?.map((file) => (
        <View key={file.id} style={[styles.file, { backgroundColor: colors.surfaceRaised }]}>
          <Text numberOfLines={1} variant="footnoteStrong">
            {file.filename}
          </Text>
          <Text tone="tertiary" variant="caption">
            Saved to the meeting's files
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function MeetingAiScreen() {
  const { colors } = useTheme();
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();
  const thread = useMeetingAiThread(id);
  const ask = useMeetingAiAsk(id);
  const stored = thread.data?.messages ?? [];

  // Newest first for the inverted list; the live question and answer sit on top until the thread reloads.
  const rows = useMemo(() => {
    const list: (MeetingAiMessage & { live?: boolean })[] = [...stored].reverse();
    if (ask.question) {
      list.unshift({ content: ask.question, createdAt: new Date().toISOString(), error: null, id: "live-question", parts: null, role: "user", status: "complete" });
      list.unshift({
        content: ask.answer?.content ?? "",
        createdAt: new Date().toISOString(),
        error: null,
        id: "live-answer",
        live: true,
        parts: ask.answer?.parts ?? null,
        role: "assistant",
        status: ask.answer?.status ?? "streaming",
      });
    }
    return list;
  }, [ask.answer, ask.question, stored]);

  let body;
  if (thread.isPending) {
    body = (
      <SkeletonGroup style={styles.skeleton}>
        <Skeleton height={14} width="80%" />
        <Skeleton height={14} width="65%" />
      </SkeletonGroup>
    );
  } else if (thread.isError && !thread.data) {
    body = (
      <ErrorState
        message={describeError(thread.error)}
        onRetry={() => void thread.refetch()}
        retrying={thread.isFetching}
        title={(thread.error as { kind?: string })?.kind === "notFound" ? "Meeting AI isn't available here" : "Couldn't load Meeting AI"}
      />
    );
  } else if (rows.length === 0) {
    body = (
      <View style={styles.empty}>
        <EmptyState icon={icons.sparkles} message="Answers come from this meeting's transcript, notes and files. Only you see this conversation." title="Ask about this meeting" />
        <PromptSuggestions onPick={(prompt) => void ask.ask(prompt)} prompts={SUGGESTIONS} />
      </View>
    );
  } else {
    body = (
      <FlatList
        contentContainerStyle={styles.list}
        data={rows}
        inverted
        keyboardDismissMode="interactive"
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const citations = item.parts?.citations ?? [];
          const text =
            item.role === "assistant" && item.status === "failed" && !item.content
              ? "I couldn't answer that. Try again."
              : stripCitationMarkers(item.content, citations) + (item.status === "aborted" && item.content ? "\n\n_Stopped._" : "");
          return (
            <AiBubble
              footer={item.role === "assistant" ? <AnswerExtras parts={item.parts} /> : undefined}
              role={item.role}
              streaming={item.live}
              text={text}
            />
          );
        }}
        style={{ backgroundColor: colors.background }}
        testID="meeting-ai-messages"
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
                {title || "Meeting AI"}
              </Text>
              <Text tone="tertiary" variant="caption">
                Meeting AI
              </Text>
            </View>
          ),
        }}
      />
      <View style={styles.flex}>{body}</View>
      {ask.error ? <Banner icon={icons.alert} message={ask.error} style={styles.banner} title="Meeting AI couldn't answer" tone="danger" /> : null}
      <AiComposer disabled={thread.isError && !thread.data} onSend={(text) => void ask.ask(text)} onStop={ask.stop} placeholder="Ask about this meeting" streaming={ask.streaming} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  banner: { marginHorizontal: gutter, marginVertical: space.sm },
  citations: { borderLeftWidth: 2, gap: space.xs, paddingLeft: space.sm },
  empty: { flex: 1, gap: space.lg, justifyContent: "center", paddingBottom: space.xxl },
  extras: { gap: space.sm, marginTop: space.xs },
  file: { borderCurve: "continuous", borderRadius: radius.sm, borderWidth: hairline, borderColor: "transparent", padding: space.sm },
  flex: { flex: 1 },
  header: { alignItems: "center", maxWidth: 260 },
  list: { paddingVertical: space.md },
  skeleton: { gap: space.md, padding: gutter },
});
