import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ActionSheetIOS, Platform, StyleSheet, View } from "react-native";
import { haptics } from "./haptics";
import { Icon, type IconName } from "./icon";
import { Pressable } from "./pressable";
import { Sheet } from "./sheet";
import { Text } from "./text";
import { useTheme } from "./theme";
import { gutter, hairline, space } from "./tokens";

export interface MenuAction {
  destructive?: boolean;
  disabled?: boolean;
  icon?: IconName;
  label: string;
  onPress: () => void;
}

export interface MenuConfig {
  actions: MenuAction[];
  /** Short context line ("Message from Maya"). */
  message?: string;
  title?: string;
}

interface MenuContextValue {
  open: (config: MenuConfig) => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

/**
 * Action menus (long-press on a message, the "…" button). iOS shows the
 * native action sheet; Android shows a bottom `Sheet` with the same actions.
 * Cancel is added for you.
 */
export function MenuProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<MenuConfig | null>(null);

  const open = useCallback((next: MenuConfig) => {
    const actions = next.actions.filter((action) => !action.disabled);
    if (actions.length === 0) return;
    haptics.impact();
    if (Platform.OS === "ios") {
      const destructive = actions.flatMap((action, index) => (action.destructive ? [index] : []));
      ActionSheetIOS.showActionSheetWithOptions(
        {
          cancelButtonIndex: actions.length,
          destructiveButtonIndex: destructive,
          message: next.message,
          options: [...actions.map((action) => action.label), "Cancel"],
          title: next.title,
        },
        (index) => actions[index]?.onPress(),
      );
      return;
    }
    setConfig({ ...next, actions });
  }, []);

  const value = useMemo(() => ({ open }), [open]);
  return (
    <MenuContext.Provider value={value}>
      {children}
      <MenuSheet config={config} onClose={() => setConfig(null)} />
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const value = useContext(MenuContext);
  if (!value) throw new Error("useMenu must be used inside MenuProvider");
  return value;
}

function MenuSheet({ config, onClose }: { config: MenuConfig | null; onClose: () => void }) {
  const { colors } = useTheme();
  return (
    <Sheet onClose={onClose} testID="menu-sheet" title={config?.title} visible={Boolean(config)}>
      {config?.message ? (
        <Text style={styles.message} tone="secondary" variant="footnote">
          {config.message}
        </Text>
      ) : null}
      <View>
        {(config?.actions ?? []).map((action, index) => (
          <Pressable
            accessibilityLabel={action.label}
            feedback="highlight"
            key={`${action.label}-${index}`}
            onPress={() => {
              onClose();
              action.onPress();
            }}
            style={[styles.row, index > 0 && { borderTopColor: colors.separator, borderTopWidth: hairline }]}
          >
            {action.icon ? <Icon color={action.destructive ? colors.danger : colors.text} name={action.icon} size={18} /> : null}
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
  message: { paddingBottom: space.sm, paddingHorizontal: gutter, textAlign: "center" },
  row: { alignItems: "center", flexDirection: "row", gap: space.md, minHeight: 52, paddingHorizontal: gutter + space.xs },
});
