"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { useAppShellDrawer, useIsMobile } from "./app-shell";

/* Sidebar state */

export type SidebarState = "expanded" | "collapsed";

export interface SidebarContextValue {
  state: SidebarState;
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  /** True when the sidebar lives inside AppShell and fills its slot. */
  connected: boolean;
  loading: boolean;
  contentBgColor?: string;
  /** The visible sidebar element. Useful for anchoring flyouts to its edge. */
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const value = React.useContext(SidebarContext);
  if (!value) throw new Error("useSidebar must be used inside a SidebarProvider.");
  return value;
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /** Starts expanded when true. Collapsed to icons by default. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fill the parent slot (AppShell.Sidebar) instead of the viewport. Defaults to true. */
  connected?: boolean;
  loading?: boolean;
  contentBgColor?: string;
}

const TOGGLE_SHORTCUT = "b";

export function SidebarProvider({
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  connected = true,
  loading = false,
  contentBgColor,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const drawer = useAppShellDrawer();
  const isMobile = useIsMobile();
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const [localOpenMobile, setLocalOpenMobile] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const open = openProp ?? localOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setLocalOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  // Inside AppShell on a small screen the sidebar is the drawer, so the drawer owns "open".
  const inDrawer = Boolean(drawer && isMobile);
  const openMobile = inDrawer && drawer ? drawer.open : localOpenMobile;
  const setOpenMobile = inDrawer && drawer ? drawer.setOpen : setLocalOpenMobile;

  // The drawer always shows full labels.
  const state: SidebarState = inDrawer || open ? "expanded" : "collapsed";

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile(!openMobile);
    else setOpen(!open);
  }, [isMobile, open, openMobile, setOpen, setOpenMobile]);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === TOGGLE_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      state,
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
      connected,
      loading,
      contentBgColor,
      containerRef,
    }),
    [state, open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar, connected, loading, contentBgColor],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-wrapper"
        data-sidebar-state={state}
        className={cn("group/sidebar-wrapper flex w-full", connected ? "h-full" : "min-h-svh", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}
SidebarProvider.displayName = "SidebarProvider";

/* Shared look */

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const smooth = "duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none";

function useCollapsed() {
  return useSidebar().state === "collapsed";
}

function SideTooltip({ label, children }: { label: string; children: React.ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={8} className="z-50">
          <Tooltip.Popup
            className={cn(
              "rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md",
              "origin-[var(--transform-origin)] transition-[opacity,transform] duration-150",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
            )}
          >
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Default compact mark: a rounded speech tile with two dots. Original artwork. */
function DefaultMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 text-primary">
      <rect x="2" y="3" width="20" height="16" rx="6" fill="currentColor" />
      <path d="M8 19l-2 3.5 5-3.5z" fill="currentColor" />
      <circle cx="9" cy="11" r="1.6" fill="var(--primary-foreground, #fff)" />
      <circle cx="15" cy="11" r="1.6" fill="var(--primary-foreground, #fff)" />
    </svg>
  );
}

/* Logo row with the collapse / expand control */

interface AppSidebarLogoProps {
  logo?: React.ReactNode;
  compactedLogo?: React.ReactNode;
  subtext?: string;
}

function AppSidebarLogo({ logo, compactedLogo, subtext }: AppSidebarLogoProps) {
  const { state, toggleSidebar, isMobile } = useSidebar();

  if (state === "collapsed") {
    return (
      <div data-slot="app-sidebar-logo" className="flex items-center justify-center">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Expand sidebar"
          className={cn(
            "group/logo relative flex min-h-11 min-w-11 items-center justify-center rounded-md p-1 transition-colors hover:bg-background",
            smooth,
            focusRing,
          )}
        >
          <span className={cn("transition-opacity group-hover/logo:opacity-0", smooth)}>
            {compactedLogo ?? <DefaultMark />}
          </span>
          <PanelLeftOpen
            aria-hidden="true"
            className={cn("absolute size-5 opacity-0 transition-opacity group-hover/logo:opacity-100", smooth)}
          />
        </button>
      </div>
    );
  }

  return (
    <div data-slot="app-sidebar-logo" className="flex items-center justify-between px-3">
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          {logo ?? (
            <>
              <DefaultMark />
              <span className="text-lg font-semibold tracking-tight text-foreground">OpenMeet</span>
            </>
          )}
        </div>
        {subtext ? <p className="text-sm text-foreground/80">{subtext}</p> : null}
      </div>
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={isMobile ? "Close sidebar" : "Collapse sidebar"}
        className={cn(
          "relative flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground",
          // Grow the hit area to 44px without changing the visual size.
          "after:absolute after:-inset-2",
          smooth,
          focusRing,
        )}
      >
        <PanelLeftClose aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

/* Explicit slots */

export interface AppSidebarSlotProps {
  children?: React.ReactNode;
  className?: string;
}

function AppSidebarHeader({ children, className }: AppSidebarSlotProps) {
  return (
    <div data-slot="app-sidebar-header" className={className}>
      {children}
    </div>
  );
}
AppSidebarHeader.displayName = "AppSidebar.Header";

function AppSidebarContent({ children }: AppSidebarSlotProps) {
  return <>{children}</>;
}
AppSidebarContent.displayName = "AppSidebar.Content";

function AppSidebarFooter({ children }: AppSidebarSlotProps) {
  return <>{children}</>;
}
AppSidebarFooter.displayName = "AppSidebar.Footer";

/* Navigation */

export interface AppSidebarNavProps {
  children?: React.ReactNode;
  "aria-label"?: string;
  className?: string;
}

function AppSidebarNav({ children, "aria-label": ariaLabel = "Sidebar navigation", className }: AppSidebarNavProps) {
  const collapsed = useCollapsed();
  return (
    <nav data-slot="app-sidebar-nav" aria-label={ariaLabel} className={cn("w-full shrink-0 text-sm", collapsed && "w-auto", className)}>
      <ul className={cn("flex w-full min-w-0 flex-col gap-0.5", collapsed && "items-center gap-2")}>
        {React.Children.map(children, (child) =>
          child == null || typeof child === "boolean" ? null : <li className="relative w-full">{child}</li>,
        )}
      </ul>
    </nav>
  );
}
AppSidebarNav.displayName = "AppSidebar.Nav";

export interface AppSidebarNavSectionProps {
  label: string;
  className?: string;
}

function AppSidebarNavSection({ label, className }: AppSidebarNavSectionProps) {
  const collapsed = useCollapsed();
  return (
    <div role="presentation" className={cn("py-2", className)}>
      {collapsed ? (
        <div className="py-2">
          <span className="sr-only">{label}</span>
          <div aria-hidden="true" className="mx-auto h-px w-8 bg-border" />
        </div>
      ) : (
        <div className="flex h-8 items-center px-2 text-xs font-medium text-foreground/80">{label}</div>
      )}
    </div>
  );
}
AppSidebarNavSection.displayName = "AppSidebar.NavSection";

export interface AppSidebarNavItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  badge?: string | number;
  /** Muted keyboard hint on the right while expanded, such as "⌘K". */
  shortcut?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  href?: string;
  className?: string;
  /** Lets the item act as a popover or menu trigger. */
  ref?: React.Ref<HTMLButtonElement>;
}

function describe(label: string, badge: string | number | undefined) {
  if (badge == null) return label;
  if (typeof badge === "number") return `${label}, ${badge} ${badge === 1 ? "item" : "items"}`;
  return `${label}, ${badge}`;
}

function AppSidebarNavItem({
  icon,
  label,
  isActive = false,
  badge,
  shortcut,
  onClick,
  href,
  className,
  ref,
  ...rest
}: AppSidebarNavItemProps) {
  const collapsed = useCollapsed();
  const classes = cn(
    "relative flex min-h-11 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-2 text-start text-sm font-normal text-foreground/80",
    "transition-[color,background-color]",
    smooth,
    focusRing,
    isActive ? "bg-primary/10 text-foreground" : "hover:bg-background",
    collapsed && "size-11 justify-center p-0",
    className,
  );
  const iconNode = (
    <span data-slot="nav-icon" className="flex shrink-0 items-center justify-center p-0.5 [&>svg]:size-4">
      {icon}
    </span>
  );
  const common = {
    "data-slot": "app-sidebar-nav-item",
    "aria-current": isActive ? ("page" as const) : undefined,
    className: classes,
  };

  if (collapsed) {
    const accessibleName = describe(label, badge);
    const trigger = href ? (
      <a {...common} href={href} onClick={onClick} aria-label={accessibleName}>
        {iconNode}
      </a>
    ) : (
      <button {...rest} {...common} ref={ref} type="button" onClick={onClick} aria-label={accessibleName}>
        {iconNode}
        {badge != null ? (
          <span
            aria-hidden="true"
            className="absolute end-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums"
          >
            {badge}
          </span>
        ) : null}
      </button>
    );
    return <SideTooltip label={shortcut ? `${label}  ${shortcut}` : label}>{trigger}</SideTooltip>;
  }

  const content = (
    <>
      {iconNode}
      <span className="flex-1 truncate text-start">{label}</span>
      {shortcut ? (
        <kbd className="shrink-0 font-sans text-xs text-muted-foreground tabular-nums">{shortcut}</kbd>
      ) : null}
      {badge != null ? (
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium",
            isActive ? "bg-foreground/10 text-foreground" : "bg-primary/10 text-primary",
          )}
        >
          {badge}
        </span>
      ) : null}
    </>
  );

  return href ? (
    <a {...common} href={href} onClick={onClick} aria-label={badge != null ? describe(label, badge) : undefined}>
      {content}
    </a>
  ) : (
    <button
      {...rest}
      {...common}
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={badge != null ? describe(label, badge) : undefined}
    >
      {content}
    </button>
  );
}
AppSidebarNavItem.displayName = "AppSidebar.NavItem";

/* Root */

export interface AppSidebarProps extends React.HTMLAttributes<HTMLElement> {
  logo?: React.ReactNode;
  /** Mark shown while collapsed. */
  compactedLogo?: React.ReactNode;
  /** Small line under the logo while expanded. */
  logoSubtext?: string;
  collapsible?: "offcanvas" | "icon" | "none";
  side?: "left" | "right";
  /** Kept for API compatibility. */
  rounded?: boolean;
  /** Background class while expanded. Defaults to bg-muted. */
  sidebarBgColor?: string;
  children?: React.ReactNode;
}

function AppSidebarRoot({
  logo,
  compactedLogo,
  logoSubtext,
  collapsible = "icon",
  side = "left",
  rounded: _rounded,
  sidebarBgColor,
  className,
  children,
  ...props
}: AppSidebarProps) {
  const { state, containerRef } = useSidebar();
  const collapsed = state === "collapsed" && collapsible !== "none";

  const header: React.ReactNode[] = [];
  const content: React.ReactNode[] = [];
  let footer: React.ReactNode = null;
  let footerClassName: string | undefined;
  let contentClassName: string | undefined;

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<AppSidebarSlotProps>(child)) return;
    if (child.type === AppSidebarHeader) header.push(child);
    else if (child.type === AppSidebarFooter) {
      footer = child.props.children;
      footerClassName = child.props.className;
    } else if (child.type === AppSidebarContent) {
      content.push(child.props.children);
      contentClassName = child.props.className;
    } else content.push(child);
  });

  return (
    <aside
      ref={containerRef as React.RefObject<HTMLElement | null>}
      data-slot="sidebar"
      data-state={state}
      data-collapsible={collapsed ? collapsible : ""}
      data-side={side}
      aria-label="Sidebar"
      className={cn(
        "group/sidebar flex h-full w-full flex-col overflow-hidden text-foreground/80 transition-colors",
        smooth,
        collapsed ? "bg-transparent" : (sidebarBgColor ?? "bg-muted"),
        className,
      )}
      {...props}
    >
      <div data-slot="sidebar-header" className={cn("flex shrink-0 flex-col gap-4 pt-6", collapsed ? "items-center px-2.5" : "px-2")}>
        <AppSidebarLogo logo={logo} compactedLogo={compactedLogo} subtext={logoSubtext} />
        {header}
      </div>
      <div
        data-slot="sidebar-content"
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          collapsed ? "items-center px-2.5" : "px-3",
          contentClassName,
        )}
      >
        {content}
      </div>
      {footer != null ? (
        <div
          data-slot="sidebar-footer"
          className={cn("flex shrink-0 flex-col gap-4 pb-6", collapsed ? "items-center px-2.5" : "px-3", footerClassName)}
        >
          {footer}
        </div>
      ) : null}
    </aside>
  );
}
AppSidebarRoot.displayName = "AppSidebar";

export const AppSidebar = Object.assign(AppSidebarRoot, {
  Header: AppSidebarHeader,
  Content: AppSidebarContent,
  Footer: AppSidebarFooter,
  Nav: AppSidebarNav,
  NavSection: AppSidebarNavSection,
  NavItem: AppSidebarNavItem,
});
