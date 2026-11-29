import Constants from "expo-constants";
import * as Haptics from "expo-haptics";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar } from "@/components/avatar";
import { Icon, type IconName } from "@/components/icon";
import type { ThemePreference } from "@/lib/preferences";
import { useSession } from "@/lib/session";
import { useTheme } from "@/lib/theme";
import { useThemePreference } from "@/lib/theme-preference";

const THEMES: { label: string; value: ThemePreference }[] = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { serverUrl, signOut, state } = useSession();
  const { preference, setPreference } = useThemePreference();
  const user = state.status === "signedIn" ? state.user : null;
  const host = serverUrl ? new URL(serverUrl).host : "";

  function confirmSignOut() {
    Alert.alert("Sign out of OpenMeet?", `You'll need your password to sign in to ${host} again.`, [
      { style: "cancel", text: "Cancel" },
      { onPress: () => void signOut(), style: "destructive", text: "Sign out" },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: colors.groupedBackground }}>
      {user ? (
        <View style={[styles.card, styles.profile, { backgroundColor: colors.surface }]}>
          <Avatar name={user.name} size={60} />
          <View style={styles.flex}>
            <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>
              {user.name}
            </Text>
            <Text numberOfLines={1} style={[styles.email, { color: colors.textSecondary }]}>
              {user.email}
            </Text>
          </View>
        </View>
      ) : null}

      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Appearance</Text>
      <View style={[styles.segmented, { backgroundColor: colors.surface }]}>
        {THEMES.map((theme) => {
          const selected = preference === theme.value;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={theme.value}
              onPress={() => {
                void Haptics.selectionAsync();
                setPreference(theme.value);
              }}
              style={[styles.segment, selected && { backgroundColor: colors.accentSoft }]}
            >
              <Text style={[styles.segmentText, { color: selected ? colors.accentText : colors.text, fontWeight: selected ? "600" : "400" }]}>
                {theme.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Workspace</Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <SettingsRow detail={host} icon={{ android: "dns", ios: "server.rack" }} label="Server" />
        <SettingsRow detail={Constants.expoConfig?.version ?? ""} icon={{ android: "info", ios: "info.circle" }} label="App version" last />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={confirmSignOut}
        style={({ pressed }) => [styles.card, styles.signOut, { backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1 }]}
      >
        <Text style={[styles.signOutText, { color: colors.danger }]}>Sign out</Text>
      </Pressable>

      <Text style={[styles.footnote, { color: colors.textTertiary }]}>
        OpenMeet mobile is a proof of concept. Spaces, files and meeting notes open in the web app.
      </Text>
    </ScrollView>
  );
}

function SettingsRow({ detail, icon, label, last }: { detail: string; icon: IconName; label: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: colors.accent }]}>
        <Icon color="#FFFFFF" name={icon} size={15} />
      </View>
      <View style={[styles.rowBody, !last && { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
        <Text numberOfLines={1} style={[styles.rowDetail, { color: colors.textSecondary }]}>
          {detail}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderCurve: "continuous", borderRadius: 14, overflow: "hidden" },
  content: { padding: 16, paddingBottom: 48 },
  email: { fontSize: 15, marginTop: 2 },
  flex: { flex: 1 },
  footnote: { fontSize: 13, lineHeight: 18, marginTop: 24, paddingHorizontal: 16, textAlign: "center" },
  name: { fontSize: 20, fontWeight: "600" },
  profile: { alignItems: "center", flexDirection: "row", gap: 14, padding: 16 },
  row: { alignItems: "center", flexDirection: "row", gap: 12, paddingLeft: 16 },
  rowBody: { alignItems: "center", flex: 1, flexDirection: "row", gap: 12, justifyContent: "space-between", paddingRight: 16, paddingVertical: 13 },
  rowDetail: { flexShrink: 1, fontSize: 16 },
  rowIcon: { alignItems: "center", borderRadius: 7, height: 28, justifyContent: "center", width: 28 },
  rowLabel: { fontSize: 16 },
  sectionTitle: { fontSize: 13, fontWeight: "600", marginBottom: 8, marginLeft: 16, marginTop: 28, textTransform: "uppercase" },
  segment: { alignItems: "center", borderRadius: 10, flex: 1, paddingVertical: 10 },
  segmentText: { fontSize: 15 },
  segmented: { borderCurve: "continuous", borderRadius: 14, flexDirection: "row", gap: 4, padding: 4 },
  signOut: { alignItems: "center", marginTop: 28, paddingVertical: 15 },
  signOutText: { fontSize: 17, fontWeight: "500" },
});
