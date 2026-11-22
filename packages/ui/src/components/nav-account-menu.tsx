"use client";

import { Popover } from "@base-ui/react/popover";
import { Switch } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronRight, LogOut, Moon, Sun } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

const smooth = "duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] motion-reduce:transition-none";
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

interface MenuContextValue {
  type: "card" | "simple";
  open: boolean;
  setOpen: (open: boolean) => void;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenu(): MenuContextValue {
  const value = React.useContext(MenuContext);
  if (!value) throw new Error("NavAccountMenu parts must be rendered inside <NavAccountMenu>.");
  return value;
}

/* Root */

export interface NavAccountMenuProps {
  /** Trigger style. */
  type?: "card" | "simple";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function NavAccountMenu({
  type = "card",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: NavAccountMenuProps) {
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const open = openProp ?? localOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setLocalOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const value = React.useMemo(() => ({ type, open, setOpen }), [type, open, setOpen]);

  return (
    <MenuContext.Provider value={value}>
      <Popover.Root open={open} onOpenChange={(next) => setOpen(next)}>
        {children}
      </Popover.Root>
    </MenuContext.Provider>
  );
}
NavAccountMenu.displayName = "NavAccountMenu";

/* Trigger */

export const navAccountMenuTriggerVariants = cva(
  cn("flex w-full cursor-pointer items-center gap-4 text-start outline-none transition-colors", smooth, focusRing),
  {
    variants: {
      type: {
        card: "rounded-xl border border-border bg-surface-1 p-3 shadow-xs hover:bg-surface-2",
        simple: "rounded-lg border border-border px-2 py-3 hover:bg-surface-2",
      },
    },
    defaultVariants: { type: "card" },
  },
);

export interface NavAccountMenuTriggerProps extends VariantProps<typeof navAccountMenuTriggerVariants> {
  avatar?: React.ReactNode;
  name: string;
  email?: string;
  badge?: React.ReactNode;
  /** Shows a sign-out button next to the trigger instead of the chevron. */
  showLogoutButton?: boolean;
  onLogout?: () => void;
  /** Avatar only. Use while the sidebar is collapsed. */
  compact?: boolean;
  className?: string;
}

export function NavAccountMenuTrigger({
  type: typeProp,
  avatar,
  name,
  email,
  badge,
  showLogoutButton = false,
  onLogout,
  compact = false,
  className,
}: NavAccountMenuTriggerProps) {
  const menu = useMenu();
  const type = typeProp ?? menu.type;

  const details = (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 truncate text-sm font-semibold text-foreground">{name}</span>
        {badge ? <span className="shrink-0">{badge}</span> : null}
      </span>
      {email ? <span className="truncate text-sm text-muted-foreground">{email}</span> : null}
    </span>
  );

  if (showLogoutButton && !compact) {
    return (
      <div data-slot="nav-account-menu-trigger" className={cn(navAccountMenuTriggerVariants({ type }), className)}>
        <Popover.Trigger
          aria-label={`Account menu for ${name}`}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 text-start outline-none"
        >
          {avatar ? <span className="shrink-0">{avatar}</span> : null}
          {details}
        </Popover.Trigger>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          className={cn(
            "shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-secondary-foreground",
            smooth,
            focusRing,
          )}
        >
          <LogOut aria-hidden="true" className="size-5" />
        </button>
      </div>
    );
  }

  return (
    <Popover.Trigger
      data-slot="nav-account-menu-trigger"
      aria-label={compact ? `Account menu for ${name}` : undefined}
      className={cn(
        navAccountMenuTriggerVariants({ type }),
        compact ? "w-auto justify-center" : "max-w-[280px]",
        className,
      )}
    >
      {avatar ? <span className="shrink-0">{avatar}</span> : null}
      {compact ? null : (
        <>
          {details}
          <ChevronRight
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              smooth,
              menu.open ? "rotate-180" : "rtl:rotate-180",
            )}
          />
        </>
      )}
    </Popover.Trigger>
  );
}
NavAccountMenuTrigger.displayName = "NavAccountMenuTrigger";

/* Content */

export interface NavAccountMenuContentProps {
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  children: React.ReactNode;
  className?: string;
}

export function NavAccountMenuContent({
  side = "right",
  align = "end",
  sideOffset = 8,
  children,
  className,
}: NavAccountMenuContentProps) {
  const popupRef = React.useRef<HTMLDivElement>(null);
  return (
    <Popover.Portal>
      <Popover.Positioner side={side} align={align} sideOffset={sideOffset} className="z-50">
        <Popover.Popup
          ref={popupRef}
          // Pointer opens focus the panel; keyboard opens go to the first item.
          initialFocus={(openType) => (openType === "keyboard" ? true : popupRef.current)}
          data-slot="nav-account-menu-content"
          aria-label="Account"
          className={cn(
            "w-[300px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] border border-border bg-dialog p-0 text-popover-foreground outline-none",
            "shadow-[0_12px_16px_-4px_color-mix(in_srgb,var(--foreground)_8%,transparent),0_4px_6px_-2px_color-mix(in_srgb,var(--foreground)_3%,transparent),0_2px_2px_-1px_color-mix(in_srgb,var(--foreground)_4%,transparent)]",
            "origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className,
          )}
        >
          <div className="flex flex-col py-2">{children}</div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
NavAccountMenuContent.displayName = "NavAccountMenuContent";

/* Header */

export interface NavAccountMenuHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  className?: string;
}

export function NavAccountMenuHeader({ title, subtitle, className }: NavAccountMenuHeaderProps) {
  return (
    <div data-slot="nav-account-menu-header" className={cn("px-6 pt-2 pb-3", className)}>
      <Popover.Title className="truncate text-base font-semibold text-foreground">{title}</Popover.Title>
      {subtitle == null ? null : typeof subtitle === "string" ? (
        <p className="mt-2 truncate text-sm text-muted-foreground">{subtitle}</p>
      ) : (
        <div className="mt-2">{subtitle}</div>
      )}
    </div>
  );
}
NavAccountMenuHeader.displayName = "NavAccountMenuHeader";

/* Section */

export interface NavAccountMenuSectionProps {
  label?: string;
  /** Adds a top border. */
  bordered?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function NavAccountMenuSection({ label, bordered = false, children, className }: NavAccountMenuSectionProps) {
  const labelId = React.useId();
  return (
    <div
      role="group"
      aria-labelledby={label ? labelId : undefined}
      data-slot="nav-account-menu-section"
      className={cn("flex flex-col gap-1 py-1.5", bordered && "border-t border-border", className)}
    >
      {label ? (
        <div className="px-3 pt-1.5 pb-1">
          <span id={labelId} className="text-xs font-semibold text-muted-foreground">
            {label}
          </span>
        </div>
      ) : null}
      {children}
    </div>
  );
}
NavAccountMenuSection.displayName = "NavAccountMenuSection";

/* Item */

export interface NavAccountMenuItemRenderProps {
  className: string;
  onClick: () => void;
  children: React.ReactNode;
}

export interface NavAccountMenuItemProps {
  icon?: React.ReactNode;
  /** Small hint shown at the end of the row. */
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
  /** Runs on click, then the menu closes. */
  onSelect?: () => void;
  /** Render as a different element, for example a link. */
  render?: (props: NavAccountMenuItemRenderProps) => React.ReactElement;
  children: React.ReactNode;
  className?: string;
}

export function NavAccountMenuItem({
  icon,
  shortcut,
  destructive = false,
  disabled = false,
  onSelect,
  render,
  children,
  className,
}: NavAccountMenuItemProps) {
  const { setOpen } = useMenu();

  const handleClick = () => {
    if (disabled) return;
    onSelect?.();
    setOpen(false);
  };

  const inner = (
    <span
      className={cn(
        "flex min-h-9 flex-1 items-center gap-2 overflow-hidden rounded-md p-2 transition-[background-color] active:scale-[0.99] pointer-coarse:min-h-11",
        smooth,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "shrink-0 transition-transform group-hover/menuitem:translate-x-0.5 [&>svg]:size-4",
              smooth,
              destructive ? "text-destructive" : "text-foreground",
            )}
          >
            {icon}
          </span>
        ) : null}
        <span className={cn("flex-1 truncate text-sm", destructive ? "text-destructive" : "text-secondary-foreground")}>
          {children}
        </span>
      </span>
      {shortcut ? (
        <kbd className="inline-flex h-5 shrink-0 items-center rounded border border-border px-1.5 font-sans text-[11px] font-medium text-muted-foreground">
          {shortcut}
        </kbd>
      ) : null}
    </span>
  );

  const classes = cn(
    "group/menuitem flex w-full cursor-pointer items-center px-1.5 text-start outline-none",
    "hover:[&>span]:bg-muted focus-visible:[&>span]:bg-muted",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    disabled && "pointer-events-none opacity-50",
    className,
  );

  if (render) return render({ className: classes, onClick: handleClick, children: inner });

  return (
    <button
      type="button"
      data-slot="nav-account-menu-item"
      className={classes}
      onClick={handleClick}
      disabled={disabled}
    >
      {inner}
    </button>
  );
}
NavAccountMenuItem.displayName = "NavAccountMenuItem";

/* Account row, for account switchers */

export interface NavAccountMenuAccountProps {
  avatar?: React.ReactNode;
  name: string;
  email: string;
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
}

export function NavAccountMenuAccount({ avatar, name, email, selected = false, onSelect, className }: NavAccountMenuAccountProps) {
  const { setOpen } = useMenu();
  return (
    <div className={cn("flex w-full items-center px-1.5", className)}>
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => {
          onSelect?.();
          setOpen(false);
        }}
        className={cn(
          "flex flex-1 cursor-pointer items-center gap-2 overflow-hidden rounded-md px-2 py-1.5 text-start outline-none transition-colors hover:bg-muted",
          "focus-visible:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          smooth,
          selected && "bg-surface-2",
        )}
      >
        {avatar ? <span className="shrink-0">{avatar}</span> : null}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-semibold text-foreground">{name}</span>
          <span className="truncate text-sm text-muted-foreground">{email}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
            selected ? "border-primary bg-primary" : "border-border",
          )}
        >
          {selected ? <span className="size-1.5 rounded-full bg-primary-foreground" /> : null}
        </span>
      </button>
    </div>
  );
}
NavAccountMenuAccount.displayName = "NavAccountMenuAccount";

/* Separator and footer */

export interface NavAccountMenuSeparatorProps {
  className?: string;
}

export function NavAccountMenuSeparator({ className }: NavAccountMenuSeparatorProps) {
  return <hr data-slot="nav-account-menu-separator" className={cn("mx-5 h-px border-0 bg-border", className)} />;
}
NavAccountMenuSeparator.displayName = "NavAccountMenuSeparator";

export interface NavAccountMenuFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function NavAccountMenuFooter({ children, className }: NavAccountMenuFooterProps) {
  return (
    <div data-slot="nav-account-menu-footer" className={cn("flex items-center justify-center px-5 pt-4 pb-2", className)}>
      {children}
    </div>
  );
}
NavAccountMenuFooter.displayName = "NavAccountMenuFooter";

/* Theme switch */

export interface NavAccountMenuThemeSwitchProps {
  /** Kept for API compatibility. All variants render the same compact switch. */
  variant?: "theme-gradient" | "theme-switch" | "theme-pill" | "theme-segmented";
  size?: "sm" | "md" | "lg";
  /** Dark mode is "checked". */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  className?: string;
}

const switchSizes = {
  sm: { track: "h-[18px] w-8", thumb: "size-[14px] data-[checked]:translate-x-[14px] rtl:data-[checked]:-translate-x-[14px]" },
  md: { track: "h-5 w-9", thumb: "size-4 data-[checked]:translate-x-4 rtl:data-[checked]:-translate-x-4" },
  lg: { track: "h-6 w-11", thumb: "size-5 data-[checked]:translate-x-5 rtl:data-[checked]:-translate-x-5" },
} as const;

export function NavAccountMenuThemeSwitch({
  variant: _variant,
  size = "sm",
  checked,
  onCheckedChange,
  label,
  className,
}: NavAccountMenuThemeSwitchProps) {
  const id = React.useId();
  const labelId = `${id}-label`;
  const sizes = switchSizes[size];

  return (
    <div data-slot="nav-account-menu-theme-switch" className={cn("flex items-center px-1.5", className)}>
      <div className="flex items-center gap-2.5 p-2 pointer-coarse:min-h-11">
        <Switch.Root
          id={id}
          checked={checked}
          onCheckedChange={(next) => onCheckedChange?.(next)}
          aria-labelledby={label ? labelId : undefined}
          aria-label={label ? undefined : "Dark mode"}
          className={cn(
            "relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors",
            "bg-foreground/15 data-[checked]:bg-primary",
            smooth,
            focusRing,
            sizes.track,
          )}
        >
          <Switch.Thumb
            className={cn(
              "block rounded-full bg-background shadow-sm transition-transform",
              smooth,
              sizes.thumb,
            )}
          />
        </Switch.Root>
        {/* Shows the theme the switch moves to. */}
        {checked ? (
          <Sun aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <Moon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        )}
        {label ? (
          <label htmlFor={id} id={labelId} className="cursor-pointer text-sm text-secondary-foreground">
            {label}
          </label>
        ) : null}
      </div>
    </div>
  );
}
NavAccountMenuThemeSwitch.displayName = "NavAccountMenuThemeSwitch";
