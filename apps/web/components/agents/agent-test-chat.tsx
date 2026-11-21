"use client";

import { AgentAvatar, AIInput, AIMessage, Button } from "@openmeet/ui";
import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { agentsApi } from "@/components/agents/agents-api";
import type { AgentAvatarColor } from "@/lib/agents/catalog";

type TestTurn = {
  content: string;
  role: "assistant" | "user";
  toolCalls?: Array<{ name: string; ok: boolean }>;
};

/**
 * Private chat with the saved agent, before or after publishing. Posting to
 * conversations is turned off here; everything else runs for real.
 */
export function AgentTestChat({
  agent,
  beforeSend,
}: {
  agent: { avatarColor: AgentAvatarColor; avatarUrl: string | null; id: string; name: string };
  beforeSend?: () => Promise<boolean>;
}) {
  const [turns, setTurns] = useState<TestTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Scroll the transcript itself; scrollIntoView would also move the page.
  useEffect(() => {
    const list = listRef.current;
    if (list && (turns.length || pending)) list.scrollTop = list.scrollHeight;
  }, [turns, pending]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || pending) return;
    setError(null);
    if (beforeSend && !(await beforeSend())) return;
    const next: TestTurn[] = [...turns, { content, role: "user" }];
    setTurns(next);
    setPending(true);
    try {
      const result = await agentsApi.test(
        agent.id,
        next.map(({ content: body, role }) => ({ content: body, role })),
      );
      setTurns([...next, { content: result.text, role: "assistant", toolCalls: result.toolCalls }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The agent could not answer.");
      setTurns(turns);
    } finally {
      setPending(false);
    }
  };

  const avatar = <AgentAvatar color={agent.avatarColor} name={agent.name} size="sm" src={agent.avatarUrl} />;

  return (
    <section
      aria-label="Test chat"
      className="flex h-[560px] min-h-0 flex-col overflow-clip rounded-2xl border border-border bg-card lg:h-[calc(100dvh-180px)]"
    >
      <header className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">Test chat</h2>
          <p className="text-xs text-muted-foreground">Only you see this. Posting messages is turned off.</p>
        </div>
        <Button
          appearance="ghost"
          aria-label="Clear test chat"
          className="min-h-9"
          disabled={!turns.length || pending}
          onClick={() => setTurns([])}
          size="sm"
          startIcon={<RotateCcw className="size-4" />}
          variant="secondary"
        >
          Clear
        </Button>
      </header>
      <div aria-live="polite" ref={listRef} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        {turns.length === 0 && !pending ? (
          <div className="m-auto flex max-w-xs flex-col items-center gap-2 text-center">
            <AgentAvatar color={agent.avatarColor} name={agent.name} size="lg" src={agent.avatarUrl} />
            <p className="text-sm font-medium">Try {agent.name}</p>
            <p className="text-sm text-muted-foreground">Ask what your teammates would ask. Unsaved changes are saved first.</p>
          </div>
        ) : null}
        {turns.map((turn, index) =>
          turn.role === "user" ? (
            <AIMessage compact content={turn.content} key={index} type="sent" />
          ) : (
            <div className="flex flex-col gap-1.5" key={index}>
              <AIMessage avatar={avatar} content={turn.content} senderName={agent.name} />
              {turn.toolCalls?.length ? (
                <ul aria-label="Tools used" className="flex flex-wrap gap-1.5 ps-9">
                  {turn.toolCalls.map((call, callIndex) => (
                    <li
                      className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-secondary-foreground"
                      key={callIndex}
                    >
                      {call.ok ? (
                        <CircleCheck aria-label="Succeeded" className="size-3 text-success" />
                      ) : (
                        <CircleX aria-label="Failed" className="size-3 text-destructive" />
                      )}
                      {call.name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ),
        )}
        {pending ? <AIMessage avatar={avatar} isTyping senderName={agent.name} /> : null}
        {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      </div>
      <div className="border-t border-border-subtle p-3">
        <AIInput disabled={pending} onSubmit={(value) => void send(value)} placeholder={`Message ${agent.name}`} />
      </div>
    </section>
  );
}
