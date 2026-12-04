import { fireEvent, render, screen } from "@testing-library/react-native";

import NotesScreen from "@/app/(tabs)/notes";
import { normalizeNotesStatus, notesStatusLabel, type NotesMeetingSummary } from "@/lib/queries/notes";

const mockPush = jest.fn();
const mockSetParams = jest.fn();
let mockNotesState: { data?: NotesMeetingSummary[]; error: unknown; isError: boolean; isFetching: boolean; isPending: boolean } = {
  data: [],
  error: null,
  isError: false,
  isFetching: false,
  isPending: false,
};

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
const mockSelectSection = jest.fn();
jest.mock("@/lib/use-tab-press-reset", () => ({
  useTabSection: (_sections: readonly string[], fallback: string) => [fallback, mockSelectSection],
}));

jest.mock("expo-router", () => ({
  router: { push: (...args: unknown[]) => mockPush(...args), setParams: (...args: unknown[]) => mockSetParams(...args) },
  Stack: { Screen: () => null },
  useLocalSearchParams: () => ({}),
}));
jest.mock("@/lib/queries/action-items", () => ({
  useActionItems: () => ({ data: { items: [{ done: false, id: "a" }, { done: false, id: "b" }, { done: true, id: "c" }], meetings: [], openCount: 2 } }),
}));
jest.mock("@/lib/session", () => ({ useApi: () => ({ get: jest.fn() }) }));
jest.mock("@/lib/queries/meetings", () => ({ useMeetingTimeZone: () => ({ device: "UTC", profile: null, timeZone: "UTC" }) }));
jest.mock("@/lib/queries/notes", () => {
  const actual = jest.requireActual("@/lib/queries/notes");
  return {
    ...actual,
    useNotesQuery: () => ({ ...mockNotesState, refetch: jest.fn(() => Promise.resolve()) }),
    useNotesSearch: () => ({ data: undefined, isError: false, isFetching: false, isPending: true, isPlaceholderData: false, refetch: jest.fn() }),
  };
});

function meeting(overrides: Partial<NotesMeetingSummary>): NotesMeetingSummary {
  return {
    aiActionItemCount: 0,
    aiNotesStatus: null,
    aiNotesUpdatedAt: null,
    aiSummaryMd: "",
    createdAt: "2026-11-30T15:00:00.000Z",
    durationMinutes: 30,
    id: "m1",
    latestRoughNoteUpdatedAt: null,
    organizerName: null,
    recordingCount: 0,
    roughNoteCount: 0,
    scheduledAt: null,
    slug: "m1",
    title: "Meeting",
    transcriptCreatedAt: null,
    ...overrides,
  };
}

beforeEach(() => {
  mockPush.mockClear();
  mockSetParams.mockClear();
});

it("switches to the To-dos section through the tab section hook, with the open count as a badge", async () => {
  mockNotesState = { data: [], error: null, isError: false, isFetching: false, isPending: false };
  await render(<NotesScreen />);
  expect(screen.getByRole("tab", { name: "Notes" })).toBeSelected();
  expect(screen.getByRole("tab", { name: "To-dos, 2" })).toBeTruthy();
  await fireEvent.press(screen.getByTestId("notes-sections-todos"));
  expect(mockSelectSection).toHaveBeenCalledWith("todos");
});

it("lists every meeting with the web's meta line and status, and opens its notes", async () => {
  mockNotesState = {
    data: [
      meeting({ aiNotesStatus: "done", id: "a", organizerName: "Sam", scheduledAt: "2026-11-30T15:00:00.000Z", title: "Design review" }),
      meeting({ aiNotesStatus: "running", id: "b", title: "Standup" }),
      meeting({ id: "c", recordingCount: 1, title: "Retro" }),
      meeting({ id: "d", title: "Coffee" }),
    ],
    error: null,
    isError: false,
    isFetching: false,
    isPending: false,
  };
  await render(<NotesScreen />);

  expect(screen.getByTestId("notes-list")).toBeTruthy();
  expect(screen.getByText("Every meeting summary, in one place.")).toBeTruthy();
  expect(screen.getByTestId("notes-search")).toBeTruthy();
  expect(screen.getByText("Nov 30, 2026, 3:00 PM · 30 min · Hosted by Sam")).toBeTruthy();
  expect(screen.getByText("Summary ready")).toBeTruthy();
  expect(screen.getByText("Generating")).toBeTruthy();
  expect(screen.getByText("Not generated")).toBeTruthy();
  expect(screen.getByText("Not recorded")).toBeTruthy();

  fireEvent.press(screen.getByTestId("notes-row-a"));
  expect(mockPush).toHaveBeenCalledWith({ params: { meetingId: "a", title: "Design review" }, pathname: "/meeting/notes" });
});

it("shows the empty state when there are no notes", async () => {
  mockNotesState = { data: [], error: null, isError: false, isFetching: false, isPending: false };
  await render(<NotesScreen />);
  expect(screen.getByText("No notes yet")).toBeTruthy();
  expect(screen.getByText("Summaries from your meetings will appear here.")).toBeTruthy();
});

it("normalizes statuses like the web", () => {
  expect(normalizeNotesStatus({ aiNotesStatus: "pending", recordingCount: 0, transcriptCreatedAt: null }).label).toBe("Transcribing");
  expect(normalizeNotesStatus({ aiNotesStatus: "failed", recordingCount: 1, transcriptCreatedAt: null }).filter).toBe("failed");
  expect(notesStatusLabel(meeting({ aiNotesStatus: "failed", recordingCount: 1 }))).toBe("Not generated");
});
