"use client";

import { Button, cn, toast } from "@openmeet/ui";
import { ArrowUp, Check, MessageSquare, RotateCcw, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { SpaceAnchor } from "@/lib/spaces/anchors";
import type { SpaceRole } from "@/lib/spaces/shared";
import type { SpacePersonDto, SpaceThreadDto } from "@/lib/spaces/types";

import { spaceFetch, type SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import { PresenceAvatar } from "./presence";

/* -------------------------------------------------------------------------- */
/* Data                                                                       */
/* -------------------------------------------------------------------------- */

const PeopleContext = createContext<SpacePersonDto[]>([]);

export function SpacePeopleProvider({ children, target }: { children: ReactNode; target: SpaceApiTarget }) {
  const [people, setPeople] = useState<SpacePersonDto[]>([]);
  useEffect(() => {
    let cancelled = false;
    spaceFetch<{ people: SpacePersonDto[] }>(target, "/people")
      .then((body) => {
        if (!cancelled) setPeople(body.people);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [target]);
  return <PeopleContext.Provider value={people}>{children}</PeopleContext.Provider>;
}

export interface CommentsController {
  activeThreadId: string | null;
  canComment: boolean;
  /** A spot picked for a new thread, waiting for its first comment. */
  draft: { anchor: SpaceAnchor; label: string } | null;
  me: PresenceUser;
  role: SpaceRole;
  setActiveThreadId: (id: string | null) => void;
  setDraft: (draft: { anchor: SpaceAnchor; label: string } | null) => void;
  setShowResolved: (value: boolean) => void;
  showResolved: boolean;
  startThread: (body: string, mentions: string[]) => Promise<boolean>;
  reply: (threadId: string, body: string, mentions: string[]) => Promise<boolean>;
  resolve: (threadId: string, resolved: boolean) => Promise<void>;
  threads: SpaceThreadDto[];
  /** Threads shown on the content (open ones, plus resolved when toggled). */
  visibleThreads: SpaceThreadDto[];
}

export function useItemComments({
  initialThreadId,
  itemId,
  me,
  role,
  target,
  version,
}: {
  initialThreadId: string | null;
  itemId: string;
  me: PresenceUser;
  role: SpaceRole;
  target: SpaceApiTarget;
  version: number;
}): CommentsController {
  const [threads, setThreads] = useState<SpaceThreadDto[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialThreadId);
  const [draft, setDraft] = useState<{ anchor: SpaceAnchor; label: string } | null>(null);
  const [showResolved, setShowResolved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void spaceFetch<{ threads: SpaceThreadDto[] }>(target, "/threads", { params: { itemId }, signal })
      .then((body) => {
        if (!signal.aborted) setThreads(body.threads);
      })
      .catch(() => {
        // Keep the last snapshot until another collaboration signal.
      });
    return () => controller.abort();
  }, [itemId, target, version]);

  const upsert = useCallback((thread: SpaceThreadDto | null) => {
    if (!thread) return;
    setThreads((current) => {
      const index = current.findIndex((entry) => entry.id === thread.id);
      if (index === -1) return [...current, thread];
      const next = [...current];
      next[index] = thread;
      return next;
    });
  }, []);

  const startThread = useCallback(
    async (body: string, mentions: string[]) => {
      if (!draft) return false;
      try {
        const result = await spaceFetch<{ thread: SpaceThreadDto | null }>(target, "/threads", {
          json: { anchor: draft.anchor, body, itemId, mentions },
          method: "POST",
        });
        upsert(result.thread);
        setDraft(null);
        if (result.thread) setActiveThreadId(result.thread.id);
        return true;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not post the comment.");
        return false;
      }
    },
    [draft, itemId, target, upsert],
  );

  const reply = useCallback(
    async (threadId: string, body: string, mentions: string[]) => {
      try {
        const result = await spaceFetch<{ thread: SpaceThreadDto | null }>(
          target,
          `/threads/${encodeURIComponent(threadId)}/comments`,
          { json: { body, mentions }, method: "POST" },
        );
        upsert(result.thread);
        return true;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not post the reply.");
        return false;
      }
    },
    [target, upsert],
  );

  const resolve = useCallback(
    async (threadId: string, resolved: boolean) => {
      try {
        const result = await spaceFetch<{ thread: SpaceThreadDto | null }>(target, `/threads/${encodeURIComponent(threadId)}`, {
          json: { resolved },
          method: "PATCH",
        });
        upsert(result.thread);
        if (resolved) setActiveThreadId((current) => (current === threadId ? null : current));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not update the thread.");
      }
    },
    [target, upsert],
  );

  const visibleThreads = useMemo(
    () => threads.filter((thread) => showResolved || !thread.resolvedAt || thread.id === activeThreadId),
    [activeThreadId, showResolved, threads],
  );

  return {
    activeThreadId,
    canComment: true,
    draft,
    me,
    reply,
    resolve,
    role,
    setActiveThreadId,
    setDraft,
    setShowResolved,
    showResolved,
    startThread,
    threads,
    visibleThreads,
  };
}

/* -------------------------------------------------------------------------- */
/* Composer with @mentions                                                    */
/* -------------------------------------------------------------------------- */

export function CommentComposer({
  autoFocus,
  onCancel,
  onSubmit,
  placeholder,
  testId,
}: {
  autoFocus?: boolean;
  onCancel?: () => void;
  onSubmit: (body: string, mentions: string[]) => Promise<boolean>;
  placeholder: string;
  testId?: string;
}) {
  const people = useContext(PeopleContext);
  const [value, setValue] = useState("");
  const [mentions, setMentions] = useState<Map<string, string>>(new Map());
  const [query, setQuery] = useState<{ start: number; text: string } | null>(null);
  const [highlight, setHighlight] = useState(0);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaretRef = useRef<number | null>(null);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  const matches = useMemo(() => {
    if (!query) return [];
    const text = query.text.toLowerCase();
    return people.filter((person) => person.name.toLowerCase().includes(text)).slice(0, 6);
  }, [people, query]);

  const updateQuery = (text: string, caret: number) => {
    const before = text.slice(0, caret);
    const match = /(^|\s)@([^\s@]{0,30})$/.exec(before);
    setQuery(match ? { start: caret - match[2].length - 1, text: match[2] } : null);
    setHighlight(0);
  };

  const pick = (person: SpacePersonDto) => {
    if (!query) return;
    const textarea = textareaRef.current;
    const caret = textarea?.selectionStart ?? value.length;
    const next = `${value.slice(0, query.start)}@${person.name} ${value.slice(caret)}`;
    setValue(next);
    setMentions((current) => new Map(current).set(person.id, person.name));
    setQuery(null);
    pendingCaretRef.current = query.start + person.name.length + 2;
  };

  // Put the caret after an inserted mention in the same commit as the text.
  useLayoutEffect(() => {
    const caret = pendingCaretRef.current;
    if (caret === null) return;
    pendingCaretRef.current = null;
    textareaRef.current?.setSelectionRange(caret, caret);
    textareaRef.current?.focus();
  }, [value]);

  const submit = async () => {
    const body = value.trim();
    if (!body || sending) return;
    setSending(true);
    const ids = [...mentions.entries()].filter(([, name]) => body.includes(`@${name}`)).map(([id]) => id);
    const ok = await onSubmit(body, ids);
    setSending(false);
    if (ok) {
      setValue("");
      setMentions(new Map());
    }
  };

  return (
    <div className="relative" data-space-keep-escape="">
      <div className="flex items-end gap-1.5 rounded-xl border border-input bg-background p-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
        <textarea
          aria-label={placeholder}
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-1.5 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          data-testid={testId}
          maxLength={4000}
          onChange={(event) => {
            setValue(event.target.value);
            updateQuery(event.target.value, event.target.selectionStart);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(160, event.target.scrollHeight)}px`;
          }}
          onKeyDown={(event) => {
            if (query && matches.length) {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setHighlight((index) => (index + 1) % matches.length);
                return;
              }
              if (event.key === "ArrowUp") {
                event.preventDefault();
                setHighlight((index) => (index - 1 + matches.length) % matches.length);
                return;
              }
              if (event.key === "Enter" || event.key === "Tab") {
                event.preventDefault();
                pick(matches[highlight]);
                return;
              }
            }
            if (event.key === "Escape") {
              event.stopPropagation();
              event.preventDefault();
              if (query) setQuery(null);
              else onCancel?.();
              return;
            }
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void submit();
            }
          }}
          onSelect={(event) => updateQuery(event.currentTarget.value, event.currentTarget.selectionStart)}
          placeholder={placeholder}
          ref={textareaRef}
          rows={1}
          value={value}
        />
        <Button
          aria-label="Post comment"
          className="size-8 shrink-0"
          data-testid={testId ? `${testId}-send` : undefined}
          disabled={!value.trim()}
          iconOnly
          loading={sending}
          onClick={() => void submit()}
          shape="round"
          size="icon-sm"
        >
          <ArrowUp className="size-4" />
        </Button>
      </div>
      {query && matches.length ? (
        <ul
          className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-lg border border-border bg-dialog-raised p-1 shadow-lg"
          role="listbox"
        >
          {matches.map((person, index) => (
            <li key={person.id}>
              <button
                aria-selected={index === highlight}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm",
                  index === highlight ? "bg-accent" : "hover:bg-accent",
                )}
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(person);
                }}
                role="option"
                type="button"
              >
                <PresenceAvatar size="xs" user={{ ...person, role: "edit" }} />
                {person.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Threads                                                                    */
/* -------------------------------------------------------------------------- */

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });

function timeAgo(iso: string) {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  if (Math.abs(seconds) < 45) return "now";
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(new Date(iso));
}

function CommentBody({ body, names }: { body: string; names: string[] }) {
  if (names.length === 0) return <>{body}</>;
  const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(@(?:${escaped.join("|")}))`, "g");
  return (
    <>
      {body.split(pattern).map((part, index) =>
        index % 2 === 1 ? (
          <span className="rounded bg-soft-primary px-0.5 font-medium text-soft-primary-foreground" key={index}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function ThreadCard({
  active,
  controller,
  index,
  label,
  onActivate,
  thread,
}: {
  active: boolean;
  controller: CommentsController;
  index: number;
  label?: string;
  onActivate: () => void;
  thread: SpaceThreadDto;
}) {
  const people = useContext(PeopleContext);
  const names = useMemo(() => {
    const ids = new Set(thread.comments.flatMap((comment) => comment.mentions));
    return people.filter((person) => ids.has(person.id)).map((person) => person.name);
  }, [people, thread.comments]);
  const canResolve = controller.role === "edit" || thread.createdById === controller.me.id;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [active]);

  return (
    <article
      aria-label={`Thread ${index}`}
      className={cn(
        "rounded-xl border bg-dialog p-3 transition-shadow",
        active ? "border-primary/50 shadow-md ring-1 ring-primary/20" : "border-border hover:border-border-prominent",
        thread.resolvedAt && "opacity-70",
      )}
      data-testid="space-thread"
      onClick={onActivate}
      ref={ref}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
          {index}
        </span>
        {label ? <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{label}</span> : <span className="flex-1" />}
        {canResolve ? (
          <Button
            appearance="ghost"
            aria-label={thread.resolvedAt ? "Reopen thread" : "Resolve thread"}
            className="size-7"
            data-testid="space-thread-resolve"
            iconOnly
            onClick={(event) => {
              event.stopPropagation();
              void controller.resolve(thread.id, !thread.resolvedAt);
            }}
            size="icon-xs"
            variant="secondary"
          >
            {thread.resolvedAt ? <RotateCcw className="size-3.5" /> : <Check className="size-3.5" />}
          </Button>
        ) : null}
      </div>
      <ol className="space-y-3">
        {thread.comments.map((comment) => (
          <li className="flex gap-2" key={comment.id}>
            <PresenceAvatar size="xs" user={{ ...comment.author, role: "edit" }} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-1.5 text-xs">
                <span className="truncate font-semibold text-foreground">{comment.author.name}</span>
                <time className="shrink-0 text-muted-foreground" dateTime={comment.createdAt}>
                  {timeAgo(comment.createdAt)}
                </time>
              </p>
              <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-foreground" data-testid="space-comment-body">
                <CommentBody body={comment.body} names={names} />
              </p>
            </div>
          </li>
        ))}
      </ol>
      {thread.resolvedAt ? (
        <p className="mt-2 text-xs text-muted-foreground">Resolved by {thread.resolvedBy?.name ?? "someone"}</p>
      ) : null}
      {active ? (
        <div className="mt-3" onClick={(event) => event.stopPropagation()}>
          <CommentComposer
            onSubmit={(body, mentions) => controller.reply(thread.id, body, mentions)}
            placeholder="Reply"
            testId="space-reply-input"
          />
        </div>
      ) : null}
    </article>
  );
}

/** Numbering shared by the panel and the pins drawn on the content. */
export function threadNumbers(threads: SpaceThreadDto[]) {
  return new Map(threads.map((thread, index) => [thread.id, index + 1]));
}

export function CommentsPanel({
  controller,
  labelFor,
  onClose,
}: {
  controller: CommentsController;
  labelFor?: (thread: SpaceThreadDto) => string | undefined;
  onClose: () => void;
}) {
  const numbers = threadNumbers(controller.threads);
  const resolvedCount = controller.threads.filter((thread) => thread.resolvedAt).length;
  const shown = controller.threads.filter((thread) => controller.showResolved || !thread.resolvedAt);

  return (
    <aside
      aria-label="Comments"
      className="absolute inset-y-0 right-0 z-20 flex w-full flex-col border-s border-border bg-dialog shadow-xl sm:w-[340px] lg:static lg:shadow-none"
      data-testid="space-comments"
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
        <MessageSquare className="size-4 text-muted-foreground" />
        <h3 className="flex-1 text-sm font-semibold text-foreground">Comments</h3>
        {resolvedCount ? (
          <button
            className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            onClick={() => controller.setShowResolved(!controller.showResolved)}
            type="button"
          >
            {controller.showResolved ? "Hide resolved" : `Show resolved (${resolvedCount})`}
          </button>
        ) : null}
        <Button
          appearance="ghost"
          aria-label="Close comments"
          className="size-8"
          iconOnly
          onClick={onClose}
          size="icon-xs"
          variant="secondary"
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3" data-canvas-scroll="">
        {controller.draft ? (
          <div className="rounded-xl border border-primary/50 bg-dialog p-3 shadow-md ring-1 ring-primary/20">
            <p className="mb-2 truncate text-xs text-muted-foreground">New comment · {controller.draft.label}</p>
            <CommentComposer
              autoFocus
              onCancel={() => controller.setDraft(null)}
              onSubmit={controller.startThread}
              placeholder="Add a comment. Type @ to mention someone"
              testId="space-new-comment-input"
            />
          </div>
        ) : null}
        {shown.length === 0 && !controller.draft ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium text-foreground">No comments yet</p>
            <p className="mt-1 text-xs text-muted-foreground">{emptyHint(controller)}</p>
          </div>
        ) : null}
        {shown.map((thread) => (
          <ThreadCard
            active={controller.activeThreadId === thread.id}
            controller={controller}
            index={numbers.get(thread.id) ?? 0}
            key={thread.id}
            label={labelFor?.(thread)}
            onActivate={() => controller.setActiveThreadId(thread.id)}
            thread={thread}
          />
        ))}
      </div>
    </aside>
  );
}

function emptyHint(controller: CommentsController) {
  void controller;
  return "Select a spot, some text or a cell, then add a comment.";
}

/** A numbered pin; the draft pin pulses. */
export function CommentPin({
  active,
  color,
  draft,
  number,
  onClick,
  resolved,
  threadId,
}: {
  active?: boolean;
  color?: string;
  draft?: boolean;
  number?: number;
  onClick?: () => void;
  resolved?: boolean;
  threadId?: string;
}) {
  return (
    <button
      aria-label={draft ? "New comment" : `Comment ${number}`}
      className={cn(
        "relative z-[3] flex size-7 -translate-y-full items-center justify-center rounded-full rounded-bl-none border-2 border-white text-xs font-semibold text-white shadow-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring",
        active && "scale-110 ring-2 ring-primary/40",
        resolved && "opacity-60",
        draft && "motion-safe:animate-pulse",
      )}
      data-draft-anchor={draft ? "" : undefined}
      data-testid={draft ? "space-draft-pin" : "space-pin"}
      data-thread-id={threadId}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      style={{ backgroundColor: color ?? "var(--primary)" }}
      type="button"
    >
      {draft ? "+" : number}
    </button>
  );
}
