import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import ContactsScreen from "@/app/contacts";
import { UpdatesView } from "@/components/updates/updates-view";
import { contactDepartments, contactsForTab, type OrgContact } from "@/lib/queries/contacts";
import {
  updateTargetForHref,
  type UpdatesResponse,
} from "@/lib/queries/updates";

const mockPush = jest.fn();
const mockGet = jest.fn();
const mockPost = jest.fn();
const mockRequest = jest.fn();

jest.mock(
  "react-native-safe-area-context",
  () => require("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("@/ui/toast", () => ({
  ToastProvider: ({ children }: { children: ReactNode }) => children,
  useToast: () => ({ show: jest.fn() }),
}));
jest.mock("@/ui/menu", () => ({
  MenuProvider: ({ children }: { children: ReactNode }) => children,
  useMenu: () => ({ open: jest.fn() }),
}));
jest.mock("expo-router", () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    replace: jest.fn(),
  },
  Stack: { Screen: () => null },
}));
jest.mock("@/lib/session", () => {
  const api = {
    authHeaders: () => Promise.resolve({ cookie: "s=1" }),
    baseUrl: "https://meet.example.com",
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    request: (...args: unknown[]) => mockRequest(...args),
  };
  return { useApi: () => api };
});

const contacts: OrgContact[] = [
  {
    department: "Design",
    email: "ada@example.com",
    favorite: false,
    hasAvatar: true,
    id: "u1",
    jobTitle: "Designer",
    name: "Ada Lovelace",
  },
  {
    department: "Engineering",
    email: "bo@example.com",
    favorite: true,
    hasAvatar: false,
    id: "u2",
    jobTitle: null,
    name: "Bo Chen",
  },
];

const feed: UpdatesResponse = {
  cards: [
    {
      actions: [{ href: "/todos", label: "Open tasks" }],
      body: "Send the deck",
      id: "action-item:1",
      kind: "action-item",
      priority: 1,
      timestamp: "2026-11-30T11:00:00.000Z",
      title: "Task due",
    },
    {
      actions: [
        {
          href: "/m/abc",
          label: "Accept",
          rsvp: { meetingId: "m9", status: "accepted" },
        },
        {
          href: "/m/abc",
          label: "Decline",
          rsvp: { meetingId: "m9", status: "declined" },
        },
      ],
      body: "Tomorrow 10:00",
      id: "invite:2",
      kind: "invite",
      priority: 2,
      timestamp: "2026-11-30T12:30:00.000Z",
      title: "Planning invite",
    },
  ],
  generatedAt: "2026-11-30T12:00:00.000Z",
};

function renderWithClient(node: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false }, queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{node}</QueryClientProvider>,
  );
}

beforeEach(() => {
  mockPush.mockClear();
  mockPost.mockReset().mockResolvedValue({ ok: true });
  mockRequest.mockReset().mockResolvedValue({ ok: true });
  mockGet.mockReset().mockImplementation((path: string) => {
    if (path === "/api/contacts") return Promise.resolve({ contacts });
    if (path.startsWith("/api/messaging/directory"))
      return Promise.resolve({
        data: {
          people: [
            {
              email: "ada@example.com",
              id: "u1",
              name: "Ada",
              presence: "online",
              username: null,
            },
          ],
        },
      });
    if (path === "/api/updates") return Promise.resolve(feed);
    return Promise.reject(new Error(`unexpected ${path}`));
  });
});

it("lists contacts with role, department and presence, and filters by favorites and search", async () => {
  await renderWithClient(<ContactsScreen />);
  expect(await screen.findByTestId("contacts-row-u1")).toBeTruthy();
  expect(screen.getByText("Designer")).toBeTruthy();
  expect(screen.getByText("Role not set")).toBeTruthy();
  expect(screen.getByText("Design · ada@example.com")).toBeTruthy();
  expect(await screen.findByText("Active now")).toBeTruthy();
  expect(screen.getByTestId("contacts-tab-Engineering")).toBeTruthy();

  await fireEvent.press(screen.getByTestId("contacts-tab-favorites"));
  expect(screen.queryByTestId("contacts-row-u1")).toBeNull();
  expect(screen.getByTestId("contacts-row-u2")).toBeTruthy();

  await fireEvent.press(screen.getByTestId("contacts-tab-all"));
  await fireEvent.changeText(screen.getByTestId("contacts-search"), "design");
  expect(screen.getByTestId("contacts-row-u1")).toBeTruthy();
  expect(screen.queryByTestId("contacts-row-u2")).toBeNull();
});

it("toggles a favorite optimistically and posts it", async () => {
  await renderWithClient(<ContactsScreen />);
  await screen.findByTestId("contacts-row-u1");
  await fireEvent.press(screen.getByTestId("contacts-favorite-u1"));
  expect(mockPost).toHaveBeenCalledWith("/api/contacts/favorites", {
    contactUserId: "u1",
    favorite: true,
  });
  await fireEvent.press(screen.getByTestId("contacts-tab-favorites"));
  expect(screen.getByTestId("contacts-row-u1")).toBeTruthy();
});

it("starts a meeting with the contact invited, as the web does", async () => {
  mockPost.mockResolvedValue({
    meeting: { id: "m1", slug: "s1", title: "Meeting with Ada Lovelace" },
  });
  await renderWithClient(<ContactsScreen />);
  await screen.findByTestId("contacts-row-u1");
  await fireEvent.press(screen.getByTestId("contacts-meet-u1"));
  expect(mockPost).toHaveBeenCalledWith("/api/meetings", {
    participants: ["ada@example.com"],
    title: "Meeting with Ada Lovelace",
  });
  expect(mockPush).toHaveBeenCalledWith({
    params: { id: "m1", slug: "s1", title: "Meeting with Ada Lovelace" },
    pathname: "/join/[id]",
  });
});

it("renders update cards and maps actions to mobile routes", async () => {
  await renderWithClient(<UpdatesView />);
  expect(await screen.findByTestId("updates-card-action-item:1")).toBeTruthy();
  expect(screen.getByText("Task")).toBeTruthy();
  expect(screen.getByText("Invitation")).toBeTruthy();
  expect(screen.getByText("1h ago")).toBeTruthy();
  expect(screen.getByText("In 30m")).toBeTruthy();
  expect(screen.getByText("2 to review")).toBeTruthy();

  await fireEvent.press(
    screen.getByTestId("updates-action-action-item:1-Open tasks"),
  );
  expect(mockPush).toHaveBeenCalledWith(expect.stringMatching(/^\/notes\?view=todos&linkAt=\d+$/));

  await fireEvent.press(screen.getByTestId("updates-action-invite:2-Accept"));
  expect(mockRequest).toHaveBeenCalledWith("/api/meetings/m9/rsvp", {
    body: { rsvpStatus: "accepted" },
    method: "PATCH",
  });
});

it("maps web hrefs", () => {
  expect(updateTargetForHref("/m/abc/notes")).toEqual({
    kind: "meeting",
    slug: "abc",
    view: "notes",
  });
  expect(updateTargetForHref("/m/abc#recordings")).toEqual({
    kind: "meeting",
    slug: "abc",
    view: "detail",
  });
  expect(updateTargetForHref("/recordings")).toEqual({
    href: expect.stringMatching(/^\/meetings\?view=recordings&linkAt=\d+$/),
    kind: "route",
  });
  expect(updateTargetForHref("/webinars")).toEqual({
    href: expect.stringMatching(/^\/meetings\?view=webinars&linkAt=\d+$/),
    kind: "route",
  });
  expect(updateTargetForHref("/todos")).toEqual({
    href: expect.stringMatching(/^\/notes\?view=todos&linkAt=\d+$/),
    kind: "route",
  });
  expect(updateTargetForHref("/updates")).toEqual({
    href: expect.stringMatching(/^\/activity\?view=updates&linkAt=\d+$/),
    kind: "route",
  });
  expect(updateTargetForHref("/")).toEqual({
    href: expect.stringMatching(/^\/activity\?view=updates&linkAt=\d+$/),
    kind: "route",
  });
  expect(updateTargetForHref("/contacts")).toEqual({
    href: "/contacts",
    kind: "route",
  });
  expect(updateTargetForHref("/chat?room=R1&msg=M1")).toEqual({
    href: {
      params: { messageId: "M1", roomId: "R1" },
      pathname: "/room/[roomId]",
    },
    kind: "route",
  });
  expect(updateTargetForHref("/settings")).toEqual({
    kind: "web",
    path: "/settings",
  });
});

it("matches department tabs case-insensitively, like the deduped tab list", () => {
  const mixed = [
    { ...contacts[0]!, department: "Engineering", id: "c1" },
    { ...contacts[0]!, department: " engineering ", id: "c2" },
    { ...contacts[0]!, department: "Design", id: "c3" },
  ];
  expect(contactDepartments(mixed)).toEqual(["Design", "Engineering"]);
  expect(contactsForTab(mixed, "Engineering").map((contact) => contact.id)).toEqual(["c1", "c2"]);
});
