import { SseParser, type SseMessage } from "./sse";

function parse(chunks: string[]) {
  const messages: SseMessage[] = [];
  const parser = new SseParser((message) => messages.push(message));
  for (const chunk of chunks) parser.push(chunk);
  return messages;
}

describe("SseParser", () => {
  it("parses named events and the default event type", () => {
    expect(parse(['event: ready\ndata: {"roomId":"r1"}\n\n', "data: plain\n\n"])).toEqual([
      { data: '{"roomId":"r1"}', event: "ready", id: undefined },
      { data: "plain", event: "message", id: undefined },
    ]);
  });

  it("handles events split across chunks at any byte", () => {
    const stream = 'event: message\ndata: {"type":"message.created"}\n\nevent: message\ndata: second\n\n';
    const chunks = stream.split("");
    expect(parse(chunks).map((message) => message.data)).toEqual(['{"type":"message.created"}', "second"]);
  });

  it("ignores heartbeat comments", () => {
    expect(parse([": heartbeat\n\n", ": heartbeat\n\n", "data: x\n\n"])).toHaveLength(1);
  });

  it("joins multi-line data and accepts CRLF, including a CR/LF split between chunks", () => {
    expect(parse(["data: a\r", "\ndata: b\r\n\r\n"])).toEqual([{ data: "a\nb", event: "message", id: undefined }]);
  });

  it("keeps the last id and strips one leading space only", () => {
    expect(parse(["id: 7\ndata:  two spaces\n\n"])).toEqual([{ data: " two spaces", event: "message", id: "7" }]);
  });

  it("drops a half-received event on reset", () => {
    const messages: SseMessage[] = [];
    const parser = new SseParser((message) => messages.push(message));
    parser.push("data: partial");
    parser.reset();
    parser.push("\n\ndata: fresh\n\n");
    expect(messages.map((message) => message.data)).toEqual(["fresh"]);
  });
});
