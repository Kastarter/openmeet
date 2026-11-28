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
 * - "read the file" (meeting agent) calls `read_meeting_file`, then quotes its list lines;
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

      // The meeting agent (e2e/meeting-agent.spec.ts): "read the file" reads the
      // newest meeting file with read_meeting_file, then quotes what it got back.
      const offered = (body.tools ?? []).map((tool) => (tool as { function?: { name?: string } }).function?.name);
      if (/read the file/i.test(question) && offered.includes("read_meeting_file")) {
        if (!afterTool) {
          const everything = messages.map((message) => textOf(message.content)).join("\n");
          const fileId = [...everything.matchAll(/\(fileId ([A-Za-z0-9_-]+),/g)].at(-1)?.[1];
          send({
            choices: [
              {
                delta: {
                  tool_calls: [
                    {
                      function: { arguments: JSON.stringify({ fileId }), name: "read_meeting_file" },
                      id: "call_stub_read_meeting_file",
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
        const result = textOf([...messages].reverse().find((message) => message.role === "tool")?.content);
        const quoted = result.split("\n").filter((line) => line.startsWith("- ")).join(" ") || "nothing";
        for (const piece of `The file says: ${quoted}`.match(/[^]{1,12}/g) ?? []) send({ choices: [{ delta: { content: piece }, index: 0 }] });
        finish("stop");
        return;
      }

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

      // Space AI (e2e/spaces-ai.spec.ts): edits become suggestions, "budget sheet" creates a card.
      const toolNames = (body.tools ?? []).map((tool) => (tool as { function?: { name?: string } }).function?.name);
      const streamText = (answer: string) => {
        for (const piece of answer.match(/[^]{1,12}/g) ?? []) send({ choices: [{ delta: { content: piece }, index: 0 }] });
        finish("stop");
      };
      // "What does page N say?": quote it from the context, or read it with read_pdf.
      const pageAsked = /\bpage (\d+)\b/i.exec(question)?.[1];
      if (toolNames.includes("read_pdf") && pageAsked) {
        const everything = messages.map((message) => textOf(message.content)).join("\n");
        // The page's first two lines.
        const quoted = new RegExp(`\\[Page ${pageAsked}\\]\\n([^\\n]+(?:\\n[^\\n[]+)?)`).exec(everything)?.[1]?.replace(/\s+/g, " ").slice(0, 160);
        if (quoted) {
          streamText(`Page ${pageAsked} says: ${quoted.trim()}`);
          return;
        }
        if (!afterTool) {
          const full = textOf(lastUser?.content);
          const fileId = /Focused file: .*\(\w+, id ([A-Za-z0-9_-]+)\)/.exec(full)?.[1];
          send({
            choices: [
              {
                delta: {
                  tool_calls: [
                    {
                      function: { arguments: JSON.stringify({ fileId, fromPage: Number(pageAsked), toPage: Number(pageAsked) }), name: "read_pdf" },
                      id: "call_stub_read_pdf",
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
      }
      if (toolNames.includes("suggest_doc_edit") && !afterTool) {
        const full = textOf(lastUser?.content);
        const fileId = /Focused file: .*\(\w+, id ([A-Za-z0-9_-]+)\)/.exec(full)?.[1];
        const selected = /Selected text[^\n]*pointing at:\n"""\n([\s\S]*?)\n"""/.exec(full)?.[1];
        const calls = (list: Array<{ args: unknown; name: string }>) => {
          send({
            choices: [
              {
                delta: {
                  tool_calls: list.map(({ args, name }, index) => ({
                    function: { arguments: JSON.stringify(args), name },
                    id: `call_stub_${name}_${index}`,
                    index,
                    type: "function",
                  })),
                },
                index: 0,
              },
            ],
          });
          finish("tool_calls");
        };
        const call = (name: string, args: unknown) => calls([{ args, name }]);
        // "Ask to change…": revise the attached suggestion in place.
        const revising = /You are revising suggestion (sg_[A-Za-z0-9]+)/.exec(full)?.[1];
        if (revising && /numbered/i.test(question)) {
          call("suggest_doc_edit", { fileId, markdown: "1. **Book the venue**\n2. **Order the food**", suggestionId: revising, summary: "Numbered list" });
          return;
        }
        if (/shorter/i.test(question) && fileId && selected) {
          call("suggest_doc_edit", { fileId, find: selected, markdown: "We ship on Monday.", summary: "Shorter text" });
          return;
        }
        if (/bold and a bulleted list/i.test(question) && fileId && selected) {
          call("suggest_doc_edit", { fileId, find: selected, markdown: "- **Book the venue**\n- **Order the food**", summary: "Bold bulleted list" });
          return;
        }
        if (/tidy/i.test(question) && fileId) {
          calls([
            { args: { fileId, find: "Alpha is first", markdown: "Alpha comes **first**", summary: "Bold first" }, name: "suggest_doc_edit" },
            { args: { fileId, find: "Beta is second", markdown: "Beta comes second", summary: "Reword beta" }, name: "suggest_doc_edit" },
            { args: { fileId, find: "Gamma is third", markdown: "Gamma comes [third](https://example.com/third)", summary: "Link gamma" }, name: "suggest_doc_edit" },
          ]);
          return;
        }
        if (/total/i.test(question) && fileId) {
          call("suggest_sheet_edit", {
            cells: [
              { cell: "C1", value: "Total" },
              { cell: "C2", value: "=A2+B2" },
            ],
            fileId,
            summary: "Add a total column",
          });
          return;
        }
        if (/budget sheet/i.test(question)) {
          call("create_space_sheet", { csv: "Item,Cost\nVenue,1200\nFood,800\nTotal,=SUM(B2:B3)", title: "Event budget" });
          return;
        }
      }
      if (toolNames.includes("suggest_doc_edit") && afterTool) {
        for (const piece of ["Done. Review it ", "on the card."]) send({ choices: [{ delta: { content: piece }, index: 0 }] });
        finish("stop");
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
