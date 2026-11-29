import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { describeError } from "@/lib/api";
import { usePreferencesQuery, useUpdatePreferences } from "@/lib/queries/profile";
import { availableTimeZones, deviceTimeZone, searchTimeZones, timeZoneCity, timeZoneOffset } from "@/lib/time-zones";
import { EmptyState, ErrorState, gutter, haptics, Icon, icons, ListRow, ListSkeleton, SearchField, space, Text, useTheme, useToast } from "@/ui";

export default function TimeZoneScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const preferences = usePreferencesQuery();
  const update = useUpdatePreferences();
  const [query, setQuery] = useState("");
  const zones = useMemo(availableTimeZones, []);
  const device = useMemo(deviceTimeZone, []);
  const results = useMemo(() => searchTimeZones(zones, query), [query, zones]);
  const current = preferences.data?.timeZone ?? null;

  function choose(zone: string) {
    haptics.selection();
    update.mutate(
      { timeZone: zone },
      {
        onError: (error) => toast.show({ message: describeError(error), title: "Couldn't change your time zone", tone: "error" }),
        onSuccess: () => router.back(),
      },
    );
  }

  if (preferences.isPending) return <ListSkeleton avatar={0} rows={10} />;
  if (preferences.isError && !preferences.data) {
    return <ErrorState message={describeError(preferences.error)} onRetry={() => void preferences.refetch()} retrying={preferences.isFetching} title="Couldn't load your time zone" />;
  }

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      data={results}
      initialNumToRender={24}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      keyExtractor={(zone) => zone}
      ListEmptyComponent={<EmptyState action={{ label: "Clear search", onPress: () => setQuery("") }} icon={icons.search} message="Try a city, such as Riyadh or London." title="No matching time zone" />}
      ListHeaderComponent={
        <View style={styles.header}>
          <SearchField onChangeText={setQuery} placeholder="Search cities" testID="time-zone-search" value={query} />
          <Text tone="secondary" variant="footnote">
            Meeting times, reminders and OpenMeet AI answers use this time zone.
          </Text>
          {device && device !== current && !query ? (
            <ListRow
              accessibilityHint="Sets your time zone to this phone's"
              chevron
              leading={<Icon color={colors.accentText} name={{ android: "my_location", ios: "location.fill" }} size={18} />}
              onPress={() => choose(device)}
              style={[styles.deviceRow, { backgroundColor: colors.surfaceRaised }]}
              testID="use-device-time-zone"
              title={`Use this phone's: ${timeZoneCity(device)}`}
              value={timeZoneOffset(device)}
            />
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <ListRow
          accessibilityLabel={`${timeZoneCity(item)}, ${item}${item === current ? ", selected" : ""}`}
          accessory={item === current ? <Icon color={colors.accent} name={icons.check} size={16} weight="semibold" /> : undefined}
          detail={item}
          onPress={() => choose(item)}
          title={timeZoneCity(item)}
          value={timeZoneOffset(item)}
        />
      )}
      style={{ backgroundColor: colors.background }}
      testID="time-zone-list"
    />
  );
}

const styles = StyleSheet.create({
  deviceRow: { borderRadius: 12, marginTop: space.xs, overflow: "hidden" },
  header: { gap: space.sm, paddingBottom: space.sm, paddingHorizontal: gutter, paddingTop: space.sm },
});
