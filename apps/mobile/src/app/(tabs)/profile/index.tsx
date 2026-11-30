import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import type { Presence } from "@/lib/api";
import { useAuthImage } from "@/lib/auth-image";
import type { ThemePreference } from "@/lib/preferences";
import { usePush } from "@/lib/push/push-provider";
import { useActionItems } from "@/lib/queries/action-items";
import { PRESENCE_LABEL, usePreferencesQuery, useProfileQuery, useSetStatus, useStatusQuery } from "@/lib/queries/profile";
import { useSession } from "@/lib/session";
import { useThemePreference } from "@/lib/theme-preference";
import {
  Avatar,
  Button,
  gutter,
  haptics,
  ListRow,
  ListRowIcon,
  ListSection,
  Pressable,
  radius,
  SegmentedControl,
  space,
  Text,
  useMenu,
  useLargeText,
  useTheme,
  useToast,
} from "@/ui";

const THEMES: { label: string; value: ThemePreference }[] = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

export default function YouScreen() {
  const { colors } = useTheme();
  const todos = useActionItems();
  const largeText = useLargeText();
  const { serverUrl, signOut, state } = useSession();
  const { preference, setPreference } = useThemePreference();
  const menu = useMenu();
  const toast = useToast();
  const push = usePush();
  const profile = useProfileQuery();
  const status = useStatusQuery();
  const preferences = usePreferencesQuery();
  const setStatus = useSetStatus();
  const [signingOut, setSigningOut] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const user = state.status === "signedIn" ? state.user : null;
  const avatar = useAuthImage(profile.data?.avatarUrl ?? user?.image);
  const host = serverUrl ? new URL(serverUrl).host : "";
  const presence = status.data?.status ?? "online";
  const timeZone = preferences.data?.timeZone ?? profile.data?.timeZone ?? null;

  function choosePresence() {
    const options: Presence[] = ["online", "away", "busy", "offline"];
    menu.open({
      actions: options.map((value) => ({
        label: `${PRESENCE_LABEL[value]}${value === presence ? " ✓" : ""}`,
        onPress: () => {
          haptics.selection();
          setStatus.mutate(
            { status: value, statusText: status.data?.statusText ?? "" },
            { onError: () => toast.show({ message: "Your status didn't change. Try again.", title: "Couldn't update status", tone: "error" }) },
          );
        },
      })),
      title: "Set your status",
    });
  }

  function confirmSignOut() {
    Alert.alert("Sign out of OpenMeet?", `This phone stops getting notifications and forgets what it saved. You'll sign in to ${host} again next time.`, [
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

  async function refresh() {
    setRefreshing(true);
    await Promise.all([profile.refetch(), status.refetch(), preferences.refetch()]).finally(() => setRefreshing(false));
  }

  const notificationSummary =
    push.permission === "denied" ? "Off in Settings" : push.permission === "granted" ? "On" : push.permission === "unavailable" ? "Unavailable" : "Off";

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
      style={{ backgroundColor: colors.groupedBackground }}
      testID="profile-screen"
    >
      {user ? (
        <Pressable
          accessibilityHint="Edit your name, photo and status"
          accessibilityLabel={`${profile.data?.name ?? user.name}, ${user.email}`}
          accessibilityRole="button"
          feedback="highlight"
          onPress={() => router.push("/settings/profile")}
          style={[styles.card, styles.profile, { backgroundColor: colors.surface }]}
          testID="edit-profile"
        >
          <Avatar imageHeaders={avatar.headers} imageUrl={avatar.uri} name={profile.data?.name ?? user.name} presence={presence} seed={user.id} size={60} />
          <View style={styles.flex}>
            <Text numberOfLines={largeText ? 2 : 1} variant="title3">
              {profile.data?.name ?? user.name}
            </Text>
            {largeText ? (
              // At large sizes the joined line wrapped inside the address
              // ("maya@example.c" / "om"); give the email its own line instead.
              <>
                {profile.data?.jobTitle ? (
                  <Text numberOfLines={2} tone="secondary" variant="subhead">
                    {profile.data.jobTitle}
                  </Text>
                ) : null}
                <Text ellipsizeMode="middle" numberOfLines={1} tone="secondary" variant="subhead">
                  {user.email}
                </Text>
              </>
            ) : (
              <Text numberOfLines={1} tone="secondary" variant="subhead">
                {profile.data?.jobTitle ? `${profile.data.jobTitle} · ${user.email}` : user.email}
              </Text>
            )}
            {status.data?.statusText ? (
              <Text numberOfLines={1} tone="secondary" variant="footnote">
                {status.data.statusText}
              </Text>
            ) : null}
          </View>
          <Text tone="accent" variant="subheadStrong">
            Edit
          </Text>
        </Pressable>
      ) : null}

      <ListSection style={styles.section}>
        <ListRow
          accessibilityHint="Choose active, away, busy or offline"
          chevron
          leading={<ListRowIcon tint="green" icon={{ android: "radio_button_checked", ios: "circle.fill" }} />}
          onPress={choosePresence}
          testID="status-row"
          title="Status"
          value={status.isPending ? "…" : PRESENCE_LABEL[presence]}
        />
        <ListRow
          chevron
          last
          leading={<ListRowIcon tint="blue" icon={{ android: "schedule", ios: "globe" }} />}
          onPress={() => router.push("/settings/time-zone")}
          testID="time-zone-row"
          title="Time zone"
          value={timeZone ? timeZone.split("/").pop()?.replace(/_/g, " ") : "Not set"}
        />
      </ListSection>

      <ListSection style={styles.section} title="Workspace">
        <ListRow
          chevron
          leading={<ListRowIcon tint="purple" icon={{ android: "auto_awesome", ios: "sparkles" }} />}
          onPress={() => router.push("/ai")}
          testID="open-ai"
          title="OpenMeet AI"
        />
        <ListRow
          chevron
          leading={<ListRowIcon tint="green" icon={{ android: "checklist", ios: "checklist" }} />}
          onPress={() => router.push("/todos")}
          testID="open-todos"
          title="To-dos"
          value={todos.data ? `${todos.data.items.filter((item) => !item.done).length} open` : undefined}
        />
        <ListRow
          chevron
          leading={<ListRowIcon tint="orange" icon={{ android: "dashboard", ios: "square.grid.2x2.fill" }} />}
          onPress={() => router.push("/spaces")}
          testID="open-spaces"
          title="Spaces"
        />
        <ListRow
          chevron
          leading={<ListRowIcon tint="blue" icon={{ android: "home", ios: "house.fill" }} />}
          onPress={() => router.push("/updates")}
          testID="open-updates"
          title="Updates"
        />
        <ListRow
          chevron
          leading={<ListRowIcon tint="indigo" icon={{ android: "contacts", ios: "person.2.fill" }} />}
          onPress={() => router.push("/contacts")}
          testID="open-contacts"
          title="Contacts"
        />
        <ListRow
          chevron
          leading={<ListRowIcon tint="red" icon={{ android: "videocam", ios: "play.rectangle.fill" }} />}
          onPress={() => router.push("/recordings")}
          testID="open-recordings"
          title="Recordings"
        />
        <ListRow
          chevron
          last
          leading={<ListRowIcon tint="purple" icon={{ android: "podcasts", ios: "person.3.sequence.fill" }} />}
          onPress={() => router.push("/webinars")}
          testID="open-webinars"
          title="Webinars"
        />
      </ListSection>

      <ListSection style={styles.section} title="Settings">
        <ListRow
          chevron
          last
          leading={<ListRowIcon tint="red" icon={{ android: "notifications", ios: "bell.badge.fill" }} />}
          onPress={() => router.push("/settings/notifications")}
          testID="notification-settings"
          title="Notifications"
          value={notificationSummary}
        />
      </ListSection>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} tone="secondary" uppercase variant="overline">
          Appearance
        </Text>
        <SegmentedControl accessibilityLabel="Appearance" onChange={setPreference} options={THEMES} value={preference} />
      </View>

      <ListSection style={styles.section} title="Server">
        <ListRow leading={<ListRowIcon tint="indigo" icon={{ android: "dns", ios: "server.rack" }} />} title="Server" value={host} />
        <ListRow leading={<ListRowIcon tint="green" icon={{ android: "person", ios: "person.fill" }} />} title="Signed in as" value={user?.email ?? ""} />
        <ListRow
          chevron
          last
          leading={<ListRowIcon tint="gray" icon={{ android: "info", ios: "info.circle.fill" }} />}
          onPress={() => router.push("/settings/about")}
          testID="about-row"
          title="About OpenMeet"
          value={Constants.expoConfig?.version ?? ""}
        />
      </ListSection>

      <Button label="Sign out" loading={signingOut} onPress={confirmSignOut} style={styles.signOut} testID="sign-out" variant="destructive" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  content: { padding: gutter, paddingBottom: space.huge },
  flex: { flex: 1, gap: 2 },
  profile: { alignItems: "center", flexDirection: "row", gap: space.md + 2, padding: gutter },
  section: { marginTop: space.xxl },
  sectionTitle: { marginBottom: space.sm, paddingHorizontal: gutter },
  signOut: { marginTop: space.xxl },
});
