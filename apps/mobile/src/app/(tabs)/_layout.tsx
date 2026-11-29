import { NativeTabs } from "expo-router/native-tabs";
import type { NotificationsResponse, RoomsResponse } from "@/lib/api";
import { isMeetingRoom } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { useApiQuery } from "@/lib/use-api-query";

function badgeText(count: number) {
  return count > 99 ? "99+" : String(count);
}

export default function TabsLayout() {
  const { colors } = useTheme();
  // Same 15 second cadence as the web sidebar's room-list poll.
  const rooms = useApiQuery<RoomsResponse>("/api/messaging/rooms", { pollMs: 15_000 });
  const notifications = useApiQuery<NotificationsResponse>("/api/notifications?limit=1", { pollMs: 30_000 });

  const chatBadge = (rooms.data?.data.rooms ?? []).filter(
    (room) => !isMeetingRoom(room) && (room.kind === "direct" ? room.unread > 0 : room.mentions > 0),
  ).length;
  const activityBadge = notifications.data?.data.unreadCount ?? 0;

  return (
    <NativeTabs badgeBackgroundColor={colors.accent} tintColor={colors.accent}>
      <NativeTabs.Trigger name="chat">
        <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="chat_bubble" sf={{ default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }} />
        {chatBadge > 0 ? <NativeTabs.Trigger.Badge>{badgeText(chatBadge)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="meetings">
        <NativeTabs.Trigger.Label>Meetings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="videocam" sf={{ default: "video", selected: "video.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="activity">
        <NativeTabs.Trigger.Label>Activity</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="notifications" sf={{ default: "bell", selected: "bell.fill" }} />
        {activityBadge > 0 ? <NativeTabs.Trigger.Badge>{badgeText(activityBadge)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="account_circle" sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
