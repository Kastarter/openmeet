import { Pressable } from "./pressable";
import { Text } from "./text";
import { CHROME_MAX_SCALE } from "./tokens";

export interface HeaderTextButtonProps {
  /** Defaults to `label`; set it when the visible word needs context ("Mark all as read"). */
  accessibilityLabel?: string;
  disabled?: boolean;
  label: string;
  onPress: () => void;
  /** Bold for the confirming action (Save, Done); regular for Cancel. */
  strong?: boolean;
  testID?: string;
}

/**
 * Text action in a navigation bar (Cancel, Save, Today, Mark all read). Its
 * text is capped like iOS bar buttons so it never pushes the title away at
 * the largest text sizes, and its hit area is at least 44 pt tall.
 */
export function HeaderTextButton({ accessibilityLabel, disabled, label, onPress, strong, testID }: HeaderTextButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      feedback="opacity"
      hitSlop={{ bottom: 12, left: 10, right: 10, top: 12 }}
      onPress={onPress}
      testID={testID}
    >
      <Text maxFontSizeMultiplier={CHROME_MAX_SCALE} numberOfLines={1} tone={disabled ? "disabled" : "accent"} variant={strong ? "bodyStrong" : "body"}>
        {label}
      </Text>
    </Pressable>
  );
}
