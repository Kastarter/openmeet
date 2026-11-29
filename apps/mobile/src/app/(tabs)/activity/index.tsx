import { router, Stack } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "@/components/empty-state";
import { Icon, type IconName } from "@/components/icon";
import { meetingSlugFromPath, type NotificationItem, type NotificationsResponse } from "@/lib/api";
import { formatRelative } from "@/lib/format";
import { useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";
import { useApiQuery } from "@/lib/use-api-query";

const TYPE_ICON: Record<string, IconName> = {
  ai_notes_ready: { android: "auto_awesome", ios: "sparkles" },
  meeting_invited: { android: "calendar_add_on", ios: "calendar.badge.plus" },
  meeting_participant_joined: { android: "group", ios: "person.2.fill" },
  meeting_starting_soon: { android: "alarm", ios: "alarm.fill" },
  mention: { android: "alternate_email", ios: "at" },
};

const FALLBACK_ICON: IconName = { android: "notifications", ios: "bell.fill" };

export default function ActivityScreen() {
  const { colors } = useTheme();
  const { api } = useSession();
  const { data, error, loading, refresh, refreshing, setData } = useApiQuery<NotificationsResponse>(
    "/api/notifications?limit=50",
    { pollMs: 30_000 },
  );
  const items = data?.data.notifications ?? [];
  const unread = data?.data.unreadCount ?? 0;

  function markRead(ids: string[] | "all") {
    const body = ids === "all" ? { all: true } : { ids };
    void api("/api/notifications/read", { body, method: "POST" }).catch(() => undefined);
    setData((current) => {
      if (!current) return current;
      const stamp = new Date().toISOString();
      const notifications = current.data.notifications.map((item) =>
        ids === "all" || ids.includes(item.id) ? { ...item, readAt: item.readAt ?? stamp } : item,
      );
      return {
        ...current,
        data: { ...current.data, notifications, unreadCount: notifications.filter((item) => !item.readAt).length },
      };
    });
  }

  function open(item: NotificationItem) {
    if (!item.readAt) markRead([item.id]);
    const slug = meetingSlugFromPath(item.href);
    if (slug) router.push("/(tabs)/meetings");
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            unread > 0 ? (
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => markRead("all")}>
                <Text style={[styles.headerAction, { color: colors.accent }]}>Mark all read</Text>
              </Pressable>
            ) : null,
        }}
      />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.loading} />
          ) : (
            <EmptyState
              icon={{ android: "notifications", ios: "bell" }}
              message={error ? error.message : "Mentions, invites and meeting notes show up here."}
              title={error ? "Could not load activity" : "You're all caught up"}
            />
          )
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ item }) => <ActivityRow item={item} onPress={() => open(item)} />}
        style={{ backgroundColor: colors.background }}
      />
    </>
  );
}

function ActivityRow({ item, onPress }: { item: NotificationItem; onPress: () => void }) {
  const { colors } = useTheme();
  const unread = !item.readAt;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceRaised }]}
    >
      <View style={[styles.iconTile, { backgroundColor: unread ? colors.accentSoft : colors.surfaceRaised }]}>
        <Icon color={unread ? colors.accentText : colors.textSecondary} name={TYPE_ICON[item.type] ?? FALLBACK_ICON} size={18} />
      </View>
      <View style={[styles.body, { borderBottomColor: colors.separator }]}>
        <View style={styles.top}>
          <Text numberOfLines={2} style={[styles.title, { color: colors.text, fontWeight: unread ? "600" : "400" }]}>
            {item.title}
          </Text>
          <Text style={[styles.time, { color: colors.textTertiary }]}>{formatRelative(item.createdAt)}</Text>
        </View>
        <Text numberOfLines={2} style={[styles.message, { color: colors.textSecondary }]}>
          {item.body}
        </Text>
      </View>
      {unread ? <View style={[styles.dot, { backgroundColor: colors.accent }]} /> : <View style={styles.dotSpace} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { borderBottomWidth: StyleSheet.hairlineWidth, flex: 1, gap: 3, paddingVertical: 13 },
  dot: { borderRadius: 4, height: 8, marginRight: 14, width: 8 },
  dotSpace: { marginRight: 14, width: 8 },
  headerAction: { fontSize: 16, fontWeight: "500" },
  iconTile: { alignItems: "center", alignSelf: "flex-start", borderRadius: 12, height: 38, justifyContent: "center", marginTop: 12, width: 38 },
  loading: { marginTop: 48 },
  message: { fontSize: 15, lineHeight: 20 },
  row: { alignItems: "center", flexDirection: "row", gap: 12, paddingLeft: 16 },
  time: { fontSize: 13 },
  title: { flex: 1, fontSize: 15, lineHeight: 20 },
  top: { flexDirection: "row", gap: 8 },
});
