import { fireEvent, render, screen } from "@testing-library/react-native";
import * as Haptics from "expo-haptics";
import { Button } from "./button";
import { CountBadge, formatCount } from "./badge";
import { IconButton } from "./icon-button";
import { icons } from "./icon";
import { ListRow } from "./list";
import { SectionTabs } from "./section-tabs";
import { SegmentedControl } from "./segmented-control";
import { EmptyState, ErrorState } from "./states";
import { TextField } from "./text-field";
import { toastDuration } from "./toast";

beforeEach(() => jest.clearAllMocks());

describe("Button", () => {
  it("runs onPress with a light haptic for the primary action", async () => {
    const onPress = jest.fn();
    await render(<Button label="Save changes" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Save changes" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledWith(Haptics.ImpactFeedbackStyle.Light);
  });

  it("does nothing while disabled or loading, and says so to VoiceOver", async () => {
    const onPress = jest.fn();
    const { rerender } = await render(<Button disabled label="Join" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Join" }));
    expect(screen.getByRole("button", { name: "Join" })).toBeDisabled();
    await rerender(<Button label="Join" loading onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Join" }));
    expect(screen.getByRole("button", { name: "Join" }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    expect(onPress).not.toHaveBeenCalled();
  });

  it("never plays the primary haptic for secondary actions", async () => {
    await render(<Button label="Cancel" onPress={() => undefined} variant="secondary" />);
    await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  it("is labelled and keeps a 44 pt hit area around a small circle", async () => {
    const onPress = jest.fn();
    await render(<IconButton accessibilityLabel="Send" icon={icons.send} onPress={onPress} size={32} variant="filled" />);
    const button = screen.getByRole("button", { name: "Send" });
    expect(button.props.hitSlop).toEqual({ bottom: 6, left: 6, right: 6, top: 6 });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalled();
  });
});

describe("badges", () => {
  it("formats counts", async () => {
    expect([0, -1, 1, 42, 99, 100, 5000].map(formatCount)).toEqual([null, null, "1", "42", "99", "99+", "99+"]);
  });

  it("renders nothing for zero", async () => {
    await render(<CountBadge count={0} />);
    expect(screen.queryByText(/./)).toBeNull();
    await render(<CountBadge count={120} />);
    expect(screen.getByText("99+")).toBeTruthy();
  });
});

describe("ListRow", () => {
  it("is a button when it navigates and supports long press", async () => {
    const onPress = jest.fn();
    const onLongPress = jest.fn();
    await render(<ListRow accessibilityLabel="Design channel" chevron detail="Latest message" onLongPress={onLongPress} onPress={onPress} title="design" />);
    const row = screen.getByRole("button", { name: "Design channel" });
    await fireEvent.press(row);
    await fireEvent(row, "longPress");
    expect(onPress).toHaveBeenCalled();
    expect(onLongPress).toHaveBeenCalled();
    expect(screen.getByText("Latest message")).toBeTruthy();
  });

  it("is static text without handlers", async () => {
    await render(<ListRow title="Server" value="meet.example.com" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("meet.example.com")).toBeTruthy();
  });
});

describe("states", () => {
  it("EmptyState offers its one action", async () => {
    const onPress = jest.fn();
    await render(<EmptyState action={{ label: "Start a meeting", onPress }} icon={icons.calendar} message="Nothing scheduled." title="No meetings" />);
    expect(screen.getByRole("header", { name: "No meetings" })).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Start a meeting" }));
    expect(onPress).toHaveBeenCalled();
  });

  it("ErrorState retries", async () => {
    const onRetry = jest.fn();
    await render(<ErrorState message="You're offline." onRetry={onRetry} />);
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("TextField", () => {
  it("labels the input and announces errors", async () => {
    await render(<TextField error="Enter a server address." label="Server address" onChangeText={() => undefined} value="" />);
    expect(screen.getByLabelText("Server address")).toBeTruthy();
    expect(screen.getByText("Enter a server address.")).toBeTruthy();
  });
});

describe("SegmentedControl", () => {
  it("selects with a selection haptic and doesn't re-fire for the current value", async () => {
    const onChange = jest.fn();
    await render(
      <SegmentedControl
        accessibilityLabel="Appearance"
        onChange={onChange}
        options={[
          { label: "Light", value: "light" },
          { label: "Dark", value: "dark" },
        ]}
        value="light"
      />,
    );
    await fireEvent.press(screen.getByRole("tab", { name: "Light" }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("tab", { name: "Dark" }));
    expect(onChange).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("tab", { name: "Light" })).toBeSelected();
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });
});

describe("SectionTabs", () => {
  it("renders pills with a badge and switches sections with a selection haptic", async () => {
    const onChange = jest.fn();
    await render(
      <SectionTabs
        accessibilityLabel="Notes sections"
        onChange={onChange}
        options={[
          { label: "Notes", value: "notes" },
          { badge: 3, label: "To-dos", value: "todos" },
        ]}
        testID="sections"
        value="notes"
      />,
    );
    expect(screen.getByRole("tab", { name: "Notes" })).toBeSelected();
    expect(screen.getByText("3")).toBeTruthy();
    await fireEvent.press(screen.getByRole("tab", { name: "Notes" }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("sections-todos"));
    expect(onChange).toHaveBeenCalledWith("todos");
    expect(Haptics.selectionAsync).toHaveBeenCalled();
  });
});

describe("toastDuration", () => {
  it("scales with length within 2.5–7 s", async () => {
    expect(toastDuration({ title: "Copied" })).toBe(2500);
    expect(toastDuration({ message: "word ".repeat(10), title: "Message not sent" })).toBeGreaterThan(4000);
    expect(toastDuration({ message: "word ".repeat(100), title: "x" })).toBe(7000);
  });
});
