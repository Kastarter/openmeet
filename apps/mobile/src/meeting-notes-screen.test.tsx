import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import MeetingNotesScreen from "@/app/meeting/notes";
import { ApiError } from "@/lib/api/errors";

const mockGet = jest.fn();
const mockRequest = jest.fn();
const mockPush = jest.fn();

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ meetingId: "m1", title: "Design review" }),
}));
jest.mock("@/lib/session", () => ({ useApi: () => ({ get: mockGet, request: mockRequest }) }));
jest.mock("@/components/meetings/action-items-panel", () => {
  const { Text } = require("react-native");
  return {
    ActionItemsPanel: ({ canEdit, items, meetingId }: { canEdit: boolean; items: unknown[]; meetingId: string }) => (
      <Text testID="action-items-panel">{`${meetingId}:${items.length}:${canEdit ? "edit" : "read"}`}</Text>
    ),
  };
});
jest.mock("@/lib/queries/meetings", () => ({
  ...jest.requireActual("@/lib/queries/meetings"),
  useMeetingDetail: () => ({ data: undefined, refetch: jest.fn(() => Promise.resolve()) }),
  useMeetingTimeZone: () => ({ device: "UTC", profile: null, timeZone: "UTC" }),
}));

function notesPayload(canEdit: boolean) {
  return {
    notes: {
      actionItems: [{ done: false, due: null, id: "a1", owner: "Sam", text: "Send the deck" }],
      aiNotes: {
        contentMd: "## Decisions\n\nShip on Friday.",
        editedAt: null,
        error: null,
        language: "en",
        status: "done",
        summaryMd: "Short summary",
        updatedAt: "2026-11-30T15:00:00.000Z",
        version: 3,
      },
      canEdit,
      meetingId: "m1",
      roughNote: { contentMd: "my rough note", updatedAt: "2026-11-30T15:00:00.000Z" },
      title: "Design review",
      transcript: {
        provider: "openmeet-live",
        segments: [{ index: 1, speaker: "Sam", text: "Hello team", timestamp: "00:05" }],
        text: "Sam: Hello team",
        updatedAt: "2026-11-30T15:00:00.000Z",
      },
    },
  };
}

async function renderScreen(canEdit = true) {
  mockGet.mockImplementation(() => Promise.resolve(notesPayload(canEdit)));
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <MeetingNotesScreen />
    </QueryClientProvider>,
  );
  await screen.findByText("Your notes");
}

beforeEach(() => {
  mockGet.mockReset();
  mockRequest.mockReset();
  mockPush.mockReset();
});

it("shows the four web tabs and their content", async () => {
  await renderScreen(false);
  for (const label of ["Summary", "Transcript", "Tasks", "Ask AI"]) expect(screen.getAllByText(label).length).toBeGreaterThan(0);
  expect(screen.getByText("my rough note")).toBeTruthy();
  expect(screen.queryByTestId("notes-edit")).toBeNull();

  await fireEvent.press(screen.getAllByText("Transcript")[0]!);
  expect(screen.getByText("Sam · 00:05")).toBeTruthy();
  expect(screen.getByText("Hello team")).toBeTruthy();

  await fireEvent.press(screen.getAllByText("Tasks")[0]!);
  expect(screen.getByTestId("action-items-panel")).toHaveTextContent("m1:1:read");

  await fireEvent.press(screen.getAllByText("Ask AI")[0]!);
  await fireEvent.press(screen.getByTestId("ask-ai-open"));
  expect(mockPush).toHaveBeenCalledWith({ params: { id: "m1", title: "Design review" }, pathname: "/meeting-ai/[id]" });
});

it("lets the organizer edit and saves with PUT contentMd and expectedVersion", async () => {
  mockRequest.mockResolvedValue({ editedAt: "2026-11-30T16:00:00.000Z", editedByName: "Maya", ok: true, updatedAt: "2026-11-30T16:00:00.000Z", version: 4 });
  await renderScreen(true);

  await fireEvent.press(screen.getByTestId("notes-edit"));
  await fireEvent.changeText(screen.getByTestId("notes-editor"), "## Decisions\n\nShip on Monday.");
  await fireEvent.press(screen.getByTestId("notes-save"));

  await waitFor(() =>
    expect(mockRequest).toHaveBeenCalledWith("/api/meetings/m1/notes", {
      body: { contentMd: "## Decisions\n\nShip on Monday.", expectedVersion: 3 },
      method: "PUT",
    }),
  );
  await waitFor(() => expect(screen.queryByTestId("notes-editor")).toBeNull());
});

it("shows the server's conflict message on 409 and offers a reload", async () => {
  mockRequest.mockRejectedValue(new ApiError("conflict", "Someone else edited these notes.", { status: 409 }));
  await renderScreen(true);

  await fireEvent.press(screen.getByTestId("notes-edit"));
  await fireEvent.changeText(screen.getByTestId("notes-editor"), "changed");
  await fireEvent.press(screen.getByTestId("notes-save"));

  expect(await screen.findByText("Someone else edited these notes.")).toBeTruthy();
  expect(screen.getByText("Reload")).toBeTruthy();
});

it("keeps Save off after a 409 refetch and edits again from the fresh notes on Reload", async () => {
  mockRequest.mockRejectedValueOnce(new ApiError("conflict", "Someone else edited these notes.", { status: 409 }));
  await renderScreen(true);
  const fresh = notesPayload(true);
  fresh.notes.aiNotes = { ...fresh.notes.aiNotes, contentMd: "Their version", version: 5 };
  mockGet.mockImplementation(() => Promise.resolve(fresh));

  await fireEvent.press(screen.getByTestId("notes-edit"));
  await fireEvent.changeText(screen.getByTestId("notes-editor"), "my stale draft");
  await fireEvent.press(screen.getByTestId("notes-save"));
  expect(await screen.findByText("Someone else edited these notes.")).toBeTruthy();

  // The conflict refetch brings version 5, but the open draft was based on 3.
  await waitFor(() => expect(mockGet.mock.calls.length).toBeGreaterThan(1));
  expect(screen.getByTestId("notes-editor")).toHaveProp("value", "my stale draft");
  expect(screen.getByTestId("notes-save")).toBeDisabled();
  await fireEvent.press(screen.getByTestId("notes-save"));
  expect(mockRequest).toHaveBeenCalledTimes(1);
  expect(mockRequest).toHaveBeenLastCalledWith("/api/meetings/m1/notes", { body: { contentMd: "my stale draft", expectedVersion: 3 }, method: "PUT" });

  await fireEvent.press(screen.getByText("Reload"));
  await waitFor(() => expect(screen.getByTestId("notes-editor")).toHaveProp("value", "Their version"));
  expect(screen.queryByTestId("notes-conflict")).toBeNull();

  mockRequest.mockResolvedValueOnce({ editedAt: null, editedByName: "Maya", ok: true, updatedAt: "2026-11-30T16:00:00.000Z", version: 6 });
  await fireEvent.changeText(screen.getByTestId("notes-editor"), "merged");
  await fireEvent.press(screen.getByTestId("notes-save"));
  await waitFor(() =>
    expect(mockRequest).toHaveBeenLastCalledWith("/api/meetings/m1/notes", { body: { contentMd: "merged", expectedVersion: 5 }, method: "PUT" }),
  );
});
