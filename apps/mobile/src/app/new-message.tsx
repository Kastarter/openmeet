import { useQueryClient } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { memo, useEffect, useState } from "react";
import { FlatList, ScrollView, StyleSheet, View } from "react-native";
import { describeError, type DirectoryPerson } from "@/lib/api";
import { openCreatedRoom, useCreateConversation, useDirectory } from "@/lib/queries/chat";
import { Avatar, Button, EmptyState, ErrorState, gutter, Icon, icons, ListRow, ListSkeleton, Pressable, radius, SearchField, space, Text, TextField, useTheme, useToast } from "@/ui";

const MAX_PEOPLE = 20;

/**
 * Start a conversation: pick one person for a DM, or several for a group DM.
 * With a group name, several people become a named private group.
 */
export default function NewMessageScreen() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<DirectoryPerson[]>([]);
  const [groupName, setGroupName] = useState("");
  const create = useCreateConversation();
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input), 250);
    return () => clearTimeout(timer);
  }, [input]);
  const directory = useDirectory(query);
  const people = directory.data ?? [];

  const toggle = (person: DirectoryPerson) =>
    setPicked((current) => {
      if (current.some((item) => item.id === person.id)) return current.filter((item) => item.id !== person.id);
      if (current.length >= MAX_PEOPLE) {
        toast.show({ title: `Up to ${MAX_PEOPLE} people`, tone: "error" });
        return current;
      }
      return [...current, person];
    });

  const start = () => {
    if (!picked.length) return;
    create.mutate(
      { groupName: picked.length > 1 ? groupName : undefined, userIds: picked.map((person) => person.id) },
      {
        onError: (error) => toast.show({ message: describeError(error), title: "Couldn't start the conversation", tone: "error" }),
        onSuccess: (room) => {
          router.dismiss();
          setTimeout(() => openCreatedRoom(queryClient, room), 50);
        },
      },
    );
  };

  const label = picked.length === 0 ? "Start" : picked.length === 1 ? `Message ${picked[0]!.name.split(" ")[0]}` : groupName.trim() ? "Create group" : `Start group of ${picked.length + 1}`;

  let empty;
  if (directory.isPending) empty = <ListSkeleton rows={8} />;
  else if (directory.isError) empty = <ErrorState message={describeError(directory.error)} onRetry={() => void directory.refetch()} retrying={directory.isFetching} title="Couldn't load people" />;
  else empty = <EmptyState icon={icons.search} message={query ? `No one matches “${query}”.` : "People in your workspace appear here."} title={query ? "No matches" : "No people yet"} />;

  return (
    <>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <Pressable accessibilityLabel="Cancel" feedback="opacity" hitSlop={10} onPress={() => router.dismiss()} testID="new-message-cancel">
              <Text tone="accent" variant="body">
                Cancel
              </Text>
            </Pressable>
          ),
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTransparent: false,
          title: "New Message",
        }}
      />
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={styles.top}>
          <SearchField autoFocus onChangeText={setInput} placeholder="Search people" testID="people-search" value={input} />
          {picked.length ? (
            <ScrollView contentContainerStyle={styles.chips} horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>
              {picked.map((person) => (
                <Pressable
                  accessibilityHint="Removes this person"
                  accessibilityLabel={person.name}
                  feedback="scale"
                  key={person.id}
                  onPress={() => toggle(person)}
                  style={[styles.chip, { backgroundColor: colors.accentSoft }]}
                >
                  <Avatar name={person.name} size={22} />
                  <Text tone="accent" variant="subheadStrong">
                    {person.name.split(" ")[0]}
                  </Text>
                  <Icon color={colors.accentText} name={icons.close} size={10} weight="bold" />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
          {picked.length > 1 ? (
            <TextField label="Group name (optional)" maxLength={80} onChangeText={setGroupName} placeholder="Makes a named private group" testID="group-name" value={groupName} />
          ) : null}
        </View>
        <FlatList
          data={people}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          keyExtractor={(person) => person.id}
          ListEmptyComponent={empty}
          renderItem={({ index, item }) => (
            <PersonRow last={index === people.length - 1} onPress={toggle} person={item} selected={picked.some((person) => person.id === item.id)} />
          )}
          style={styles.flex}
          testID="people-list"
        />
        <View style={[styles.footer, { borderTopColor: colors.separator }]}>
          <Button disabled={!picked.length} label={label} loading={create.isPending} onPress={start} testID="new-message-start" />
        </View>
      </View>
    </>
  );
}

const PersonRow = memo(function PersonRow({ last, onPress, person, selected }: { last: boolean; onPress: (person: DirectoryPerson) => void; person: DirectoryPerson; selected: boolean }) {
  const { colors } = useTheme();
  return (
    <ListRow
      accessibilityLabel={`${person.name}${selected ? ", selected" : ""}`}
      accessory={
        <View style={[styles.check, selected ? { backgroundColor: colors.accent, borderColor: colors.accent } : { borderColor: colors.borderStrong }]}>
          {selected ? <Icon color={colors.onAccent} name={icons.check} size={12} weight="bold" /> : null}
        </View>
      }
      detail={person.email}
      last={last}
      leading={<Avatar name={person.name} presence={person.presence} size={40} />}
      onPress={() => onPress(person)}
      testID={`person-${person.email}`}
      title={person.name}
    />
  );
});

const styles = StyleSheet.create({
  check: { alignItems: "center", borderRadius: 12, borderWidth: 1.5, height: 24, justifyContent: "center", width: 24 },
  chip: { alignItems: "center", borderRadius: radius.pill, flexDirection: "row", gap: space.xs + 2, paddingLeft: space.xs, paddingRight: space.md - 2, paddingVertical: space.xs },
  chips: { gap: space.sm },
  flex: { flex: 1 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, paddingBottom: space.xxl, paddingHorizontal: gutter, paddingTop: space.md },
  screen: { flex: 1 },
  top: { gap: space.md, paddingBottom: space.sm, paddingHorizontal: gutter, paddingTop: space.md },
});
