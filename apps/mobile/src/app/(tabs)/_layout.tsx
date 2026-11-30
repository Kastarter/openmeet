import { NativeTabs } from "expo-router/native-tabs";
import { useNotificationsQuery } from "@/lib/queries/notifications";
import { chatTabBadge, useRoomsQuery } from "@/lib/queries/rooms";
import { formatCount, useTheme } from "@/ui";

export default function TabsLayout() {
  const { colors } = useTheme();
  // The same cached queries the Chat and Activity screens read, so badges and lists always agree.
  const rooms = useRoomsQuery();
  const notifications = useNotificationsQuery();
  const chatBadge = formatCount(chatTabBadge(rooms.data?.rooms));
  const activityBadge = formatCount(notifications.data?.unreadCount ?? 0);

  return (
    <NativeTabs badgeBackgroundColor={colors.accent} tintColor={colors.accent}>
      <NativeTabs.Trigger name="chat">
        <NativeTabs.Trigger.Label>Chat</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="chat_bubble" sf={{ default: "bubble.left.and.bubble.right", selected: "bubble.left.and.bubble.right.fill" }} />
        {chatBadge ? <NativeTabs.Trigger.Badge>{chatBadge}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="meetings">
        <NativeTabs.Trigger.Label>Meetings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="videocam" sf={{ default: "video", selected: "video.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="notes">
        <NativeTabs.Trigger.Label>Notes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="description" sf={{ default: "doc.text", selected: "doc.text.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="activity">
        <NativeTabs.Trigger.Label>Activity</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="notifications" sf={{ default: "bell", selected: "bell.fill" }} />
        {activityBadge ? <NativeTabs.Trigger.Badge>{activityBadge}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="account_circle" sf={{ default: "person.crop.circle", selected: "person.crop.circle.fill" }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
