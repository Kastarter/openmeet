import { router, Stack } from "expo-router";
import { memo, useEffect, useState } from "react";
import { FlatList, StyleSheet } from "react-native";
import { RoomIcon } from "@/components/room-icon";
import { describeError, type Room, type SearchResult } from "@/lib/api";
import { plainText } from "@/lib/chat/markdown";
import { formatListTimestamp, roomTitle } from "@/lib/format";
import { useMessageSearch } from "@/lib/queries/chat";
import { EmptyState, ErrorState, icons, ListRow, ListSkeleton, space, Text, useTheme } from "@/ui";

/** Message search across every conversation (`GET /api/messaging/search`). */
export default function ChatSearchScreen() {
  const { colors } = useTheme();
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input]);
  const search = useMessageSearch(query);
  const results = search.data ?? [];
  const tooShort = query.length < 2;

  let empty;
  if (tooShort) {
    empty = <EmptyState icon={icons.search} message="Find messages by the words in them, in every conversation you're part of." title="Search messages" />;
  } else if (search.isPending) {
    empty = <ListSkeleton rows={6} />;
  } else if (search.isError) {
    empty = <ErrorState message={describeError(search.error)} onRetry={() => void search.refetch()} retrying={search.isFetching} title="Search didn't work" />;
  } else {
    empty = <EmptyState icon={icons.search} message={`No messages contain “${query}”. Try fewer or different words.`} title="No results" />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          headerSearchBarOptions: {
            autoFocus: true,
            hideWhenScrolling: false,
            onChangeText: (event) => setInput(event.nativeEvent.text),
            placeholder: "Search messages",
            tintColor: colors.accent,
          },
          title: "Search",
        }}
      />
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={tooShort ? [] : results}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => `${item.room.id}-${item.message.id}`}
        ListEmptyComponent={empty}
        ListHeaderComponent={
          !tooShort && results.length > 0 ? (
            <Text style={styles.count} tone="secondary" variant="footnote">
              {results.length === 1 ? "1 message" : `${results.length} messages`}
            </Text>
          ) : undefined
        }
        renderItem={({ index, item }) => <ResultRow last={index === results.length - 1} query={query} result={item} />}
        style={{ backgroundColor: colors.background }}
        testID="search-results"
      />
    </>
  );
}

function highlight(text: string, query: string) {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const lower = text.toLocaleLowerCase();
  const first = words.map((word) => lower.indexOf(word)).filter((index) => index >= 0).sort((a, b) => a - b)[0] ?? 0;
  // Start the snippet near the first match so it is visible on one or two lines.
  const start = first > 40 ? text.lastIndexOf(" ", first - 20) + 1 : 0;
  const snippet = `${start > 0 ? "…" : ""}${text.slice(start)}`;
  const pattern = new RegExp(`(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return snippet.split(pattern).map((part, index) => ({ match: index % 2 === 1, part }));
}

const ResultRow = memo(function ResultRow({ last, query, result }: { last: boolean; query: string; result: SearchResult }) {
  const { colors } = useTheme();
  const text = plainText(result.message.text) || "Attachment";
  const title = roomTitle({ displayName: result.room.displayName, kind: result.room.kind, name: result.room.displayName });
  const open = () =>
    router.push({
      params: { kind: result.room.kind, messageId: result.message.id, roomId: result.room.id, title },
      pathname: "/room/[roomId]",
    });
  return (
    <ListRow
      accessibilityLabel={`${result.message.sender.name} in ${title}: ${text}`}
      detail={
        <Text numberOfLines={2} tone="secondary" variant="subhead">
          <Text tone="primary" variant="subheadStrong">
            {result.message.sender.name}:{" "}
          </Text>
          {highlight(text, query).map((piece, index) =>
            piece.match ? (
              <Text color={colors.accentText} key={index} variant="subheadStrong">
                {piece.part}
              </Text>
            ) : (
              piece.part
            ),
          )}
        </Text>
      }
      detailLines={2}
      last={last}
      leading={<RoomIcon room={{ ...result.room, name: result.room.displayName, peerUserIds: [], presence: null } as unknown as Room} size={40} />}
      meta={
        <Text tabular tone="tertiary" variant="footnote">
          {formatListTimestamp(result.message.sentAt)}
        </Text>
      }
      onPress={open}
      testID={`search-result-${result.message.id}`}
      title={
        <Text numberOfLines={1} variant="bodyStrong">
          {result.room.kind === "channel" ? `# ${title}` : title}
        </Text>
      }
    />
  );
});

const styles = StyleSheet.create({
  count: { paddingBottom: space.xs, paddingHorizontal: space.lg, paddingTop: space.sm },
});
