"use client";

import "./doc-editor.css";
import "./doc-suggestions.css";

import { Button, Input, Popover, Skeleton, Tooltip, cn, toast } from "@openmeet/ui";
import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { ySyncPluginKey } from "@tiptap/y-tiptap";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import {
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  MessageSquarePlus,
  Pilcrow,
  Quote,
  Sparkles,
  Redo2,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import type * as Y from "yjs";

import { SPACE_DOC_FIELD, spaceDocExtensions } from "@/lib/spaces/doc-schema";
import type { DocSuggestion } from "@/lib/spaces/suggestions";

import { downloadExport, ExportMenu } from "./export-menu";
import { SuggestionMarks, suggestionMarksKey } from "./doc-suggestion-marks";
import {
  askAi,
  askAiToRevise,
  shareSelection,
  SuggestionBar,
  useResolutionNotices,
  useSuggestionReview,
  useSuggestions,
} from "./suggestion-bar";
import { useItemDoc } from "./collab";
import { CommentHighlights, commentHighlightKey, selectionTextAnchor } from "./doc-comments";
import type { BodyProps } from "./card-body";

/** Drops every local document change; remote Yjs updates still apply. */
const ReadOnlyContent = Extension.create({
  addProseMirrorPlugins() {
    return [
      new Plugin({
        filterTransaction: (transaction) => !transaction.docChanged || transaction.getMeta(ySyncPluginKey) !== undefined,
      }),
    ];
  },
  name: "spaceReadOnlyContent",
});

/** The editor's selection for OpenMeet AI: its text, and Yjs anchors so an edit lands on exactly that range. */
function aiSelection(editor: Editor) {
  const { from, to } = editor.state.selection;
  const text = editor.state.doc.textBetween(from, to, "\n");
  if (!text.trim()) return null;
  const lines = text.split("\n").filter((line) => line.trim()).length;
  const anchor = selectionTextAnchor(editor);
  return {
    from: anchor?.from,
    kind: "text" as const,
    label: `${lines} ${lines === 1 ? "line" : "lines"} selected`,
    text,
    to: anchor?.to,
  };
}

function DocSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 px-6 py-10">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

export function DocEditor(props: BodyProps & { docName: string }) {
  const entry = useItemDoc(props.docName);
  if (!entry || !entry.synced) return <DocSkeleton />;
  return <DocEditorInner {...props} doc={entry.doc} key={props.docName} provider={entry.provider} />;
}

function ToolButton({
  active,
  buttonRef,
  children,
  disabled,
  label,
  onClick,
  shortcut,
}: {
  active?: boolean;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  shortcut?: string;
}) {
  return (
    <Tooltip
      content={shortcut ? `${label} (${shortcut})` : label}
      position="bottom"
      trigger={
        <button
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40 sm:size-8",
            active && "bg-soft-primary text-soft-primary-foreground hover:bg-soft-primary",
          )}
          disabled={disabled}
          onClick={onClick}
          onMouseDown={(event) => event.preventDefault()}
          ref={buttonRef}
          type="button"
        >
          {children}
        </button>
      }
    />
  );
}

/** "example.com/x" -> "https://example.com/x"; null when it can't be a link. */
function normalizeLink(value: string) {
  const text = value.trim();
  if (!text) return "";
  if (/^(https?:\/\/|mailto:)\S+$/i.test(text)) return text;
  if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(text)) return `mailto:${text}`;
  if (/^[^\s:/]+\.[a-z]{2,}(\/\S*)?$/i.test(text)) return `https://${text}`;
  return null;
}

/** Add, change or remove the link on the selection, anchored to the toolbar button. */
function LinkPopover({ anchor, editor, onClose, open }: { anchor: RefObject<HTMLButtonElement | null>; editor: Editor; onClose: () => void; open: boolean }) {
  const existing = (editor.getAttributes("link").href as string | undefined) ?? "";
  const [value, setValue] = useState(existing);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Focus on mount, not a frame later: a quick first key must not land in the
  // doc. Stable, so a re-render never steals focus back from the doc.
  const focusOnMount = useCallback((node: HTMLInputElement | null) => {
    if (node && node !== inputRef.current) node.focus({ preventScroll: true });
    inputRef.current = node;
  }, []);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValue(existing);
      setError(null);
    }
  }
  const close = () => {
    onClose();
    editor.commands.focus();
  };
  const apply = () => {
    const href = normalizeLink(value);
    if (href === null) {
      setError("Use a web address, like example.com, or an email address.");
      return;
    }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href) chain.unsetLink().run();
    else if (editor.state.selection.empty && !existing) {
      chain.insertContent({ marks: [{ attrs: { href }, type: "link" }], text: value.trim(), type: "text" }).run();
    } else chain.setLink({ href }).run();
    onClose();
  };
  return (
    <Popover.Root onOpenChange={(next) => (next ? undefined : close())} open={open}>
      <Popover.Popup
        align="start"
        anchor={anchor}
        className="w-[min(20rem,calc(100vw-2rem))] gap-2 bg-dialog p-3"
        data-testid="space-doc-link-popover"
        // Focus goes back to the doc (we close it ourselves), not to <body>.
        finalFocus={false}
        initialFocus={inputRef}
        sideOffset={6}
      >
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            apply();
          }}
        >
          <Input
            aria-label="Link address"
            data-space-keep-escape=""
            data-space-link-input=""
            onChange={(event) => {
              setValue(event.target.value);
              setError(null);
            }}
            placeholder="Paste or type a link"
            ref={focusOnMount}
            size="sm"
            state={error ? "destructive" : "default"}
            value={value}
          />
          {error ? <p className="text-xs text-destructive">{error}</p> : null}
          <div className="flex justify-end gap-2">
            {existing ? (
              <Button
                appearance="ghost"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  onClose();
                }}
                size="sm"
                type="button"
                variant="secondary"
              >
                Remove link
              </Button>
            ) : null}
            <Button data-testid="space-doc-link-apply" size="sm" type="submit">
              {existing ? "Save" : "Add link"}
            </Button>
          </div>
        </form>
      </Popover.Popup>
    </Popover.Root>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />;
}

const mod = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl+";

function Toolbar({
  editor,
  linkOpen,
  onComment,
  onLinkOpenChange,
}: {
  editor: Editor;
  linkOpen: boolean;
  onComment: () => void;
  onLinkOpenChange: (open: boolean) => void;
}) {
  const linkButtonRef = useRef<HTMLButtonElement>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      bullet: current.isActive("bulletList"),
      code: current.isActive("codeBlock"),
      h1: current.isActive("heading", { level: 1 }),
      h2: current.isActive("heading", { level: 2 }),
      h3: current.isActive("heading", { level: 3 }),
      hasSelection: !current.state.selection.empty,
      italic: current.isActive("italic"),
      link: current.isActive("link"),
      ordered: current.isActive("orderedList"),
      paragraph: current.isActive("paragraph"),
      quote: current.isActive("blockquote"),
      strike: current.isActive("strike"),
      task: current.isActive("taskList"),
      underline: current.isActive("underline"),
    }),
  });
  const chain = () => editor.chain().focus();

  return (
    <div
      aria-label="Formatting"
      className="flex shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-dialog px-2 py-1 [scrollbar-width:none]"
      role="toolbar"
    >
      <ToolButton label="Undo" onClick={() => chain().undo().run()} shortcut={`${mod}Z`}>
        <Undo2 className="size-4" />
      </ToolButton>
      <ToolButton label="Redo" onClick={() => chain().redo().run()} shortcut={`${mod}⇧Z`}>
        <Redo2 className="size-4" />
      </ToolButton>
      <Divider />
      <ToolButton active={state.paragraph} label="Text" onClick={() => chain().setParagraph().run()}>
        <Pilcrow className="size-4" />
      </ToolButton>
      <ToolButton active={state.h1} label="Heading 1" onClick={() => chain().toggleHeading({ level: 1 }).run()}>
        <Heading1 className="size-4" />
      </ToolButton>
      <ToolButton active={state.h2} label="Heading 2" onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <Heading2 className="size-4" />
      </ToolButton>
      <ToolButton active={state.h3} label="Heading 3" onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <Heading3 className="size-4" />
      </ToolButton>
      <Divider />
      <ToolButton active={state.bold} label="Bold" onClick={() => chain().toggleBold().run()} shortcut={`${mod}B`}>
        <Bold className="size-4" />
      </ToolButton>
      <ToolButton active={state.italic} label="Italic" onClick={() => chain().toggleItalic().run()} shortcut={`${mod}I`}>
        <Italic className="size-4" />
      </ToolButton>
      <ToolButton active={state.underline} label="Underline" onClick={() => chain().toggleUnderline().run()} shortcut={`${mod}U`}>
        <Underline className="size-4" />
      </ToolButton>
      <ToolButton active={state.strike} label="Strikethrough" onClick={() => chain().toggleStrike().run()}>
        <Strikethrough className="size-4" />
      </ToolButton>
      <ToolButton active={state.link || linkOpen} buttonRef={linkButtonRef} label="Link" onClick={() => onLinkOpenChange(!linkOpen)} shortcut={`${mod}K`}>
        <Link2 className="size-4" />
      </ToolButton>
      <LinkPopover anchor={linkButtonRef} editor={editor} onClose={() => onLinkOpenChange(false)} open={linkOpen} />
      <Divider />
      <ToolButton active={state.bullet} label="Bulleted list" onClick={() => chain().toggleBulletList().run()}>
        <List className="size-4" />
      </ToolButton>
      <ToolButton active={state.ordered} label="Numbered list" onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered className="size-4" />
      </ToolButton>
      <ToolButton active={state.task} label="Checklist" onClick={() => chain().toggleTaskList().run()}>
        <ListChecks className="size-4" />
      </ToolButton>
      <ToolButton active={state.quote} label="Quote" onClick={() => chain().toggleBlockquote().run()}>
        <Quote className="size-4" />
      </ToolButton>
      <ToolButton active={state.code} label="Code block" onClick={() => chain().toggleCodeBlock().run()}>
        <Code2 className="size-4" />
      </ToolButton>
      <ToolButton label="Table" onClick={() => chain().insertTable({ cols: 3, rows: 3, withHeaderRow: true }).run()}>
        <Table2 className="size-4" />
      </ToolButton>
      <Divider />
      <ToolButton disabled={!state.hasSelection} label="Comment on selection" onClick={onComment} shortcut={`${mod}⌥M`}>
        <MessageSquarePlus className="size-4" />
      </ToolButton>
    </div>
  );
}

// ProseMirror persists its extension instances across React renders. Supply
// getters backed by the last committed values without rebuilding the editor.
type HighlightState = Pick<BodyProps["comments"], "activeThreadId" | "draft" | "setActiveThreadId" | "visibleThreads">;

function createDecorations() {
  let comments: HighlightState | undefined;
  let pending: DocSuggestion[] = [];
  let busy: ReadonlySet<string> = new Set();
  return {
    commitComments(next: HighlightState) {
      comments = next;
    },
    commitSuggestions(next: DocSuggestion[], inFlight: ReadonlySet<string>) {
      pending = next;
      busy = inFlight;
    },
    getBusy: () => busy,
    getSuggestions: () => pending,
    getActiveId: () => comments?.activeThreadId ?? null,
    getDraft: () => comments?.draft?.anchor.kind === "text" ? comments.draft.anchor : null,
    getThreads: () => comments?.visibleThreads ?? [],
    onActivate: (id: string) => comments?.setActiveThreadId(id),
  };
}

function DocEditorInner({
  canEdit,
  comments,
  doc,
  entered,
  headerSlot,
  item,
  me,
  provider,
  setThreadLabeler,
  target,
  variant,
}: BodyProps & { doc: Y.Doc; provider: HocuspocusProvider }) {
  const [decorations] = useState(createDecorations);
  const [bubble, setBubble] = useState<{ left: number; top: number } | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const allSuggestions = useSuggestions(doc);
  useResolutionNotices(allSuggestions, me.id);
  const suggestions = allSuggestions.filter((suggestion): suggestion is DocSuggestion => suggestion.kind === "doc" && suggestion.status === "pending");
  const { busy, review } = useSuggestionReview(target, item.id);
  const reviewRef = useRef(review);

  const editor = useEditor(
    {
      // Guests keep a live selection (to comment on text) but cannot change
      // the document: ReadOnlyContent drops local edits, and the collab server
      // refuses their updates anyway.
      editable: true,
      editorProps: {
        attributes: {
          "aria-label": item.title,
          class: variant === "card" ? "space-doc space-doc-card" : "space-doc",
          "data-testid": "space-doc-editor",
          spellcheck: "true",
        },
      },
      extensions: [
        ...spaceDocExtensions(),
        Placeholder.configure({ placeholder: canEdit ? "Start writing" : "" }),
        ...(canEdit ? [] : [ReadOnlyContent]),
        Collaboration.configure({ document: doc, field: SPACE_DOC_FIELD }),
        CollaborationCaret.configure({ provider, user: { color: me.color, name: me.name } }),
        SuggestionMarks.configure({
          canReview: () => canEdit,
          getBusy: decorations.getBusy,
          getSuggestions: decorations.getSuggestions,
        }),
        CommentHighlights.configure({
          getActiveId: decorations.getActiveId,
          getDraft: decorations.getDraft,
          getThreads: decorations.getThreads,
          onActivate: decorations.onActivate,
        }),
      ],
      immediatelyRender: false,
      shouldRerenderOnTransaction: false,
    },
    [doc, provider, canEdit, variant],
  );

  // Redraw suggestions when they (or what is in flight) change.
  useEffect(() => {
    decorations.commitSuggestions(suggestions, busy);
    reviewRef.current = review;
    if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(suggestionMarksKey, true));
  }, [busy, decorations, editor, review, suggestions]);

  // The buttons on each suggestion (they live in decorations, outside React).
  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;
    const target = (event: Event) => (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-suggestion-action]");
    const onDown = (event: Event) => {
      if (target(event)) event.preventDefault();
    };
    const onClick = (event: Event) => {
      const button = target(event);
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      const id = button.dataset.suggestionId ?? "";
      const action = button.dataset.suggestionAction;
      if (action === "accept" || action === "reject") void reviewRef.current(action, [id]);
      if (action === "ask") {
        const suggestion = decorations.getSuggestions().find((entry) => entry.id === id);
        if (suggestion) askAiToRevise(item.id, { id, summary: suggestion.summary });
      }
    };
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("mousedown", onDown);
    dom.addEventListener("click", onClick);
    return () => {
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("mousedown", onDown);
      dom.removeEventListener("click", onClick);
    };
  }, [decorations, editor, item.id]);

  // Leaving the card hands the keyboard back to the canvas.
  useEffect(() => {
    if (!entered && variant === "card" && editor && !editor.isDestroyed && editor.isFocused) editor.commands.blur();
  }, [editor, entered, variant]);

  // Keep highlight inputs current and redraw them when comments change.
  const { activeThreadId, draft, setActiveThreadId, visibleThreads } = comments;
  useEffect(() => {
    decorations.commitComments({ activeThreadId, draft, setActiveThreadId, visibleThreads });
    if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(commentHighlightKey, true));
  }, [activeThreadId, decorations, draft, editor, setActiveThreadId, visibleThreads]);

  useEffect(() => {
    setThreadLabeler?.((thread) => (thread.anchor.kind === "text" ? `“${thread.anchor.quote}”` : undefined));
    return () => setThreadLabeler?.(null);
  }, [setThreadLabeler]);

  // Scroll the active thread's text into view.
  useEffect(() => {
    if (!editor || !comments.activeThreadId) return;
    const element = editor.view.dom.querySelector(`[data-thread-id="${comments.activeThreadId}"]`);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [comments.activeThreadId, editor]);

  // The floating "Comment" button over a text selection.
  useEffect(() => {
    if (!editor) return;
    const update = () => {
      const { from, to, empty } = editor.state.selection;
      const scroller = scrollRef.current;
      // OpenMeet AI's prompt box shows what is selected here.
      shareSelection(item.id, empty ? null : aiSelection(editor));
      if (empty || !scroller || !editor.isFocused) {
        setBubble(null);
        return;
      }
      const start = editor.view.coordsAtPos(from);
      const end = editor.view.coordsAtPos(to);
      const box = scroller.getBoundingClientRect();
      // On the canvas the card is scaled with the zoom; place in its own pixels.
      const scale = scroller.offsetWidth ? box.width / scroller.offsetWidth : 1;
      const width = scroller.offsetWidth;
      const above = (Math.min(start.top, end.top) - box.top) / scale - 44;
      // Near the top of the visible text the bubble goes below the selection.
      const top = above < 4 ? (Math.max(start.bottom, end.bottom) - box.top) / scale + 8 : above;
      setBubble({
        left: Math.min(width - 200, Math.max(8, ((start.left + end.left) / 2 - box.left) / scale - 90)),
        top: top + scroller.scrollTop,
      });
    };
    editor.on("selectionUpdate", update);
    editor.on("blur", update);
    editor.on("focus", update);
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("blur", update);
      editor.off("focus", update);
    };
  }, [editor, item.id]);

  const startComment = () => {
    if (!editor) return;
    const anchor = selectionTextAnchor(editor);
    if (!anchor) {
      toast("Select some text to comment on");
      return;
    }
    comments.setActiveThreadId(null);
    comments.setDraft({ anchor, label: `“${anchor.quote.slice(0, 60)}”` });
    setBubble(null);
  };

  useEffect(() => {
    if (!editor) return;
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.altKey && event.code === "KeyM") {
        event.preventDefault();
        startComment();
      } else if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.code === "KeyK" && canEdit) {
        event.preventDefault();
        setLinkOpen(true);
      }
    };
    const dom = editor.view.dom;
    dom.addEventListener("keydown", handler);
    return () => dom.removeEventListener("keydown", handler);
  });

  const exportMenu = headerSlot
    ? createPortal(
        <ExportMenu
          formats={[
            { format: "docx", label: "Word (.docx)" },
            { format: "pdf", label: "PDF" },
            { format: "md", label: "Markdown (.md)" },
          ]}
          onExport={(format) => downloadExport(target, item.id, format)}
        />,
        headerSlot,
      )
    : null;

  if (!editor) return <DocSkeleton />;

  return (
    <div className="flex size-full min-w-0 flex-col">
      {exportMenu}
      {canEdit && (variant === "full" || entered) ? (
        <Toolbar editor={editor} linkOpen={linkOpen} onComment={startComment} onLinkOpenChange={setLinkOpen} />
      ) : null}
      <div className="relative min-h-0 flex-1 overflow-y-auto" data-canvas-scroll="" ref={scrollRef}>
        <div className={variant === "card" ? "w-full px-5 py-4" : "mx-auto w-full max-w-[46rem] px-5 py-8 sm:px-10 sm:py-12"}>
          <EditorContent editor={editor} />
        </div>
        {bubble ? (
          <div className="absolute z-10 flex gap-1" data-comment-keep="" style={{ left: bubble.left, top: bubble.top }}>
            <Button
              className="shadow-lg"
              data-testid="space-doc-comment-bubble"
              onClick={startComment}
              onMouseDown={(event) => event.preventDefault()}
              size="sm"
              startIcon={<MessageSquarePlus className="size-4" />}
            >
              Comment
            </Button>
            {canEdit ? (
              <Button
                appearance="outline"
                className="bg-dialog shadow-lg"
                data-testid="space-doc-ask-ai"
                onClick={() => {
                  const selection = aiSelection(editor);
                  if (selection) askAi(item.id, selection);
                  setBubble(null);
                }}
                onMouseDown={(event) => event.preventDefault()}
                size="sm"
                startIcon={<Sparkles className="size-4" />}
                variant="secondary"
              >
                Ask AI
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      <SuggestionBar
        busy={busy}
        canEdit={canEdit}
        kind="doc"
        onAsk={(suggestion) => askAiToRevise(item.id, { id: suggestion.id, summary: suggestion.summary })}
        onReview={(action, ids) => void review(action, ids)}
        suggestions={suggestions}
      />
    </div>
  );
}
