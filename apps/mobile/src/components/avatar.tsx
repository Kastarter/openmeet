import { StyleSheet, Text, View } from "react-native";
import { initials } from "@/lib/format";
import { avatarColor, useTheme } from "@/lib/theme";

interface AvatarProps {
  name: string;
  /** Presence dot in the corner. */
  online?: boolean;
  seed?: string;
  size?: number;
  /** Rounded square (channels) instead of a circle (people). */
  square?: boolean;
}

export function Avatar({ name, online, seed, size = 40, square }: AvatarProps) {
  const { colors } = useTheme();
  const dot = Math.max(10, Math.round(size * 0.28));
  return (
    <View style={{ height: size, width: size }}>
      <View
        style={[
          styles.circle,
          {
            backgroundColor: avatarColor(seed ?? name),
            borderRadius: square ? size * 0.26 : size / 2,
            height: size,
            width: size,
          },
        ]}
      >
        <Text style={[styles.text, { fontSize: size * 0.38 }]} allowFontScaling={false}>
          {initials(name)}
        </Text>
      </View>
      {online !== undefined ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: online ? colors.success : colors.textTertiary,
              borderColor: colors.background,
              borderRadius: dot / 2,
              height: dot,
              width: dot,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center" },
  dot: { borderWidth: 2, bottom: -1, position: "absolute", right: -1 },
  text: { color: "#FFFFFF", fontWeight: "600", letterSpacing: 0.3 },
});
