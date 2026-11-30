import { useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { Icon, icons, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Text } from "./text";
import { useTheme } from "./theme";
import { interFamilies, radius, size, space, type as typeScale } from "./tokens";

export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  /** Error text under the field; also turns the border red and is announced. */
  error?: string | null;
  /** Help text under the field (hidden while an error shows). */
  hint?: string;
  icon?: IconName;
  /** Visible label above the field. Placeholders are examples, never labels. */
  label?: string;
  /** Right side inside the field (a "Show" toggle, a clear button). */
  ref?: Ref<ComponentRef<typeof TextInput>>;
  trailing?: ReactNode;
}

/**
 * Labelled single- or multi-line input. Text is 16 pt or more, focus is a
 * neutral ring (brand red is reserved for errors' neighbour, the accent), and
 * errors pair a red border with an icon and text.
 */
export function TextField({ error, hint, icon, label, onBlur, onFocus, ref, trailing, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.borderStrong : "transparent";
  return (
    <View style={styles.wrap}>
      {label ? (
        <Text nativeID={rest.nativeID ? `${rest.nativeID}-label` : undefined} tone="secondary" variant="footnoteStrong">
          {label}
        </Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: focused ? colors.inputBackgroundFocused : colors.inputBackground,
            borderColor,
            minHeight: rest.multiline ? size.field + 24 : size.field,
          },
        ]}
      >
        {icon ? <Icon color={colors.textTertiary} name={icon} size={17} /> : null}
        <TextInput
          accessibilityLabel={label ?? rest.accessibilityLabel ?? rest.placeholder}
          maxFontSizeMultiplier={typeScale.body.maxScale}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          placeholderTextColor={colors.placeholder}
          ref={ref}
          selectionColor={colors.accent}
          style={[styles.input, { color: colors.text }, rest.multiline && styles.multiline]}
          {...rest}
        />
        {trailing}
      </View>
      {error ? (
        <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.message}>
          <Icon color={colors.danger} name={icons.alert} size={13} />
          <Text style={styles.flex} tone="danger" variant="footnote">
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text tone="tertiary" variant="footnote">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export interface SearchFieldProps extends Omit<TextInputProps, "style" | "onChangeText" | "value"> {
  onChangeText: (text: string) => void;
  value: string;
}

/** In-content search box with a clear button. Native header search (`headerSearchBarOptions`) is preferred on list screens. */
export function SearchField({ onBlur, onChangeText, onFocus, placeholder = "Search", value, ...rest }: SearchFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  // Web look: card fill, 1px border, 8px radius, so it reads on grouped and plain backgrounds alike.
  return (
    <View style={[styles.search, { backgroundColor: colors.surface, borderColor: focused ? colors.borderStrong : colors.border }]}>
      <Icon color={colors.textTertiary} name={icons.search} size={15} weight="medium" />
      <TextInput
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="never"
        enterKeyHint="search"
        maxFontSizeMultiplier={1.6}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        onChangeText={onChangeText}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        returnKeyType="search"
        selectionColor={colors.accent}
        style={[styles.searchInput, { color: colors.text }]}
        value={value}
        {...rest}
      />
      {value ? (
        <Pressable accessibilityLabel="Clear search" feedback="opacity" hitSlop={10} onPress={() => onChangeText("")}>
          <View style={[styles.clear, { backgroundColor: colors.textTertiary }]}>
            <Icon color={colors.background} name={icons.close} size={8} weight="bold" />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  clear: { alignItems: "center", borderRadius: 8, height: 16, justifyContent: "center", width: 16 },
  field: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.sm,
    borderWidth: 1.5,
    flexDirection: "row",
    gap: space.sm,
    paddingHorizontal: space.md + 2,
  },
  flex: { flex: 1 },
  input: { fontFamily: interFamilies.regular, flex: 1, fontSize: 17, minHeight: size.field - 4, paddingVertical: space.sm },
  message: { alignItems: "center", flexDirection: "row", gap: space.xs + 2 },
  multiline: { paddingTop: space.md, textAlignVertical: "top" },
  search: {
    alignItems: "center",
    borderCurve: "continuous",
    borderRadius: radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: space.sm - 2,
    height: 38,
    paddingHorizontal: space.sm + 2,
  },
  searchInput: { fontFamily: interFamilies.regular, flex: 1, fontSize: 16, paddingVertical: 0 },
  wrap: { gap: space.xs + 2 },
});
