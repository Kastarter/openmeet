import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import { ParticipantEvent } from "livekit-client";

import { ATTENDEE_NOTE, MediaControls } from "@/components/call/media-controls";
import { useCanPublish } from "@/lib/call/use-participant";

// The design system's sheet loads gesture-handler bindings that need a UI runtime.
jest.mock("@/ui/sheet", () => ({ Sheet: () => null }));

describe("MediaControls", () => {
  it("offers mic and camera to a participant who can publish", async () => {
    const onToggleMic = jest.fn();
    const onToggleCamera = jest.fn();
    await render(<MediaControls cameraOn={false} canPublish micOn onToggleCamera={onToggleCamera} onToggleMic={onToggleMic} />);

    expect(screen.queryByTestId("call-attendee-note")).toBeNull();
    await fireEvent.press(screen.getByTestId("call-mic"));
    await fireEvent.press(screen.getByTestId("call-camera"));
    expect(onToggleMic).toHaveBeenCalledTimes(1);
    expect(onToggleCamera).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Mute")).toBeTruthy();
    expect(screen.getByLabelText("Start video")).toBeTruthy();
  });

  it("shows a watch-only note instead of mic and camera when publishing is not allowed", async () => {
    const onToggleMic = jest.fn();
    const onToggleCamera = jest.fn();
    await render(<MediaControls cameraOn={false} canPublish={false} micOn={false} onToggleCamera={onToggleCamera} onToggleMic={onToggleMic} />);

    expect(screen.queryByTestId("call-mic")).toBeNull();
    expect(screen.queryByTestId("call-camera")).toBeNull();
    expect(screen.getByLabelText(ATTENDEE_NOTE)).toBeTruthy();
    expect(screen.getByText("You're watching as an attendee")).toBeTruthy();
    expect(onToggleMic).not.toHaveBeenCalled();
    expect(onToggleCamera).not.toHaveBeenCalled();
  });
});

describe("useCanPublish", () => {
  function fakeParticipant(canPublish: boolean | undefined) {
    const listeners = new Map<string, () => void>();
    return {
      emit: (event: string) => listeners.get(event)?.(),
      off: (event: string) => listeners.delete(event),
      on: (event: string, listener: () => void) => listeners.set(event, listener),
      permissions: canPublish === undefined ? undefined : { canPublish },
    };
  }

  it("uses the grant's role until LiveKit reports permissions", async () => {
    const { result } = await renderHook(() => useCanPublish(fakeParticipant(undefined) as never, false));
    expect(result.current).toBe(false);
  });

  it("follows the participant's permissions as they change", async () => {
    const participant = fakeParticipant(false);
    const { result } = await renderHook(() => useCanPublish(participant as never, true));
    expect(result.current).toBe(false);

    await act(async () => {
      participant.permissions = { canPublish: true };
      participant.emit(ParticipantEvent.ParticipantPermissionsChanged);
    });
    expect(result.current).toBe(true);
  });
});
