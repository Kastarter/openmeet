import { ScrollView, StyleSheet, View } from "react-native";
import { REACTIONS } from "@/lib/call/protocol";
import { gutter, Icon, ListRow, ListSection, Pressable, radius, space, Text, useTheme, type IconName } from "@/ui";

export interface MoreAction {
  destructive?: boolean;
  detail?: string;
  icon: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
  testID?: string;
}

/** Reactions, raise hand, captions, view and host options, in one sheet (the web dock's More menu). */
export function MorePanel({
  actions,
  allowReactions,
  hostActions,
  onReact,
}: {
  actions: MoreAction[];
  allowReactions: boolean;
  hostActions: MoreAction[];
  onReact: (emoji: string) => void;
}) {
  const { colors } = useTheme();
  return (
      <ScrollView testID="call-more-panel" contentContainerStyle={styles.content} style={styles.scroll}>
        {allowReactions ? (
          <View style={styles.reactions}>
            {REACTIONS.map((emoji) => (
              <Pressable
                accessibilityLabel={`React ${emoji}`}
                feedback="scale"
                haptic="selection"
                key={emoji}
                onPress={() => onReact(emoji)}
                style={[styles.reaction, { backgroundColor: colors.surfaceRaised }]}
                testID={`react-${emoji}`}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <ListSection>
          {actions.map((action) => (
            <Row action={action} key={action.label} />
          ))}
        </ListSection>
        {hostActions.length ? (
          <ListSection title="Host">
            {hostActions.map((action) => (
              <Row action={action} key={action.label} />
            ))}
          </ListSection>
        ) : null}
      </ScrollView>
  );
}

function Row({ action }: { action: MoreAction }) {
  const { colors } = useTheme();
  return (
    <ListRow
      accessory={action.selected ? <Icon color={colors.accent} name={{ android: "check", ios: "checkmark" }} size={15} weight="semibold" /> : undefined}
      destructive={action.destructive}
      detail={action.detail}
      leading={<Icon color={action.destructive ? colors.danger : colors.text} name={action.icon} size={19} />}
      onPress={action.onPress}
      testID={action.testID}
      title={action.label}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: space.lg, paddingBottom: space.md, paddingHorizontal: space.md, paddingTop: space.sm },
  emoji: { fontSize: 26, lineHeight: 32 },
  reaction: { alignItems: "center", borderCurve: "continuous", borderRadius: radius.md, flex: 1, height: 52, justifyContent: "center" },
  reactions: { flexDirection: "row", gap: space.sm, paddingHorizontal: gutter / 4 },
  scroll: { flexGrow: 0 },
});
