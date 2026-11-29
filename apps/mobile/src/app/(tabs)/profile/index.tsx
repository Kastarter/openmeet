import Constants from "expo-constants";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import type { ThemePreference } from "@/lib/preferences";
import { useSession } from "@/lib/session";
import { useThemePreference } from "@/lib/theme-preference";
import { Avatar, Button, gutter, ListRow, ListRowIcon, ListSection, radius, SegmentedControl, space, Text, useTheme } from "@/ui";

const THEMES: { label: string; value: ThemePreference }[] = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { serverUrl, signOut, state } = useSession();
  const { preference, setPreference } = useThemePreference();
  const [signingOut, setSigningOut] = useState(false);
  const user = state.status === "signedIn" ? state.user : null;
  const host = serverUrl ? new URL(serverUrl).host : "";

  function confirmSignOut() {
    Alert.alert("Sign out of OpenMeet?", `Messages saved on this device are removed. You'll sign in to ${host} again next time.`, [
      { style: "cancel", text: "Cancel" },
      {
        onPress: () => {
          setSigningOut(true);
          void signOut().finally(() => setSigningOut(false));
        },
        style: "destructive",
        text: "Sign out",
      },
    ]);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.groupedBackground }}
      testID="profile-screen"
    >
      {user ? (
        <View style={[styles.card, styles.profile, { backgroundColor: colors.surface }]}>
          <Avatar imageUrl={user.image} name={user.name} size={56} />
          <View style={styles.flex}>
            <Text numberOfLines={1} variant="title3">
              {user.name}
            </Text>
            <Text numberOfLines={1} tone="secondary" variant="subhead">
              {user.email}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
          Appearance
        </Text>
        <SegmentedControl accessibilityLabel="Appearance" onChange={setPreference} options={THEMES} value={preference} />
      </View>

      <ListSection title="Workspace">
        <ListRow leading={<ListRowIcon color="#5856D6" icon={{ android: "dns", ios: "server.rack" }} />} title="Server" value={host} />
        <ListRow
          leading={<ListRowIcon color="#8E8E93" icon={{ android: "info", ios: "info.circle" }} />}
          title="App version"
          value={Constants.expoConfig?.version ?? ""}
        />
      </ListSection>

      <Button label="Sign out" loading={signingOut} onPress={confirmSignOut} style={styles.signOut} testID="sign-out" variant="destructive" />

      <Text style={styles.footnote} tone="tertiary" variant="footnote">
        OpenMeet is open source and self-hosted. Spaces, files and meeting notes open in the web app for now.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { padding: gutter, paddingBottom: space.huge },
  flex: { flex: 1, gap: 2 },
  footnote: { marginTop: space.xxl, paddingHorizontal: gutter, textAlign: "center" },
  profile: { alignItems: "center", flexDirection: "row", gap: space.md + 2, padding: gutter },
  section: { marginTop: space.xxl },
  sectionTitle: { marginBottom: space.sm, paddingHorizontal: gutter },
  signOut: { marginTop: space.xxl },
});
