import * as Haptics from "expo-haptics";
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/lib/theme";

interface ButtonProps {
  disabled?: boolean;
  label: string;
  loading?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  variant?: "primary" | "secondary" | "destructive";
}

export function Button({ disabled, label, loading, onPress, style, variant = "primary" }: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled || loading;
  const background =
    variant === "primary" ? colors.accent : variant === "destructive" ? colors.dangerSoft : colors.surfaceRaised;
  const foreground = variant === "primary" ? colors.onAccent : variant === "destructive" ? colors.danger : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: inactive }}
      disabled={inactive}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: background, opacity: inactive ? 0.5 : pressed ? 0.82 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={foreground} /> : <Text style={[styles.label, { color: foreground }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: 14,
    height: 52,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  label: { fontSize: 17, fontWeight: "600" },
});
