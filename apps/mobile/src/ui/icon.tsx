import { SymbolView, type AndroidSymbol, type SFSymbol, type SymbolWeight } from "expo-symbols";
import type { ColorValue, StyleProp, ViewStyle } from "react-native";

/** One name per platform: SF Symbols on iOS, Material Symbols on Android. */
export interface IconName {
  android: AndroidSymbol;
  ios: SFSymbol;
}

export interface IconProps {
  color: ColorValue;
  name: IconName;
  size?: number;
  style?: StyleProp<ViewStyle>;
  weight?: SymbolWeight;
}

/** The app's one icon family. Decorative by default (hidden from VoiceOver); label the control around it. */
export function Icon({ color, name, size = 20, style, weight }: IconProps) {
  return (
    <SymbolView
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      name={name}
      size={size}
      style={style}
      tintColor={color}
      weight={weight}
    />
  );
}

/** Icons the app uses in more than one place. */
export const icons = {
  add: { android: "add", ios: "plus" },
  alert: { android: "error", ios: "exclamationmark.triangle.fill" },
  bell: { android: "notifications", ios: "bell" },
  calendar: { android: "calendar_today", ios: "calendar" },
  chat: { android: "chat_bubble", ios: "bubble.left.and.bubble.right" },
  check: { android: "check", ios: "checkmark" },
  chevronRight: { android: "chevron_right", ios: "chevron.right" },
  close: { android: "close", ios: "xmark" },
  more: { android: "more_horiz", ios: "ellipsis" },
  offline: { android: "cloud_off", ios: "wifi.slash" },
  refresh: { android: "refresh", ios: "arrow.clockwise" },
  search: { android: "search", ios: "magnifyingglass" },
  send: { android: "arrow_upward", ios: "arrow.up" },
  server: { android: "dns", ios: "server.rack" },
  sparkles: { android: "auto_awesome", ios: "sparkles" },
  video: { android: "videocam", ios: "video.fill" },
} satisfies Record<string, IconName>;
