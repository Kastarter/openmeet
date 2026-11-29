import { applyMeetingAiEvent, EMPTY_ANSWER, isMeetingAiEvent, NdjsonParser, stripCitationMarkers, type MeetingAiEvent } from "./meeting-ai";

describe("meeting AI stream", () => {
  it("parses NDJSON split at arbitrary points and skips bad lines", () => {
    const parser = new NdjsonParser();
    expect(parser.push('{"type":"text","te')).toEqual([]);
    expect(parser.push('xt":"Hel"}\n{"type":"text","text":"lo"}\nnot json\n{"type":"done"}')).toEqual([
      { text: "Hel", type: "text" },
      { text: "lo", type: "text" },
    ]);
    expect(parser.flush()).toEqual([{ type: "done" }]);
  });

  it("folds text, steps (updated by id), sources, citations and done", () => {
    const events: MeetingAiEvent[] = [
      { step: { id: "s1", kind: "search", label: "Searching", status: "running" }, type: "step" },
      { text: "The plan ", type: "text" },
      { step: { id: "s1", kind: "search", label: "Searched", status: "done" }, type: "step" },
      { source: { title: "Doc", url: "https://x.io" }, type: "source" },
      { source: { title: "Doc", url: "https://x.io" }, type: "source" },
      { text: "is ready [S2].", type: "text" },
      { citations: [{ index: 2, speaker: "Maya", text: "ready", timestamp: "00:01" }], type: "citations" },
      { status: "complete", type: "done" },
    ];
    const answer = events.reduce(applyMeetingAiEvent, EMPTY_ANSWER);
    expect(answer.content).toBe("The plan is ready [S2].");
    expect(answer.parts.steps).toEqual([{ id: "s1", kind: "search", label: "Searched", status: "done" }]);
    expect(answer.parts.sources).toHaveLength(1);
    expect(answer.status).toBe("complete");
    expect(stripCitationMarkers(answer.content, answer.parts.citations)).toBe("The plan is ready [2].");
  });

  it("validates event shapes", () => {
    expect(isMeetingAiEvent({ text: "a", type: "text" })).toBe(true);
    expect(isMeetingAiEvent({ status: "weird", type: "done" })).toBe(false);
    expect(isMeetingAiEvent({ type: "unknown" })).toBe(false);
    expect(isMeetingAiEvent(null)).toBe(false);
  });
});
