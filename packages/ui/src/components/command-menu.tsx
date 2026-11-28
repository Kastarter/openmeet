"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { ArrowDown, ArrowUp, CornerDownLeft, Search, Settings, XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { overlayBackdropClass, overlayPopupMotionClass } from "./dialog";

/* Types */

export interface CommandMenuOption {
  id: string;
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  avatar?: { src?: string; fallback?: string };
  disabled?: boolean;
  shortcut?: string;
}

export interface CommandMenuGroup {
  id: string;
  label: string;
  options: CommandMenuOption[];
}

export interface CommandMenuFooterHint {
  keys: React.ReactNode;
  label: string;
}

type FilterFn = (value: string, search: string) => number;

/* Search state shared by the input, the list and every item.

   Items do not register anywhere. Each item decides on its own whether it
   matches the query and renders nothing when it does not. Keyboard movement
   then works off the rendered DOM: the input reads the item nodes in document
   order, so grouping, custom children and reordering all just work. */

interface CommandState {
  search: string;
  setSearch: (value: string) => void;
  matches: (text: string) => boolean;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  listId: string;
}

const CommandContext = React.createContext<CommandState | null>(null);

function useCommand(part: string) {
  const ctx = React.useContext(CommandContext);
  if (!ctx) throw new Error(`${part} must be rendered inside CommandMenu.`);
  return ctx;
}

const ITEM_SELECTOR = '[data-slot="command-item"]';
const ENABLED_ITEM_SELECTOR = '[data-slot="command-item"]:not([data-disabled="true"])';

function substringScore(value: string, search: string) {
  return value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0;
}

const LIST_HEIGHT_FALLBACK = 336;
const DEFAULT_PLACEHOLDER = "Type a command or search...";

/** Uses the caller's list height when it is a usable pixel value. */
function listHeightLimit(requested: number | undefined): number {
  if (requested === undefined || Number.isNaN(requested) || requested < 0 || requested === Infinity) {
    return LIST_HEIGHT_FALLBACK;
  }
  return requested;
}

/* The hint shows the Apple command glyph on Apple devices and "Ctrl" elsewhere.
   The server render and the first client render both use the Apple form, then
   the store reports the real platform after hydration. */
function noSubscription() {
  return () => {};
}

function readPlatform(): string {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
}

function useShortcutHint(): string {
  const apple = React.useSyncExternalStore(
    noSubscription,
    () => /mac|iphone|ipad|ipod|ios/i.test(readPlatform()),
    () => true,
  );
  return apple ? "\u2318/" : "Ctrl /";
}

/* Small key caps */

const keyCap =
  "pointer-events-none inline-flex h-5 min-w-5 items-center justify-center font-sans text-xs font-medium select-none";

function CommandShortcutBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      data-slot="command-shortcut-badge"
      className={cn(keyCap, "rounded border border-border bg-card/60 px-1 text-muted-foreground shadow-xs", className)}
    >
      {children}
    </kbd>
  );
}

function FooterNavIcon({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        keyCap,
        "rounded-md border border-border bg-background p-1.5 text-text-quaternary shadow-xs",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

function FooterNavText({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-sm font-semibold text-text-quaternary", className)}>{children}</span>;
}

const hintIcon = "size-2.5 text-text-quaternary";

const commandMenuFooterHints: CommandMenuFooterHint[] = [
  {
    keys: (
      <span className="flex items-center gap-1">
        <FooterNavIcon>
          <ArrowUp aria-hidden="true" className={hintIcon} />
        </FooterNavIcon>
        <FooterNavIcon>
          <ArrowDown aria-hidden="true" className={hintIcon} />
        </FooterNavIcon>
      </span>
    ),
    label: "to navigate",
  },
  {
    keys: (
      <FooterNavIcon>
        <CornerDownLeft aria-hidden="true" className={hintIcon} />
      </FooterNavIcon>
    ),
    label: "to select",
  },
  {
    keys: (
      <FooterNavIcon className="px-1.5 py-1">
        <span className="text-xs font-semibold text-text-quaternary">esc</span>
      </FooterNavIcon>
    ),
    label: "to close",
  },
];

/* Footer */

export interface CommandMenuFooterProps {
  hints?: CommandMenuFooterHint[];
  showSettingsButton?: boolean;
  onSettingsClick?: () => void;
  className?: string;
}

function CommandMenuFooter({
  hints = commandMenuFooterHints,
  showSettingsButton = false,
  onSettingsClick,
  className,
}: CommandMenuFooterProps) {
  return (
    <div
      data-slot="command-menu-footer"
      className={cn(
        "flex items-center gap-3 border-t border-border bg-card/80 py-2 ps-[18px] pe-2 backdrop-blur",
        className,
      )}
    >
      <div className="hidden flex-1 items-start gap-4 [@media(hover:hover)]:flex">
        {hints.map((hint) => (
          <div key={hint.label} className="flex items-center gap-2">
            {hint.keys}
            <FooterNavText>{hint.label}</FooterNavText>
          </div>
        ))}
      </div>
      {showSettingsButton ? (
        <button
          type="button"
          aria-label="Settings"
          onClick={onSettingsClick}
          className="group ms-auto inline-flex size-9 items-center justify-center rounded-full bg-muted outline-none hover:bg-muted/80 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Settings
            aria-hidden="true"
            className="size-5 text-muted-foreground transition-transform duration-300 ease-out group-hover:rotate-90 motion-reduce:transition-none"
          />
        </button>
      ) : null}
    </div>
  );
}

/* Item */

export interface CommandMenuItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect" | "id"> {
  option: CommandMenuOption;
  onSelect?: (id: string, option: CommandMenuOption) => void;
  /** Extra text that counts for matching but is not shown. */
  keywords?: string[];
}

function CommandMenuItem({
  option,
  onSelect,
  keywords,
  className,
  onClick,
  onPointerMove,
  ...props
}: CommandMenuItemProps) {
  const { matches, activeId, setActiveId } = useCommand("CommandMenuItem");
  const domId = React.useId();
  const haystack = [option.label, option.subtitle, option.id, ...(keywords ?? [])]
    .filter(Boolean)
    .join(" ");

  if (!matches(haystack)) return null;

  const selected = activeId === domId;
  const disabled = Boolean(option.disabled);

  return (
    <div
      id={domId}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-slot="command-item"
      data-value={option.id}
      data-selected={selected}
      data-disabled={disabled}
      className={cn(
        "group/command-item relative flex cursor-pointer items-center gap-2 rounded-lg px-2 py-3 text-sm outline-none select-none",
        "transition-colors duration-150 motion-reduce:transition-none",
        "data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!disabled && !selected) setActiveId(domId);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled) return;
        onSelect?.(option.id, option);
      }}
      {...props}
    >
      {option.avatar ? (
        <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-medium text-muted-foreground">
          {option.avatar.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={option.avatar.src} alt="" className="size-full object-cover" />
          ) : (
            (option.avatar.fallback ?? option.label.charAt(0))
          )}
        </span>
      ) : option.icon ? (
        <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground group-data-[selected=true]/command-item:text-accent-foreground [&_svg]:size-4">
          {option.icon}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm leading-5">
        {/* The label wins the space; a long subtitle used to squeeze it to "op…". */}
        <span className="min-w-0 max-w-[65%] shrink-0 truncate font-normal text-foreground">{option.label}</span>
        {option.subtitle ? (
          <span className="min-w-0 flex-1 truncate font-normal text-muted-foreground">{option.subtitle}</span>
        ) : null}
      </div>
      {option.shortcut ? (
        <CommandShortcutBadge className="transition-colors duration-150 group-data-[selected=true]/command-item:bg-primary/10 group-data-[selected=true]/command-item:text-primary">
          {option.shortcut}
        </CommandShortcutBadge>
      ) : null}
    </div>
  );
}

function CommandMenuGroupHeader({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="command-menu-group-header"
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface CommandMenuSectionProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Visible heading. It also names the group for assistive tech. */
  heading: React.ReactNode;
}

/** A labelled group of items. Use it to group custom children inside the list. */
function CommandMenuSection({ heading, className, children, ...props }: CommandMenuSectionProps) {
  const headingId = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={headingId}
      data-slot="command-menu-section"
      className={cn("px-2 py-1", className)}
      {...props}
    >
      <CommandMenuGroupHeader id={headingId}>{heading}</CommandMenuGroupHeader>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}

/* Body: search field, list, footer */

export interface CommandMenuProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  emptyText?: string;
  /** Shown instead of emptyText when nothing is listed. */
  emptyState?: React.ReactNode;
  options?: CommandMenuOption[];
  groups?: CommandMenuGroup[];
  onSelect?: (id: string, option: CommandMenuOption) => void;
  showShortcut?: boolean;
  shortcutText?: string;
  showFooter?: boolean;
  footerHints?: CommandMenuFooterHint[];
  showSettingsButton?: boolean;
  onSettingsClick?: () => void;
  className?: string;
  maxHeight?: number;
  /** Return a number above 0 to keep an item. */
  filter?: FilterFn;
  children?: React.ReactNode;
}

type BodyProps = Omit<CommandMenuProps, "open" | "onOpenChange" | "className"> & {
  onClose?: () => void;
};

function CommandMenuBody({
  placeholder = DEFAULT_PLACEHOLDER,
  emptyText = "No results found.",
  emptyState,
  options = [],
  groups = [],
  onSelect,
  onClose,
  showShortcut = false,
  shortcutText,
  showFooter = false,
  footerHints,
  showSettingsButton = false,
  onSettingsClick,
  maxHeight,
  filter,
  children,
}: BodyProps) {
  const shortcutHint = useShortcutHint();
  const [search, setSearch] = React.useState("");
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [isEmpty, setIsEmpty] = React.useState(false);
  const [resultCount, setResultCount] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  const matches = React.useCallback(
    (text: string) => {
      if (!search.trim()) return true;
      return (filter ?? substringScore)(text, search) > 0;
    },
    [filter, search],
  );

  const enabledItems = React.useCallback(
    () => Array.from(listRef.current?.querySelectorAll<HTMLElement>(ENABLED_ITEM_SELECTOR) ?? []),
    [],
  );

  // After every commit, keep the highlight on a rendered item and track
  // whether the list is empty. Both are read from the DOM, so this also
  // covers items supplied as arbitrary children.
  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const all = list.querySelectorAll(ITEM_SELECTOR).length;
    setIsEmpty(all === 0);
    setResultCount(all);
    const items = enabledItems();
    if (!activeId || !items.some((el) => el.id === activeId)) {
      const first = items[0]?.id ?? null;
      if (first !== activeId) setActiveId(first);
    }
  });

  // Reset the highlight to the top whenever the query changes.
  React.useLayoutEffect(() => {
    setActiveId(enabledItems()[0]?.id ?? null);
    listRef.current?.scrollTo?.({ top: 0 });
  }, [search, enabledItems]);

  React.useEffect(() => {
    if (!activeId) return;
    document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    const items = enabledItems();
    if (items.length === 0) return;
    const at = items.findIndex((el) => el.id === activeId);
    let next: HTMLElement | undefined;
    switch (event.key) {
      case "ArrowDown":
        next = items[Math.min(at + 1, items.length - 1)];
        break;
      case "ArrowUp":
        next = items[Math.max(at - 1, 0)];
        break;
      case "Home":
        next = items[0];
        break;
      case "End":
        next = items[items.length - 1];
        break;
      case "Enter":
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        (items[at] ?? items[0])?.click();
        return;
      default:
        return;
    }
    event.preventDefault();
    if (next) setActiveId(next.id);
  };

  const state = React.useMemo<CommandState>(
    () => ({ search, setSearch, matches, activeId, setActiveId, listId }),
    [search, matches, activeId, listId],
  );

  const canClose = typeof onClose === "function";
  // One button: it empties the query first, and closes the menu once empty.
  const dismissLabel = search || !canClose ? "Clear search" : "Close command menu";
  const handleDismiss = () => (search ? setSearch("") : onClose?.());

  let content: React.ReactNode = children;
  if (!children) {
    content =
      groups.length > 0 ? (
        groups.map((group) => (
          <CommandMenuSection key={group.id} heading={group.label}>
            {group.options.map((option) => (
              <CommandMenuItem key={option.id} option={option} onSelect={onSelect} />
            ))}
          </CommandMenuSection>
        ))
      ) : (
        <div className="flex flex-col p-2">
          {options.map((option) => (
            <CommandMenuItem key={option.id} option={option} onSelect={onSelect} />
          ))}
        </div>
      );
  }

  return (
    <CommandContext.Provider value={state}>
      <div
        data-slot="command-menu"
        className="flex size-full min-h-0 flex-col overflow-hidden bg-background text-foreground"
      >
        <search aria-label="Command menu search" className="block border-b border-input bg-background">
          <div data-slot="command-menu-input" className="flex h-11 items-center gap-2 px-3">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground opacity-50" />
            <input
              data-slot="command-input"
              type="text"
              role="combobox"
              aria-expanded={true}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeId ?? undefined}
              aria-label={placeholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={placeholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={onKeyDown}
              className="min-w-0 flex-1 bg-transparent text-sm leading-5 text-foreground outline-none placeholder:text-muted-foreground"
            />
            {showShortcut ? (
              <CommandShortcutBadge>{shortcutText ?? shortcutHint}</CommandShortcutBadge>
            ) : null}
            <button
              type="button"
              data-slot="command-input-clear"
              disabled={!search && !canClose}
              aria-label={dismissLabel}
              onClick={handleDismiss}
              className="-me-1 inline-flex size-6 items-center justify-center rounded-sm text-text-quaternary opacity-60 outline-none hover:opacity-90 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none"
            >
              <XIcon aria-hidden="true" strokeWidth={1.75} className="size-3.5" />
            </button>
          </div>
        </search>
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          data-slot="command-list"
          style={{ maxHeight: listHeightLimit(maxHeight) }}
          className="min-h-0 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none"
        >
          {isEmpty ? (
            <div
              data-slot="command-empty"
              role="presentation"
              className="py-6 text-center text-sm text-muted-foreground"
            >
              {emptyState || emptyText}
            </div>
          ) : null}
          {content}
        </div>
        {showFooter ? (
          <CommandMenuFooter
            hints={footerHints}
            showSettingsButton={showSettingsButton}
            onSettingsClick={onSettingsClick}
          />
        ) : null}
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {search.trim() ? (resultCount === 0 ? "No results found" : `${resultCount} results available`) : ""}
        </div>
      </div>
    </CommandContext.Provider>
  );
}

/* Dialog wrapper */

const shellClass = "w-full max-w-[508px] overflow-hidden rounded-xl border border-input bg-background shadow-lg";

function CommandMenu({ open, onOpenChange, className, ...body }: CommandMenuProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop data-slot="dialog-backdrop" className={overlayBackdropClass} />
        <BaseDialog.Popup
          data-slot="dialog-popup"
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] -translate-x-1/2 -translate-y-1/2 flex-col p-0 text-sm outline-none",
            shellClass,
            "max-w-[calc(100vw-2rem)] sm:max-w-[508px]",
            overlayPopupMotionClass,
            className,
          )}
        >
          <BaseDialog.Title className="sr-only">Command Palette</BaseDialog.Title>
          <BaseDialog.Description className="sr-only">Search for a command to run...</BaseDialog.Description>
          <CommandMenuBody {...body} onClose={() => onOpenChange?.(false)} />
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export type CommandMenuPanelProps = Omit<CommandMenuProps, "open" | "onOpenChange">;

/* Inline version without the dialog. */
function CommandMenuPanel({ className, ...body }: CommandMenuPanelProps) {
  return (
    <div data-slot="command-menu-panel" className={cn(shellClass, className)}>
      <CommandMenuBody {...body} />
    </div>
  );
}

export {
  CommandMenu,
  CommandMenuFooter,
  CommandMenuGroupHeader,
  CommandMenuItem,
  CommandMenuPanel,
  CommandMenuSection,
  CommandShortcutBadge,
  commandMenuFooterHints,
  FooterNavIcon,
  FooterNavText,
};
