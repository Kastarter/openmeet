import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { Markdown } from "@/components/markdown";
import { describeError } from "@/lib/api";
import { useAuthImage } from "@/lib/auth-image";
import { formatRelative } from "@/lib/format";
import { formatBytes, useSpaceItemQuery, type SpaceSheetView } from "@/lib/queries/spaces";
import { useSession } from "@/lib/session";
import { Button, EmptyState, ErrorState, gutter, hairline, radius, SegmentedControl, Skeleton, SkeletonGroup, space, Text, useTheme } from "@/ui";

function SheetTable({ sheet }: { sheet: SpaceSheetView }) {
  const { colors } = useTheme();
  if (sheet.rows.length === 0) {
    return <EmptyState icon={{ android: "table_chart", ios: "tablecells" }} message="This tab has no values yet." title="Empty sheet" />;
  }
  const columns = Array.from({ length: sheet.cols }, (_, index) => {
    let name = "";
    let value = index;
    do {
      name = String.fromCharCode(65 + (value % 26)) + name;
      value = Math.floor(value / 26) - 1;
    } while (value >= 0);
    return name;
  });
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator style={[styles.sheet, { borderColor: colors.border }]}>
      <View>
        <View style={[styles.sheetRow, { backgroundColor: colors.surfaceRaised }]}>
          <View style={[styles.rowNumber, { borderColor: colors.separator }]} />
          {columns.map((column) => (
            <View key={column} style={[styles.cell, styles.headerCell, { borderColor: colors.separator }]}>
              <Text tone="tertiary" variant="captionStrong">
                {column}
              </Text>
            </View>
          ))}
        </View>
        {sheet.rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.sheetRow}>
            <View style={[styles.rowNumber, { backgroundColor: colors.surfaceRaised, borderColor: colors.separator }]}>
              <Text tabular tone="tertiary" variant="caption">
                {rowIndex + 1}
              </Text>
            </View>
            {row.map((value, column) => (
              <View key={column} style={[styles.cell, { borderColor: colors.separator }]}>
                <Text numberOfLines={2} selectable tabular={/^[-+$€£%\d.,\s]+$/.test(value)} variant="footnote">
                  {value}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default function SpaceItemScreen() {
  const { colors } = useTheme();
  const { serverUrl } = useSession();
  const { width } = useWindowDimensions();
  const { itemId, kind, meetingId, slug, title } = useLocalSearchParams<{ itemId: string; kind?: string; meetingId: string; slug: string; title?: string }>();
  const item = useSpaceItemQuery(meetingId, slug, itemId);
  const [tab, setTab] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const fileImage = useAuthImage(item.data?.kind === "file" && item.data.attachment?.contentType.startsWith("image/") ? item.data.fileUrl : null);
  const webUrl = serverUrl ? `${serverUrl}/m/${encodeURIComponent(slug)}/space?item=${encodeURIComponent(itemId)}` : null;
  const openWeb = () => webUrl && void WebBrowser.openBrowserAsync(webUrl);

  let body;
  if (item.isPending) {
    body = (
      <SkeletonGroup style={styles.content}>
        <Skeleton height={26} width="70%" />
        {kind === "sheet" ? <Skeleton height={220} radius={radius.sm} /> : [92, 100, 84, 96, 60].map((value, index) => <Skeleton height={14} key={index} width={`${value}%`} />)}
      </SkeletonGroup>
    );
  } else if (item.isError && !item.data) {
    body = <ErrorState message={describeError(item.error)} onRetry={() => void item.refetch()} retrying={item.isFetching} title="Couldn't open this card" />;
  } else if (item.data) {
    const data = item.data;
    const meta = (
      <Text tone="tertiary" variant="footnote">
        Updated {formatRelative(data.updatedAt)}
      </Text>
    );
    if (data.kind === "doc") {
      // Most docs open with their own title as a heading; show it once.
      const titled = data.markdown.trimStart().toLowerCase().startsWith(`# ${data.title.trim().toLowerCase()}`);
      body = data.markdown ? (
        <View style={styles.content}>
          {titled ? null : (
            <Text accessibilityRole="header" variant="title1">
              {data.title}
            </Text>
          )}
          {meta}
          <View style={[styles.rule, { backgroundColor: colors.separator }]} />
          <Markdown>{data.markdown}</Markdown>
        </View>
      ) : (
        <EmptyState action={webUrl ? { label: "Write on the web", onPress: openWeb } : undefined} icon={{ android: "description", ios: "doc.text" }} message="Nobody has written in this doc yet." title="Empty doc" />
      );
    } else if (data.kind === "sheet") {
      const selected = data.sheets.find((sheet) => sheet.id === tab) ?? data.sheets[0];
      body = (
        <View style={styles.content}>
          <Text accessibilityRole="header" variant="title2">
            {data.title}
          </Text>
          {meta}
          {data.sheets.length > 1 && data.sheets.length <= 4 ? (
            <SegmentedControl accessibilityLabel="Sheet tab" onChange={setTab} options={data.sheets.map((sheet) => ({ label: sheet.name, value: sheet.id }))} value={selected?.id ?? ""} />
          ) : null}
          {data.sheets.length > 4 ? (
            <ScrollView contentContainerStyle={styles.tabs} horizontal showsHorizontalScrollIndicator={false}>
              {data.sheets.map((sheet) => (
                <Button key={sheet.id} label={sheet.name} onPress={() => setTab(sheet.id)} size="small" variant={sheet.id === selected?.id ? "primary" : "secondary"} />
              ))}
            </ScrollView>
          ) : null}
          {selected ? <SheetTable sheet={selected} /> : <EmptyState icon={{ android: "table_chart", ios: "tablecells" }} message="This sheet has no tabs." title="Empty sheet" />}
          {selected?.truncated ? (
            <Text tone="tertiary" variant="footnote">
              Showing the first 500 rows and 52 columns. Open it on the web for the rest.
            </Text>
          ) : null}
        </View>
      );
    } else {
      const image = data.attachment?.contentType.startsWith("image/");
      body = (
        <View style={styles.content}>
          <Text accessibilityRole="header" variant="title2">
            {data.title}
          </Text>
          <Text tone="secondary" variant="subhead">
            {[data.attachment?.filename, data.attachment ? formatBytes(data.attachment.sizeBytes) : null].filter(Boolean).join(" · ")}
          </Text>
          {image && fileImage.uri ? (
            <Image
              cachePolicy="none"
              accessibilityLabel={data.title}
              contentFit="contain"
              source={{ headers: fileImage.headers, uri: fileImage.uri }}
              style={[styles.image, { backgroundColor: colors.surfaceRaised, height: width - gutter * 2 }]}
            />
          ) : (
            <Text tone="secondary" variant="callout">
              Files open in the web app, with comments and pages.
            </Text>
          )}
          {webUrl ? <Button label="Open on the web" onPress={openWeb} variant="secondary" /> : null}
        </View>
      );
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: item.data?.title ?? title ?? "" }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              setRefreshing(true);
              void item.refetch().finally(() => setRefreshing(false));
            }}
            refreshing={refreshing}
          />
        }
        style={{ backgroundColor: colors.background }}
        testID="space-item"
      >
        {body}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  cell: { borderLeftWidth: hairline, borderTopWidth: hairline, justifyContent: "center", minHeight: 34, paddingHorizontal: space.sm, width: 120 },
  content: { gap: space.md, padding: gutter, paddingBottom: space.huge },
  headerCell: { alignItems: "center", minHeight: 26 },
  image: { borderRadius: radius.md, width: "100%" },
  rowNumber: { alignItems: "center", borderTopWidth: hairline, justifyContent: "center", width: 40 },
  rule: { height: hairline },
  sheet: { borderCurve: "continuous", borderRadius: radius.sm, borderWidth: hairline, flexGrow: 0 },
  sheetRow: { flexDirection: "row" },
  tabs: { gap: space.sm },
});
