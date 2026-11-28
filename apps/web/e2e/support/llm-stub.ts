import http from "node:http";

/**
 * A tiny OpenAI-compatible `/v1/chat/completions` server for e2e runs, so no
 * paid model is called. Start the app with
 *
 *   LLM_PROVIDER=openai-compatible LLM_OPENAI_BASE_URL=http://127.0.0.1:<port>/v1 LLM_OPENAI_MODEL=stub
 *
 * Replies (streamed when asked):
 * - a question containing "write up" first calls `create_meeting_file`, then answers;
 * - "slowly" streams for about 10 s, so Stop can be pressed mid-answer;
 * - anything else: "Stub answer: <question>".
 * Every request body is kept in `requests` for assertions about the context.
 */

type ChatMessage = { content?: unknown; role: string; tool_calls?: unknown };
type ChatRequest = { messages?: ChatMessage[]; stream?: boolean; tools?: unknown[] };

function textOf(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (part && typeof part === "object" && "text" in part ? String((part as { text: unknown }).text) : ""))
      .join("");
  }
  return "";
}

export async function startLlmStub(port: number) {
  const requests: ChatRequest[] = [];
  const server = http.createServer((request, response) => {
    let raw = "";
    request.on("data", (chunk) => (raw += chunk));
    request.on("end", () => {
      if (!request.url?.endsWith("/chat/completions")) {
        response.writeHead(404).end();
        return;
      }
      const body = JSON.parse(raw || "{}") as ChatRequest;
      requests.push(body);
      const messages = body.messages ?? [];
      const lastUser = [...messages].reverse().find((message) => message.role === "user");
      const question = textOf(lastUser?.content).trim().split("\n").at(-1) ?? "";
      const afterTool = messages.some((message) => message.role === "tool");

      if (!body.stream) {
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(
          JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: "Stub", role: "assistant" } }] }),
        );
        return;
      }

      response.writeHead(200, { "Cache-Control": "no-cache", "Content-Type": "text/event-stream" });
      let closed = false;
      response.on("close", () => (closed = true));
      const send = (payload: unknown) => {
        if (!closed) response.write(`data: ${JSON.stringify(payload)}\n\n`);
      };
      const finish = (reason: string) => {
        send({ choices: [{ delta: {}, finish_reason: reason, index: 0 }] });
        if (!closed) response.end("data: [DONE]\n\n");
      };

      if (/write up/i.test(question) && body.tools?.length && !afterTool) {
        send({
          choices: [
            {
              delta: {
                tool_calls: [
                  {
                    function: {
                      arguments: JSON.stringify({ content: "# Action items\n\n- Ship the agent", title: "Agent action items" }),
                      name: "create_meeting_file",
                    },
                    id: "call_stub_file",
                    index: 0,
                    type: "function",
                  },
                ],
              },
              index: 0,
            },
          ],
        });
        finish("tool_calls");
        return;
      }

      if (/slowly/i.test(question)) {
        // A slow, chunked answer: a pause before the first token (so the
        // "working" state can be seen), then a word every 250 ms.
        let sent = 0;
        let timer: ReturnType<typeof setInterval> | undefined;
        setTimeout(() => {
          timer = setInterval(() => {
            if (closed || sent >= 40) {
              clearInterval(timer);
              finish("stop");
              return;
            }
            sent += 1;
            send({ choices: [{ delta: { content: `word${sent} ` }, index: 0 }] });
          }, 250);
        }, 1_500);
        return;
      }

      const answer = afterTool ? "I wrote the action items file." : `Stub answer: ${question.slice(0, 80)}`;
      for (const piece of answer.match(/.{1,12}/g) ?? []) send({ choices: [{ delta: { content: piece }, index: 0 }] });
      finish("stop");
    });
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  return {
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
    requests,
  };
}
