import { render, screen } from "@testing-library/react-native";

import JoinScreen from "@/app/join/[id]";

const mockCreateTrack = jest.fn(() => new Promise(() => undefined));
let mockDetail: { data?: unknown; isError: boolean; isPending: boolean } = { isError: false, isPending: true };

jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));
jest.mock("@livekit/react-native", () => ({ VideoView: () => null }));
jest.mock("livekit-client", () => ({
  createLocalVideoTrack: () => mockCreateTrack(),
  Room: { getLocalDevices: () => Promise.resolve([{ deviceId: "cam" }]) },
}));
jest.mock("expo-router", () => ({
  router: { back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
  useLocalSearchParams: () => ({ id: "m1", slug: "abc", title: "Town hall" }),
}));
jest.mock("@/lib/session", () => ({ useApi: () => ({ get: jest.fn() }), useSignedInUser: () => ({ id: "u1", name: "Sam" }) }));
jest.mock("@/lib/queries/meetings", () => ({
  ...jest.requireActual("@/lib/queries/meetings"),
  useMeetingDetail: () => mockDetail,
}));

function detail(meetingType: "regular" | "webinar", isHost: boolean) {
  return { data: { meeting: { meetingType, viewer: { isHost, isOrganizer: isHost, rsvpStatus: null } }, recordings: [] }, isError: false, isPending: false };
}

beforeEach(() => mockCreateTrack.mockClear());

describe("Join screen", () => {
  it("shows a webinar attendee the watch-only note instead of mic and camera, with no preview", async () => {
    mockDetail = detail("webinar", false);
    await render(<JoinScreen />);

    expect(screen.getByText("You're watching as an attendee")).toBeTruthy();
    expect(screen.queryByLabelText("Mic on")).toBeNull();
    expect(screen.queryByLabelText("Camera on")).toBeNull();
    expect(mockCreateTrack).not.toHaveBeenCalled();
  });

  it("gives a webinar host the mic and camera toggles", async () => {
    mockDetail = detail("webinar", true);
    await render(<JoinScreen />);

    expect(screen.queryByText("You're watching as an attendee")).toBeNull();
    expect(screen.getByLabelText("Mic on")).toBeTruthy();
    expect(screen.getByLabelText("Camera on")).toBeTruthy();
  });

  it("keeps the toggles disabled while the meeting detail loads", async () => {
    mockDetail = { isError: false, isPending: true };
    await render(<JoinScreen />);

    expect(screen.getByLabelText("Mic on")).toBeDisabled();
    expect(screen.queryByText("You're watching as an attendee")).toBeNull();
  });
});
