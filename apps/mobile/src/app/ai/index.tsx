import { router, Stack } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Alert, Platform, RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { describeError, meetingSlugFromPath, type CalendarEvent } from "@/lib/api";
import { formatListTimestamp } from "@/lib/format";
import { useAiConversationsQuery, useArchiveAiConversation, useCreateAiConversation, useRenameAiConversation, type AiConversation } from "@/lib/queries/ai";
import { useCalendarRange } from "@/lib/queries/meetings";
import { EmptyState, ErrorState, gutter, haptics, IconButton, type IconName, icons, ListRow, ListRowIcon, ListSkeleton, space, Text, useMenu, useTheme, useToast } from "@/ui";

type Row = { conversation: AiConversation; type: "conversation" } | { event: CalendarEvent; type: "meeting" };

/** Past week through today, stable for the day so the calendar key doesn't churn. */
function recentRange() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date(end.getTime() - 8 * 86_400_000);
  start.setHours(0, 0, 0, 0);
  return { end: end.toISOString(), start: start.toISOString() };
}

export default function AiConversationsScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const menu = useMenu();
  const conversations = useAiConversationsQuery();
  const create = useCreateAiConversation();
  const rename = useRenameAiConversation();
  const archive = useArchiveAiConversation();
  const range = useMemo(recentRange, []);
  const calendar = useCalendarRange(range.start, range.end);
  const [refreshing, setRefreshing] = useState(false);

  const openConversation = useCallback((conversation: Pick<AiConversation, "id" | "roomId" | "title">) => {
    router.push({ params: { id: conversation.id, roomId: conversation.roomId, title: conversation.title }, pathname: "/ai/[id]" });
  }, []);

  const newChat = useCallback(() => {
    haptics.tap();
    // Reuse an empty thread instead of piling up new ones, as Home does on the web.
    const empty = conversations.data?.find((conversation) => !conversation.lastMessageAt);
    if (empty) {
      openConversation(empty);
      return;
    }
    create.mutate(undefined, {
      onError: (error) => toast.show({ message: describeError(error), title: "Couldn't start a chat", tone: "error" }),
      onSuccess: (room) => openConversation({ id: room.aiConversation?.id ?? "", roomId: room.id, title: room.aiConversation?.title ?? room.displayName }),
    });
  }, [conversations.data, create, openConversation, toast]);

  const actionsFor = useCallback(
    (conversation: AiConversation) => {
      menu.open({
        actions: [
          // Android has no text prompt; renaming stays on iOS and the web.
          ...(Platform.OS === "ios"
            ? [
                {
                  icon: { android: "edit", ios: "pencil" } as IconName,
                  label: "Rename",
                  onPress: () =>
                    Alert.prompt("Rename chat", undefined, (title) => {
                      const next = title?.trim();
                      if (next) rename.mutate({ id: conversation.id, title: next.slice(0, 160) });
                    }, "plain-text", conversation.title),
                },
              ]
            : []),
          {
            destructive: true,
            icon: { android: "archive", ios: "archivebox" } as IconName,
            label: "Archive",
            onPress: () =>
              archive.mutate(conversation.id, {
                onError: (error) => toast.show({ message: describeError(error), title: "Couldn't archive", tone: "error" }),
              }),
          },
        ],
        title: conversation.title,
      });
    },
    [archive, menu, rename, toast],
  );

  const meetings = useMemo(
    () =>
      (calendar.data ?? [])
        .filter((event) => event.extendedProps.meetingId && meetingSlugFromPath(event.extendedProps.meetingPath) && new Date(event.start).getTime() <= Date.now())
        .sort((left, right) => right.start.localeCompare(left.start))
        .slice(0, 5),
    [calendar.data],
  );

  const sections = useMemo(() => {
    const list: { data: Row[]; key: string; title: string }[] = [];
    if (conversations.data?.length) list.push({ data: conversations.data.map((conversation) => ({ conversation, type: "conversation" as const })), key: "chats", title: "Chats" });
    if (meetings.length) list.push({ data: meetings.map((event) => ({ event, type: "meeting" as const })), key: "meetings", title: "Ask about a recent meeting" });
    return list;
  }, [conversations.data, meetings]);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([conversations.refetch(), calendar.refetch()]).finally(() => setRefreshing(false));
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => <IconButton accessibilityLabel="New chat" icon={{ android: "edit_square", ios: "square.and.pencil" }} onPress={newChat} testID="new-ai-chat" />,
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        keyExtractor={(row) => (row.type === "conversation" ? row.conversation.id : row.event.id)}
        ListEmptyComponent={
          conversations.isPending ? (
            <ListSkeleton rows={6} square />
          ) : conversations.isError && !conversations.data ? (
            <ErrorState message={describeError(conversations.error)} onRetry={() => void conversations.refetch()} retrying={conversations.isFetching} title="Couldn't load your chats" />
          ) : (
            <EmptyState action={{ label: "New chat", onPress: newChat }} icon={icons.sparkles} message="Ask about your meetings, messages and plans. OpenMeet AI answers from your workspace." title="No chats yet" />
          )
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ index, item, section }) =>
          item.type === "conversation" ? (
            <ListRow
              accessibilityHint="Opens the chat. Long press for more."
              chevron
              detail={item.conversation.lastMessageAt ? undefined : "No messages yet"}
              last={index === section.data.length - 1}
              leading={<ListRowIcon color="#AF52DE" icon={icons.sparkles} />}
              meta={formatListTimestamp(item.conversation.lastMessageAt ?? item.conversation.createdAt)}
              onLongPress={() => actionsFor(item.conversation)}
              onPress={() => openConversation(item.conversation)}
              testID={`ai-conversation-${index}`}
              title={item.conversation.title}
            />
          ) : (
            <ListRow
              chevron
              detail={new Date(item.event.start).toLocaleDateString(undefined, { day: "numeric", month: "short", weekday: "short" })}
              last={index === section.data.length - 1}
              leading={<ListRowIcon color="#0A84FF" icon={{ android: "event_note", ios: "calendar" }} />}
              onPress={() =>
                router.push({ params: { id: item.event.extendedProps.meetingId as string, title: item.event.title }, pathname: "/meeting-ai/[id]" })
              }
              title={item.event.title}
            />
          )
        }
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text accessibilityRole="header" tone="secondary" variant="footnoteStrong">
              {section.title}
            </Text>
          </View>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.background }}
        testID="ai-conversations"
      />
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeader: { paddingBottom: space.xs, paddingHorizontal: gutter, paddingTop: space.lg },
});
