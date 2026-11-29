import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { auditAccessibility } from "@/test-utils/a11y";
import { MenuProvider, ToastProvider } from "@/ui";
import ChatScreen from "@/app/(tabs)/chat/index";
import YouScreen from "@/app/(tabs)/profile/index";
import AboutScreen from "@/app/settings/about";
import NotificationSettingsScreen from "@/app/settings/notifications";

// Real screens with their data hooks replaced by fixed data, so the audit sees
// what a person sees. Each screen must have a name on every control and 44 pt
// targets (see src/test-utils/a11y.ts).

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({ router: { navigate: jest.fn(), push: jest.fn() }, Stack: { Screen: () => null } }));
jest.mock("expo-constants", () => ({ __esModule: true, default: { expoConfig: { version: "0.1.0" } } }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));
jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(async () => null), setItemAsync: jest.fn(async () => undefined) }));

const mockQuery = <T,>(data: T) => ({ data, error: null, isError: false, isFetching: false, isPending: false, refetch: jest.fn(async () => undefined) });
const mockMutation = { isPending: false, mutate: jest.fn() };

jest.mock("@/lib/session", () => ({
  useApi: () => ({}),
  useSession: () => ({
    serverUrl: "https://meet.example.com",
    signOut: jest.fn(),
    state: { status: "signedIn", user: { email: "maya@example.com", id: "u1", image: null, name: "Maya Chen" } },
  }),
}));
jest.mock("@/lib/auth-image", () => ({ useAuthImage: () => ({ headers: undefined, uri: undefined }) }));
jest.mock("@/lib/theme-preference", () => ({ useThemePreference: () => ({ preference: "system", setPreference: jest.fn() }) }));
jest.mock("@/lib/push/push-provider", () => ({
  usePush: () => ({ enable: jest.fn(), permission: "undetermined", projectId: null, registration: "idle" }),
}));
jest.mock("@/lib/queries/profile", () => ({
  PRESENCE_LABEL: { away: "Away", busy: "Busy", offline: "Offline", online: "Active" },
  usePreferencesQuery: () => mockQuery({ email: true, push: { call: true, dm: true, meeting: true, mention: false }, timeZone: "America/Toronto" }),
  useProfileQuery: () => mockQuery({ avatarUrl: null, jobTitle: "Head of product", name: "Maya Chen", timeZone: "America/Toronto" }),
  useSetStatus: () => mockMutation,
  useStatusQuery: () => mockQuery({ status: "online", statusText: "In workshops until 3" }),
  useUpdatePreferences: () => mockMutation,
}));
const mockRoom = (id: string, kind: string, displayName: string, unread = 0, mentions = 0) => ({
  description: "",
  displayName,
  id,
  kind,
  lastMessageAt: "2026-11-29T08:06:00.000Z",
  lastMessageText: "Are we still on for the launch review at 10?",
  mentions,
  name: displayName,
  peerUserIds: [],
  presence: "online",
  topic: "",
  unread,
});
jest.mock("@/lib/queries/rooms", () => ({
  markRoomRead: jest.fn(),
  roomBadgeCount: (r: { kind: string; mentions: number; unread: number }) => (r.kind === "direct" ? r.unread : r.mentions),
  useRoomsQuery: () =>
    mockQuery({
      rooms: [mockRoom("r1", "direct", "Omar Haddad", 2), mockRoom("r2", "channel", "dispatch-launch", 5, 1), mockRoom("r3", "group", "Alex Morgan, Jordan Park")],
    }),
}));

async function renderScreen(element: ReactElement) {
  const client = new QueryClient();
  await render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <MenuProvider>{element}</MenuProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("screens pass the accessibility audit", () => {
  it("You", async () => {
    await renderScreen(<YouScreen />);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeTruthy();
    expect(auditAccessibility()).toEqual([]);
  });

  it("Chat", async () => {
    await renderScreen(<ChatScreen />);
    expect(screen.getByRole("button", { name: /^Omar Haddad, 2 unread/ })).toBeTruthy();
    expect(auditAccessibility()).toEqual([]);
  });

  it("Notification settings", async () => {
    await renderScreen(<NotificationSettingsScreen />);
    expect(screen.getByRole("button", { name: "Turn on notifications" })).toBeTruthy();
    expect(auditAccessibility()).toEqual([]);
  });

  it("About", async () => {
    await renderScreen(<AboutScreen />);
    expect(auditAccessibility()).toEqual([]);
  });
});
