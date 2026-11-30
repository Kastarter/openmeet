import { useQueryClient } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { RefreshControl, SectionList, StyleSheet, View } from "react-native";
import { chatIcons } from "@/components/chat/chat-icons";
import { RoomIcon } from "@/components/room-icon";
import { draftKey, useDraft } from "@/lib/chat/drafts";
import { plainText } from "@/lib/chat/markdown";
import { describeError, type Room } from "@/lib/api";
import { formatListTimestamp, isMeetingRoom, roomTitle } from "@/lib/format";
import {
  markRoomRead,
  roomBadgeCount,
  useRoomsQuery,
} from "@/lib/queries/rooms";
import { perfMark } from "@/lib/perf";
import { useApi } from "@/lib/session";
import {
  CountBadge,
  Dot,
  EmptyState,
  ErrorState,
  IconButton,
  icons,
  ListRow,
  ListSkeleton,
  SectionHeader,
  Text,
  useMenu,
  useTheme,
  space,
} from "@/ui";

interface Section {
  data: Room[];
  key: string;
  title: string;
}

const SECTION_ORDER: {
  key: string;
  match: (room: Room) => boolean;
  title: string;
}[] = [
  {
    key: "dm",
    match: (room) => room.kind === "direct",
    title: "Direct messages",
  },
  {
    key: "channels",
    match: (room) =>
      (room.kind === "channel" || room.kind === "private") &&
      !isMeetingRoom(room),
    title: "Channels",
  },
  {
    key: "groups",
    match: (room) => room.kind === "group" && !isMeetingRoom(room),
    title: "Groups",
  },
  { key: "ai", match: (room) => room.kind === "ai", title: "OpenMeet AI" },
  {
    key: "meetings",
    match: (room) => isMeetingRoom(room),
    title: "Meeting chats",
  },
];

function byRecent(a: Room, b: Room) {
  return (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? "");
}

function openRoom(room: Room) {
  router.push({
    params: { kind: room.kind, roomId: room.id, title: roomTitle(room) },
    pathname: "/room/[roomId]",
  });
}

export default function ChatListScreen() {
  const { colors } = useTheme();
  const menu = useMenu();
  const [query, setQuery] = useState("");
  const rooms = useRoomsQuery();
  const [refreshing, setRefreshing] = useState(false);

  const sections = useMemo<Section[]>(() => {
    const needle = query.trim().toLowerCase();
    const list = (rooms.data?.rooms ?? []).filter(
      (room) => !needle || roomTitle(room).toLowerCase().includes(needle),
    );
    return SECTION_ORDER.map((section) => ({
      data: list.filter(section.match).sort(byRecent),
      key: section.key,
      title: section.title,
    })).filter((section) => section.data.length > 0);
  }, [query, rooms.data]);

  useEffect(() => {
    if (sections.length)
      perfMark(
        rooms.isFetchedAfterMount ? "chat-list-rows" : "chat-list-rows-cached",
      );
  }, [rooms.isFetchedAfterMount, sections.length]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await rooms.refetch().finally(() => setRefreshing(false));
  }, [rooms]);

  const empty = rooms.isPending ? (
    <ListSkeleton rows={10} />
  ) : rooms.isError && !rooms.data ? (
    <ErrorState
      message={describeError(rooms.error)}
      onRetry={() => void rooms.refetch()}
      retrying={rooms.isFetching}
      title="Couldn't load your chats"
    />
  ) : (
    <EmptyState
      action={
        query
          ? undefined
          : { label: "New message", onPress: () => router.push("/new-message") }
      }
      icon={query ? icons.search : icons.chat}
      message={
        query
          ? `Nothing matches “${query.trim()}”.`
          : "Channels and direct messages you're part of show up here."
      }
      title={query ? "No matches" : "No conversations yet"}
    />
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.headerActions}>
              <IconButton
                accessibilityLabel="More chat actions"
                icon={icons.more}
                onPress={() =>
                  menu.open({
                    actions: [
                      {
                        icon: icons.search,
                        label: "Search messages",
                        onPress: () => router.push("/chat-search"),
                      },
                      {
                        icon: chatIcons.hash,
                        label: "Browse channels",
                        onPress: () => router.push("/browse-channels"),
                      },
                      {
                        icon: icons.add,
                        label: "New channel",
                        onPress: () => router.push("/new-channel"),
                      },
                    ],
                  })
                }
                testID="chat-more"
                variant="plain"
              />
              <IconButton
                accessibilityLabel="Contacts"
                icon={{ android: "contacts", ios: "person.2" }}
                onPress={() => router.push("/contacts")}
                testID="chat-contacts"
                variant="plain"
              />
              <IconButton
                accessibilityLabel="New message"
                icon={chatIcons.compose}
                onPress={() => router.push("/new-message")}
                testID="chat-compose"
                variant="plain"
              />
            </View>
          ),
          headerSearchBarOptions: {
            hideWhenScrolling: true,
            onChangeText: (event) => setQuery(event.nativeEvent.text),
            placeholder: "Search conversations",
            tintColor: colors.accent,
          },
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        initialNumToRender={16}
        keyboardDismissMode="on-drag"
        keyExtractor={(room) => room.id}
        ListEmptyComponent={empty}
        ListFooterComponent={<View style={styles.footer} />}
        refreshControl={
          <RefreshControl onRefresh={refresh} refreshing={refreshing} />
        }
        renderItem={({ index, item, section }) => (
          <RoomRow last={index === section.data.length - 1} room={item} />
        )}
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: colors.background },
            ]}
          >
            <SectionHeader title={section.title} />
          </View>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.background }}
        testID="room-list"
      />
    </>
  );
}

const RoomRow = memo(function RoomRow({
  last,
  room,
}: {
  last: boolean;
  room: Room;
}) {
  const { colors } = useTheme();
  const api = useApi();
  const queryClient = useQueryClient();
  const menu = useMenu();
  const badge = roomBadgeCount(room);
  const unread = room.unread > 0 || badge > 0;
  const title = roomTitle(room);
  const draft = useDraft(draftKey.room(room.id));
  const preview =
    plainText(room.lastMessageText?.trim() || "") ||
    room.topic ||
    room.description ||
    "No messages yet";

  return (
    <ListRow
      accessibilityHint="Opens the conversation"
      accessibilityLabel={`${title}${badge ? `, ${badge} unread` : unread ? ", new messages" : ""}. ${preview}`}
      detail={
        <View style={styles.detail}>
          <Text
            numberOfLines={1}
            style={styles.preview}
            tone={unread ? "primary" : "secondary"}
            variant="subhead"
          >
            {draft ? (
              <Text tone="accent" variant="subheadStrong">
                Draft:{" "}
              </Text>
            ) : null}
            {draft ? draft.text.replace(/\s+/g, " ") : preview}
          </Text>
          {badge > 0 ? <CountBadge count={badge} /> : unread ? <Dot /> : null}
        </View>
      }
      emphasized={unread}
      last={last}
      leading={<RoomIcon room={room} />}
      meta={
        <Text
          color={badge > 0 ? colors.accentText : undefined}
          tabular
          tone="tertiary"
          variant="footnote"
        >
          {formatListTimestamp(room.lastMessageAt)}
        </Text>
      }
      onLongPress={() =>
        menu.open({
          actions: [
            { icon: icons.chat, label: "Open", onPress: () => openRoom(room) },
            {
              disabled: !unread,
              icon: icons.check,
              label: "Mark as read",
              onPress: () => void markRoomRead(api, queryClient, room.id),
            },
          ],
          title,
        })
      }
      onPress={() => openRoom(room)}
      testID={`room-${room.id}`}
      title={
        <Text numberOfLines={1} variant={unread ? "headline" : "bodyStrong"}>
          {title}
        </Text>
      }
    />
  );
});

const styles = StyleSheet.create({
  footer: { height: space.xxxl },
  sectionHeader: { paddingTop: space.lg },
  detail: { alignItems: "center", flexDirection: "row", gap: space.sm },
  headerActions: { alignItems: "center", flexDirection: "row", gap: space.xs },
  preview: { flex: 1 },
});
