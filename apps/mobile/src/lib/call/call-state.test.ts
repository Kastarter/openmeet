import {
  callClock,
  callUiReducer,
  gridColumns,
  initialCallUi,
  networkBars,
  pickSpotlight,
  raisedHands,
  visibleCaptions,
  type CallUiEvent,
  type CallUiState,
  type StageParticipant,
} from "./call-state";
import { decodeCaption, decodeControl, encodePacket, handRaisedAt, participantRole, trimEmoji } from "./protocol";

const run = (events: CallUiEvent[], start: CallUiState = initialCallUi) => events.reduce(callUiReducer, start);
const bytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));

describe("call protocol", () => {
  const host = { identity: "u-host", role: "host" };
  const guest = { identity: "u-guest", role: "participant" };

  it("round-trips a reaction", () => {
    expect(decodeControl(encodePacket({ emoji: "🎉", kind: "reaction" }), guest, "me")).toEqual({ emoji: "🎉", kind: "reaction" });
  });

  it("honours host-only messages only from hosts, and notices only for me", () => {
    const options = bytes({ allowChat: false, allowReactions: true, kind: "options" });
    expect(decodeControl(options, guest, "me")).toBeNull();
    expect(decodeControl(options, host, "me")).toEqual({ allowChat: false, allowReactions: true, kind: "options" });
    expect(decodeControl(bytes({ identity: "me", kind: "ask-unmute" }), host, "me")).toEqual({ identity: "me", kind: "ask-unmute" });
    expect(decodeControl(bytes({ identity: "someone", kind: "ask-unmute" }), host, "me")).toBeNull();
    expect(decodeControl(bytes({ identity: "me", kind: "lower-hand" }), guest, "me")).toBeNull();
    expect(decodeControl(bytes({ kind: "meeting-ended" }), guest, "me")).toBeNull();
    expect(decodeControl(bytes({ kind: "recording", state: "started" }), host, "me")).toEqual({ kind: "recording", state: "started" });
  });

  it("accepts hand packets from their owner, or a host lowering them", () => {
    expect(decodeControl(bytes({ identity: "u-guest", kind: "hand", raisedAt: 5 }), guest, "me")).toEqual({ identity: "u-guest", kind: "hand", raisedAt: 5 });
    expect(decodeControl(bytes({ identity: "u-other", kind: "hand", raisedAt: 5 }), guest, "me")).toBeNull();
    expect(decodeControl(bytes({ identity: "u-guest", kind: "hand", raisedAt: null }), host, "me")).toEqual({ identity: "u-guest", kind: "hand", raisedAt: null });
    expect(decodeControl(bytes({ identity: "u-guest", kind: "hand", raisedAt: 9 }), host, "me")).toBeNull();
  });

  it("drops oversized, malformed and unknown packets", () => {
    expect(decodeControl(bytes({ emoji: "x".repeat(3000), kind: "reaction" }), guest, "me")).toBeNull();
    expect(decodeControl(new TextEncoder().encode("{nope"), guest, "me")).toBeNull();
    expect(decodeControl(bytes({ kind: "teleport" }), host, "me")).toBeNull();
    expect(decodeControl(bytes({ emoji: "🎉", kind: "reaction" }), undefined, "me")).toBeNull();
  });

  it("trims long emoji like the web", () => {
    expect(trimEmoji("🎉🎉🎉🎉🎉🎉").length).toBeLessThanOrEqual(8);
  });

  it("accepts captions only from the agent", () => {
    const caption = bytes({ final: false, id: "c1", kind: "caption", language: "en", speakerId: "u1", speakerName: "Maya", startedAt: 1, text: "Hello" });
    expect(decodeCaption(caption, { identity: "u1" })).toBeNull();
    expect(decodeCaption(caption, { identity: "openmeet-ai" })).toMatchObject({ id: "c1", kind: "caption", text: "Hello" });
    expect(decodeCaption(caption, { identity: "agent-x", isAgent: true })).not.toBeNull();
    expect(decodeCaption(bytes({ id: "c1", kind: "translation", language: "ar", text: "مرحبا" }), { identity: "openmeet-ai" })).toEqual({
      id: "c1",
      kind: "translation",
      language: "ar",
      text: "مرحبا",
    });
    expect(decodeCaption(bytes({ id: "c1", kind: "caption", language: "fr", text: "x" }), { identity: "openmeet-ai" })).toBeNull();
  });

  it("reads hand and role attributes", () => {
    expect(handRaisedAt({ "openmeet.handRaisedAt": "1700000000000" })).toBe(1700000000000);
    expect(handRaisedAt({ "openmeet.handRaisedAt": "" })).toBeNull();
    expect(handRaisedAt(undefined)).toBeNull();
    expect(participantRole({ "openmeet.role": "host" })).toBe("host");
    expect(participantRole({}, JSON.stringify({ role: "participant" }))).toBe("participant");
    expect(participantRole({}, "not json")).toBeUndefined();
  });
});

describe("call ui reducer", () => {
  it("floats reactions and prunes them after their time", () => {
    let state = run([
      { message: { emoji: "👍", kind: "reaction" }, now: 1000, senderName: "Omar", seq: 1, type: "control" },
      { message: { emoji: "🎉", kind: "reaction" }, now: 3000, senderName: "Maya", seq: 2, type: "control" },
    ]);
    expect(state.reactions.map((item) => item.emoji)).toEqual(["👍", "🎉"]);
    state = callUiReducer(state, { now: 5500, type: "prune" });
    expect(state.reactions.map((item) => item.emoji)).toEqual(["🎉"]);
    // No change keeps the same object.
    expect(callUiReducer(state, { now: 5600, type: "prune" })).toBe(state);
  });

  it("hides reactions while the host turned them off", () => {
    const state = run([
      { message: { allowChat: true, allowReactions: false, kind: "options" }, now: 0, senderName: "Host", seq: 1, type: "control" },
      { message: { emoji: "👍", kind: "reaction" }, now: 1, senderName: "Omar", seq: 2, type: "control" },
    ]);
    expect(state.reactions).toHaveLength(0);
    expect(state.options).toEqual({ allowChat: true, allowReactions: false });
  });

  it("replaces interim captions with the final and adds translations", () => {
    const caption = { id: "c1", kind: "caption" as const, language: "en" as const, speakerId: "u1", speakerName: "Maya", startedAt: 1 };
    let state = run([
      { message: { ...caption, final: false, text: "Hel" }, type: "caption" },
      { message: { ...caption, final: false, text: "Hello every" }, type: "caption" },
    ]);
    expect(state.captions).toHaveLength(1);
    state = callUiReducer(state, { message: { ...caption, final: true, text: "Hello everyone." }, type: "caption" });
    state = callUiReducer(state, { message: { ...caption, final: false, text: "late interim" }, type: "caption" });
    expect(state.captions[0]).toMatchObject({ final: true, text: "Hello everyone.", translation: null });
    state = callUiReducer(state, { message: { id: "c1", kind: "translation", language: "ar", text: "مرحبا بالجميع" }, type: "caption" });
    expect(state.captions[0]!.translation).toBe("مرحبا بالجميع");
    expect(visibleCaptions(state.captions)).toHaveLength(1);
  });

  it("queues one notice per kind and dismisses by id", () => {
    let state = run([
      { message: { identity: "me", kind: "ask-unmute" }, now: 0, senderName: "Host", seq: 1, type: "control" },
      { message: { identity: "me", kind: "ask-unmute" }, now: 0, senderName: "Host", seq: 2, type: "control" },
      { notice: { count: 2, id: "knock", kind: "knock" }, type: "notice" },
    ]);
    expect(state.notices.map((notice) => notice.id)).toEqual(["ask-unmute-2", "knock"]);
    state = callUiReducer(state, { id: "ask-unmute-2", type: "dismiss-notice" });
    expect(state.notices.map((notice) => notice.id)).toEqual(["knock"]);
  });

  it("counts unread chat only while the chat is closed", () => {
    let state = run([{ count: 2, type: "chat-received" }]);
    expect(state.unreadChat).toBe(2);
    state = callUiReducer(state, { open: true, type: "chat-open" });
    expect(state.unreadChat).toBe(0);
    state = callUiReducer(state, { count: 3, type: "chat-received" });
    expect(state.unreadChat).toBe(0);
  });

  it("pinning switches to the speaker view", () => {
    const state = run([{ layout: "grid", type: "layout" }, { identity: "u2", type: "pin" }]);
    expect(state).toMatchObject({ layout: "speaker", pinned: "u2" });
  });
});

describe("stage helpers", () => {
  const person = (identity: string, extra: Partial<StageParticipant> = {}): StageParticipant => ({
    hasScreenShare: false,
    identity,
    isLocal: false,
    isSpeaking: false,
    joinedAt: 0,
    lastSpokeAt: 0,
    ...extra,
  });

  it("spotlights pinned, then screen share, then the active speaker, never me when others are here", () => {
    const me = person("me", { isLocal: true, isSpeaking: true, lastSpokeAt: 99 });
    const omar = person("omar", { joinedAt: 1, lastSpokeAt: 10 });
    const priya = person("priya", { joinedAt: 2, isSpeaking: true, lastSpokeAt: 20 });
    expect(pickSpotlight([me, omar, priya], null)).toBe("priya");
    expect(pickSpotlight([me, omar, priya], "omar")).toBe("omar");
    expect(pickSpotlight([me, omar, { ...priya, hasScreenShare: true, isSpeaking: false }], null)).toBe("priya");
    expect(pickSpotlight([me, { ...omar, lastSpokeAt: 0 }, { ...priya, isSpeaking: false, lastSpokeAt: 0 }], null)).toBe("omar");
    expect(pickSpotlight([me], null)).toBe("me");
    expect(pickSpotlight([], null)).toBeNull();
    expect(pickSpotlight([me, omar], "gone")).toBe("omar");
  });

  it("orders raised hands by time", () => {
    expect(
      raisedHands([
        { identity: "a", name: "A", raisedAt: 30 },
        { identity: "b", name: "B", raisedAt: null },
        { identity: "c", name: "C", raisedAt: 10 },
      ]).map((item) => item.identity),
    ).toEqual(["c", "a"]);
  });

  it("lays out the grid and the network bars", () => {
    expect([1, 2, 3, 6, 7].map(gridColumns)).toEqual([1, 1, 2, 2, 3]);
    expect(networkBars("poor")).toEqual({ bars: 1, level: "poor" });
    expect(networkBars(undefined).level).toBe("unknown");
  });

  it("formats the call clock", () => {
    expect(callClock(42)).toBe("0:42");
    expect(callClock(725)).toBe("12:05");
    expect(callClock(3723)).toBe("1:02:03");
  });
});
