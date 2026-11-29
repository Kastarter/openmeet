import { useState } from "react";
import { Linking, RefreshControl, ScrollView, StyleSheet, Switch, View } from "react-native";
import { describeError } from "@/lib/api";
import { usePush } from "@/lib/push/push-provider";
import { usePreferencesQuery, useUpdatePreferences, type PushPreferences } from "@/lib/queries/profile";
import { Button, ErrorState, gutter, type IconName, type TileTint, haptics, ListRow, ListRowIcon, ListSection, radius, Skeleton, SkeletonGroup, space, Text, useTheme, useToast } from "@/ui";

const CATEGORIES: { detail: string; icon: IconName; key: keyof PushPreferences; tint: TileTint; title: string }[] = [
  { tint: "blue", detail: "New messages in your direct messages", icon: { android: "chat", ios: "bubble.left.fill" }, key: "dm", title: "Direct messages" },
  { tint: "orange", detail: "When someone @mentions you", icon: { android: "alternate_email", ios: "at" }, key: "mention", title: "Mentions" },
  { tint: "green", detail: "When someone calls you from a direct message", icon: { android: "call", ios: "phone.fill" }, key: "call", title: "Calls" },
  { tint: "purple", detail: "15 minutes before your meetings start", icon: { android: "alarm", ios: "alarm.fill" }, key: "meeting", title: "Meetings starting soon" },
];

export default function NotificationSettingsScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const push = usePush();
  const preferences = usePreferencesQuery();
  const update = useUpdatePreferences();
  const [enabling, setEnabling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onError = (error: unknown) => toast.show({ message: describeError(error), title: "Couldn't save that change", tone: "error" });

  const phoneStatus =
    push.permission === "granted"
      ? "Allowed"
      : push.permission === "denied"
        ? "Turned off in Settings"
        : push.permission === "unavailable"
          ? "Unavailable"
          : "Not turned on";

  async function enable() {
    setEnabling(true);
    const result = await push.enable().finally(() => setEnabling(false));
    if (result === "granted") toast.show({ title: "Notifications are on", tone: "success" });
  }

  if (preferences.isError && !preferences.data) {
    return <ErrorState message={describeError(preferences.error)} onRetry={() => void preferences.refetch()} retrying={preferences.isFetching} title="Couldn't load notification settings" />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            setRefreshing(true);
            void preferences.refetch().finally(() => setRefreshing(false));
          }}
          refreshing={refreshing}
        />
      }
      style={{ backgroundColor: colors.groupedBackground }}
      testID="notification-settings-screen"
    >
      <ListSection
        footer={
          push.registration === "missingProjectId"
            ? __DEV__
              ? "This build has no EAS project id (extra.eas.projectId or EXPO_PUBLIC_EAS_PROJECT_ID), so it can't get a push token. Notifications already on this phone still open the right screen."
              : "This version of the app can't receive notifications yet. Notifications already on this phone still open the right screen."
            : push.registration === "failed"
              ? "This phone couldn't connect to your server for notifications. It tries again the next time you open the app."
              : push.permission === "denied"
                ? "Notifications for OpenMeet are off on this phone. Turn them on in Settings."
                : "Choose below what your server notifies you about."
        }
        title="This phone"
      >
        <ListRow
          last
          leading={<ListRowIcon tint="red" icon={{ android: "notifications", ios: "bell.badge.fill" }} />}
          testID="push-permission-row"
          title="Notifications"
          value={phoneStatus}
        />
      </ListSection>
      {push.permission === "undetermined" ? (
        <Button label="Turn on notifications" loading={enabling} onPress={() => void enable()} style={styles.button} testID="enable-push" variant="primary" />
      ) : push.permission === "denied" ? (
        <Button label="Open Settings" onPress={() => void Linking.openSettings()} style={styles.button} variant="secondary" />
      ) : null}

      <ListSection footer="These apply to every phone you're signed in on." style={styles.section} title="Notify me about">
        {preferences.data
          ? CATEGORIES.map((category, index) => (
              <ListRow
                accessory={
                  <Switch
                    accessibilityLabel={category.title}
                    onValueChange={(value) => {
                      haptics.selection();
                      update.mutate({ push: { [category.key]: value } }, { onError });
                    }}
                    testID={`push-${category.key}`}
                    trackColor={{ true: colors.accent }}
                    value={preferences.data.push[category.key]}
                  />
                }
                detail={category.detail}
                detailLines={2}
                key={category.key}
                last={index === CATEGORIES.length - 1}
                leading={<ListRowIcon tint={category.tint} icon={category.icon} />}
                title={category.title}
              />
            ))
          : (
            <SkeletonGroup style={styles.skeleton}>
              {CATEGORIES.map((category) => (
                <View key={category.key} style={styles.skeletonRow}>
                  <Skeleton height={28} radius={radius.xs} width={28} />
                  <Skeleton height={16} width="55%" />
                </View>
              ))}
            </SkeletonGroup>
          )}
      </ListSection>

      <ListSection footer="Meeting reminders and AI notes, sent to your email. Same switch as Settings on the web." style={styles.section} title="Email">
        <ListRow
          accessory={
            preferences.data ? (
              <Switch
                accessibilityLabel="Email notifications"
                onValueChange={(value) => {
                  haptics.selection();
                  update.mutate({ emailNotificationsEnabled: value }, { onError });
                }}
                testID="email-notifications"
                trackColor={{ true: colors.accent }}
                value={preferences.data.emailNotificationsEnabled}
              />
            ) : undefined
          }
          last
          leading={<ListRowIcon tint="indigo" icon={{ android: "mail", ios: "envelope.fill" }} />}
          title="Email notifications"
        />
      </ListSection>

      <Text style={styles.footnote} tone="tertiary" variant="footnote">
        Muted conversations never notify. Mute one from its details in Chat.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  button: { marginTop: space.md },
  content: { padding: gutter, paddingBottom: space.huge },
  footnote: { marginTop: space.xl, paddingHorizontal: gutter },
  section: { marginTop: space.xxl },
  skeleton: { gap: space.lg, padding: gutter },
  skeletonRow: { alignItems: "center", flexDirection: "row", gap: space.md },
});
