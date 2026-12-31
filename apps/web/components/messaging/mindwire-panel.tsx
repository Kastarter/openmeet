"use client";

import { Button, Input } from "@openmeet/ui";
import { ArrowLeft, Folder, RefreshCw, Terminal, Trash2 } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { MindwireConnection } from "./mindwire-connection";
import { useConfirmDialog } from "@/components/confirm-dialog";
import {
  agentNames,
  mindwireHeaders,
  type MindwireAgent,
  type MindwireAgentDto,
  type MindwireChatDto,
} from "@/lib/mindwire/contracts";

const AgentThread = lazy(() => import("./mindwire-chat"));
const endpoint = "/api/messaging/mindwire";

async function api<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(endpoint + path, {
    ...init,
    headers: { ...mindwireHeaders, ...(init.body && { "Content-Type": "application/json" }) },
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) throw new Error("Mindwire request failed");
  return payload.data as T;
}

export function useMindwireChats(enabled: boolean) {
  const [chats, setChats] = useState<MindwireChatDto[] | null>(null);
  const [failed, setFailed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const reload = useCallback(() => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    void api<{ chats: MindwireChatDto[] }>("", { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setChats(data.chats);
        setFailed(false);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
  }, []);
  useEffect(() => {
    if (!enabled) return;
    reload();
    window.addEventListener("focus", reload);
    return () => {
      pending.current?.abort();
      window.removeEventListener("focus", reload);
    };
  }, [enabled, reload]);
  return {
    chats, failed, reload,
    add(chat: MindwireChatDto) {
      pending.current?.abort();
      setChats((current) => [chat, ...(current ?? []).filter((item) => item.id !== chat.id)]);
      reload();
    },
  };
}

interface PanelProps {
  id: string;
  isArabic: boolean;
  onBack: () => void;
  onOpen: (id: string) => void;
  list: ReturnType<typeof useMindwireChats>;
}

export function MindwirePanel({ id, isArabic, onBack, onOpen, list }: PanelProps) {
  const [confirm, dialog] = useConfirmDialog();
  const [failed, setFailed] = useState(false);
  const chat = list.chats?.find((item) => item.id === id);
  const loading = <p className="m-auto text-sm text-secondary-foreground" role="status">{isArabic ? "جارٍ التحميل…" : "Loading…"}</p>;

  async function remove() {
    const accepted = await confirm({
      title: isArabic ? "إزالة المحادثة من OpenMeet؟" : "Remove chat from OpenMeet?",
      description: isArabic
        ? "سيبقى السجل على Mindwire. أوقف أي مهمة جارية أولاً."
        : "History stays on Mindwire. Stop any running task first. You won’t be able to reopen this chat here.",
      confirmLabel: isArabic ? "إزالة" : "Remove",
      cancelLabel: isArabic ? "إلغاء" : "Cancel",
      destructive: true,
    });
    if (!accepted) return;
    try {
      await api(`/${id}`, { method: "DELETE" });
      list.reload();
      onBack();
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border px-2 sm:px-4">
        <button
          aria-label={isArabic ? "العودة إلى المحادثات" : "Back to conversations"}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-accent"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="size-5 rtl:-scale-x-100" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold" dir="auto">{chat?.title || (chat ? agentNames[chat.agent] : "Mindwire")}</h2>
          {chat && <p className="truncate text-xs text-secondary-foreground">Mindwire{chat.title && ` · ${agentNames[chat.agent]}`}</p>}
        </div>
        {chat && (
          <button
            aria-label={isArabic ? "إزالة المحادثة" : "Remove chat"}
            className="inline-flex size-11 items-center justify-center rounded-md text-secondary-foreground hover:bg-accent hover:text-destructive"
            onClick={() => void remove()}
            type="button"
          >
            <Trash2 aria-hidden="true" className="size-4" />
          </button>
        )}
      </header>
      {dialog}
      {failed && <p role="alert" className="p-2 text-sm text-destructive">{isArabic ? "تعذرت الإزالة." : "Couldn’t remove this chat."}</p>}
      {id === "new" ? (
        <ConnectAgent isArabic={isArabic} onChange={list.reload} onCreated={(item) => { list.add(item); onOpen(item.id); }} />
      ) : chat ? (
        <Suspense fallback={loading}>
          <AgentThread key={chat.id} chat={chat} isArabic={isArabic} onTurn={list.reload} />
        </Suspense>
      ) : !list.chats && !list.failed ? loading : (
        <div className="m-auto flex flex-col gap-3 text-sm" role="alert">
          {isArabic ? "هذه المحادثة غير متاحة." : "This agent chat is unavailable."}
          <Button appearance="outline" onClick={list.reload} variant="secondary">{isArabic ? "إعادة المحاولة" : "Retry"}</Button>
        </div>
      )}
    </>
  );
}

type Computer = { agents: MindwireAgentDto[]; cwd: string | null; host?: string; project?: string };

function ConnectAgent({ isArabic, onCreated, onChange }: {
  isArabic: boolean;
  onCreated: (chat: MindwireChatDto) => void;
  onChange: () => void;
}) {
  const [confirm, dialog] = useConfirmDialog();
  const [computer, setComputer] = useState<Computer | null>(null);
  const [title, setTitle] = useState("");
  const [choice, setChoice] = useState<MindwireAgent | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const connection = useRef<AbortController | null>(null);
  const status = isArabic
    ? { ready: "جاهز", sign_in: "سجّل الدخول على الجهاز", not_installed: "غير مثبت", unavailable: "غير متاح" }
    : { ready: "Ready", sign_in: "Sign in on host", not_installed: "Not installed", unavailable: "Unavailable" };

  useEffect(() => {
    const controller = new AbortController();
    connection.current = controller;
    void api<Computer>("/agents", { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setComputer(data);
        setChoice(data.agents.find((agent) => agent.status === "ready")?.id ?? null);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  async function connect() {
    const signal = connection.current?.signal;
    setPending(true);
    setFailed(false);
    try {
      const { chat } = await api<{ chat: MindwireChatDto }>("", {
        body: JSON.stringify({ agent: choice, title, project: computer?.project }),
        method: "POST",
        signal,
      });
      if (!signal?.aborted) onCreated(chat);
    } catch {
      if (!signal?.aborted) setFailed(true);
    } finally {
      setPending(false);
    }
  }

  function refresh() {
    setChoice(null);
    setComputer(null);
    setFailed(false);
    setAttempt((n) => n + 1);
  }

  async function disconnect() {
    const accepted = await confirm({
      title: isArabic ? "قطع اتصال Mindwire؟" : "Disconnect Mindwire?",
      description: isArabic
        ? "سيُحذف الرمز المحفوظ وستُخفى المحادثات حتى تعيد الاتصال بالمجلد نفسه. ستستمر المهام الجارية."
        : "OpenMeet will forget the token and hide your chats until you reconnect to this folder. Active tasks will keep running.",
      confirmLabel: isArabic ? "قطع الاتصال" : "Disconnect",
      cancelLabel: isArabic ? "إلغاء" : "Cancel",
      destructive: true,
    });
    if (!accepted) return;
    setPending(true);
    try {
      await api("/connection", {
        method: "DELETE",
        body: JSON.stringify({ project: computer?.project }),
        signal: connection.current?.signal,
      });
      onChange();
      setTitle("");
      refresh();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  if (!computer && !failed) {
    return (
      <p role="status" className="m-auto text-sm text-secondary-foreground">
        {isArabic ? "جارٍ التحقق…" : "Checking agents…"}
      </p>
    );
  }

  if (computer?.cwd === null) {
    return <MindwireConnection isArabic={isArabic} onConnected={() => { onChange(); refresh(); }} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-8">
      {dialog}
      <form
        className="m-auto flex w-full max-w-md flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (choice && !pending) void connect();
        }}
      >
        <div>
          <Terminal aria-hidden="true" className="mb-3 size-6" />
          <h3 className="text-xl font-semibold">{isArabic ? "محادثة وكيل جديدة" : "New agent chat"}</h3>
          <p className="mt-1 text-sm text-secondary-foreground">
            {isArabic ? "محادثة خاصة مع وكيل على جهاز Mindwire. يمكنه تعديل الملفات وتشغيل الأوامر."
              : "Chat privately with a CLI agent on your Mindwire host. It can edit files and run commands."}
          </p>
        </div>
        {computer && (
          <div className="flex items-center gap-2 text-sm text-secondary-foreground">
            <Folder aria-hidden="true" className="size-4 shrink-0" />
            <div className="min-w-0 flex-1 break-all" dir="ltr">
              <span className="block text-xs">{computer.host}</span>
              <code>{computer.cwd}</code>
            </div>
            <Button appearance="ghost" className="min-h-11" variant="secondary" disabled={pending} type="button" onClick={() => void disconnect()}>
              {isArabic ? "قطع الاتصال" : "Disconnect"}
            </Button>
          </div>
        )}
        <fieldset className="flex flex-col gap-2" disabled={pending}>
          <legend className="mb-1 text-sm font-medium">{isArabic ? "الوكيل" : "Agent"}</legend>
          {computer?.agents.map(({ id, status: state }) => (
            <label key={id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 text-sm has-checked:border-primary has-checked:bg-soft-primary has-disabled:cursor-default">
              <input type="radio" name="agent" className="accent-primary" checked={choice === id} disabled={state !== "ready"} onChange={() => setChoice(id)} />
              <span className="flex-1 font-medium">{agentNames[id]}</span>
              <span className="text-xs text-secondary-foreground">{status[state]}</span>
            </label>
          ))}
        </fieldset>
        <Input
          className="h-11"
          name="title"
          label={isArabic ? "اسم المحادثة (اختياري)" : "Chat name (optional)"}
          maxLength={120}
          disabled={pending}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        {(failed || (computer && !choice)) && (
          <p role="alert" className="text-sm text-destructive">
            {isArabic ? "تحقق من تشغيل Mindwire وتسجيل الدخول إلى الوكيل على الجهاز، ثم أعد المحاولة."
              : "Check that Mindwire is running and the CLI is installed and signed in on the host, then refresh."}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button appearance="ghost" className="min-h-11" variant="secondary" type="button" disabled={pending || (!computer && !failed)}
            onClick={refresh}>
            <RefreshCw aria-hidden="true" className="size-4" />
            {isArabic ? "تحديث" : "Refresh"}
          </Button>
          <Button className="min-h-11" type="submit" disabled={pending || !choice}>
            {pending ? (isArabic ? "جارٍ الاتصال…" : "Connecting…") : (isArabic ? "ربط الوكيل" : "Connect agent")}
          </Button>
        </div>
      </form>
    </div>
  );
}
