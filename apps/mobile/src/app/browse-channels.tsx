import { useQueryClient } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { memo, useCallback, useState } from "react";
import { FlatList, RefreshControl } from "react-native";
import { chatIcons } from "@/components/chat/chat-icons";
import { describeError, type PublicChannel } from "@/lib/api";
import { openCreatedRoom, useJoinChannel, usePublicChannels } from "@/lib/queries/chat";
import { queryKeys } from "@/lib/query/keys";
import { Button, EmptyState, ErrorState, ListRow, ListRowIcon, ListSkeleton, Text, useTheme, useToast } from "@/ui";

/** Public channels you're not in yet, with Join. */
export default function BrowseChannelsScreen() {
  const { colors } = useTheme();
  const [query, setQuery] = useState("");
  const channels = usePublicChannels(query);
  const [refreshing, setRefreshing] = useState(false);
  const list = channels.data ?? [];

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await channels.refetch().finally(() => setRefreshing(false));
  }, [channels]);

  let empty;
  if (channels.isPending) empty = <ListSkeleton rows={8} square />;
  else if (channels.isError && !channels.data)
    empty = <ErrorState message={describeError(channels.error)} onRetry={() => void channels.refetch()} retrying={channels.isFetching} title="Couldn't load channels" />;
  else
    empty = (
      <EmptyState
        action={query ? undefined : { label: "Create a channel", onPress: () => router.push("/new-channel") }}
        icon={chatIcons.hash}
        message={query ? `No channel you haven't joined matches “${query}”.` : "You're in every public channel. Start a new one for a project or team."}
        title={query ? "No matches" : "You're in them all"}
      />
    );

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerSearchBarOptions: {
            hideWhenScrolling: false,
            onChangeText: (event) => setQuery(event.nativeEvent.text),
            placeholder: "Search channels",
            tintColor: colors.accent,
          },
          title: "Browse channels",
        }}
      />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={list}
        keyboardDismissMode="on-drag"
        keyExtractor={(channel) => channel.id}
        ListEmptyComponent={empty}
        refreshControl={<RefreshControl onRefresh={refresh} refreshing={refreshing} />}
        renderItem={({ index, item }) => <ChannelRow channel={item} last={index === list.length - 1} />}
        style={{ backgroundColor: colors.background }}
        testID="channel-list"
      />
    </>
  );
}

const ChannelRow = memo(function ChannelRow({ channel, last }: { channel: PublicChannel; last: boolean }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const join = useJoinChannel();
  const name = channel.displayName || channel.name;
  const run = () =>
    join.mutate(channel.id, {
      onError: (error) => toast.show({ message: describeError(error), title: `Couldn't join #${name}`, tone: "error" }),
      onSuccess: (room) => {
        void queryClient.invalidateQueries({ queryKey: queryKeys.chat.all });
        openCreatedRoom(queryClient, room, { replace: true });
      },
    });
  return (
    <ListRow
      accessibilityLabel={`#${name}, ${channel.memberCount} ${channel.memberCount === 1 ? "member" : "members"}`}
      accessory={<Button label="Join" loading={join.isPending} onPress={run} size="small" testID={`join-${channel.name}`} variant="secondary" />}
      detail={`${channel.memberCount} ${channel.memberCount === 1 ? "member" : "members"}`}
      last={last}
      leading={<ListRowIcon icon={chatIcons.hash} />}
      title={
        <Text numberOfLines={1} variant="bodyStrong">
          # {name}
        </Text>
      }
    />
  );
});
