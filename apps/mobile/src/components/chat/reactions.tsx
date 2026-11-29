import { memo } from "react";
import { StyleSheet, Text as NativeText, View } from "react-native";
import { mentionLabel } from "@/lib/chat/markdown";
import type { ReactionChip } from "@/lib/chat/message-content";
import { hairline, Icon, Pressable, radius, space, Text, useTheme, useToast } from "@/ui";
import { chatIcons } from "./chat-icons";

export interface ReactionBarProps {
  chips: ReactionChip[];
  onAdd: () => void;
  onToggle: (chip: ReactionChip) => void;
  selfUsername?: string | null;
}

function who(chip: ReactionChip, selfUsername?: string | null) {
  const names = chip.usernames.map((username) => (username === selfUsername ? "You" : mentionLabel(username)));
  if (chip.mine && !names.includes("You")) names.unshift("You");
  return names.length > 3 ? `${names.slice(0, 3).join(", ")} and ${names.length - 3} more` : names.join(", ");
}

/** Reaction chips under a message: tap toggles yours, long press says who reacted, "+" adds one. */
export const ReactionBar = memo(function ReactionBar({ chips, onAdd, onToggle, selfUsername }: ReactionBarProps) {
  const { colors } = useTheme();
  const toast = useToast();
  if (chips.length === 0) return null;
  return (
    <View style={styles.bar}>
      {chips.map((chip) => (
        <Pressable
          accessibilityHint={chip.mine ? "Removes your reaction" : "Adds your reaction"}
          accessibilityLabel={`${chip.name.replace(/_/g, " ")}, ${chip.count}${chip.mine ? ", including you" : ""}`}
          accessibilityState={{ selected: chip.mine }}
          feedback="scale"
          haptic="selection"
          key={chip.key}
          onLongPress={() => toast.show({ message: who(chip, selfUsername) || undefined, title: `${chip.emoji} ${chip.count === 1 ? "1 reaction" : `${chip.count} reactions`}` })}
          onPress={() => onToggle(chip)}
          style={[
            styles.chip,
            chip.mine
              ? { backgroundColor: colors.accentSoft, borderColor: colors.accent }
              : { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
          testID={`reaction-${chip.name}`}
        >
          <NativeText allowFontScaling={false} style={styles.emoji}>
            {chip.emoji}
          </NativeText>
          <Text color={chip.mine ? colors.accentText : undefined} tabular tone="secondary" variant="footnoteStrong">
            {chip.count}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityLabel="Add reaction"
        feedback="scale"
        onPress={onAdd}
        style={[styles.chip, styles.add, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}
        testID="reaction-add"
      >
        <Icon color={colors.textSecondary} name={chatIcons.emoji} size={15} />
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  add: { paddingHorizontal: space.sm + 1 },
  bar: { flexDirection: "row", flexWrap: "wrap", gap: space.xs + 2, paddingTop: space.xxs },
  chip: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.pill,
    borderWidth: hairline * 2,
    flexDirection: "row",
    gap: space.xs,
    minHeight: 28,
    paddingHorizontal: space.sm + 2,
  },
  emoji: { fontSize: 15, lineHeight: 19 },
});
