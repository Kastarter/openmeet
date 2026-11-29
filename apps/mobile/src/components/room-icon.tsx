import { StyleSheet, View } from "react-native";
import type { Room } from "@/lib/api";
import { isMeetingRoom, roomTitle } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { Avatar } from "./avatar";
import { Icon, type IconName } from "./icon";

/** People get an initials avatar; channels, meeting chats and AI threads a symbol tile. */
export function RoomIcon({ room, size = 44 }: { room: Room; size?: number }) {
  const { colors } = useTheme();
  if (room.kind === "direct") {
    return (
      <Avatar
        name={roomTitle(room)}
        online={room.peerUserIds.length === 1 ? room.presence === "online" : undefined}
        size={size}
      />
    );
  }
  const symbol: IconName =
    room.kind === "ai"
      ? { android: "auto_awesome", ios: "sparkles" }
      : isMeetingRoom(room)
        ? { android: "videocam", ios: "video.fill" }
        : room.kind === "private"
          ? { android: "lock", ios: "lock.fill" }
          : { android: "tag", ios: "number" };
  return (
    <View style={[styles.tile, { backgroundColor: colors.accentSoft, borderRadius: size * 0.28, height: size, width: size }]}>
      <Icon color={colors.accentText} name={symbol} size={size * 0.44} weight="semibold" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: "center", borderCurve: "continuous", justifyContent: "center" },
});
