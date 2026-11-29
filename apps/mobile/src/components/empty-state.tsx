import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/lib/theme";
import { Icon, type IconName } from "./icon";

export function EmptyState({ icon, message, title }: { icon: IconName; message: string; title: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surfaceRaised }]}>
        <Icon color={colors.textSecondary} name={icon} size={26} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: "center", borderRadius: 28, height: 56, justifyContent: "center", width: 56 },
  message: { fontSize: 15, lineHeight: 21, textAlign: "center" },
  title: { fontSize: 17, fontWeight: "600", marginTop: 8 },
  wrap: { alignItems: "center", gap: 6, paddingHorizontal: 40, paddingVertical: 64 },
});
