import * as ImagePicker from "expo-image-picker";
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import type { Presence } from "@/lib/api";
import { describeError } from "@/lib/api";
import { useAuthImage } from "@/lib/auth-image";
import { PRESENCE_LABEL, useProfileQuery, useSaveProfile, useSetStatus, useStatusQuery, type AvatarUpload } from "@/lib/queries/profile";
import { useSignedInUser } from "@/lib/session";
import {
  Avatar,
  ErrorState,
  gutter,
  haptics,
  Pressable,
  radius,
  SegmentedControl,
  Skeleton,
  SkeletonGroup,
  space,
  Text,
  TextField,
  useMenu,
  useTheme,
  useToast,
} from "@/ui";

const MAX_AVATAR_BYTES = 1_024 * 1_024;
const PRESENCES: Presence[] = ["online", "away", "busy", "offline"];
const PRESENCE_OPTIONS = PRESENCES.map((value) => ({ label: value === "offline" ? "Offline" : PRESENCE_LABEL[value], value }));

export default function EditProfileScreen() {
  const { colors } = useTheme();
  const user = useSignedInUser();
  const toast = useToast();
  const menu = useMenu();
  const profile = useProfileQuery();
  const status = useStatusQuery();
  const saveProfile = useSaveProfile();
  const setStatus = useSetStatus();
  const [name, setName] = useState("");
  const [statusText, setStatusText] = useState("");
  const [presence, setPresence] = useState<Presence>("online");
  const [avatar, setAvatar] = useState<AvatarUpload | null>(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const current = useAuthImage(removeAvatar ? null : profile.data?.avatarUrl);

  useEffect(() => {
    if (initialized || !profile.data || !status.data) return;
    setName(profile.data.name);
    setStatusText(status.data.statusText);
    setPresence(status.data.status);
    setInitialized(true);
  }, [initialized, profile.data, status.data]);

  const dirty =
    initialized &&
    (name.trim() !== profile.data?.name ||
      Boolean(avatar) ||
      removeAvatar ||
      statusText.trim() !== (status.data?.statusText ?? "") ||
      presence !== status.data?.status);
  const saving = saveProfile.isPending || setStatus.isPending;

  async function pick(source: "camera" | "library") {
    const permission = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      toast.show({ message: `Allow ${source === "camera" ? "camera" : "photo"} access for OpenMeet in Settings.`, title: "No access", tone: "error" });
      return;
    }
    const options: ImagePicker.ImagePickerOptions = { allowsEditing: true, aspect: [1, 1], mediaTypes: ["images"], quality: 0.6 };
    const result = source === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    const asset = result.canceled ? null : result.assets[0];
    if (!asset) return;
    if (asset.fileSize && asset.fileSize > MAX_AVATAR_BYTES) {
      toast.show({ message: "Choose a photo under 1 MB, or crop it smaller.", title: "That photo is too large", tone: "error" });
      return;
    }
    haptics.selection();
    setRemoveAvatar(false);
    setAvatar({ mimeType: asset.mimeType ?? "image/jpeg", name: asset.fileName ?? "avatar.jpg", uri: asset.uri });
  }

  function choosePhoto() {
    menu.open({
      actions: [
        { label: "Choose from library", onPress: () => void pick("library") },
        { label: "Take photo", onPress: () => void pick("camera") },
        ...(profile.data?.avatarUrl || avatar
          ? [
              {
                destructive: true,
                label: "Remove photo",
                onPress: () => {
                  setAvatar(null);
                  setRemoveAvatar(true);
                },
              },
            ]
          : []),
      ],
      title: "Profile photo",
    });
  }

  async function save() {
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 80) {
      setNameError("Use 1 to 80 characters.");
      haptics.error();
      return;
    }
    setNameError(null);
    try {
      if (trimmed !== profile.data?.name || avatar || removeAvatar) {
        await saveProfile.mutateAsync({ avatar, name: trimmed, removeAvatar });
      }
      if (statusText.trim() !== (status.data?.statusText ?? "") || presence !== status.data?.status) {
        await setStatus.mutateAsync({ status: presence, statusText: statusText.trim() });
      }
      toast.show({ title: "Profile saved", tone: "success" });
      router.back();
    } catch (error) {
      toast.show({ message: describeError(error), title: "Couldn't save your profile", tone: "error" });
    }
  }

  const header = (
    <Stack.Screen
      options={{
        headerLeft: () => (
          <Pressable accessibilityRole="button" feedback="opacity" hitSlop={10} onPress={() => router.back()}>
            <Text tone="accent" variant="body">
              Cancel
            </Text>
          </Pressable>
        ),
        headerRight: () => (
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !dirty || saving }} disabled={!dirty || saving} feedback="opacity" hitSlop={10} onPress={() => void save()} testID="save-profile">
            <Text tone={dirty && !saving ? "accent" : "disabled"} variant="bodyStrong">
              {saving ? "Saving…" : "Save"}
            </Text>
          </Pressable>
        ),
      }}
    />
  );

  if ((profile.isError && !profile.data) || (status.isError && !status.data)) {
    return (
      <>
        {header}
        <ErrorState
          message={describeError(profile.error ?? status.error)}
          onRetry={() => {
            void profile.refetch();
            void status.refetch();
          }}
          retrying={profile.isFetching || status.isFetching}
          title="Couldn't load your profile"
        />
      </>
    );
  }

  if (!initialized) {
    return (
      <>
        {header}
        <SkeletonGroup style={[styles.content, styles.skeletonTop]}>
          <View style={styles.photo}>
            <Skeleton height={96} radius={48} width={96} />
          </View>
          <Skeleton height={48} radius={radius.md} />
          <Skeleton height={48} radius={radius.md} />
          <Skeleton height={36} radius={radius.md} />
        </SkeletonGroup>
      </>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
      {header}
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.groupedBackground }} testID="edit-profile-screen">
        <View style={styles.photo}>
          <Pressable accessibilityHint="Choose, take or remove your photo" accessibilityLabel="Profile photo" accessibilityRole="button" feedback="scale" onPress={choosePhoto} testID="change-photo">
            <Avatar
              imageHeaders={avatar ? undefined : current.headers}
              imageUrl={avatar ? avatar.uri : current.uri}
              name={name || user?.name || "?"}
              seed={user?.id}
              size={96}
            />
          </Pressable>
          <Pressable accessibilityRole="button" feedback="opacity" onPress={choosePhoto}>
            <Text tone="accent" variant="subheadStrong">
              {profile.data?.avatarUrl || avatar ? "Change photo" : "Add photo"}
            </Text>
          </Pressable>
        </View>

        <TextField
          autoCapitalize="words"
          autoComplete="name"
          error={nameError}
          label="Name"
          maxLength={80}
          onChangeText={setName}
          returnKeyType="done"
          testID="profile-name"
          textContentType="name"
          value={name}
        />

        <View style={styles.group}>
          <Text tone="secondary" uppercase variant="overline">
            Status
          </Text>
          <SegmentedControl accessibilityLabel="Status" onChange={setPresence} options={PRESENCE_OPTIONS} value={presence} />
          <TextField
            hint="People see this next to your name in chat."
            label="Status message"
            maxLength={120}
            onChangeText={setStatusText}
            placeholder="In workshops until 3"
            testID="profile-status-text"
            value={statusText}
          />
        </View>

        <Text style={styles.footnote} tone="tertiary" variant="footnote">
          {profile.data?.email}. Your email and job details come from your organization.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { gap: space.xl, padding: gutter, paddingBottom: space.huge },
  flex: { flex: 1 },
  footnote: { paddingHorizontal: space.xs },
  group: { gap: space.md },
  photo: { alignItems: "center", gap: space.sm, paddingVertical: space.sm },
  skeletonTop: { paddingTop: 120 },
});
