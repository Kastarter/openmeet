import { Image } from "expo-image";
import { StyleSheet, Text as NativeText, View } from "react-native";
import { useTheme } from "./theme";
import { avatarColor, type Palette } from "./tokens";

export type Presence = "online" | "away" | "busy" | "offline";

export interface AvatarProps {
  /** Photo URL; initials show while it loads or when it fails. */
  imageUrl?: string | null;
  /** Request headers for the photo (the session cookie for server avatars). */
  imageHeaders?: Record<string, string>;
  name: string;
  /** Presence dot in the corner; omit to show none. */
  presence?: Presence | null;
  /** Color seed (a user id) so renamed people keep their color. */
  seed?: string;
  size?: number;
  /** Rounded square (channels, apps) instead of a circle (people). */
  square?: boolean;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function presenceColor(presence: Presence, colors: Palette) {
  return {
    away: colors.presenceAway,
    busy: colors.presenceBusy,
    offline: colors.presenceOffline,
    online: colors.presenceOnline,
  }[presence];
}

/** Person or channel avatar. Text inside never scales with Dynamic Type (it is sized to the circle). */
export function Avatar({ imageHeaders, imageUrl, name, presence, seed, size = 40, square }: AvatarProps) {
  const { colors } = useTheme();
  const corner = square ? size * 0.28 : size / 2;
  const dot = Math.max(10, Math.round(size * 0.3));
  return (
    <View
      accessibilityLabel={presence ? `${name}, ${presence}` : undefined}
      accessible={Boolean(presence)}
      style={{ height: size, width: size }}
    >
      <View style={[styles.fill, { backgroundColor: avatarColor(seed ?? name), borderRadius: corner, height: size, width: size }]}>
        <NativeText allowFontScaling={false} style={[styles.initials, { fontSize: Math.round(size * 0.38) }]}>
          {initials(name)}
        </NativeText>
        {imageUrl ? (
          <Image
            accessibilityIgnoresInvertColors
            cachePolicy="memory-disk"
            contentFit="cover"
            source={{ headers: imageHeaders, uri: imageUrl }}
            style={[StyleSheet.absoluteFill, { borderRadius: corner }]}
            transition={120}
          />
        ) : null}
      </View>
      {presence ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: presenceColor(presence, colors),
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
  dot: { borderWidth: 2, bottom: -1, position: "absolute", right: -1 },
  fill: { alignItems: "center", borderCurve: "continuous", justifyContent: "center", overflow: "hidden" },
  initials: { color: "#FFFFFF", fontWeight: "600", letterSpacing: 0.2 },
});
