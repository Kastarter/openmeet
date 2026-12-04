import { useContext, useEffect, useRef, useState } from "react";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";

/**
 * Calls `reset` whenever this screen's tab is pressed in the tab bar, both when switching to the
 * tab and when re-pressing the focused tab. Call it from the index screen of a tab's nested Stack:
 * the parent navigation object belongs to the tab route, so it only receives presses of this tab.
 * NativeTabs emits `tabPress` for user selections only, so deep links and `router.navigate` don't
 * trigger it. Reads the context directly so screens rendered outside a navigator (tests) no-op.
 */
export function useResetOnTabPress(reset: () => void): void {
  const navigation = useContext(NavigationContext);
  const resetRef = useRef(reset);
  resetRef.current = reset;

  useEffect(() => {
    const tab = navigation?.getParent();
    if (!navigation || !tab) return;
    // When switching tabs, tabPress arrives before this screen is focused; apply the reset on the
    // focus that follows so it lands after the tab switch has settled.
    let pending = false;
    const offPress = tab.addListener("tabPress" as never, () => {
      if (navigation.isFocused()) resetRef.current();
      else pending = true;
    });
    const offFocus = navigation.addListener("focus" as never, () => {
      if (!pending) return;
      pending = false;
      resetRef.current();
    });
    return () => {
      offPress();
      offFocus();
    };
  }, [navigation]);
}

/**
 * The section a tab shows. Tapping the tab in the tab bar always returns it to `fallback`, and
 * the pills switch it. A link with `?view=<section>` (for example `/activity?view=updates`) opens
 * that section whenever the param's value changes. The selection is screen state, not a route
 * param: resetting the `view` param on tab press was overwritten with the old value right after
 * the tab switch (seen in the simulator), so the param is only read, never written.
 */
export function useTabSection<T extends string>(sections: readonly T[], fallback: T): [T, (next: T) => void] {
  const route = useContext(NavigationRouteContext);
  const raw = (route?.params as { view?: string } | undefined)?.view;
  const linked = sections.includes(raw as T) ? (raw as T) : undefined;
  const [section, setSection] = useState<T>(linked ?? fallback);
  const lastLinked = useRef(linked);
  useEffect(() => {
    if (linked === lastLinked.current) return;
    lastLinked.current = linked;
    if (linked) setSection(linked);
  }, [linked]);
  useResetOnTabPress(() => setSection(fallback));
  return [section, setSection];
}
