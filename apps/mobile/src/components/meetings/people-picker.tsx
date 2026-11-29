import { useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { describeError } from "@/lib/api";
import { usePeopleSearch } from "@/lib/queries/meetings";
import { useKeyboardHeight } from "@/lib/use-keyboard-height";
import { Avatar, Button, gutter, Icon, icons, ListRow, SearchField, Sheet, space, Text, useTheme } from "@/ui";

export interface PickedPerson {
  email: string;
  name: string;
}

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

/**
 * Picks invitees from the organization directory by name (as the web's
 * people fields do), with a typed email as a fallback for someone outside it.
 */
export function PeoplePicker({
  onChange,
  onClose,
  selected,
  visible,
}: {
  onChange: (people: PickedPerson[]) => void;
  onClose: () => void;
  selected: PickedPerson[];
  visible: boolean;
}) {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const keyboard = useKeyboardHeight();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // Lift the list and Done above the keyboard; the list takes what is left.
  const lift = Math.max(0, keyboard - insets.bottom);
  const listHeight = Math.max(150, Math.min(420, screenHeight * 0.86 - 230 - lift));
  const search = usePeopleSearch(visible ? query : "");
  const chosen = new Set(selected.map((person) => person.email.toLowerCase()));
  const typed = query.trim();
  const typedEmail = EMAIL.test(typed) && !chosen.has(typed.toLowerCase()) && !search.data?.some((person) => person.email.toLowerCase() === typed.toLowerCase());

  function toggle(person: PickedPerson) {
    const key = person.email.toLowerCase();
    onChange(chosen.has(key) ? selected.filter((item) => item.email.toLowerCase() !== key) : [...selected, person]);
  }

  return (
    <Sheet maxHeight={0.86} onClose={onClose} testID="people-picker" title="Add people" visible={visible}>
      <View style={styles.search}>
        <SearchField autoFocus onChangeText={setQuery} placeholder="Name or email" testID="people-search" value={query} />
      </View>
      {typedEmail ? (
        <ListRow
          leading={<Avatar name={typed} size={36} />}
          onPress={() => {
            toggle({ email: typed, name: typed });
            setQuery("");
          }}
          title={`Invite ${typed}`}
          detail="Not in your directory; they get an email invite"
        />
      ) : null}
      <FlatList
        data={search.data ?? []}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(person) => person.id}
        ListEmptyComponent={
          search.isPending ? (
            <ActivityIndicator style={styles.state} />
          ) : search.isError ? (
            <Text style={styles.state} tone="secondary" variant="callout">
              {describeError(search.error)}
            </Text>
          ) : typed && !typedEmail ? (
            <Text style={styles.state} tone="secondary" variant="callout">
              No one matches “{typed}”. Type a full email address to invite someone outside your organization.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => {
          const isChosen = chosen.has(item.email.toLowerCase());
          return (
            <ListRow
              accessibilityLabel={`${item.name}${isChosen ? ", added" : ""}`}
              accessory={
                isChosen ? (
                  <View style={[styles.check, { backgroundColor: colors.accent }]}>
                    <Icon color={colors.onAccent} name={icons.check} size={12} weight="bold" />
                  </View>
                ) : (
                  <View style={[styles.check, styles.unchecked, { borderColor: colors.borderStrong }]} />
                )
              }
              detail={item.email}
              leading={<Avatar name={item.name} presence={item.presence} seed={item.email} size={36} />}
              onPress={() => toggle({ email: item.email, name: item.name })}
              testID={`person-${item.email}`}
              title={item.name}
            />
          );
        }}
        style={[styles.list, { height: listHeight }]}
      />
      <View style={[styles.footer, { paddingBottom: lift }]}>
        <Button label={selected.length ? `Done · ${selected.length} invited` : "Done"} onPress={onClose} testID="people-done" />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  check: { alignItems: "center", borderRadius: 11, height: 22, justifyContent: "center", width: 22 },
  footer: { paddingHorizontal: gutter, paddingTop: space.sm },
  list: { flexGrow: 0 },
  search: { paddingBottom: space.sm, paddingHorizontal: gutter, paddingTop: space.md },
  state: { padding: gutter, textAlign: "center" },
  unchecked: { borderWidth: 1.5 },
});
