import { render, screen } from "@testing-library/react-native";
import { Text as NativeText, View } from "react-native";
import { ControlButton } from "@/components/call/control-button";
import { MeetingRow } from "@/components/meetings/meeting-row";
import { WeekStrip } from "@/components/meetings/week-strip";
import type { CalendarEvent } from "@/lib/api";
import { auditAccessibility } from "@/test-utils/a11y";
import {
  Banner,
  Button,
  CountBadge,
  EmptyState,
  ErrorState,
  HeaderTextButton,
  IconButton,
  icons,
  ListRow,
  ListRowIcon,
  ListSection,
  Pressable,
  SearchField,
  SegmentedControl,
  TextField,
} from "@/ui";

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
// The week strip's swipe needs gesture-handler's UI runtime, which Jest has no use for here.
jest.mock("react-native-gesture-handler", () => {
  const chain: unknown = new Proxy(() => chain, { get: () => chain });
  return { Gesture: { Pan: () => chain }, GestureDetector: ({ children }: { children: unknown }) => children };
});
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/lib/queries/meetings", () => ({
  isJoinable: (event: { extendedProps: { meetingId: string | null } }) => Boolean(event.extendedProps.meetingId),
  openJoin: jest.fn(),
}));

const noop = () => undefined;

describe("auditAccessibility", () => {
  it("flags a press target with no name and one smaller than 44 pt", async () => {
    await render(
      <View>
        <Pressable onPress={noop} style={{ height: 20, width: 20 }} testID="mystery" />
        <Pressable accessibilityLabel="Fine" hitSlop={12} onPress={noop} style={{ height: 20, width: 20 }} />
        <Pressable onPress={noop}>
          <NativeText>Named by its text</NativeText>
        </Pressable>
      </View>,
    );
    expect(auditAccessibility()).toEqual([
      { element: "button#mystery", issue: "no-label" },
      { detail: "height 20+0, width 20+0", element: "button#mystery", issue: "small-target" },
    ]);
  });
});

describe("every interactive element has a name and a 44 pt target", () => {
  it("UI kit", async () => {
    await render(
      <View>
        <Button label="Save" onPress={noop} />
        <Button label="Small" onPress={noop} size="small" variant="secondary" />
        <IconButton accessibilityLabel="Send" icon={icons.send} onPress={noop} size={28} variant="filled" />
        <HeaderTextButton label="Cancel" onPress={noop} />
        <ListSection title="Settings">
          <ListRow chevron leading={<ListRowIcon icon={icons.bell} tint="red" />} onPress={noop} title="Notifications" value="On" />
          <ListRow onLongPress={noop} onPress={noop} title="Room" />
        </ListSection>
        <SegmentedControl accessibilityLabel="Show" onChange={noop} options={[{ label: "All", value: "all" }, { label: "Calls", value: "calls" }]} value="all" />
        <Banner action={{ label: "Retry", onPress: noop }} title="Offline" />
        <EmptyState action={{ label: "New message", onPress: noop }} icon={icons.chat} message="Nothing here." title="No chats" />
        <ErrorState message="Offline." onRetry={noop} />
        <TextField label="Email" onChangeText={noop} value="" />
        <SearchField onChangeText={noop} placeholder="Search" value="query" />
        <CountBadge count={3} />
      </View>,
    );
    expect(auditAccessibility()).toEqual([]);
  });

  it("call controls", async () => {
    await render(
      <View>
        <ControlButton icon={icons.send} label="Mute" onPress={noop} />
        <ControlButton badge={3} icon={icons.chat} label="Chat" onPress={noop} showLabel={false} size={44} />
        <ControlButton danger icon={icons.close} label="Leave" onPress={noop} />
      </View>,
    );
    expect(auditAccessibility()).toEqual([]);
  });

  it("meeting row and week strip", async () => {
    const start = new Date(Date.now() - 5 * 60_000).toISOString();
    const end = new Date(Date.now() + 25 * 60_000).toISOString();
    const event: CalendarEvent = {
      allDay: false,
      end,
      extendedProps: {
        attendees: [],
        description: null,
        eventId: "e1",
        isOwner: true,
        isRecurring: false,
        kind: "meeting",
        location: null,
        meetingId: "m1",
        meetingPath: "/m/launch-review",
        ownerName: "Maya Chen",
      },
      id: "e1",
      start,
      title: "Launch review",
    };
    const days = ["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"];
    await render(
      <View>
        <MeetingRow event={event} last now={Date.now()} timeZone="America/Toronto" />
        <WeekStrip counts={{ "2026-11-30": 2 }} days={days} onSelect={noop} onShift={noop} selected="2026-11-29" timeZone="America/Toronto" today="2026-11-29" />
      </View>,
    );
    expect(screen.getByRole("button", { name: /^Launch review, / })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Join Launch review" })).toBeTruthy();
    expect(auditAccessibility()).toEqual([]);
  });
});
