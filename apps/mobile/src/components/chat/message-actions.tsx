import { StyleSheet, Text as NativeText, View } from "react-native";
import { QUICK_REACTIONS } from "@/lib/chat/message-content";
import { gutter, hairline, Icon, type IconName, Pressable, radius, Sheet, space, Text, useTheme } from "@/ui";
import { chatIcons } from "./chat-icons";

export interface MessageAction {
  destructive?: boolean;
  icon: IconName;
  label: string;
  onPress: () => void;
  testID?: string;
}

interface Props {
  actions: MessageAction[];
  /** Shortnames I already reacted with (shown selected). */
  mine: string[];
  onClose: () => void;
  onMoreReactions?: () => void;
  onReact?: (shortname: string) => void;
  preview: { author: string; text: string; time: string } | null;
  visible: boolean;
}

/**
 * The long-press menu for a message (Slack style): a preview of the message,
 * one-tap reactions, then actions. Closing runs before the action so a
 * follow-up sheet or alert never fights this one.
 */
export function MessageActionsSheet({ actions, mine, onClose, onMoreReactions, onReact, preview, visible }: Props) {
  const { colors } = useTheme();
  const run = (action: () => void) => {
    onClose();
    // iOS can't present an alert or another sheet while this modal is still
    // closing (its slide-out takes motion.duration.base), so wait it out.
    setTimeout(action, 420);
  };
  return (
    <Sheet onClose={onClose} testID="message-actions" visible={visible}>
      {preview ? (
        <View style={styles.preview}>
          <Text numberOfLines={1} tone="secondary" variant="footnoteStrong">
            {preview.author} · {preview.time}
          </Text>
          {preview.text ? (
            <Text numberOfLines={2} tone="secondary" variant="footnote">
              {preview.text}
            </Text>
          ) : null}
        </View>
      ) : null}
      {onReact ? (
        <View style={styles.reactions}>
          {QUICK_REACTIONS.map((reaction) => {
            const selected = mine.includes(reaction.name);
            return (
              <Pressable
                accessibilityLabel={`React with ${reaction.name}`}
                accessibilityState={{ selected }}
                feedback="scale"
                haptic="selection"
                key={reaction.name}
                onPress={() => {
                  onClose();
                  onReact(reaction.name);
                }}
                style={[styles.reaction, { backgroundColor: selected ? colors.accentSoft : colors.surfaceRaised, borderColor: selected ? colors.accent : "transparent" }]}
                testID={`quick-react-${reaction.name}`}
              >
                <NativeText allowFontScaling={false} style={styles.reactionEmoji}>
                  {reaction.emoji}
                </NativeText>
              </Pressable>
            );
          })}
          {onMoreReactions ? (
            <Pressable
              accessibilityLabel="More reactions"
              feedback="scale"
              onPress={() => run(onMoreReactions)}
              style={[styles.reaction, { backgroundColor: colors.surfaceRaised, borderColor: "transparent" }]}
              testID="quick-react-more"
            >
              <Icon color={colors.textSecondary} name={chatIcons.emoji} size={20} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.actions, { backgroundColor: colors.surfaceRaised }]}>
        {actions.map((action, index) => (
          <Pressable
            accessibilityLabel={action.label}
            feedback="highlight"
            key={action.label}
            onPress={() => run(action.onPress)}
            style={[styles.row, index > 0 && { borderTopColor: colors.separator, borderTopWidth: hairline }]}
            testID={action.testID}
          >
            <Icon color={action.destructive ? colors.danger : colors.text} name={action.icon} size={18} />
            <Text tone={action.destructive ? "danger" : "primary"} variant="body">
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  actions: { borderCurve: "continuous", borderRadius: radius.lg, marginHorizontal: gutter, overflow: "hidden" },
  preview: { gap: 2, paddingBottom: space.md, paddingHorizontal: gutter + space.xs, paddingTop: space.xs },
  reaction: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.pill,
    borderWidth: 1.5,
    height: 46,
    justifyContent: "center",
    width: 46,
  },
  reactionEmoji: { fontSize: 24, lineHeight: 30 },
  reactions: { flexDirection: "row", justifyContent: "space-between", paddingBottom: space.lg, paddingHorizontal: gutter },
  row: { alignItems: "center", flexDirection: "row", gap: space.md, minHeight: 50, paddingHorizontal: gutter },
});
