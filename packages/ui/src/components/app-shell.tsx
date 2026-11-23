"use client";

import { Menu } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

/* Viewport helpers */

export const MOBILE_BREAKPOINT = 768;

const mobileQuery = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

function subscribeToViewport(onChange: () => void) {
  const list = window.matchMedia(mobileQuery);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}

/** True below the md breakpoint. Always false during server render. */
export function useIsMobile(): boolean {
  return React.useSyncExternalStore(
    subscribeToViewport,
    () => window.matchMedia(mobileQuery).matches,
    () => false,
  );
}

/* Drawer state shared with the sidebar on small screens */

interface AppShellDrawerValue {
  isMobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  drawerId: string;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
}

const AppShellDrawerContext = React.createContext<AppShellDrawerValue | null>(null);

/** Drawer state of the enclosing AppShell.Root, or null outside one. */
export function useAppShellDrawer(): AppShellDrawerValue | null {
  return React.useContext(AppShellDrawerContext);
}

/** The phone-width "Open navigation" button, for headers that replace the mobile bar. */
export function AppShellMenuButton({ className }: { className?: string }) {
  const drawer = useAppShellDrawer();
  if (!drawer?.isMobile) return null;
  return (
    <button
      ref={drawer.menuButtonRef}
      type="button"
      aria-label="Open navigation"
      aria-expanded={drawer.open}
      aria-controls={drawer.drawerId}
      onClick={() => drawer.setOpen(true)}
      className={cn(
        "-ms-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 motion-reduce:transition-none md:hidden",
        className,
      )}
    >
      <Menu aria-hidden="true" className="size-5" />
    </button>
  );
}

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

/* AppShell.Root */

export interface AppShellProps extends React.ComponentProps<"div"> {
  /** Any CSS background value. Defaults to the app background token. */
  background?: string;
  /** Shell height. Defaults to 100dvh. */
  height?: string;
  /** Kept for API compatibility. The shell is full-bleed, so it adds no outer padding. */
  padding?: number | string;
  /** Kept for API compatibility. */
  mobilePadding?: number | string;
  /** Kept for API compatibility. Panels sit flush against the sidebar. */
  gap?: number | string;
  /** Kept for API compatibility. */
  connected?: boolean;
  /** When set, renders a skip link that jumps to this element id. */
  skipToId?: string;
  /**
   * Show the phone-width bar holding the menu button (default true). Pass
   * false when the page header renders `AppShellMenuButton` itself, so phones
   * do not stack a bar above the header.
   */
  mobileBar?: boolean;
}

function AppShellRoot({
  background,
  height = "100dvh",
  padding: _padding,
  mobilePadding: _mobilePadding,
  gap: _gap,
  connected: _connected,
  skipToId,
  mobileBar = true,
  className,
  style,
  children,
  ...props
}: AppShellProps) {
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const menuButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const drawerId = React.useId();

  const hasSidebar = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === AppShellSidebar,
  );

  // Leaving the small layout closes the drawer so it never reopens by surprise.
  React.useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  const drawer = React.useMemo<AppShellDrawerValue>(
    () => ({ isMobile, open: drawerOpen, setOpen: setDrawerOpen, drawerId, menuButtonRef }),
    [isMobile, drawerOpen, drawerId],
  );

  return (
    <AppShellDrawerContext.Provider value={drawer}>
      <div
        data-slot="app-shell"
        className={cn(
          "relative flex h-[var(--app-shell-height,100dvh)] w-full overflow-hidden max-md:flex-col",
          className,
        )}
        style={
          {
            "--app-shell-height": height,
            background: background ?? "var(--app-shell-background, var(--app-background))",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {skipToId ? (
          <a
            href={`#${skipToId}`}
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-sm focus:outline-2 focus:outline-ring"
          >
            Skip to main content
          </a>
        ) : null}

        {hasSidebar && mobileBar ? (
          <div
            data-slot="app-shell-mobile-bar"
            className="flex h-12 shrink-0 items-center border-b border-border px-2 md:hidden"
          >
            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              onClick={() => setDrawerOpen(true)}
              className="flex size-11 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 motion-reduce:transition-none"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </div>
        ) : null}

        {hasSidebar && drawerOpen ? (
          <div
            aria-hidden="true"
            data-slot="app-shell-backdrop"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
          />
        ) : null}

        {children}
      </div>
    </AppShellDrawerContext.Provider>
  );
}
AppShellRoot.displayName = "AppShell";

/* AppShell.Sidebar */

export interface AppShellSidebarProps extends React.ComponentProps<"div"> {
  /** Fixed width. When omitted the width follows the inner SidebarProvider state. */
  width?: string;
  /** Width while the sidebar is expanded. */
  expandedWidth?: string;
  /** Width while the sidebar is collapsed to icons. */
  collapsedWidth?: string;
}

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function AppShellSidebar({
  width,
  expandedWidth = "280px",
  collapsedWidth = "64px",
  className,
  style,
  children,
  onClick,
  onKeyDown,
  ...props
}: AppShellSidebarProps) {
  const drawer = useAppShellDrawer();
  const ref = React.useRef<HTMLDivElement | null>(null);
  const autoWidth = !width;
  const asDrawer = Boolean(drawer?.isMobile);
  const drawerOpen = asDrawer && Boolean(drawer?.open);
  const wasOpen = React.useRef(false);

  // Move focus into the drawer when it opens and back to the menu button when it closes.
  React.useEffect(() => {
    if (!drawer) return;
    if (drawerOpen) {
      wasOpen.current = true;
      // Retry for a few frames: while the drawer is still becoming visible,
      // focus() is ignored and focus stayed on the menu button outside it,
      // so Escape and the Tab trap did nothing. Hidden matches are skipped.
      let frame = 0;
      let tries = 0;
      const focusFirst = () => {
        const target = Array.from(
          ref.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
        ).find((element) => element.getClientRects().length > 0);
        target?.focus();
        if (target && document.activeElement !== target && tries++ < 20) {
          frame = requestAnimationFrame(focusFirst);
        }
      };
      frame = requestAnimationFrame(focusFirst);
      return () => cancelAnimationFrame(frame);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      drawer.menuButtonRef.current?.focus();
    }
    return undefined;
  }, [drawer, drawerOpen]);

  // Escape closes the drawer wherever focus is (the handler below only sees
  // keys pressed inside it). Popups that handle Escape themselves prevent it.
  React.useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) drawer?.setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawer, drawerOpen]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (!drawerOpen || event.defaultPrevented) return;
    const root = ref.current;
    // Popups are portaled; only react to keys pressed inside the drawer itself.
    if (!root || !(event.target instanceof Node) || !root.contains(event.target)) return;

    if (event.key === "Escape") {
      event.preventDefault();
      drawer?.setOpen(false);
      return;
    }
    if (event.key === "Tab") {
      const items = Array.from(root.querySelectorAll<HTMLElement>(focusableSelector));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleClick(event: React.MouseEvent<HTMLDivElement>) {
    onClick?.(event);
    if (!drawerOpen || !(event.target instanceof Element)) return;
    const item = event.target.closest('[data-slot="app-sidebar-nav-item"]');
    if (item && ref.current?.contains(item)) drawer?.setOpen(false);
  }

  return (
    <div
      ref={ref}
      id={drawer?.drawerId}
      data-slot="app-shell-sidebar"
      data-drawer={asDrawer ? (drawerOpen ? "open" : "closed") : undefined}
      role={asDrawer ? "dialog" : undefined}
      aria-modal={drawerOpen ? true : undefined}
      aria-label={asDrawer ? "Sidebar navigation" : undefined}
      style={
        {
          ...(autoWidth
            ? {
                "--app-shell-sidebar-collapsed": collapsedWidth,
                "--app-shell-sidebar-expanded": expandedWidth,
              }
            : { "--app-shell-sidebar-width": width }),
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "flex h-full shrink-0 flex-col overflow-clip",
        "transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        autoWidth
          ? "w-[var(--app-shell-sidebar-collapsed,64px)] [&:has([data-sidebar-state=expanded])]:w-[var(--app-shell-sidebar-expanded,280px)]"
          : "w-[var(--app-shell-sidebar-width,64px)]",
        // Below md the sidebar becomes an off-canvas drawer.
        "max-md:fixed max-md:inset-y-0 max-md:start-0 max-md:z-50 max-md:w-[280px] max-md:bg-background max-md:shadow-xl",
        "max-md:transition-[transform,visibility] max-md:duration-300",
        drawerOpen
          ? "max-md:translate-x-0"
          : "max-md:invisible max-md:-translate-x-full rtl:max-md:translate-x-full",
        className,
      )}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {children}
    </div>
  );
}
AppShellSidebar.displayName = "AppShell.Sidebar";

/* AppShell.Header */

export type AppShellHeaderProps = React.ComponentProps<"div">;

function AppShellHeader({ className, ...props }: AppShellHeaderProps) {
  return <div data-slot="app-shell-header" className={cn("shrink-0", className)} {...props} />;
}
AppShellHeader.displayName = "AppShell.Header";

/* AppShell.Panel */

export interface AppShellPanelProps extends React.ComponentProps<"div"> {
  /** Fixed width on desktop, in px when a number. */
  width?: number | string;
  /** Flex grow value on desktop. */
  flex?: number | string;
  /** Minimum width on desktop, in px when a number. */
  minWidth?: number | string;
  /** Accessible name for the panel region. */
  label?: string;
}

function AppShellPanel({
  width,
  flex,
  minWidth,
  label,
  className,
  style,
  children,
  ...props
}: AppShellPanelProps) {
  const sized = width !== undefined;
  const panelStyle: Record<string, string> = {};
  if (sized) panelStyle["--app-shell-panel-width"] = toCssLength(width) as string;
  if (flex !== undefined) panelStyle["--app-shell-panel-flex"] = String(flex);
  if (minWidth !== undefined) panelStyle["--app-shell-panel-min"] = toCssLength(minWidth) as string;

  return (
    <div
      data-slot="app-shell-panel"
      role={label ? "region" : undefined}
      aria-label={label}
      style={{ ...(panelStyle as React.CSSProperties), ...style }}
      className={cn(
        "flex min-h-0 min-w-0 flex-col max-md:w-full max-md:flex-1",
        "md:h-full",
        sized
          ? "md:w-[var(--app-shell-panel-width)] md:shrink-0"
          : "md:[flex:var(--app-shell-panel-flex,1)_1_0%]",
        minWidth !== undefined && "md:min-w-[var(--app-shell-panel-min)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
AppShellPanel.displayName = "AppShell.Panel";

/* AppShell.Content: the flush surface that fills a panel */

export type AppShellContentProps = React.ComponentProps<"div">;

const AppShellContent = React.forwardRef<HTMLDivElement, AppShellContentProps>(
  function AppShellContent({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="app-shell-content"
        className={cn(
          "flex h-full min-h-0 w-full flex-col overflow-clip bg-card dark:bg-surface-1",
          // Full-bleed: no radius, no margin. A hairline separates it from the sidebar.
          "rounded-none md:border-s md:border-border",
          className,
        )}
        {...props}
      />
    );
  },
);
AppShellContent.displayName = "AppShell.Content";

export const AppShell = Object.assign(AppShellRoot, {
  Root: AppShellRoot,
  Sidebar: AppShellSidebar,
  Header: AppShellHeader,
  Panel: AppShellPanel,
  Content: AppShellContent,
});

export { AppShellContent, AppShellHeader, AppShellPanel, AppShellRoot, AppShellSidebar };

/* AppShellCard */

export type AppShellCardBodyPadding = "none" | "md";
export type AppShellCardElevation = "none" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface AppShellCardProps extends React.ComponentProps<"div"> {
  /** Body padding. "md" by default, "none" for edge-to-edge content. */
  bodyPadding?: AppShellCardBodyPadding;
  /** Kept for API compatibility. The full-bleed card draws no shadow. */
  elevation?: AppShellCardElevation;
  /** Extra classes for the scrolling body. */
  bodyClassName?: string;
  /** Accessible name for the scrolling body. Defaults to the title text. */
  bodyAriaLabel?: string;
  /** Kept for API compatibility. The card never insets. */
  inset?: boolean;
}

const cardSlot = Symbol.for("openmeet.app-shell-card.slot");
type CardSlotName = "toolbar" | "header" | "title" | "actions";
type SlottedComponent = { [cardSlot]?: CardSlotName };

function markSlot<T extends object>(component: T, slot: CardSlotName): T {
  (component as SlottedComponent)[cardSlot] = slot;
  return component;
}

function slotOf(node: React.ReactNode): CardSlotName | undefined {
  if (!React.isValidElement(node) || typeof node.type === "string") return undefined;
  return (node.type as SlottedComponent)[cardSlot];
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** Finds the first AppShellCard.Title text, or plain text inside the header. */
function headerLabel(header: React.ReactNode): string {
  let found = "";
  const visit = (node: React.ReactNode) => {
    React.Children.forEach(node, (child) => {
      if (found) return;
      if (slotOf(child) === "title") {
        found = textOf((child as React.ReactElement<{ children?: React.ReactNode }>).props.children);
        return;
      }
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) visit(child.props.children);
    });
  };
  visit(header);
  if (!found) found = textOf(header);
  return found.trim();
}

const toolbarClasses =
  "flex shrink-0 items-center gap-4 overflow-hidden border-b border-border px-4 py-3 sm:gap-6 sm:p-6";

const AppShellCardRoot = React.forwardRef<HTMLDivElement, AppShellCardProps>(
  function AppShellCard(
    {
      bodyPadding = "md",
      elevation: _elevation,
      bodyClassName,
      bodyAriaLabel,
      inset: _inset,
      className,
      children,
      ...props
    },
    ref,
  ) {
    let toolbar: React.ReactElement<AppShellCardToolbarProps> | null = null;
    let header: React.ReactNode = null;
    const loose: React.ReactNode[] = [];
    const body: React.ReactNode[] = [];

    for (const child of React.Children.toArray(children)) {
      const slot = slotOf(child);
      if (slot === "toolbar") toolbar = child as React.ReactElement<AppShellCardToolbarProps>;
      else if (slot === "header" || slot === "actions") {
        if (slot === "header") header = child;
        loose.push(child);
      } else body.push(child);
    }

    if (toolbar && !header) {
      React.Children.forEach(toolbar.props.children, (child) => {
        if (!header && slotOf(child) === "header") header = child;
      });
    }

    const label = bodyAriaLabel ?? (header ? headerLabel(header) : "");

    return (
      <AppShellContent ref={ref} data-slot="app-shell-card" className={className} {...props}>
        {toolbar ?? (loose.length > 0 ? <AppShellCardToolbar>{loose}</AppShellCardToolbar> : null)}
        <section
          data-slot="app-shell-card-body"
          aria-label={label ? `${label} content` : "Card content"}
          tabIndex={0}
          className={cn(
            "min-h-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            bodyPadding === "md" && "p-4 sm:p-6",
            bodyClassName,
          )}
        >
          {body}
        </section>
      </AppShellContent>
    );
  },
);
AppShellCardRoot.displayName = "AppShellCard";

export type AppShellCardToolbarProps = React.ComponentProps<"div">;

function AppShellCardToolbar({ className, ...props }: AppShellCardToolbarProps) {
  return <div data-slot="app-shell-card-toolbar" className={cn(toolbarClasses, className)} {...props} />;
}
AppShellCardToolbar.displayName = "AppShellCard.Toolbar";
markSlot(AppShellCardToolbar, "toolbar");

export type AppShellCardHeaderProps = React.ComponentProps<"div">;

function AppShellCardHeader({ className, ...props }: AppShellCardHeaderProps) {
  return (
    <div
      data-slot="app-shell-card-header"
      className={cn("flex min-w-0 flex-1 flex-col justify-center", className)}
      {...props}
    />
  );
}
AppShellCardHeader.displayName = "AppShellCard.Header";
markSlot(AppShellCardHeader, "header");

export type AppShellCardTitleProps = React.ComponentProps<"h3">;

function AppShellCardTitle({ className, ...props }: AppShellCardTitleProps) {
  return (
    <h3
      data-slot="app-shell-card-title"
      className={cn("text-lg font-semibold leading-7 text-foreground", className)}
      {...props}
    />
  );
}
AppShellCardTitle.displayName = "AppShellCard.Title";
markSlot(AppShellCardTitle, "title");

export type AppShellCardSubtitleProps = React.ComponentProps<"p">;

function AppShellCardSubtitle({ className, ...props }: AppShellCardSubtitleProps) {
  return (
    <p
      data-slot="app-shell-card-subtitle"
      className={cn("text-sm leading-5 text-secondary-foreground", className)}
      {...props}
    />
  );
}
AppShellCardSubtitle.displayName = "AppShellCard.Subtitle";

export type AppShellCardActionsProps = React.ComponentProps<"div">;

function AppShellCardActions({ className, ...props }: AppShellCardActionsProps) {
  return (
    <div
      data-slot="app-shell-card-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  );
}
AppShellCardActions.displayName = "AppShellCard.Actions";
markSlot(AppShellCardActions, "actions");

export const AppShellCard = Object.assign(AppShellCardRoot, {
  Toolbar: AppShellCardToolbar,
  Header: AppShellCardHeader,
  Title: AppShellCardTitle,
  Subtitle: AppShellCardSubtitle,
  Actions: AppShellCardActions,
});

export {
  AppShellCardActions,
  AppShellCardHeader,
  AppShellCardRoot,
  AppShellCardSubtitle,
  AppShellCardTitle,
  AppShellCardToolbar,
};
