import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "@/components/empty-state";
import { RoomIcon } from "@/components/room-icon";
import type { Room, RoomsResponse } from "@/lib/api";
import { formatListTimestamp, isMeetingRoom, roomTitle } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { useApiQuery } from "@/lib/use-api-query";

interface Section {
  data: Room[];
  key: string;
  title: string;
}

const SECTION_ORDER: { key: string; match: (room: Room) => boolean; title: string }[] = [
  { key: "dm", match: (room) => room.kind === "direct", title: "Direct messages" },
  { key: "channels", match: (room) => (room.kind === "channel" || room.kind === "private") && !isMeetingRoom(room), title: "Channels" },
  { key: "groups", match: (room) => room.kind === "group" && !isMeetingRoom(room), title: "Groups" },
  { key: "ai", match: (room) => room.kind === "ai", title: "OpenMeet AI" },
  { key: "meetings", match: (room) => isMeetingRoom(room), title: "Meeting chats" },
];

function byRecent(a: Room, b: Room) {
  return (b.lastMessageAt ?? "").localeCompare(a.lastMessageAt ?? "");
}

/** Web rules (lib/messaging/unread-badge.ts): DMs count unread, channels count @mentions and go bold. */
function unreadBadge(room: Room) {
  if (room.kind === "direct") return room.unread;
  return room.mentions;
}

export default function ChatListScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  // Polls every 15 s while visible, like the web sidebar.
  const { data, error, loading, refresh, refreshing } = useApiQuery<RoomsResponse>("/api/messaging/rooms", { pollMs: 15_000 });

  const sections = useMemo<Section[]>(() => {
    const needle = query.trim().toLowerCase();
    const rooms = (data?.data.rooms ?? []).filter((room) => !needle || roomTitle(room).toLowerCase().includes(needle));
    return SECTION_ORDER.map((section) => ({
      data: rooms.filter(section.match).sort(byRecent),
      key: section.key,
      title: section.title,
    })).filter((section) => section.data.length > 0);
  }, [data, query]);

  return (
    <>
      <Stack.Screen
        options={{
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
        keyExtractor={(room) => room.id}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.loading} />
          ) : (
            <EmptyState
              icon={{ android: "chat_bubble", ios: "bubble.left.and.bubble.right" }}
              message={error ? error.message : query ? "No conversations match your search." : "Channels and direct messages show up here."}
              title={error ? "Could not load chats" : "No conversations"}
            />
          )
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ item }) => <RoomRow room={item} />}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>{section.title}</Text>
        )}
        sections={sections}
        stickySectionHeadersEnabled={false}
        style={{ backgroundColor: colors.background }}
      />
    </>
  );
}

function RoomRow({ room }: { room: Room }) {
  const { colors } = useTheme();
  const badge = unreadBadge(room);
  const bold = room.unread > 0 || badge > 0;
  const title = roomTitle(room);
  return (
    <Pressable
      accessibilityLabel={`${title}${badge ? `, ${badge} unread` : ""}`}
      accessibilityRole="button"
      onPress={() => router.push({ params: { kind: room.kind, roomId: room.id, title }, pathname: "/room/[roomId]" })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceRaised }]}
    >
      <RoomIcon room={room} />
      <View style={[styles.rowBody, { borderBottomColor: colors.separator }]}>
        <View style={styles.rowTop}>
          <Text numberOfLines={1} style={[styles.rowTitle, { color: colors.text, fontWeight: bold ? "700" : "500" }]}>
            {title}
          </Text>
          <Text style={[styles.rowTime, { color: badge > 0 ? colors.accentText : colors.textTertiary }]}>
            {formatListTimestamp(room.lastMessageAt)}
          </Text>
        </View>
        <View style={styles.rowBottom}>
          <Text
            numberOfLines={1}
            style={[styles.rowPreview, { color: bold ? colors.text : colors.textSecondary }]}
          >
            {room.lastMessageText?.trim() || room.topic || room.description || " "}
          </Text>
          {badge > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.badgeText, { color: colors.onAccent }]}>{badge > 99 ? "99+" : badge}</Text>
            </View>
          ) : room.unread > 0 ? (
            <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: "center", borderRadius: 10, height: 20, justifyContent: "center", minWidth: 20, paddingHorizontal: 6 },
  badgeText: { fontSize: 12, fontVariant: ["tabular-nums"], fontWeight: "700" },
  dot: { borderRadius: 5, height: 10, width: 10 },
  loading: { marginTop: 48 },
  row: { alignItems: "center", flexDirection: "row", gap: 12, paddingLeft: 16 },
  rowBody: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: 3,
    paddingRight: 16,
    paddingVertical: 12,
  },
  rowBottom: { alignItems: "center", flexDirection: "row", gap: 8 },
  rowPreview: { flex: 1, fontSize: 15 },
  rowTime: { fontSize: 13, fontVariant: ["tabular-nums"] },
  rowTitle: { flex: 1, fontSize: 16 },
  rowTop: { alignItems: "center", flexDirection: "row", gap: 8 },
  sectionHeader: { fontSize: 13, fontWeight: "600", letterSpacing: 0.2, paddingBottom: 6, paddingHorizontal: 16, paddingTop: 20, textTransform: "uppercase" },
});
