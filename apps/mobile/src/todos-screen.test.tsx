import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { TodosView } from "@/components/todos/todos-view";
import type { ActionItemsResponse, MeetingActionItem } from "@/lib/queries/action-items";

const mockPush = jest.fn();
const mockApi = { delete: jest.fn(), get: jest.fn(), patch: jest.fn(), post: jest.fn() };

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({ router: { push: (...args: unknown[]) => mockPush(...args) }, Stack: { Screen: () => null } }));
jest.mock("@/lib/session", () => ({ useApi: () => mockApi }));

const design = { createdAt: "2026-11-30T15:00:00.000Z", id: "m1", scheduledAt: "2026-11-30T15:00:00.000Z", slug: "design", title: "Design review" };
const standup = { createdAt: "2026-11-29T15:00:00.000Z", id: "m2", scheduledAt: null, slug: "standup", title: "Standup" };

function item(overrides: Partial<MeetingActionItem>): MeetingActionItem {
  return {
    createdAt: "2026-11-30T16:00:00.000Z",
    done: false,
    due: null,
    id: "a",
    meeting: design,
    meetingId: design.id,
    normalizedText: "",
    owner: null,
    source: "manual",
    text: "Task",
    updatedAt: "2026-11-30T16:00:00.000Z",
    ...overrides,
  };
}

const response: ActionItemsResponse = {
  items: [
    item({ id: "a", owner: "Sam", due: "Friday", source: "ai", text: "Send the deck" }),
    item({ id: "b", meeting: standup, meetingId: standup.id, text: "Book the room" }),
    item({ done: true, id: "c", text: "Share notes" }),
  ],
  meetings: [design, standup],
  openCount: 2,
};

async function renderScreen() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { gcTime: Infinity, retry: false } } });
  await render(
    <QueryClientProvider client={queryClient}>
      <TodosView />
    </QueryClientProvider>,
  );
  return queryClient;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockApi.get.mockResolvedValue(response);
});

it("groups action items by meeting with the web's labels", async () => {
  await renderScreen();
  expect(await screen.findByText("Send the deck")).toBeTruthy();
  expect(mockApi.get).toHaveBeenCalledWith("/api/action-items", expect.anything());
  expect(screen.getByText("Action items from AI notes and manual follow-ups across meetings.")).toBeTruthy();
  expect(screen.getByTestId("todos-section-m1")).toBeTruthy();
  expect(screen.getByTestId("todos-section-m2")).toBeTruthy();
  expect(screen.getByText("Design review")).toBeTruthy();
  expect(screen.getByText("Standup")).toBeTruthy();
  expect(screen.getByText("Sam · Due Friday")).toBeTruthy();
  expect(screen.getByText("AI")).toBeTruthy();
  expect(screen.getByText("2 open / 3 total")).toBeTruthy();

  await fireEvent.press(screen.getByTestId("todos-section-m2"));
  expect(mockPush).toHaveBeenCalledWith({ params: { meetingId: "m2", title: "Standup" }, pathname: "/meeting/notes" });
});

it("toggling a row sends PATCH with done and the JSON content type", async () => {
  mockApi.patch.mockResolvedValue({ item: { ...response.items[0], done: true } });
  await renderScreen();
  await screen.findByText("Send the deck");

  await fireEvent.press(screen.getByTestId("action-item-toggle-a"));
  await waitFor(() =>
    expect(mockApi.patch).toHaveBeenCalledWith("/api/action-items/a", { done: true }, { headers: { "content-type": "application/json" } }),
  );
});

it("filters to done items and shows the web's empty copy for a search miss", async () => {
  await renderScreen();
  await screen.findByText("Send the deck");

  await fireEvent.press(screen.getAllByText("Done").at(-1)!);
  expect(screen.queryByText("Send the deck")).toBeNull();
  expect(screen.getByText("Share notes")).toBeTruthy();

  await fireEvent.changeText(screen.getByTestId("todos-search"), "zzz");
  expect(screen.getByText("No action items match your search")).toBeTruthy();
  expect(screen.getByText("Try a different task, owner, or meeting name.")).toBeTruthy();
});
