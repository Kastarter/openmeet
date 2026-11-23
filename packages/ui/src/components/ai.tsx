"use client";

import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowDown, ArrowUp, Minimize2, Square } from "lucide-react";

import { cn } from "../lib/utils";

const FOCUS_OUTLINE =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/* Markdown */

const SAFE_PROTOCOL = /^(https?:|mailto:)/i;

/** Allows http, https, mailto and relative links. Anything else becomes inert. */
export function safeMarkdownUrl(url: string): string {
  const trimmed = url.trim();
  if (SAFE_PROTOCOL.test(trimmed)) return trimmed;
  // Relative paths, fragments and queries have no scheme before the first slash.
  if (/^[/?#.]/.test(trimmed) && !trimmed.startsWith("//")) return trimmed;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !trimmed.startsWith("//")) return trimmed;
  return "";
}

function markdownComponents(inverted: boolean): Components {
  const linkClass = inverted
    ? "font-medium text-current underline underline-offset-2"
    : "font-medium text-primary underline underline-offset-2 hover:text-primary/80";
  const codeBg = inverted ? "bg-black/15" : "bg-muted";

  return {
    a: ({ href, children }) => {
      const safe = href ? safeMarkdownUrl(href) : "";
      if (!safe) return <span>{children}</span>;
      const external = /^(https?:)?\/\//i.test(safe);
      return (
        <a
          href={safe}
          className={linkClass}
          {...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
        >
          {children}
        </a>
      );
    },
    p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
    ul: ({ children }) => <ul className="my-2 list-disc space-y-1 ps-5">{children}</ul>,
    ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 ps-5">{children}</ol>,
    li: ({ children }) => <li className="ps-0.5">{children}</li>,
    h1: ({ children }) => <h3 className="mt-4 mb-2 text-lg font-semibold first:mt-0">{children}</h3>,
    h2: ({ children }) => <h4 className="mt-4 mb-2 text-base font-semibold first:mt-0">{children}</h4>,
    h3: ({ children }) => <h5 className="mt-3 mb-1.5 text-base font-semibold first:mt-0">{children}</h5>,
    h4: ({ children }) => <h6 className="mt-3 mb-1.5 text-sm font-semibold first:mt-0">{children}</h6>,
    blockquote: ({ children }) => (
      <blockquote className="my-2 border-s-2 border-current/30 ps-3 opacity-90">{children}</blockquote>
    ),
    hr: () => <hr className="my-3 border-current/20" />,
    pre: ({ children }) => (
      <pre className={cn("my-2 overflow-x-auto rounded-lg p-3 text-sm leading-5", codeBg)}>{children}</pre>
    ),
    code: ({ className, children }) => {
      const block = /language-/.test(className ?? "");
      return block ? (
        <code className={cn("font-mono", className)}>{children}</code>
      ) : (
        <code className={cn("rounded px-1 py-0.5 font-mono text-[0.9em]", codeBg)}>{children}</code>
      );
    },
    table: ({ children }) => (
      <div className="my-2 overflow-x-auto">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    th: ({ children }) => (
      <th className="border border-current/20 px-2 py-1 text-start font-semibold">{children}</th>
    ),
    td: ({ children }) => <td className="border border-current/20 px-2 py-1 align-top">{children}</td>,
    img: ({ alt }) => <span>{alt ?? ""}</span>,
  };
}

export interface MarkdownProps {
  children: string;
  variant?: "default" | "inverted";
  className?: string;
}

/** GFM markdown with raw HTML skipped and links restricted to safe schemes. */
export function Markdown({ children, variant = "default", className }: MarkdownProps) {
  const components = React.useMemo(() => markdownComponents(variant === "inverted"), [variant]);
  return (
    <div data-slot="markdown" className={cn("min-w-0 leading-6 break-words", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        urlTransform={safeMarkdownUrl}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

/* AIInput */

export type AIInputVariant = "default" | "compact" | "inline";

export interface SubmitButtonRenderProps {
  onClick: () => void;
  disabled: boolean;
}

export interface AIInputProps {
  variant?: AIInputVariant;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (message: string) => void;
  disabled?: boolean;
  className?: string;
  leadingActions?: React.ReactNode;
  trailingActions?: React.ReactNode;
  leadingIcon?: React.ReactNode;
  submitButton?: (props: SubmitButtonRenderProps) => React.ReactElement;
  /** Accessible name for the send button. */
  submitLabel?: string;
  /** Accessible name for the field. Defaults to the placeholder. */
  ariaLabel?: string;
  /**
   * Compact only: the field grows with its text up to about six lines
   * instead of scrolling inside one line.
   */
  autoGrow?: boolean;
  /** A reply is streaming: the send button becomes a stop button. */
  streaming?: boolean;
  onStop?: () => void;
  stopLabel?: string;
}

function StopButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      data-slot="ai-input-stop"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background after:absolute after:-inset-1.5",
        "transition-opacity duration-150 ease-out hover:opacity-85",
        FOCUS_OUTLINE,
      )}
    >
      <Square aria-hidden className="size-3 fill-current" />
    </button>
  );
}

function SendButton({
  onClick,
  disabled,
  empty,
  label,
}: {
  onClick: () => void;
  disabled: boolean;
  /** No text yet. The button keeps its colour but is announced as unavailable. */
  empty: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      data-slot="ai-input-submit"
      aria-label={label}
      aria-disabled={empty && !disabled ? true : undefined}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        // 32px circle with a 44px hit area around it.
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground after:absolute after:-inset-1.5",
        "transition-colors duration-150 ease-out hover:bg-primary/90",
        "disabled:cursor-not-allowed disabled:bg-accent disabled:text-muted-foreground",
        FOCUS_OUTLINE,
      )}
    >
      <ArrowUp aria-hidden className="size-4" />
    </button>
  );
}

export function AIInput({
  variant = "default",
  placeholder = "Ask anything...",
  value: valueProp,
  defaultValue = "",
  onChange,
  onSubmit,
  disabled = false,
  className,
  leadingActions,
  trailingActions,
  leadingIcon,
  submitButton,
  submitLabel = "Send message",
  ariaLabel,
  autoGrow = false,
  streaming = false,
  onStop,
  stopLabel = "Stop response",
}: AIInputProps) {
  const [ownValue, setOwnValue] = React.useState(defaultValue);
  const [focused, setFocused] = React.useState(false);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : ownValue;
  const hasText = value.trim().length > 0;

  const setValue = (next: string) => {
    if (!controlled) setOwnValue(next);
    onChange?.(next);
  };

  const submit = () => {
    if (disabled || !hasText) return;
    onSubmit?.(value);
    if (!controlled) setOwnValue("");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const active = !disabled && (focused || hasText);
  const shell = cn(
    "relative w-full overflow-hidden bg-background shadow-xs transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out",
    variant === "default" ? "max-w-[850px] rounded-3xl" : "rounded-2xl",
    disabled
      ? "cursor-not-allowed border-[1.25px] border-border bg-muted"
      : active
        ? // A ring adds the extra weight so focus does not shift the layout.
          "border-[1.25px] border-primary ring-[0.75px] ring-primary"
        : "border-[1.25px] border-ring/50 hover:border-primary",
    className,
  );

  const submitControl = streaming && onStop ? (
    <StopButton onClick={onStop} label={stopLabel} />
  ) : submitButton ? (
    submitButton({ onClick: submit, disabled: disabled || !hasText })
  ) : (
    // An empty input keeps the button red; submit() ignores the click.
    <SendButton onClick={submit} disabled={disabled} empty={!hasText} label={submitLabel} />
  );

  // While busy the field stays focusable (readOnly plus aria-disabled), so keyboard
  // and screen reader users keep their place after a submit.
  const fieldEvents = {
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    onKeyDown,
    readOnly: disabled,
    "aria-disabled": disabled || undefined,
    placeholder,
    "aria-label": ariaLabel ?? placeholder,
  };

  const textClass =
    "bg-transparent text-foreground placeholder:text-muted-foreground focus-visible:outline-none aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground";

  if (variant === "default") {
    return (
      <div data-slot="ai-input" data-variant="default" className={shell}>
        <div className="flex w-full flex-col gap-2 rounded-[inherit] px-4 py-4">
          <div className="flex w-full items-start gap-2">
            {leadingIcon ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/4">
                {leadingIcon}
              </span>
            ) : null}
            <textarea
              data-slot="ai-input-textarea"
              rows={2}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={cn("h-[40px] flex-1 resize-none overflow-y-auto text-base", textClass)}
              {...fieldEvents}
            />
          </div>
          <div data-slot="ai-input-action-bar" className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">{leadingActions}</div>
            <div className="flex items-center gap-2">
              {trailingActions}
              {submitControl}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-slot="ai-input" data-variant={variant} className={shell}>
      <div
        className={cn(
          "relative flex w-full flex-row gap-2 rounded-[inherit] bg-transparent",
          autoGrow ? "items-end py-3 ps-4 pe-3" : "items-center px-4 py-4",
        )}
      >
        {leadingIcon ? <span className="shrink-0 text-muted-foreground">{leadingIcon}</span> : null}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {variant === "inline" ? (
            <input
              data-slot="ai-input-field"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={cn("min-w-0 flex-1 text-sm leading-5", textClass)}
              {...fieldEvents}
            />
          ) : (
            <textarea
              data-slot="ai-input-textarea"
              rows={1}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={cn(
                "flex-1 resize-none overflow-y-auto text-base leading-6",
                // field-sizing grows the box with its text; browsers without it keep one scrolling line.
                autoGrow ? "field-sizing-content max-h-36 min-h-8 py-1" : "h-[32px]",
                // A narrow box (dictation pill showing) keeps the placeholder on one line.
                "placeholder:overflow-hidden placeholder:text-ellipsis placeholder:whitespace-nowrap",
                textClass,
              )}
              {...fieldEvents}
            />
          )}
        </div>
        <div data-slot="ai-input-action-bar" className="flex shrink-0 items-center gap-3">
          {leadingActions ? <div className="flex items-center gap-2">{leadingActions}</div> : null}
          <div className="flex items-center gap-2">
            {trailingActions}
            {submitControl}
          </div>
        </div>
      </div>
    </div>
  );
}
AIInput.displayName = "AIInput";

/* AIMessage */

type MessageType = "received" | "sent";

interface MessageContextValue {
  type: MessageType;
  compact: boolean;
  isAgent: boolean;
}

const MessageContext = React.createContext<MessageContextValue>({
  type: "received",
  compact: false,
  isAgent: false,
});

export interface AIMessageRootProps extends Omit<React.ComponentPropsWithRef<"div">, "content"> {
  type?: MessageType;
  isAgent?: boolean;
  compact?: boolean;
}

function AIMessageRoot({
  type = "received",
  isAgent = false,
  compact = false,
  className,
  children,
  ...props
}: AIMessageRootProps) {
  const sent = type === "sent";
  const context = React.useMemo(() => ({ type, compact, isAgent }), [type, compact, isAgent]);
  return (
    <MessageContext.Provider value={context}>
      <div
        data-slot="ai-message"
        data-message-type={type}
        className={cn("flex w-full items-start", sent ? "justify-end pe-2" : "justify-start ps-0", className)}
        {...props}
      >
        <div className={cn("flex max-w-full min-w-0 flex-col items-start gap-1.5", sent && "items-end")}>
          {children}
        </div>
      </div>
    </MessageContext.Provider>
  );
}
AIMessageRoot.displayName = "AIMessage.Root";

export interface AIMessageBubbleProps {
  children?: React.ReactNode;
  className?: string;
}

function AIMessageBubble({ children, className }: AIMessageBubbleProps) {
  const { type } = React.useContext(MessageContext);
  return (
    <div
      data-slot="ai-message-bubble"
      data-message-type={type}
      className={cn(
        "flex max-w-[min(720px,100%)] min-w-0 flex-col gap-1 overflow-hidden rounded-2xl px-4 py-3",
        type === "sent"
          ? "rounded-ee-sm bg-primary text-primary-foreground"
          : "rounded-es-sm bg-muted text-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}
AIMessageBubble.displayName = "AIMessage.Bubble";

export interface AIMessageHeaderProps {
  senderName?: string;
  timestamp?: string;
  avatar?: React.ReactNode;
  className?: string;
}

function AIMessageHeader({ senderName, timestamp, avatar, className }: AIMessageHeaderProps) {
  const { type, compact } = React.useContext(MessageContext);
  if (compact) return null;
  const sent = type === "sent";
  return (
    <div data-slot="ai-message-header" className={cn("flex w-full items-center justify-between", className)}>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {avatar ? <div className="shrink-0">{avatar}</div> : null}
        <span
          className={cn(
            "truncate text-sm font-medium",
            sent ? "text-primary-foreground" : "text-secondary-foreground",
          )}
        >
          {sent ? (senderName ?? "You") : senderName}
        </span>
      </div>
      {timestamp ? (
        <span className={cn("shrink-0 text-xs", sent ? "text-primary-foreground/90" : "text-muted-foreground")}>
          {timestamp}
        </span>
      ) : null}
    </div>
  );
}
AIMessageHeader.displayName = "AIMessage.Header";

export interface AIMessageContentProps {
  children?: React.ReactNode;
  content?: string;
  /** Defaults to true for received messages. */
  markdown?: boolean;
  className?: string;
}

const WRAP = "min-w-0 max-w-full break-words [overflow-wrap:anywhere]";

function AIMessageContent({ children, content, markdown, className }: AIMessageContentProps) {
  const { type } = React.useContext(MessageContext);
  const sent = type === "sent";
  const text = content ?? (typeof children === "string" ? children : "");
  const useMarkdown = markdown ?? !sent;
  const tone = sent ? "text-primary-foreground" : "text-foreground";

  return (
    <div data-slot="ai-message-content" className={cn("w-full", WRAP, className)}>
      {text ? (
        useMarkdown ? (
          <Markdown variant={sent ? "inverted" : "default"} className={cn("text-base", tone)}>
            {text}
          </Markdown>
        ) : (
          <p className={cn("text-sm leading-5 whitespace-pre-wrap", WRAP, tone)}>{text}</p>
        )
      ) : (
        children
      )}
    </div>
  );
}
AIMessageContent.displayName = "AIMessage.Content";

export interface AIMessageActionsProps {
  children?: React.ReactNode;
  className?: string;
}

function AIMessageActions({ children, className }: AIMessageActionsProps) {
  return (
    <div data-slot="ai-message-actions" className={cn("flex items-center gap-0.5", className)}>
      {children}
    </div>
  );
}
AIMessageActions.displayName = "AIMessage.Actions";

function AIMessageTypingIndicator({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Typing"
      data-slot="ai-message-typing"
      className={cn("flex items-center gap-1 py-1", className)}
    >
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          aria-hidden
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}
AIMessageTypingIndicator.displayName = "AIMessage.TypingIndicator";

export interface AIMessageProps extends AIMessageRootProps {
  content?: string;
  senderName?: string;
  timestamp?: string;
  avatar?: React.ReactNode;
  isTyping?: boolean;
  markdown?: boolean;
}

function AIMessageBase({
  type = "received",
  content,
  senderName,
  timestamp,
  avatar,
  compact = false,
  isTyping = false,
  markdown,
  ...props
}: AIMessageProps) {
  const sent = type === "sent";
  return (
    <AIMessageRoot type={type} compact={compact} {...props}>
      {!sent && !compact && avatar ? avatar : null}
      <AIMessageBubble>
        {!sent || senderName || timestamp ? (
          <AIMessageHeader senderName={senderName} timestamp={timestamp} />
        ) : null}
        {isTyping ? (
          <AIMessageTypingIndicator />
        ) : content ? (
          <AIMessageContent content={content} markdown={markdown} />
        ) : null}
      </AIMessageBubble>
    </AIMessageRoot>
  );
}
AIMessageBase.displayName = "AIMessage";

export const AIMessage = Object.assign(AIMessageBase, {
  Root: AIMessageRoot,
  Bubble: AIMessageBubble,
  Header: AIMessageHeader,
  Content: AIMessageContent,
  Actions: AIMessageActions,
  TypingIndicator: AIMessageTypingIndicator,
});

/* AIContainer */

export interface ChatMessage extends Omit<AIMessageProps, "className" | "ref"> {
  id: string;
}

type AutoScrollKey = string | number | null;

interface ContainerContextValue {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  atBottom: boolean;
  onScroll: () => void;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
  followIfPinned: () => void;
  messages: ChatMessage[];
}

const ContainerContext = React.createContext<ContainerContextValue | null>(null);

function useContainer(): ContainerContextValue {
  const value = React.useContext(ContainerContext);
  if (!value) throw new Error("AIContainer parts must be rendered inside <AIContainer>.");
  return value;
}

function useStickToBottom(threshold: number) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null);
  const pinned = React.useRef(true);
  const [atBottom, setAtBottom] = React.useState(true);

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior });
    pinned.current = true;
    setAtBottom(true);
  }, []);

  const onScroll = React.useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    const near = node.scrollHeight - node.scrollTop - node.clientHeight <= threshold;
    pinned.current = near;
    setAtBottom(near);
  }, [threshold]);

  // Follow new content only when the reader was already at the bottom.
  const followIfPinned = React.useCallback(() => {
    if (!pinned.current) return;
    window.requestAnimationFrame(() => scrollToBottom("smooth"));
  }, [scrollToBottom]);

  return { scrollRef, atBottom, onScroll, scrollToBottom, followIfPinned };
}

function useOnKeyChange(key: AutoScrollKey | undefined, callback: () => void) {
  const previous = React.useRef(key);
  React.useEffect(() => {
    if (key !== undefined && key !== previous.current) callback();
    previous.current = key;
  }, [key, callback]);
}

export interface AIContainerHeaderProps {
  children: React.ReactNode;
  className?: string;
}

function AIContainerHeader({ children, className }: AIContainerHeaderProps) {
  return (
    <div data-slot="ai-container-header" className={cn("w-full max-w-[850px] px-4 pt-4", className)}>
      {children}
    </div>
  );
}
AIContainerHeader.displayName = "AIContainer.Header";

export interface AIContainerMessagesProps {
  children?: React.ReactNode;
  messages?: ChatMessage[];
  renderMessage?: (message: ChatMessage, index: number) => React.ReactNode;
  emptyContent?: React.ReactNode;
  showScrollButton?: boolean;
  autoScrollKey?: AutoScrollKey;
  showTopFade?: boolean;
  className?: string;
}

const TOP_FADE: React.CSSProperties = {
  maskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)",
};

function AIContainerMessages({
  children,
  messages: messagesProp,
  renderMessage,
  emptyContent,
  showScrollButton = true,
  autoScrollKey,
  showTopFade = true,
  className,
}: AIContainerMessagesProps) {
  const ctx = useContainer();
  const messages = messagesProp ?? ctx.messages;
  const hasChildren = React.Children.toArray(children).length > 0;
  const hasTranscript = hasChildren || messages.length > 0;
  const { scrollToBottom, followIfPinned } = ctx;

  useOnKeyChange(autoScrollKey, followIfPinned);

  React.useEffect(() => {
    if (hasTranscript) scrollToBottom("instant");
  }, [hasTranscript, scrollToBottom]);

  return (
    <div
      data-slot="ai-container-messages"
      className={cn(
        "flex w-full max-w-[850px] flex-1 flex-col items-center gap-2 overflow-hidden py-2",
        className,
      )}
    >
      <div className="relative w-full flex-1 overflow-hidden" style={showTopFade ? TOP_FADE : undefined}>
        <div
          ref={ctx.scrollRef}
          role="log"
          aria-label="Chat messages"
          tabIndex={0}
          onScroll={ctx.onScroll}
          className={cn("absolute inset-0 overflow-y-auto px-4 pt-4 pb-20", FOCUS_OUTLINE)}
        >
          {hasTranscript ? (
            <div className="flex min-h-full flex-col justify-end gap-8">
              {hasChildren
                ? children
                : messages.map((message, index) =>
                    renderMessage ? (
                      <React.Fragment key={message.id}>{renderMessage(message, index)}</React.Fragment>
                    ) : (
                      <AIMessage key={message.id} {...message} />
                    ),
                  )}
            </div>
          ) : (
            emptyContent
          )}
        </div>
        {showScrollButton && hasTranscript && !ctx.atBottom ? (
          <button
            type="button"
            aria-label="Scroll to latest messages"
            onClick={() => scrollToBottom("smooth")}
            className={cn(
              "absolute bottom-4 left-1/2 z-10 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md transition-colors hover:bg-accent",
              FOCUS_OUTLINE,
            )}
          >
            <ArrowDown aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
AIContainerMessages.displayName = "AIContainer.Messages";

export interface AIContainerFooterProps {
  children: React.ReactNode;
  className?: string;
}

function AIContainerFooter({ children, className }: AIContainerFooterProps) {
  return (
    <div data-slot="ai-container-footer" className={cn("w-full max-w-[850px] px-4", className)}>
      {children}
    </div>
  );
}
AIContainerFooter.displayName = "AIContainer.Footer";

export interface AIContainerInputProps {
  before?: React.ReactNode;
  after?: React.ReactNode;
  children?: React.ReactNode;
  inputProps?: Omit<AIInputProps, "className">;
  className?: string;
}

function AIContainerInput({ before, after, children, inputProps, className }: AIContainerInputProps) {
  return (
    <div data-slot="ai-container-input" className={cn("w-full max-w-[850px] px-4 pb-4", className)}>
      {before}
      {children ?? <AIInput {...inputProps} />}
      {after}
    </div>
  );
}
AIContainerInput.displayName = "AIContainer.Input";

export interface AIContainerProps {
  children?: React.ReactNode;
  messages?: ChatMessage[];
  inputProps?: Omit<AIInputProps, "className">;
  showMinimize?: boolean;
  onMinimize?: () => void;
  emptyContent?: React.ReactNode;
  showScrollButton?: boolean;
  scrollThreshold?: number;
  autoScrollOnNewMessage?: boolean;
  autoScrollKey?: AutoScrollKey;
  showTopFade?: boolean;
  className?: string;
  messageAreaClassName?: string;
}

const SLOT_ORDER = [AIContainerHeader, AIContainerMessages, AIContainerFooter, AIContainerInput] as const;

function AIContainerBase({
  children,
  messages = [],
  inputProps,
  showMinimize = false,
  onMinimize,
  emptyContent,
  showScrollButton = true,
  scrollThreshold = 100,
  autoScrollOnNewMessage = true,
  autoScrollKey,
  showTopFade = true,
  className,
  messageAreaClassName,
}: AIContainerProps) {
  const stick = useStickToBottom(scrollThreshold);
  const { followIfPinned } = stick;
  const previousCount = React.useRef(messages.length);

  React.useEffect(() => {
    if (autoScrollOnNewMessage && messages.length > previousCount.current) followIfPinned();
    previousCount.current = messages.length;
  }, [autoScrollOnNewMessage, followIfPinned, messages.length]);

  useOnKeyChange(autoScrollKey, followIfPinned);

  const context = React.useMemo<ContainerContextValue>(
    () => ({ ...stick, messages }),
    [stick.atBottom, stick.onScroll, stick.scrollToBottom, followIfPinned, messages], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Compound mode keeps only the known slots, in a fixed order.
  const compound = React.Children.toArray(children).length > 0;
  let body: React.ReactNode;
  if (compound) {
    const slots = new Map<unknown, React.ReactElement[]>();
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child)) return;
      if (!SLOT_ORDER.includes(child.type as (typeof SLOT_ORDER)[number])) return;
      slots.set(child.type, [...(slots.get(child.type) ?? []), child]);
    });
    body = SLOT_ORDER.map((slot) => slots.get(slot)?.at(-1) ?? null);
  } else {
    body = (
      <>
        <AIContainerMessages
          className={messageAreaClassName}
          emptyContent={emptyContent}
          showScrollButton={showScrollButton}
          showTopFade={showTopFade}
        />
        <AIContainerInput inputProps={inputProps} />
      </>
    );
  }

  return (
    <ContainerContext.Provider value={context}>
      <div
        data-slot="ai-container"
        className={cn(
          "relative flex h-full w-full flex-col items-center overflow-hidden rounded-3xl bg-card/60",
          className,
        )}
      >
        {body}
        {showMinimize ? (
          <button
            type="button"
            aria-label="Minimize chat"
            onClick={onMinimize}
            className={cn(
              "absolute end-6 bottom-6 rounded bg-transparent p-1 transition-colors duration-150 ease-out hover:bg-accent",
              FOCUS_OUTLINE,
            )}
          >
            <Minimize2 aria-hidden className="size-4 text-foreground" />
          </button>
        ) : null}
      </div>
    </ContainerContext.Provider>
  );
}
AIContainerBase.displayName = "AIContainer";

export const AIContainer = Object.assign(AIContainerBase, {
  Header: AIContainerHeader,
  Messages: AIContainerMessages,
  Footer: AIContainerFooter,
  Input: AIContainerInput,
});
