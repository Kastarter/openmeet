export interface SseMessage {
  data: string;
  /** `message` when the server sent no `event:` line. */
  event: string;
  id?: string;
}

/**
 * Incremental Server-Sent Events parser (the WHATWG event-stream format).
 * Feed it decoded text chunks as they arrive; it calls `onMessage` for each
 * complete event and ignores comments (`: heartbeat`). Chunks may split lines
 * or CRLF pairs anywhere.
 */
export class SseParser {
  private buffer = "";
  private data: string[] = [];
  private event = "";
  private id: string | undefined;

  constructor(private readonly onMessage: (message: SseMessage) => void) {}

  push(chunk: string) {
    this.buffer += chunk;
    for (;;) {
      const match = /\r\n|\r|\n/.exec(this.buffer);
      if (!match) break;
      // A lone "\r" at the very end may be the first half of "\r\n".
      if (match[0] === "\r" && match.index === this.buffer.length - 1) break;
      const line = this.buffer.slice(0, match.index);
      this.buffer = this.buffer.slice(match.index + match[0].length);
      this.line(line);
    }
  }

  /** Drops any half-received event (call when a connection ends). */
  reset() {
    this.buffer = "";
    this.data = [];
    this.event = "";
    this.id = undefined;
  }

  private line(line: string) {
    if (line === "") {
      if (this.data.length > 0) {
        this.onMessage({ data: this.data.join("\n"), event: this.event || "message", id: this.id });
      }
      this.data = [];
      this.event = "";
      return;
    }
    if (line.startsWith(":")) return;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    let value = colon === -1 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "data") this.data.push(value);
    else if (field === "event") this.event = value;
    else if (field === "id" && !value.includes("\0")) this.id = value;
  }
}
