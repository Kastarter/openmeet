import { fireEvent, render, screen } from "@testing-library/react-native";

import { RecordingsView } from "@/components/recordings/recordings-view";
import { WebinarsView } from "@/components/webinars/webinars-view";
import { formatRecordingBytes, formatRecordingDuration, type RecordingSummary } from "@/lib/queries/recordings";
import { groupWebinars, webinarStats, type WebinarSummary } from "@/lib/queries/webinars";

const mockPush = jest.fn();
const mockOpenUrl = jest.fn();
type QueryState<T> = { data?: T[]; error: unknown; isError: boolean; isFetching: boolean; isPending: boolean };
const idle = { error: null, isError: false, isFetching: false, isPending: false };
let mockRecordings: QueryState<RecordingSummary> = { ...idle, data: [] };
let mockWebinars: QueryState<WebinarSummary> = { ...idle, data: [] };

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("expo-router", () => ({ router: { push: (...args: unknown[]) => mockPush(...args) }, Stack: { Screen: () => null } }));
jest.mock("@/lib/session", () => ({ useApi: () => ({ baseUrl: "https://meet.example.com", get: jest.fn() }) }));
jest.mock("@/lib/browser", () => ({ openExternalUrl: (url: string) => mockOpenUrl(url) }));
jest.mock("@/lib/queries/meetings", () => ({
  openJoin: (...args: unknown[]) => jest.requireActual("@/lib/queries/meetings").openJoin(...args),
  useMeetingTimeZone: () => ({ device: "UTC", profile: null, timeZone: "UTC" }),
}));
jest.mock("@/lib/queries/recordings", () => ({
  ...jest.requireActual("@/lib/queries/recordings"),
  useRecordingsQuery: () => ({ ...mockRecordings, refetch: jest.fn(() => Promise.resolve()) }),
}));
jest.mock("@/lib/queries/webinars", () => ({
  ...jest.requireActual("@/lib/queries/webinars"),
  useWebinarsQuery: () => ({ ...mockWebinars, refetch: jest.fn(() => Promise.resolve()) }),
}));

function recording(overrides: Partial<RecordingSummary>): RecordingSummary {
  return {
    canManage: true,
    createdAt: "2026-11-30T15:00:00.000Z",
    durationSeconds: 2700,
    failureReason: null,
    hasTranscript: false,
    id: "r1",
    meetingId: "m1",
    meetingSlug: "m1",
    meetingTitle: "Meeting",
    passwordProtected: false,
    scheduledAt: null,
    sizeBytes: "126353408",
    status: "ready",
    ...overrides,
  };
}

function webinar(overrides: Partial<WebinarSummary>): WebinarSummary {
  return {
    agenda: "",
    answeredQuestionCount: 0,
    attendedCount: 0,
    canManage: false,
    coHostEmails: [],
    durationMinutes: 60,
    editVersion: 1,
    id: "w1",
    inviteeEmails: [],
    isHost: false,
    optionalInviteeEmails: [],
    organizerName: "Sam",
    questionCount: 0,
    registeredCount: 0,
    scheduledAt: "2026-12-03T16:00:00.000Z",
    scheduledTimeZone: "UTC",
    slug: "w1",
    status: "upcoming",
    title: "Webinar",
    ...overrides,
  };
}

beforeEach(() => {
  mockPush.mockClear();
  mockOpenUrl.mockClear();
});

describe("Recordings", () => {
  it("renders rows like the web and opens the player only for ready recordings", async () => {
    mockRecordings = {
      ...idle,
      data: [
        recording({ hasTranscript: true, id: "a", meetingId: "ma", meetingTitle: "Design review", passwordProtected: true }),
        recording({ id: "b", meetingTitle: "Standup", status: "processing" }),
        recording({ failureReason: null, id: "c", meetingTitle: "Retro", status: "failed" }),
      ],
    };
    await render(<RecordingsView />);

    expect(screen.getByText("Play back, share, and manage your meeting recordings.")).toBeTruthy();
    expect(screen.getAllByText("Nov 30, 2026 · 45 min · 120.5 MB")).toHaveLength(2);
    expect(screen.getByText("Ready")).toBeTruthy();
    expect(screen.getByText("Transcript")).toBeTruthy();
    expect(screen.getByText("Password protected")).toBeTruthy();
    expect(screen.getByText("Processing")).toBeTruthy();
    expect(screen.getByText("Failed")).toBeTruthy();
    expect(screen.getByText("Couldn’t process this recording. It may have ended unexpectedly.")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("recordings-row-a"));
    expect(mockPush).toHaveBeenCalledWith({ params: { meetingId: "ma", recordingId: "a" }, pathname: "/meeting/recording" });
    await fireEvent.press(screen.getByTestId("recordings-row-b"));
    expect(mockPush).toHaveBeenCalledTimes(1);
  });

  it("filters by meeting title and shows the search empty state", async () => {
    mockRecordings = { ...idle, data: [recording({ id: "a", meetingTitle: "Design review" })] };
    await render(<RecordingsView />);
    await fireEvent.changeText(screen.getByTestId("recordings-search"), "budget");
    expect(screen.getByText("No recordings match your search")).toBeTruthy();
    expect(screen.getByText("Try a different meeting title.")).toBeTruthy();
  });

  it("shows the empty state when there are no recordings", async () => {
    mockRecordings = { ...idle, data: [] };
    await render(<RecordingsView />);
    expect(screen.getByText("No recordings yet")).toBeTruthy();
    expect(screen.getByText("Recordings from meetings you can access will appear here.")).toBeTruthy();
  });

  it("formats size and duration like the web", () => {
    expect(formatRecordingBytes("0")).toBe("size pending");
    expect(formatRecordingDuration(null)).toBe("Duration pending");
    expect(formatRecordingDuration(3900)).toBe("1 hr 5 min");
  });
});

describe("Webinars", () => {
  const list = [
    webinar({ id: "late", scheduledAt: "2026-12-10T16:00:00.000Z", title: "Later" }),
    webinar({ canManage: true, id: "live", isHost: true, registeredCount: 40, scheduledAt: "2026-12-01T16:00:00.000Z", status: "live", title: "Roadmap" }),
    webinar({ attendedCount: 30, id: "done", questionCount: 1, registeredCount: 40, status: "ended", title: "Launch" }),
    webinar({ id: "off", status: "cancelled", title: "Old" }),
  ];

  it("groups upcoming+live (soonest first) apart from past, like the web", () => {
    const groups = groupWebinars(list, "");
    expect(groups.upcoming.map((item) => item.id)).toEqual(["live", "late"]);
    expect(groups.past.map((item) => item.id)).toEqual(["done", "off"]);
    expect(groupWebinars(list, "sam").upcoming).toHaveLength(2);
    expect(webinarStats(list)).toEqual({ answeredQuestions: 0, attendanceRate: "75%", upcomingCount: 2, upcomingRegistrations: 40 });
  });

  it("shows upcoming rows with LIVE and host badges, and joins through the app's pre-join screen", async () => {
    mockWebinars = { ...idle, data: list };
    await render(<WebinarsView />);

    expect(screen.getByText("Roadmap")).toBeTruthy();
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getByText("Host")).toBeTruthy();
    expect(screen.getByText("40 registered")).toBeTruthy();
    expect(screen.getByText("Dec 1, 4:00 PM UTC · 60 min · Hosted by Sam")).toBeTruthy();
    expect(screen.queryByText("Launch")).toBeNull();

    expect(screen.getByTestId("webinars-join-live")).toHaveProp("accessibilityLabel", "Start Roadmap");
    expect(screen.getByTestId("webinars-join-late")).toHaveProp("accessibilityLabel", "Join Later");
    await fireEvent.press(screen.getByTestId("webinars-join-live"));
    expect(mockPush).toHaveBeenCalledWith({ params: { id: "live", slug: "w1", title: "Roadmap" }, pathname: "/join/[id]" });
    await fireEvent.press(screen.getByTestId("webinars-join-late"));
    expect(mockPush).toHaveBeenLastCalledWith({ params: { id: "late", slug: "w1", title: "Later" }, pathname: "/join/[id]" });
    expect(mockOpenUrl).not.toHaveBeenCalled();
  });

  it("shows past rows with attendance and question badges", async () => {
    mockWebinars = { ...idle, data: list };
    await render(<WebinarsView />);
    await fireEvent.press(screen.getByText("Past"));
    expect(screen.getByText("Launch")).toBeTruthy();
    expect(screen.getByText("30 / 40 attended")).toBeTruthy();
    expect(screen.getByText("1 question")).toBeTruthy();
    expect(screen.getByText("Cancelled")).toBeTruthy();
    expect(screen.queryByText("Roadmap")).toBeNull();
  });

  it("shows the web's empty states", async () => {
    mockWebinars = { ...idle, data: [] };
    await render(<WebinarsView />);
    expect(screen.getByText("No upcoming webinars")).toBeTruthy();
    expect(screen.getByText("Schedule a webinar to reach a larger audience.")).toBeTruthy();
    await fireEvent.press(screen.getByText("Past"));
    expect(screen.getByText("No past webinars found")).toBeTruthy();
  });
});
