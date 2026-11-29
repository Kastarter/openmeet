import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Icon, icons, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useLargeText, useTheme } from "./theme";
import { gutter, hairline, radius, size, space, tileColors, tileGlyph, type TileTint } from "./tokens";

export interface ListRowProps {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  /** Right side: a value, badge, switch or button. */
  accessory?: ReactNode;
  /** Shows a chevron (the row navigates). */
  chevron?: boolean;
  /** Secondary line under the title. */
  detail?: ReactNode;
  /** Danger-colored title (Sign out, Leave). */
  destructive?: boolean;
  /** Left side: Avatar, RoomIcon or `ListRowIcon`. */
  leading?: ReactNode;
  /** Hides the bottom separator (the last row of a section). */
  last?: boolean;
  /** Lines for `detail` before it truncates. */
  detailLines?: number;
  onLongPress?: () => void;
  onPress?: () => void;
  /** Small text beside the title (a time). */
  meta?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  title: ReactNode;
  /** Bold title (unread). */
  emphasized?: boolean;
  /** Short value on the right in secondary color ("Light", host name). */
  value?: string;
}

/**
 * The one list row: leading visual, title (+ meta), detail line, trailing
 * accessory. The separator starts at the text, not the screen edge, and rows
 * highlight while pressed.
 */
export function ListRow({
  accessibilityHint,
  accessibilityLabel,
  accessory,
  chevron,
  destructive,
  detail,
  detailLines = 1,
  emphasized,
  last,
  leading,
  meta,
  onLongPress,
  onPress,
  style,
  testID,
  title,
  value,
}: ListRowProps) {
  const { colors } = useTheme();
  // At accessibility sizes the meta and value move under the title (iOS does
  // the same) so names and settings never truncate to a few letters.
  const stacked = useLargeText();
  const valueText = value ? (
    <Text numberOfLines={stacked ? 2 : 1} style={stacked ? null : styles.value} tone="secondary" variant="body">
      {value}
    </Text>
  ) : null;
  const content = (
    <>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={[styles.body, !last && { borderBottomColor: colors.separator, borderBottomWidth: hairline }]}>
        <View style={styles.text}>
          <View style={stacked ? styles.titleStack : styles.titleRow}>
            {typeof title === "string" ? (
              <Text numberOfLines={stacked ? 3 : 1} style={stacked ? null : styles.flex} tone={destructive ? "danger" : "primary"} variant={emphasized ? "headline" : "bodyStrong"}>
                {title}
              </Text>
            ) : (
              <View style={stacked ? null : styles.flex}>{title}</View>
            )}
            {typeof meta === "string" ? (
              <Text tabular tone="tertiary" variant="footnote">
                {meta}
              </Text>
            ) : (
              meta
            )}
          </View>
          {typeof detail === "string" ? (
            <Text numberOfLines={stacked ? Math.max(detailLines, 3) : detailLines} tone={emphasized ? "primary" : "secondary"} variant="subhead">
              {detail}
            </Text>
          ) : (
            detail
          )}
          {stacked ? valueText : null}
        </View>
        {stacked ? null : valueText}
        {accessory}
        {chevron ? <Icon color={colors.textTertiary} name={icons.chevronRight} size={13} weight="semibold" /> : null}
      </View>
    </>
  );
  if (!onPress && !onLongPress) {
    return (
      <View accessibilityLabel={accessibilityLabel} style={[styles.row, style]} testID={testID}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      delayLongPress={350}
      feedback="highlight"
      onLongPress={onLongPress}
      onPress={onPress}
      style={[styles.row, style]}
      testID={testID}
    >
      {content}
    </Pressable>
  );
}

/** Rounded colored tile with a white symbol, for settings rows. Defaults to the brand red. */
export function ListRowIcon({ icon, tint }: { icon: IconName; tint?: TileTint }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.rowIcon, { backgroundColor: tint ? tileColors[tint] : colors.accent }]}>
      <Icon color={tileGlyph} name={icon} size={15} weight="semibold" />
    </View>
  );
}

/** Uppercase label above a group of rows. */
export function SectionHeader({ action, title }: { action?: ReactNode; title: string }) {
  return (
    <View accessibilityRole="header" style={styles.sectionHeader}>
      <Text style={styles.flex} tone="secondary" uppercase variant="overline">
        {title}
      </Text>
      {action}
    </View>
  );
}

/**
 * Inset grouped section (Settings style): an optional header, a rounded card of
 * rows, an optional footer. The last row's separator is removed for you.
 */
export function ListSection({ children, footer, style, title }: { children: ReactNode; footer?: string; style?: StyleProp<ViewStyle>; title?: string }) {
  const { colors } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement) as ReactElement<{ last?: boolean }>[];
  return (
    <View style={[styles.section, style]}>
      {title ? <SectionHeader title={title} /> : null}
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        {rows.map((row, index) => (index === rows.length - 1 ? cloneElement(row, { last: true }) : row))}
      </View>
      {footer ? (
        <Text style={styles.footer} tone="tertiary" variant="footnote">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    alignItems: "center",
    alignSelf: "stretch",
    flex: 1,
    flexDirection: "row",
    gap: space.sm,
    minHeight: size.rowMin,
    paddingRight: gutter,
    paddingVertical: space.md - 1,
  },
  card: { borderCurve: "continuous", borderRadius: radius.lg, overflow: "hidden" },
  flex: { flex: 1 },
  footer: { marginTop: space.sm, paddingHorizontal: gutter },
  leading: { alignSelf: "center" },
  row: { alignItems: "center", flexDirection: "row", gap: space.md, paddingLeft: gutter },
  rowIcon: { alignItems: "center", borderCurve: "continuous", borderRadius: 7, height: 28, justifyContent: "center", width: 28 },
  section: { marginTop: space.xxl },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: space.sm,
    paddingBottom: space.sm,
    paddingHorizontal: gutter,
    paddingTop: space.xs,
  },
  text: { flex: 1, gap: 2 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: space.sm },
  titleStack: { alignItems: "flex-start", gap: 2 },
  value: { flexShrink: 1, maxWidth: "55%" },
});
