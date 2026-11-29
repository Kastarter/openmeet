import { StyleSheet, View } from "react-native";
import type { Room } from "@/lib/api";
import { isMeetingRoom, roomTitle } from "@/lib/format";
import { Avatar, Icon, type IconName, radius, useTheme } from "@/ui";

/** People get an initials avatar (with presence in 1:1 DMs); channels, meeting chats and AI threads a symbol tile. */
export function RoomIcon({ room, size = 44 }: { room: Room; size?: number }) {
  const { colors } = useTheme();
  if (room.kind === "direct") {
    return (
      <Avatar
        name={roomTitle(room)}
        presence={room.peerUserIds.length === 1 ? (room.presence ?? "offline") : null}
        size={size}
      />
    );
  }
  const ai = room.kind === "ai";
  const symbol: IconName = ai
    ? { android: "auto_awesome", ios: "sparkles" }
    : isMeetingRoom(room)
      ? { android: "videocam", ios: "video.fill" }
      : room.kind === "private"
        ? { android: "lock", ios: "lock.fill" }
        : { android: "tag", ios: "number" };
  return (
    <View
      style={[
        styles.tile,
        {
          backgroundColor: ai ? colors.accentSoft : colors.surfaceRaised,
          borderRadius: Math.min(radius.md, size * 0.28),
          height: size,
          width: size,
        },
      ]}
    >
      <Icon color={ai ? colors.accentText : colors.textSecondary} name={symbol} size={size * 0.42} weight="semibold" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: "center", borderCurve: "continuous", justifyContent: "center" },
});
