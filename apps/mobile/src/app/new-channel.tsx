import { useQueryClient } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, View } from "react-native";
import { describeError } from "@/lib/api";
import { openCreatedRoom, useCreateChannel } from "@/lib/queries/chat";
import { Button, gutter, ListRow, ListSection, Pressable, space, Text, TextField, useTheme, useToast } from "@/ui";

/** Channel names as Rocket.Chat accepts them: lowercase words joined by dashes. */
function channelSlug(value: string) {
  return value
    .normalize("NFKC")
    .trim()
    .toLocaleLowerCase("en")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}_-]/gu, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 80);
}

export default function NewChannelScreen() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const toast = useToast();
  const create = useCreateChannel();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setPrivate] = useState(false);
  const slug = channelSlug(name);

  const submit = () => {
    if (!slug) return;
    create.mutate(
      { description, name: slug, private: isPrivate },
      {
        onError: (error) => toast.show({ message: describeError(error), title: "Couldn't create the channel", tone: "error" }),
        onSuccess: (room) => {
          router.dismiss();
          setTimeout(() => openCreatedRoom(queryClient, room), 50);
        },
      },
    );
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable accessibilityLabel="Cancel" feedback="opacity" hitSlop={10} onPress={() => router.dismiss()}>
              <Text tone="accent" variant="body">
                Cancel
              </Text>
            </Pressable>
          ),
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.groupedBackground },
          headerTransparent: false,
          title: "New Channel",
        }}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={[styles.flex, { backgroundColor: colors.groupedBackground }]}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.fields}>
            <TextField
              autoCapitalize="none"
              autoCorrect={false}
              autoFocus
              hint={slug && slug !== name ? `Will be created as #${slug}` : "Lowercase, no spaces. People find it by this name."}
              label="Name"
              maxLength={80}
              onChangeText={setName}
              onSubmitEditing={submit}
              placeholder="e.g. launch-planning"
              returnKeyType="done"
              testID="channel-name"
              value={name}
            />
            <TextField
              label="Description (optional)"
              maxLength={1000}
              multiline
              onChangeText={setDescription}
              placeholder="What is this channel about?"
              testID="channel-description"
              value={description}
            />
          </View>
          <ListSection footer={isPrivate ? "Only people you add can find and read it." : "Anyone in the workspace can find and join it."}>
            <ListRow
              accessory={<Switch accessibilityLabel="Private channel" onValueChange={setPrivate} testID="channel-private" trackColor={{ true: colors.accent }} value={isPrivate} />}
              last
              title="Private"
            />
          </ListSection>
          <Button disabled={!slug} label="Create Channel" loading={create.isPending} onPress={submit} style={styles.button} testID="channel-create" />
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  button: { marginHorizontal: gutter },
  content: { gap: space.xl, paddingBottom: space.huge, paddingTop: space.lg },
  fields: { gap: space.lg, paddingHorizontal: gutter },
  flex: { flex: 1 },
});
