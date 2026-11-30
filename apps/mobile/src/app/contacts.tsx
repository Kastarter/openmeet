import { useQueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { memo, useCallback, useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { describeError, type Presence } from "@/lib/api";
import { useAuthImage } from "@/lib/auth-image";
import { openExternalUrl } from "@/lib/browser";
import {
  ALL_TAB,
  contactAvatarPath,
  contactDepartments,
  contactsForTab,
  FAVORITES_TAB,
  filterContacts,
  type OrgContact,
  useContactsQuery,
  useStartMeetingWith,
  useToggleFavorite,
} from "@/lib/queries/contacts";
import { openCreatedRoom, useCreateConversation, useDirectory } from "@/lib/queries/chat";
import {
  Avatar,
  Button,
  EmptyState,
  ErrorState,
  gutter,
  hairline,
  IconButton,
  icons,
  type IconName,
  ListSkeleton,
  Pressable,
  radius,
  SearchField,
  space,
  Text,
  useMenu,
  useTheme,
  useToast,
} from "@/ui";

const STAR: IconName = { android: "star", ios: "star.fill" };
const STAR_OUTLINE: IconName = { android: "star_outline", ios: "star" };
const MAIL: IconName = { android: "mail", ios: "envelope" };
const PEOPLE: IconName = { android: "group", ios: "person.2" };

const PRESENCE_LABEL: Record<Presence, string> = { away: "Away", busy: "In a meeting", offline: "Offline", online: "Active now" };

export default function ContactsScreen() {
  const { colors } = useTheme();
  const contacts = useContactsQuery();
  // Presence lives in Rocket.Chat; a failure just leaves rows without a status, as on the web.
  const directory = useDirectory("");
  const queryClient = useQueryClient();
  const toast = useToast();
  const menu = useMenu();
  const favorite = useToggleFavorite();
  const createDm = useCreateConversation();
  const meet = useStartMeetingWith();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(ALL_TAB);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const all = useMemo(() => contacts.data ?? [], [contacts.data]);
  const departments = useMemo(() => contactDepartments(all), [all]);
  const rows = useMemo(() => contactsForTab(filterContacts(all, query), tab), [all, query, tab]);
  const presenceById = useMemo(() => new Map((directory.data ?? []).map((person) => [person.id, person.presence])), [directory.data]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([contacts.refetch(), directory.refetch()]).finally(() => setRefreshing(false));
  }, [contacts, directory]);

  const toggleFavorite = useCallback(
    (contact: OrgContact) => {
      const next = !contact.favorite;
      favorite.mutate(
        { contact, favorite: next },
        {
          onError: (error) => toast.show({ message: describeError(error), title: "Favorites could not be updated.", tone: "error" }),
          onSuccess: () => toast.show({ title: next ? `${contact.name} added to favorites` : `${contact.name} removed from favorites` }),
        },
      );
    },
    [favorite, toast],
  );

  const message = useCallback(
    (contact: OrgContact) => {
      setPendingId(contact.id);
      createDm.mutate(
        { userIds: [contact.id] },
        {
          onError: (error) => toast.show({ message: describeError(error), title: "That conversation could not be opened.", tone: "error" }),
          onSettled: () => setPendingId(null),
          onSuccess: (room) => openCreatedRoom(queryClient, room),
        },
      );
    },
    [createDm, queryClient, toast],
  );

  const startMeeting = useCallback(
    (contact: OrgContact) => {
      setPendingId(contact.id);
      meet.mutate(contact, {
        onError: (error) => toast.show({ message: describeError(error), title: "The meeting could not be started.", tone: "error" }),
        onSettled: () => setPendingId(null),
      });
    },
    [meet, toast],
  );

  const more = useCallback(
    (contact: OrgContact) =>
      menu.open({
        actions: [
          { icon: contact.favorite ? STAR_OUTLINE : STAR, label: contact.favorite ? "Remove from favorites" : "Add to favorites", onPress: () => toggleFavorite(contact) },
          { icon: icons.chat, label: "Open chat", onPress: () => message(contact) },
          { icon: icons.video, label: "Start a meeting", onPress: () => startMeeting(contact) },
          { icon: MAIL, label: "Send an email", onPress: () => openExternalUrl(`mailto:${contact.email}`) },
        ],
        title: contact.name,
      }),
    [menu, message, startMeeting, toggleFavorite],
  );

  const tabs = [
    { label: "All", value: ALL_TAB },
    { label: "Favorites", value: FAVORITES_TAB },
    ...departments.map((department) => ({ label: department, value: department })),
  ];

  let empty;
  if (contacts.isPending) empty = <ListSkeleton avatar={48} rows={8} />;
  else if (contacts.isError && !contacts.data) {
    empty = <ErrorState message={describeError(contacts.error)} onRetry={() => void contacts.refetch()} retrying={contacts.isFetching} title="Couldn't load contacts" />;
  } else if (query.trim()) {
    empty = (
      <EmptyState
        action={{ label: "Clear search", onPress: () => setQuery("") }}
        icon={icons.search}
        message="Try a different name, role, or department."
        title="No contacts match your search"
      />
    );
  } else if (tab === FAVORITES_TAB) {
    empty = <EmptyState icon={STAR_OUTLINE} message="Star a colleague to keep them close at hand." title="No favorites yet" />;
  } else if (tab !== ALL_TAB) {
    empty = <EmptyState icon={PEOPLE} message={`Colleagues assigned to ${tab} will appear here.`} title={`No one in ${tab}`} />;
  } else {
    empty = <EmptyState icon={PEOPLE} message="People in your organization will appear here once they join." title="No colleagues yet" />;
  }

  return (
    <>
      <Stack.Screen options={{ title: "Contacts" }} />
      <FlatList
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        data={rows}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item.id}
        ListEmptyComponent={empty}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text tone="secondary" variant="subhead">
              Find people across your organization, check availability, and start a conversation.
            </Text>
            <SearchField onChangeText={setQuery} placeholder="Search by name, role, or department" testID="contacts-search" value={query} />
            <ScrollView contentContainerStyle={styles.tabs} horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
              {tabs.map((item) => {
                const selected = item.value === tab;
                return (
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    key={item.value}
                    onPress={() => setTab(item.value)}
                    style={[styles.chip, { backgroundColor: selected ? colors.accentSoft : colors.surface, borderColor: selected ? colors.accent : colors.separator }]}
                    testID={`contacts-tab-${item.value}`}
                  >
                    <Text color={selected ? colors.accentText : colors.text} variant="subhead">
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ index, item }) => (
          <ContactRow
            contact={item}
            first={index === 0}
            last={index === rows.length - 1}
            onFavorite={toggleFavorite}
            onMeet={startMeeting}
            onMessage={message}
            onMore={more}
            pending={pendingId === item.id}
            presence={presenceById.get(item.id) ?? null}
          />
        )}
        style={{ backgroundColor: colors.groupedBackground }}
        testID="contacts-list"
      />
    </>
  );
}

const ContactRow = memo(function ContactRow({
  contact,
  first,
  last,
  onFavorite,
  onMeet,
  onMessage,
  onMore,
  pending,
  presence,
}: {
  contact: OrgContact;
  first: boolean;
  last: boolean;
  onFavorite: (contact: OrgContact) => void;
  onMeet: (contact: OrgContact) => void;
  onMessage: (contact: OrgContact) => void;
  onMore: (contact: OrgContact) => void;
  pending: boolean;
  presence: Presence | null;
}) {
  const { colors } = useTheme();
  const image = useAuthImage(contactAvatarPath(contact));
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.surface },
        first && { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
        last && { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
        !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline },
      ]}
      testID={`contacts-row-${contact.id}`}
    >
      <View style={styles.top}>
        <Avatar imageHeaders={image.headers} imageUrl={image.uri} name={contact.name} presence={presence} seed={contact.id} size={48} />
        <View style={styles.text}>
          <View style={styles.nameLine}>
            <Text numberOfLines={1} style={styles.name} variant="headline">
              {contact.name}
            </Text>
            {presence ? (
              <Text tone="secondary" variant="caption">
                {PRESENCE_LABEL[presence]}
              </Text>
            ) : null}
          </View>
          <Text numberOfLines={1} tone="secondary" variant="subhead">
            {contact.jobTitle ?? "Role not set"}
          </Text>
          <Text numberOfLines={1} tone="secondary" variant="footnote">
            {[contact.department ?? "No department", contact.email].join(" · ")}
          </Text>
        </View>
        <IconButton
          accessibilityLabel={contact.favorite ? `Remove ${contact.name} from favorites` : `Add ${contact.name} to favorites`}
          icon={contact.favorite ? STAR : STAR_OUTLINE}
          onPress={() => onFavorite(contact)}
          testID={`contacts-favorite-${contact.id}`}
        />
      </View>
      <View style={styles.actions}>
        <Button
          accessibilityLabel={`Message ${contact.name}`}
          disabled={pending}
          icon={icons.chat}
          label="Message"
          onPress={() => onMessage(contact)}
          size="small"
          style={styles.action}
          testID={`contacts-message-${contact.id}`}
          variant="secondary"
        />
        <Button
          accessibilityLabel={`Start a video call with ${contact.name}`}
          disabled={pending}
          icon={icons.video}
          label="Video call"
          onPress={() => onMeet(contact)}
          size="small"
          style={styles.action}
          testID={`contacts-meet-${contact.id}`}
          variant="primary"
        />
        <IconButton accessibilityLabel={`More options for ${contact.name}`} icon={icons.more} onPress={() => onMore(contact)} testID={`contacts-more-${contact.id}`} variant="tinted" />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { alignItems: "center", flexDirection: "row", gap: space.sm, paddingLeft: 48 + space.md },
  chip: { borderCurve: "continuous", borderRadius: radius.pill, borderWidth: hairline, minHeight: 36, justifyContent: "center", paddingHorizontal: space.md },
  content: { paddingBottom: space.xxxl },
  header: { gap: space.md, paddingBottom: space.lg, paddingHorizontal: gutter, paddingTop: space.xs },
  name: { flexShrink: 1 },
  nameLine: { alignItems: "center", flexDirection: "row", gap: space.sm },
  row: { borderCurve: "continuous", gap: space.sm, marginHorizontal: gutter, overflow: "hidden", paddingHorizontal: gutter, paddingVertical: space.md },
  tabs: { gap: space.sm, paddingHorizontal: gutter },
  tabsScroll: { marginHorizontal: -gutter },
  text: { flex: 1, gap: 2 },
  top: { alignItems: "center", flexDirection: "row", gap: space.md },
});
