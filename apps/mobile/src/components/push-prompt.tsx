import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { usePush } from "@/lib/push/push-provider";
import { Button, gutter, Icon, radius, space, Text, useTheme } from "@/ui";

const DISMISSED_KEY = "openmeet_push_prompt_dismissed";

/**
 * Asks for notification permission in context (Activity), never at launch:
 * a card that explains what will be sent, with Turn on and Not now. It hides
 * for good once permission is decided or the person says Not now.
 */
export function PushPrompt() {
  const { colors } = useTheme();
  const { enable, permission } = usePush();
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void SecureStore.getItemAsync(DISMISSED_KEY).then((value) => setDismissed(value === "1"));
  }, []);

  if (permission !== "undetermined" || dismissed !== false) return null;

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceRaised }]} testID="push-prompt">
      <View style={styles.top}>
        <View style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
          <Icon color={colors.accentText} name={{ android: "notifications_active", ios: "bell.badge.fill" }} size={18} />
        </View>
        <View style={styles.text}>
          <Text variant="headline">Get notified on this phone</Text>
          <Text tone="secondary" variant="subhead">
            Direct messages, mentions, calls and meetings about to start. Choose which in Settings.
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button
          label="Not now"
          onPress={() => {
            setDismissed(true);
            void SecureStore.setItemAsync(DISMISSED_KEY, "1");
          }}
          size="small"
          variant="ghost"
        />
        <Button
          label="Turn on"
          loading={busy}
          onPress={() => {
            setBusy(true);
            void enable().finally(() => setBusy(false));
          }}
          size="small"
          testID="push-prompt-enable"
          variant="primary"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: space.sm, justifyContent: "flex-end" },
  card: { borderCurve: "continuous", borderRadius: radius.lg, gap: space.md, marginHorizontal: gutter, marginVertical: space.sm, padding: space.lg },
  icon: { alignItems: "center", borderRadius: radius.pill, height: 36, justifyContent: "center", width: 36 },
  text: { flex: 1, gap: 2 },
  top: { flexDirection: "row", gap: space.md },
});
