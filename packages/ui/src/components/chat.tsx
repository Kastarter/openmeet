"use client";

import { ArrowUp, ChevronRight, LoaderCircle } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/*
 * Chat primitives: a dense, Slack-like vocabulary for conversation lists,
 * message rows and the composer frame. They carry layout and states only;
 * data, menus and behaviour stay with the app.
 */

/* ------------------------------------------------------------------------ */
/* Sidebar                                                                  */
/* ------------------------------------------------------------------------ */

export interface ChatNavSectionProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Buttons shown at the end of the header row (add, browse, ...). */
  actions?: React.ReactNode;
  /** Shown next to the title while the section is collapsed. */
  collapsedBadge?: React.ReactNode;
  children?: React.ReactNode;
}

export function ChatNavSection({
  title,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  actions,
  collapsedBadge,
  children,
  className,
  ...rest
}: ChatNavSectionProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolled;
  const contentId = React.useId();
  const toggle = () => {
    const next = !open;
    if (openProp === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  return (
    <section
      data-slot="chat-nav-section"
      data-open={open ? "true" : "false"}
      className={cn("pb-1", className)}
      {...rest}
    >
      <div className="group/section flex h-8 items-center gap-1 pe-1.5 ps-1.5">
        <button
          aria-controls={contentId}
          aria-expanded={open}
          className="flex h-7 min-w-0 flex-1 items-center gap-1 rounded-md px-1 text-start text-[13px] font-medium text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          onClick={toggle}
          type="button"
        >
          <ChevronRight
            aria-hidden="true"
            className={cn(
              "size-3.5 shrink-0 transition-transform duration-150 rtl:-scale-x-100",
              open && "rotate-90 rtl:rotate-90",
            )}
          />
          <span className="truncate">{title}</span>
          {!open && collapsedBadge ? <span className="ms-1">{collapsedBadge}</span> : null}
        </button>
        {actions ? <div className="flex shrink-0 items-center gap-0.5">{actions}</div> : null}
      </div>
      <div hidden={!open} id={contentId}>
        {children}
      </div>
    </section>
  );
}

export interface ChatNavItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** 16-20px leading visual: an icon, a small avatar or a status glyph. */
  icon?: React.ReactNode;
  label: React.ReactNode;
  active?: boolean;
  /** Bold label for unread conversations. */
  unread?: boolean;
  /** Count shown as a pill at the end. Hidden when 0 or undefined. */
  count?: number;
  /** Emphasise the count (mentions, direct messages). */
  countTone?: "default" | "strong";
  /** Dimmed label, for muted conversations. */
  muted?: boolean;
  /** Controls that appear on hover or focus at the end of the row. */
  actions?: React.ReactNode;
  /** Replaces the label, e.g. with an inline rename field. */
  editor?: React.ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
}

/** A 28px conversation row. */
export function ChatNavItem({
  icon,
  label,
  active,
  unread,
  count,
  countTone = "default",
  muted,
  actions,
  editor,
  className,
  ref,
  ...rest
}: ChatNavItemProps) {
  const showCount = typeof count === "number" && count > 0;
  return (
    <div
      data-slot="chat-nav-item"
      data-active={active ? "true" : undefined}
      className={cn(
        "group/item relative mx-1.5 flex h-7 items-center rounded-md text-[14px] transition-colors",
        active
          ? "bg-soft-primary text-soft-primary-foreground"
          : "text-secondary-foreground hover:bg-accent hover:text-foreground",
        className,
      )}
    >
      {editor ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 ps-2.5 pe-1">
          {icon ? <span className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-4">{icon}</span> : null}
          {editor}
        </div>
      ) : (
        <button
          ref={ref}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-full min-w-0 flex-1 items-center gap-2 rounded-md ps-2.5 pe-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "max-sm:min-h-11",
          )}
          type="button"
          {...rest}
        >
          {icon ? (
            <span className="flex size-5 shrink-0 items-center justify-center [&_svg]:size-4">
              {icon}
            </span>
          ) : null}
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              unread && !active && "font-semibold text-foreground",
              muted && !unread && "opacity-60",
            )}
            dir="auto"
          >
            {label}
          </span>
          {showCount ? (
            <span
              className={cn(
                "ms-auto inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-semibold leading-none tabular-nums",
                countTone === "strong"
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-3 text-foreground",
                actions && "group-hover/item:hidden group-focus-within/item:hidden",
              )}
            >
              {count > 99 ? "99+" : count}
            </span>
          ) : null}
        </button>
      )}
      {actions && !editor ? (
        <div
          className={cn(
            "absolute inset-y-0 end-1 hidden items-center gap-0.5",
            "group-hover/item:flex group-focus-within/item:flex has-[[data-popup-open]]:flex",
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export interface ChatNavIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  ref?: React.Ref<HTMLButtonElement>;
}

/** 20-24px icon button for section headers and row actions. */
export function ChatNavIconButton({ label, className, children, ref, ...rest }: ChatNavIconButtonProps) {
  return (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      type="button"
      className={cn(
        "relative inline-flex size-6 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-surface-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&_svg]:size-3.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ChatNavEmptyProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ChatNavEmpty({ className, children, ...rest }: ChatNavEmptyProps) {
  return (
    <div
      data-slot="chat-nav-empty"
      className={cn("mx-1.5 px-2.5 py-1.5 text-[13px] leading-snug text-muted-foreground", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Message list                                                             */
/* ------------------------------------------------------------------------ */

export interface ChatMessageRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** First message of a group: shows avatar, name and time. */
  avatar?: React.ReactNode;
  author?: React.ReactNode;
  /** Full timestamp for the header (first in group). */
  time?: React.ReactNode;
  /** Short time shown in the gutter on hover for grouped rows. */
  gutterTime?: React.ReactNode;
  /** Tooltip / accessible full date for the time elements. */
  timeTitle?: string;
  /** Extra header items after the time (edited, pinned, app badge). */
  meta?: React.ReactNode;
  /**
   * Action bar. With a mouse it shows on hover and focus. On touch screens
   * it shows after a long press on the row (or keyboard focus), so a tap on
   * an attachment or link is never caught by the bar.
   */
  toolbar?: React.ReactNode;
  /** Content below the body: reactions, thread summary. */
  footer?: React.ReactNode;
  highlighted?: boolean;
  /** Mentions of the viewer get a quiet accent bar. */
  mentioned?: boolean;
  /** Makes the name and avatar buttons, for example to open a profile panel. */
  onAuthorClick?: () => void;
  /** Accessible name for the author buttons, such as "View profile: Alex Morgan". */
  authorActionLabel?: string;
  ref?: React.Ref<HTMLDivElement>;
}

export function ChatMessageRow({
  avatar,
  author,
  time,
  gutterTime,
  timeTitle,
  meta,
  toolbar,
  footer,
  highlighted,
  mentioned,
  onAuthorClick,
  authorActionLabel,
  className,
  children,
  ref,
  onPointerDown,
  onClickCapture,
  onContextMenu,
  ...rest
}: ChatMessageRowProps) {
  const grouped = !author;
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const pressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressClick = React.useRef(false);
  const [touchActions, setTouchActions] = React.useState(false);

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      rowRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );

  const cancelPress = React.useCallback(() => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  }, []);

  React.useEffect(() => {
    if (!touchActions) return;
    const close = (event: PointerEvent) => {
      if (!rowRef.current?.contains(event.target as Node)) setTouchActions(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [touchActions]);

  React.useEffect(() => cancelPress, [cancelPress]);

  return (
    <div
      ref={setRefs}
      data-slot="chat-message-row"
      data-touch-actions={touchActions ? "open" : undefined}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!toolbar || event.pointerType !== "touch") return;
        cancelPress();
        const start = { x: event.clientX, y: event.clientY };
        const target = event.currentTarget;
        const move = (moveEvent: PointerEvent) => {
          if (Math.abs(moveEvent.clientX - start.x) > 8 || Math.abs(moveEvent.clientY - start.y) > 8) end();
        };
        const end = () => {
          cancelPress();
          target.removeEventListener("pointermove", move);
          target.removeEventListener("pointerup", end);
          target.removeEventListener("pointercancel", end);
        };
        target.addEventListener("pointermove", move);
        target.addEventListener("pointerup", end);
        target.addEventListener("pointercancel", end);
        pressTimer.current = setTimeout(() => {
          pressTimer.current = null;
          suppressClick.current = true;
          setTouchActions(true);
        }, 450);
      }}
      onClickCapture={(event) => {
        // The click that ends a long press must not open the attachment under it.
        if (suppressClick.current) {
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      onContextMenu={(event) => {
        if (touchActions || pressTimer.current) event.preventDefault();
        onContextMenu?.(event);
      }}
      data-grouped={grouped ? "true" : "false"}
      data-highlighted={highlighted ? "true" : undefined}
      className={cn(
        "group/message relative grid grid-cols-[36px_minmax(0,1fr)] gap-x-2 px-4 transition-colors sm:px-5",
        grouped ? "py-0.5" : "pb-0.5 pt-2",
        "hover:bg-surface-2 focus-within:bg-surface-2 data-[touch-actions=open]:bg-surface-2",
        highlighted && "bg-soft-warning hover:bg-soft-warning",
        mentioned && "before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:bg-warning bg-soft-warning/60",
        className,
      )}
      {...rest}
    >
      <div className="flex justify-center">
        {grouped ? (
          <time
            className="invisible mt-[3px] select-none whitespace-nowrap text-[11px] leading-5 text-muted-foreground tabular-nums group-hover/message:visible group-focus-within/message:visible"
            title={timeTitle}
          >
            {gutterTime}
          </time>
        ) : (
          onAuthorClick ? (
            <button
              aria-label={authorActionLabel}
              className="mt-0.5 size-9 shrink-0 rounded-lg outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring [&_[data-slot=avatar]]:size-9"
              onClick={onAuthorClick}
              tabIndex={-1}
              type="button"
            >
              {avatar}
            </button>
          ) : (
            <div className="mt-0.5 size-9 shrink-0 [&_[data-slot=avatar]]:size-9">{avatar}</div>
          )
        )}
      </div>
      <div className="min-w-0">
        {grouped ? null : (
          <div className="flex min-w-0 items-baseline gap-2 leading-5">
            {onAuthorClick ? (
              <button
                aria-label={authorActionLabel}
                className="min-w-0 truncate rounded-sm text-start text-[15px] font-bold text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                dir="auto"
                onClick={onAuthorClick}
                type="button"
              >
                {author}
              </button>
            ) : (
              <span className="truncate text-[15px] font-bold text-foreground" dir="auto">
                {author}
              </span>
            )}
            <time className="shrink-0 text-[12px] text-muted-foreground tabular-nums" title={timeTitle}>
              {time}
            </time>
            {meta ? <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">{meta}</span> : null}
          </div>
        )}
        <div className="text-[15px] leading-[1.46] text-foreground">{children}</div>
        {grouped && meta ? (
          <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">{meta}</div>
        ) : null}
        {footer ? <div className="mt-1 flex flex-wrap items-center gap-1">{footer}</div> : null}
      </div>
      {toolbar ? (
        <div
          className={cn(
            "absolute -top-4 end-4 z-10 hidden sm:end-5",
            // group-hover is already limited to hover-capable pointers in Tailwind 4.
            "group-hover/message:flex [@media(hover:hover)]:group-focus-within/message:flex",
            "group-has-[:focus-visible]/message:flex group-data-[touch-actions=open]/message:flex has-[[data-popup-open]]:flex",
          )}
        >
          {toolbar}
        </div>
      ) : null}
    </div>
  );
}

export function ChatToolbar({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="toolbar"
      data-slot="chat-toolbar"
      className={cn(
        "flex items-center gap-0.5 rounded-lg border border-border bg-dialog p-0.5 shadow-[0_1px_3px_var(--shadow-ink)]",
        className,
      )}
      {...rest}
    />
  );
}

export interface ChatToolbarButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

export function ChatToolbarButton({ label, active, className, ref, ...rest }: ChatToolbarButtonProps) {
  return (
    <button
      ref={ref}
      aria-label={label}
      aria-pressed={active}
      title={label}
      type="button"
      className={cn(
        "relative inline-flex size-8 items-center justify-center rounded-full text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 [&_svg]:size-4",
        active && "bg-accent text-foreground",
        className,
      )}
      {...rest}
    />
  );
}

export interface ChatSystemRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Small icon for the event, shown in the avatar gutter. */
  icon?: React.ReactNode;
  /** Short time after the sentence. */
  time?: React.ReactNode;
  /** Full date for the time tooltip. */
  timeTitle?: string;
  highlighted?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * One-line room event ("Maya Chen added Alex Rivera"). Aligned with message
 * rows, quieter than them, with no avatar, name header or action bar.
 * Wrap names in `ChatSystemName` so they read as people.
 */
export function ChatSystemRow({
  icon,
  time,
  timeTitle,
  highlighted,
  className,
  children,
  ref,
  ...rest
}: ChatSystemRowProps) {
  return (
    <div
      ref={ref}
      data-slot="chat-system-row"
      data-highlighted={highlighted ? "true" : undefined}
      className={cn(
        "grid grid-cols-[36px_minmax(0,1fr)] gap-x-2 px-4 py-1 transition-colors sm:px-5",
        highlighted && "bg-soft-warning",
        className,
      )}
      {...rest}
    >
      <div className="flex justify-center pt-0.5 text-muted-foreground [&_svg]:size-4" aria-hidden="true">
        {icon}
      </div>
      <p className="min-w-0 text-[14px] leading-5 text-secondary-foreground" dir="auto">
        {children}
        {time ? (
          <time className="ms-2 whitespace-nowrap text-[12px] text-muted-foreground tabular-nums" title={timeTitle}>
            {time}
          </time>
        ) : null}
      </p>
    </div>
  );
}

export interface ChatSystemNameProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Without onClick the name renders as plain bold text. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

/** A person's name inside a `ChatSystemRow`; a button when it opens a profile. */
export function ChatSystemName({ onClick, className, children, style, ...rest }: ChatSystemNameProps) {
  if (!onClick) {
    return (
      <span className={cn("font-semibold text-foreground", className)} dir="auto">
        {children}
      </span>
    );
  }
  return (
    <button
      type="button"
      dir="auto"
      onClick={onClick}
      // Inline text, so app-wide touch rules (inline-block, 44px min-height on
      // panel buttons) must not turn each name into its own tall box.
      style={{ display: "inline", minHeight: 0, ...style }}
      className={cn(
        // The padding widens the touch area without moving the text.
        "-my-1 rounded-sm py-1 text-start font-semibold text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ChatDividerProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
  tone?: "date" | "new";
}

/** Date divider ("Today", "Mon, Nov 17") or the red "New messages" line. */
export function ChatDivider({ label, tone = "date", className, ...rest }: ChatDividerProps) {
  if (tone === "new") {
    return (
      <div
        role="separator"
        data-slot="chat-divider"
        className={cn("relative my-1 flex items-center px-4 sm:px-5", className)}
        {...rest}
      >
        <span className="h-px flex-1 bg-primary" />
        <span className="ms-2 text-[11px] font-semibold uppercase tracking-wide text-primary">{label}</span>
      </div>
    );
  }
  return (
    <div
      role="separator"
      data-slot="chat-divider"
      className={cn("relative mt-3 mb-1 flex items-center justify-center px-4 sm:px-5", className)}
      {...rest}
    >
      <span className="absolute inset-x-4 top-1/2 h-px bg-border sm:inset-x-5" />
      <span className="relative rounded-full border border-border bg-background px-3 py-0.5 text-[12px] font-semibold text-foreground">
        {label}
      </span>
    </div>
  );
}

export interface ChatReactionPillProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  emoji: React.ReactNode;
  count: number;
  mine?: boolean;
}

export function ChatReactionPill({ emoji, count, mine, className, ...rest }: ChatReactionPillProps) {
  return (
    <button
      aria-pressed={mine}
      data-slot="chat-reaction"
      type="button"
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[12px] font-medium tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
        mine
          ? "border-primary/50 bg-soft-primary text-soft-primary-foreground"
          : "border-transparent bg-surface-2 text-secondary-foreground hover:border-border-prominent",
        className,
      )}
      {...rest}
    >
      <span aria-hidden="true" className="text-[14px] leading-none">
        {emoji}
      </span>
      <span>{count}</span>
    </button>
  );
}

/* ------------------------------------------------------------------------ */
/* Composer                                                                 */
/* ------------------------------------------------------------------------ */

export interface ChatComposerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Upload chips, quote preview, etc. above the text area. */
  header?: React.ReactNode;
  /** Bottom toolbar: formatting, attach, emoji, mention ... and send. */
  toolbar?: React.ReactNode;
  dragging?: boolean;
  dropLabel?: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
}

/**
 * One rounded box holding chips, the text area and the toolbar. It shares the
 * look of the AI prompt box (`AIInput`): a soft border that turns brand on
 * focus, a light glow, and large rounding.
 */
export function ChatComposer({
  header,
  toolbar,
  dragging,
  dropLabel,
  className,
  children,
  ref,
  ...rest
}: ChatComposerProps) {
  return (
    <div
      ref={ref}
      data-slot="chat-composer"
      data-dragging={dragging ? "true" : undefined}
      className={cn(
        "relative flex flex-col rounded-3xl border-[1.25px] border-ring/50 bg-background shadow-sm",
        "transition-[border-color,box-shadow] duration-150 ease-out hover:border-primary",
        // A ring adds the extra weight so focus does not shift the layout.
        "focus-within:border-primary focus-within:shadow-[0_4px_18px_-6px_color-mix(in_srgb,var(--primary)_35%,transparent)] focus-within:ring-[0.75px] focus-within:ring-primary",
        dragging && "border-primary border-dashed",
        className,
      )}
      {...rest}
    >
      {header ? <div className="flex flex-wrap gap-1.5 px-3 pt-3">{header}</div> : null}
      {children}
      {toolbar ? <div className="flex flex-wrap items-center gap-0.5 px-2 pb-2">{toolbar}</div> : null}
      {dragging && dropLabel ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-3xl bg-background/90 text-sm font-medium text-foreground">
          {dropLabel}
        </div>
      ) : null}
    </div>
  );
}

export interface ChatSendButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label: string;
  /** Shows a spinner while the message is being sent. */
  busy?: boolean;
}

/** The round brand send button with an up arrow, as in the AI prompt box. */
export function ChatSendButton({ label, busy, className, disabled, ...rest }: ChatSendButtonProps) {
  return (
    <button
      aria-label={label}
      data-slot="chat-send"
      disabled={disabled}
      type="button"
      className={cn(
        // 32px circle with a 44px hit area around it.
        "relative ms-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground outline-none after:absolute after:-inset-1.5",
        "transition-colors duration-150 ease-out hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        // Nothing to send yet: the button stays brand red, only quieter.
        "disabled:cursor-not-allowed disabled:bg-primary/40 disabled:text-primary-foreground",
        className,
      )}
      {...rest}
    >
      {busy ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <ArrowUp aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

export interface ChatUploadChipProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  /** 0-100 while uploading; undefined when idle. */
  progress?: number;
  error?: boolean;
  removeLabel?: string;
  onRemove?: () => void;
}

export function ChatUploadChip({
  name,
  detail,
  icon,
  progress,
  error,
  removeLabel = "Remove",
  onRemove,
  className,
  ...rest
}: ChatUploadChipProps) {
  return (
    <div
      data-slot="chat-upload-chip"
      className={cn(
        "relative flex h-11 max-w-60 items-center gap-2 overflow-hidden rounded-lg border bg-surface-1 pe-1.5 ps-2",
        error ? "border-destructive/60" : "border-border",
        className,
      )}
      {...rest}
    >
      {icon ? <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-md">{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-foreground">{name}</span>
        {detail ? (
          <span className={cn("block truncate text-[11px]", error ? "text-destructive" : "text-muted-foreground")}>
            {detail}
          </span>
        ) : null}
      </span>
      {onRemove ? (
        <ChatNavIconButton label={removeLabel} onClick={onRemove}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </ChatNavIconButton>
      ) : null}
      {typeof progress === "number" ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 bg-primary transition-[width]"
          style={{ width: `${Math.max(2, Math.min(100, progress))}%` }}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* Attachments                                                              */
/* ------------------------------------------------------------------------ */

export interface ChatFileCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  name: string;
  detail?: React.ReactNode;
  icon?: React.ReactNode;
  /** Opens the in-app preview. */
  onOpen?: () => void;
  openLabel?: string;
  /** Trailing actions, e.g. a download link. */
  actions?: React.ReactNode;
}

/** Compact attachment row: the body opens a preview, actions sit at the end. */
export function ChatFileCard({
  name,
  detail,
  icon,
  onOpen,
  openLabel,
  actions,
  className,
  ...rest
}: ChatFileCardProps) {
  return (
    <div
      data-slot="chat-file-card"
      className={cn(
        "group/file flex h-14 w-full max-w-[400px] items-center gap-1 rounded-lg border border-border bg-background pe-1.5 transition-colors hover:border-border-prominent",
        className,
      )}
      {...rest}
    >
      <button
        aria-label={openLabel ? `${openLabel}: ${name}` : name}
        className="flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-lg ps-2.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onOpen}
        type="button"
      >
        {icon ? <span className="flex shrink-0 items-center">{icon}</span> : null}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold leading-5 text-foreground" dir="auto">
            {name}
          </span>
          {detail ? (
            <span className="block truncate text-[12px] leading-4 text-muted-foreground">{detail}</span>
          ) : null}
        </span>
      </button>
      {actions ? <div className="flex shrink-0 items-center gap-0.5">{actions}</div> : null}
    </div>
  );
}

export interface ChatImageAttachmentProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  src: string;
  alt: string;
  /** Called when the image fails to load, so the app can show a file card. */
  onLoadError?: () => void;
}

/**
 * Inline image thumbnail. Reserves a box while loading so the list does not
 * jump, then sizes to the image within 360 x 280.
 */
export function ChatImageAttachment({
  src,
  alt,
  onLoadError,
  className,
  ...rest
}: ChatImageAttachmentProps) {
  const [loaded, setLoaded] = React.useState(false);
  const imageRef = React.useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setLoaded(true);
  }, []);
  return (
    <button
      data-slot="chat-image-attachment"
      data-loaded={loaded ? "true" : "false"}
      type="button"
      className={cn(
        "relative flex w-fit max-w-full overflow-hidden rounded-lg border border-border bg-surface-1 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !loaded && "h-40 w-60 animate-pulse bg-surface-2",
        className,
      )}
      {...rest}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- authenticated proxy URL */}
      <img
        alt={alt}
        className={cn(
          "block h-auto max-h-[280px] w-auto max-w-[min(360px,100%)] object-contain",
          !loaded && "absolute inset-0 opacity-0",
        )}
        decoding="async"
        loading="lazy"
        onError={() => onLoadError?.()}
        onLoad={() => setLoaded(true)}
        ref={imageRef}
        src={src}
      />
    </button>
  );
}

export type ChatPresence = "online" | "away" | "busy" | "offline";

export interface ChatNavAvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  src?: string;
  presence?: ChatPresence | null;
  presenceLabel?: string;
}

const PRESENCE_DOT: Record<ChatPresence, string> = {
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "border border-muted-foreground bg-background",
  online: "bg-success",
};

/** 20px square avatar with an optional presence dot, for sidebar rows. */
export function ChatNavAvatar({
  name,
  src,
  presence,
  presenceLabel,
  className,
  ...rest
}: ChatNavAvatarProps) {
  const [failed, setFailed] = React.useState(false);
  // One letter: two letters at 20px collide with the presence dot.
  const initials = (Array.from(name.trim())[0] ?? "").toLocaleUpperCase();
  return (
    <span
      data-slot="chat-nav-avatar"
      className={cn("relative inline-flex size-5 shrink-0", className)}
      {...rest}
    >
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- authenticated avatar route
        <img
          alt=""
          className="size-5 rounded-[5px] object-cover"
          onError={() => setFailed(true)}
          src={src}
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-5 items-center justify-center rounded-[5px] bg-surface-3 text-[11px] font-semibold leading-none text-secondary-foreground"
        >
          {initials || "?"}
        </span>
      )}
      {presence ? (
        <span
          aria-label={presenceLabel}
          role={presenceLabel ? "img" : undefined}
          className={cn(
            "absolute -bottom-px -end-px size-2 rounded-full ring-[1.5px] ring-[var(--chat-nav-bg,var(--background))]",
            PRESENCE_DOT[presence],
          )}
        />
      ) : null}
    </span>
  );
}
