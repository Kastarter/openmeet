import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import licenses from "@/lib/licenses.json";
import { useSession } from "@/lib/session";
import { Button, gutter, Icon, ListRow, ListRowIcon, ListSection, radius, SearchField, space, Text, useTheme } from "@/ui";

/** Where this app's source is published (AGPL section 13 offer). Override with `extra.sourceUrl` in app.json. */
const SOURCE_URL =
  (Constants.expoConfig?.extra as { sourceUrl?: unknown } | undefined)?.sourceUrl && typeof (Constants.expoConfig?.extra as { sourceUrl?: unknown }).sourceUrl === "string"
    ? String((Constants.expoConfig?.extra as { sourceUrl: string }).sourceUrl)
    : "https://github.com/Kastarter/openmeet";
const LICENSE_URL = "https://www.gnu.org/licenses/agpl-3.0.html";

export default function AboutScreen() {
  const { colors } = useTheme();
  const { serverUrl } = useSession();
  const [query, setQuery] = useState("");
  const version = Constants.expoConfig?.version ?? "";
  const filtered = licenses.filter((entry) => entry.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: colors.groupedBackground }} testID="about-screen">
      <View style={styles.hero}>
        <View style={[styles.logo, { backgroundColor: colors.accent }]}>
          <Icon color={colors.onAccent} name={{ android: "videocam", ios: "video.fill" }} size={28} />
        </View>
        <Text accessibilityRole="header" variant="title2">
          OpenMeet
        </Text>
        <Text tabular tone="secondary" variant="subhead">
          Version {version}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text variant="headline">Free software</Text>
        <Text tone="secondary" variant="callout">
          OpenMeet is free software: you can redistribute it and modify it under the terms of the GNU Affero General Public License, version 3 only
          (AGPL-3.0-only). It comes with no warranty. You are entitled to the complete source code of this app and of the OpenMeet server, including
          any changes made to them.
        </Text>
        <View style={styles.buttons}>
          <Button icon={{ android: "code", ios: "chevron.left.forwardslash.chevron.right" }} label="Get the source code" onPress={() => void WebBrowser.openBrowserAsync(SOURCE_URL)} size="medium" testID="source-code" variant="secondary" />
          <Button label="Read the license" onPress={() => void WebBrowser.openBrowserAsync(LICENSE_URL)} size="medium" variant="ghost" />
        </View>
        <Text selectable tone="tertiary" variant="footnote">
          {SOURCE_URL}
        </Text>
      </View>

      <ListSection style={styles.section} title="This app">
        <ListRow leading={<ListRowIcon color="#8E8E93" icon={{ android: "info", ios: "info.circle.fill" }} />} title="Version" value={version} />
        <ListRow leading={<ListRowIcon color="#5856D6" icon={{ android: "dns", ios: "server.rack" }} />} title="Server" value={serverUrl ? new URL(serverUrl).host : ""} />
        <ListRow last leading={<ListRowIcon color="#34C759" icon={{ android: "gavel", ios: "checkmark.seal.fill" }} />} title="License" value="AGPL-3.0-only" />
      </ListSection>

      <ListSection footer="Libraries this app ships with, and their licenses. Each one's full license text is in its source repository." style={styles.section} title="Open source licenses">
        <View style={styles.search}>
          <SearchField onChangeText={setQuery} placeholder="Search libraries" value={query} />
        </View>
        {filtered.map((entry, index) => (
          <ListRow
            chevron={Boolean(entry.url)}
            detail={entry.license}
            key={entry.name}
            last={index === filtered.length - 1}
            meta={entry.version}
            onPress={entry.url ? () => void WebBrowser.openBrowserAsync(entry.url as string) : undefined}
            title={entry.name}
          />
        ))}
      </ListSection>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  card: { borderCurve: "continuous", borderRadius: radius.lg, gap: space.md, marginTop: space.xl, padding: gutter },
  content: { padding: gutter, paddingBottom: space.huge },
  hero: { alignItems: "center", gap: space.xs, paddingTop: space.md },
  logo: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.lg, height: 64, justifyContent: "center", marginBottom: space.sm, width: 64 },
  search: { paddingHorizontal: gutter, paddingVertical: space.sm },
  section: { marginTop: space.xxl },
});
