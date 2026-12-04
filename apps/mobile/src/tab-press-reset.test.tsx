import { act, render } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";

import { sectionLink } from "@/lib/section-link";
import { useResetOnTabPress, useTabSection } from "@/lib/use-tab-press-reset";

function fakeNavigation() {
  const listeners = new Map<string, () => void>();
  const unsubscribe = jest.fn();
  const addListener = jest.fn((type: string, listener: () => void) => {
    listeners.set(type, listener);
    return unsubscribe;
  });
  const screenListeners = new Map<string, () => void>();
  let focused = false;
  const navigation = {
    addListener: jest.fn((type: string, listener: () => void) => {
      screenListeners.set(type, listener);
      return unsubscribe;
    }),
    getParent: () => ({ addListener }),
    isFocused: () => focused,
    setParams: jest.fn(),
  };
  return {
    addListener,
    emit: (type: string) => listeners.get(type)?.(),
    blur: () => screenListeners.get("blur")?.(),
    focus: () => screenListeners.get("focus")?.(),
    navigation,
    setFocused: (value: boolean) => {
      focused = value;
    },
    unsubscribe,
  };
}

function withNavigation(navigation: object, children: ReactNode) {
  return <NavigationContext.Provider value={navigation as never}>{children}</NavigationContext.Provider>;
}

function Probe({ reset }: { reset: () => void }) {
  useResetOnTabPress(reset);
  return null;
}

function SectionProbe() {
  const [section] = useTabSection(["activity", "updates"] as const, "activity");
  return <Text>{section}</Text>;
}

function withRoute(navigation: object, params: object | undefined, children: ReactNode) {
  return withNavigation(
    navigation,
    <NavigationRouteContext.Provider value={{ key: "index", name: "index", params } as never}>{children}</NavigationRouteContext.Provider>,
  );
}

describe("useResetOnTabPress", () => {
  it("resets right away when the focused tab is pressed again, and unsubscribes on unmount", async () => {
    const fake = fakeNavigation();
    fake.setFocused(true);
    const reset = jest.fn();
    const screen = await render(withNavigation(fake.navigation, <Probe reset={reset} />));
    expect(fake.addListener).toHaveBeenCalledWith("tabPress", expect.any(Function));
    expect(reset).not.toHaveBeenCalled();
    fake.emit("tabPress");
    fake.emit("tabPress");
    expect(reset).toHaveBeenCalledTimes(2);
    await screen.unmount();
    expect(fake.unsubscribe).toHaveBeenCalledTimes(2);
  });

  it("when switching to the tab, resets on the focus that follows the press, once", async () => {
    const fake = fakeNavigation();
    const reset = jest.fn();
    await render(withNavigation(fake.navigation, <Probe reset={reset} />));
    fake.emit("tabPress");
    expect(reset).not.toHaveBeenCalled();
    fake.focus();
    fake.focus();
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("uses the latest reset without resubscribing", async () => {
    const fake = fakeNavigation();
    const first = jest.fn();
    const second = jest.fn();
    const screen = await render(withNavigation(fake.navigation, <Probe reset={first} />));
    await screen.rerender(withNavigation(fake.navigation, <Probe reset={second} />));
    fake.setFocused(true);
    fake.emit("tabPress");
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(fake.addListener).toHaveBeenCalledTimes(1);
  });

  it("does nothing outside a navigator", async () => {
    await expect(render(<Probe reset={jest.fn()} />)).resolves.toBeDefined();
  });

  it("reads the section from the route and falls back for unknown values", async () => {
    const fake = fakeNavigation();
    const linked = await render(withRoute(fake.navigation, { view: "updates" }, <SectionProbe />));
    expect(linked.getByText("updates")).toBeTruthy();
    const unknown = await render(withRoute(fake.navigation, { view: "nope" }, <SectionProbe />));
    expect(unknown.getByText("activity")).toBeTruthy();
  });

  it("returns a linked section to the default when the tab is pressed, without writing params", async () => {
    const fake = fakeNavigation();
    const screen = await render(withRoute(fake.navigation, { view: "updates" }, <SectionProbe />));
    expect(screen.getByText("updates")).toBeTruthy();
    fake.emit("tabPress");
    await act(async () => fake.focus());
    expect(screen.getByText("activity")).toBeTruthy();
    expect(fake.navigation.setParams).not.toHaveBeenCalled();
  });

  it("re-applies a link to the same view after a tab-press reset, but not on a plain return", async () => {
    const fake = fakeNavigation();
    const screen = await render(withRoute(fake.navigation, { view: "updates" }, <SectionProbe />));
    expect(screen.getByText("updates")).toBeTruthy();

    // Tab press while away, then its focus: the reset wins.
    await act(async () => fake.blur());
    fake.emit("tabPress");
    await act(async () => fake.focus());
    expect(screen.getByText("activity")).toBeTruthy();

    // Popping back with the same params keeps the reset section.
    await act(async () => fake.blur());
    await act(async () => fake.focus());
    expect(screen.getByText("activity")).toBeTruthy();

    // A new link to the same view (new params, same value), then a focus without a press.
    await act(async () => fake.blur());
    await screen.rerender(withRoute(fake.navigation, { view: "updates" }, <SectionProbe />));
    expect(screen.getByText("activity")).toBeTruthy();
    await act(async () => fake.focus());
    expect(screen.getByText("updates")).toBeTruthy();
    expect(fake.navigation.setParams).not.toHaveBeenCalled();
  });

  it("opens a link to the same view while the tab is focused when its linkAt changes", async () => {
    const fake = fakeNavigation();
    fake.setFocused(true);
    const screen = await render(withRoute(fake.navigation, { linkAt: "1", view: "updates" }, <SectionProbe />));
    expect(screen.getByText("updates")).toBeTruthy();

    // Focused: a tab press resets, no focus event follows.
    await act(async () => fake.emit("tabPress"));
    expect(screen.getByText("activity")).toBeTruthy();

    // Same params re-rendered (no new link): stays put.
    await screen.rerender(withRoute(fake.navigation, { linkAt: "1", view: "updates" }, <SectionProbe />));
    expect(screen.getByText("activity")).toBeTruthy();

    // A new link to the same view, no blur or focus in between: linkAt alone opens it.
    await screen.rerender(withRoute(fake.navigation, { linkAt: "2", view: "updates" }, <SectionProbe />));
    expect(screen.getByText("updates")).toBeTruthy();
    expect(fake.navigation.setParams).not.toHaveBeenCalled();
  });
});

describe("sectionLink", () => {
  it("stamps every in-app section link so repeats are distinct", () => {
    expect(sectionLink("/meetings", "webinars", 42)).toBe("/meetings?view=webinars&linkAt=42");
    expect(sectionLink("/notes", "todos", 1)).not.toBe(sectionLink("/notes", "todos", 2));
  });
});
