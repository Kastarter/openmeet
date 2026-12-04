import { useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";

/**
 * Calls `reset` whenever this screen's tab is pressed in the tab bar, both when switching to the
 * tab and when re-pressing the focused tab. Call it from the index screen of a tab's nested Stack:
 * the parent navigation object belongs to the tab route, so it only receives presses of this tab.
 * NativeTabs emits `tabPress` for user selections only, so deep links and `router.navigate` don't
 * trigger it. Reads the context directly so screens rendered outside a navigator (tests) no-op.
 */
export function useResetOnTabPress(reset: () => void, onOtherFocus?: () => void): void {
  const navigation = useContext(NavigationContext);
  const onReset = useEffectEvent(() => reset());
  const onOther = useEffectEvent(() => onOtherFocus?.());

  useEffect(() => {
    const tab = navigation?.getParent();
    if (!navigation || !tab) return;
    // When switching tabs, tabPress arrives before this screen is focused; apply the reset on the
    // focus that follows so it lands after the tab switch has settled.
    let pending = false;
    const offPress = tab.addListener("tabPress" as never, () => {
      if (navigation.isFocused()) onReset();
      else pending = true;
    });
    // One listener orders the two: the focus after a tab press resets, any other focus (a link,
    // coming back from another tab or screen) goes to `onOtherFocus`.
    const offFocus = navigation.addListener("focus" as never, () => {
      if (!pending) {
        onOther();
        return;
      }
      pending = false;
      onReset();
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
 * that section every time it navigates here: when the `view` or `linkAt` param changes (in-app
 * links built with `sectionLink` carry a fresh `linkAt`, so a link to the section already in the
 * params still lands while the tab is focused), and on any focus that isn't a tab press if the
 * route's params changed while the screen was away. Coming back with untouched params (popping a
 * pushed screen) keeps the current section. The selection is screen state, not a route param:
 * resetting the `view` param on tab press was overwritten with the old value right after the tab
 * switch (seen in the simulator), so the param is only read, never written.
 */
export function useTabSection<T extends string>(sections: readonly T[], fallback: T): [T, (next: T) => void] {
  const navigation = useContext(NavigationContext);
  const route = useContext(NavigationRouteContext);
  const params = route?.params;
  const raw = (params as { linkAt?: string; view?: string } | undefined) ?? {};
  const linked = sections.includes(raw.view as T) ? (raw.view as T) : undefined;
  // One link: its section plus the stamp that tells two links to the same section apart.
  const linkKey = linked ? `${linked}@${raw.linkAt ?? ""}` : undefined;
  const [section, setSection] = useState<T>(linked ?? fallback);
  // A new link while mounted selects its section, adjusted during render rather than in an effect.
  const [appliedLink, setAppliedLink] = useState(linkKey);
  if (linkKey !== appliedLink) {
    setAppliedLink(linkKey);
    if (linked) setSection(linked);
  }
  // The params this screen last saw while it had focus; a focus with different ones is a link.
  const seen = useRef(params);
  const markSeen = useEffectEvent(() => {
    seen.current = params;
  });
  useEffect(() => {
    markSeen();
  }, [linkKey]);
  useEffect(() => {
    if (!navigation) return;
    return navigation.addListener("blur" as never, () => markSeen());
  }, [navigation]);
  useResetOnTabPress(
    () => {
      seen.current = params;
      setSection(fallback);
    },
    () => {
      if (params === seen.current) return;
      seen.current = params;
      if (linked) setSection(linked);
    },
  );
  return [section, setSection];
}
