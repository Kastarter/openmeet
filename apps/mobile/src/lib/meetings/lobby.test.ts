import { initialLobby, lobbyEffect, lobbyReducer, waitedLabel, type LobbyEvent, type LobbyState } from "./lobby";

function run(events: LobbyEvent[], start: LobbyState = initialLobby) {
  return events.reduce(lobbyReducer, start);
}

const waiting = { decidedAt: null, id: "req1", requestedAt: "2026-11-29T10:00:00.000Z", status: "waiting" as const };

describe("lobby", () => {
  it("joins straight in when the token is granted", () => {
    const state = run([{ type: "join" }]);
    expect(state.phase).toBe("joining");
    expect(lobbyEffect(state)).toBe("request-token");
    const joined = lobbyReducer(state, { type: "token-ok" });
    expect(joined.phase).toBe("admitted");
    expect(lobbyEffect(joined)).toBe("connect");
    expect(joined.waited).toBe(false);
  });

  it("knocks on admission_required, waits, and rejoins once admitted", () => {
    let state = run([{ type: "join" }, { code: "admission_required", message: "", type: "token-error" }]);
    expect(state.phase).toBe("knocking");
    expect(lobbyEffect(state)).toBe("knock");
    state = lobbyReducer(state, { request: waiting, type: "knocked" });
    expect(state).toMatchObject({ phase: "waiting", requestId: "req1", waited: true });
    expect(lobbyEffect(state)).toBe("poll");
    // Still waiting: nothing changes (same object, no re-render).
    expect(lobbyReducer(state, { lobbyEnabled: true, request: waiting, type: "poll" })).toBe(state);
    state = lobbyReducer(state, { lobbyEnabled: true, request: { ...waiting, status: "admitted" }, type: "poll" });
    expect(state.phase).toBe("joining");
    expect(lobbyReducer(state, { type: "token-ok" }).phase).toBe("admitted");
  });

  it("shows a denial and knocks again on the next join", () => {
    let state = run([
      { type: "join" },
      { code: "admission_required", message: "", type: "token-error" },
      { request: waiting, type: "knocked" },
      { lobbyEnabled: true, request: { ...waiting, status: "denied" }, type: "poll" },
    ]);
    expect(state.phase).toBe("denied");
    expect(lobbyEffect(state)).toBeNull();
    state = lobbyReducer(state, { type: "join" });
    expect(state.phase).toBe("knocking");
  });

  it("treats admission_denied from the token route as a denial", () => {
    expect(run([{ type: "join" }, { code: "admission_denied", message: "", type: "token-error" }]).phase).toBe("denied");
  });

  it("asks for a token again when the host turns the waiting room off", () => {
    const state = run([
      { type: "join" },
      { code: "admission_required", message: "", type: "token-error" },
      { request: waiting, type: "knocked" },
      { lobbyEnabled: false, request: null, type: "poll" },
    ]);
    expect(state.phase).toBe("joining");
  });

  it("goes in directly when the knock says it is not needed", () => {
    const state = run([{ type: "join" }, { code: "admission_required", message: "", type: "token-error" }, { type: "knock-not-needed" }]);
    expect(state.phase).toBe("joining");
  });

  it("closes on ended or missing meetings and errors otherwise", () => {
    expect(run([{ type: "join" }, { code: "ended", message: "", type: "token-error" }])).toMatchObject({
      message: "This meeting has ended.",
      phase: "closed",
    });
    expect(run([{ type: "join" }, { code: "not_found", message: "", type: "token-error" }]).phase).toBe("closed");
    expect(run([{ type: "join" }, { code: undefined, message: "Network down", type: "token-error" }])).toMatchObject({
      message: "Network down",
      phase: "error",
    });
    expect(run([{ type: "join" }, { closed: true, message: "Admission is closed for this meeting.", type: "knock-error" }]).phase).toBe("closed");
  });

  it("ignores polls when not waiting and double joins", () => {
    const joining = run([{ type: "join" }]);
    expect(lobbyReducer(joining, { type: "join" })).toBe(joining);
    expect(lobbyReducer(joining, { lobbyEnabled: false, request: null, type: "poll" })).toBe(joining);
  });

  it("resets on cancel and when the meeting ends while waiting", () => {
    const waitingState = run([{ type: "join" }, { code: "admission_required", message: "", type: "token-error" }, { request: waiting, type: "knocked" }]);
    expect(lobbyReducer(waitingState, { type: "cancel" })).toEqual(initialLobby);
    expect(lobbyReducer(waitingState, { type: "meeting-ended" }).phase).toBe("closed");
  });

  it("formats the time waited", () => {
    expect(waitedLabel("2026-11-29T10:00:00.000Z", Date.parse("2026-11-29T10:01:05Z"))).toBe("1:05");
    expect(waitedLabel(null, 0)).toBe("");
  });
});
