"use client";

import { Menu } from "@base-ui/react/menu";
import { CheckIcon, ChevronRightIcon, DotIcon } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

type StringClassName = { className?: string };

/* Shared look for anchored popups (menus, popovers). Base UI sets
   data-starting-style and data-ending-style around open and close. */
export const anchoredPopupMotionClass =
  "origin-(--transform-origin) transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

const rowBase =
  "relative flex cursor-default items-center gap-2 rounded-md text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

/* Root level parts */

export type DropdownMenuRootProps = Menu.Root.Props;

function DropdownMenuRoot(props: DropdownMenuRootProps) {
  return <Menu.Root data-slot="dropdown-menu-root" {...props} />;
}

function DropdownMenuPortal(props: Menu.Portal.Props) {
  return <Menu.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger(props: Menu.Trigger.Props) {
  return <Menu.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

/* Base UI only allows GroupLabel inside a group. Track that here so a
   Label used outside a group still renders as a plain heading row. */
const InGroupContext = React.createContext(false);

function DropdownMenuGroup({ children, ...props }: Menu.Group.Props) {
  return (
    <Menu.Group data-slot="dropdown-menu-group" {...props}>
      <InGroupContext.Provider value={true}>{children}</InGroupContext.Provider>
    </Menu.Group>
  );
}

function DropdownMenuSub(props: Menu.SubmenuRoot.Props) {
  return <Menu.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuRadioGroup({ children, ...props }: Menu.RadioGroup.Props) {
  return (
    <Menu.RadioGroup data-slot="dropdown-menu-radio-group" {...props}>
      <InGroupContext.Provider value={true}>{children}</InGroupContext.Provider>
    </Menu.RadioGroup>
  );
}

/* Popup */

const popupWidths = {
  auto: "",
  sm: "w-48",
  md: "w-56",
  lg: "w-64",
} as const;

export interface DropdownMenuPopupProps
  extends Omit<Menu.Popup.Props, "className">,
    StringClassName {
  width?: keyof typeof popupWidths;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
}

function PopupInPortal({
  slot,
  side,
  align,
  sideOffset,
  alignOffset,
  width = "auto",
  className,
  ...props
}: DropdownMenuPopupProps & { slot: string }) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        className="isolate z-50 outline-none"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <Menu.Popup
          data-slot={slot}
          className={cn(
            "z-50 max-h-(--available-height) min-w-32 overflow-x-hidden overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-sm outline-none",
            anchoredPopupMotionClass,
            popupWidths[width],
            className,
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

function DropdownMenuPopup({
  side = "bottom",
  align = "start",
  sideOffset = 4,
  alignOffset = 0,
  ...props
}: DropdownMenuPopupProps) {
  return (
    <PopupInPortal
      slot="dropdown-menu-popup"
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      {...props}
    />
  );
}

function DropdownMenuSubPopup({
  side = "right",
  align = "start",
  sideOffset = 0,
  alignOffset = -3,
  className,
  ...props
}: DropdownMenuPopupProps) {
  return (
    <PopupInPortal
      slot="dropdown-menu-sub-popup"
      side={side}
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      className={cn("min-w-24", className)}
      {...props}
    />
  );
}

/* Items */

export interface DropdownMenuItemProps
  extends Omit<Menu.Item.Props, "className" | "render">,
    StringClassName {
  /** Leading icon. */
  icon?: React.ReactNode;
  /** Shortcut hint shown at the end of the row. */
  shortcut?: string;
  /** Red text for actions that remove or end something. */
  destructive?: boolean;
  /** Render as another element, for example a Link. */
  render?: React.ReactElement;
  inset?: boolean;
  variant?: "default" | "destructive";
}

function DropdownMenuItem({
  className,
  icon,
  shortcut,
  destructive = false,
  inset,
  variant = "default",
  children,
  ...props
}: DropdownMenuItemProps) {
  const danger = destructive || variant === "destructive";
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      data-variant={danger ? "destructive" : "default"}
      data-inset={inset || undefined}
      className={cn(
        rowBase,
        "group/dropdown-menu-item mx-1.5 cursor-pointer px-2.5 py-2 font-semibold text-secondary-foreground",
        "transition-[color,background-color,scale] duration-150 active:scale-[0.99] motion-reduce:transition-none",
        "data-highlighted:bg-accent",
        inset && "ps-8",
        danger && "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center transition-colors duration-150",
            danger
              ? "text-destructive"
              : "text-text-quaternary group-data-highlighted/dropdown-menu-item:text-secondary-foreground",
          )}
        >
          {icon}
        </span>
      ) : null}
      <span className="flex-1">{children}</span>
      {shortcut ? (
        <DropdownMenuShortcutBadge className="group-data-highlighted/dropdown-menu-item:bg-primary/10 group-data-highlighted/dropdown-menu-item:text-primary">
          {shortcut}
        </DropdownMenuShortcutBadge>
      ) : null}
    </Menu.Item>
  );
}

export interface DropdownMenuCheckboxItemProps
  extends Omit<Menu.CheckboxItem.Props, "className">,
    StringClassName {}

function DropdownMenuCheckboxItem({ className, children, ...props }: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(rowBase, "mx-1.5 py-2 ps-2.5 pe-8 data-highlighted:bg-accent", className)}
      {...props}
    >
      {children}
      <span className="pointer-events-none absolute end-2 flex items-center justify-center">
        <Menu.CheckboxItemIndicator data-slot="dropdown-menu-checkbox-item-indicator">
          <CheckIcon />
        </Menu.CheckboxItemIndicator>
      </span>
    </Menu.CheckboxItem>
  );
}

export interface DropdownMenuRadioItemProps
  extends Omit<Menu.RadioItem.Props, "className">,
    StringClassName {}

function DropdownMenuRadioItem({ className, children, ...props }: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(rowBase, "mx-1.5 py-2 ps-2.5 pe-8 data-highlighted:bg-accent", className)}
      {...props}
    >
      {children}
      <span className="pointer-events-none absolute end-2 flex items-center justify-center">
        <Menu.RadioItemIndicator data-slot="dropdown-menu-radio-item-indicator">
          <DotIcon className="size-5" />
        </Menu.RadioItemIndicator>
      </span>
    </Menu.RadioItem>
  );
}

export interface DropdownMenuSubTriggerProps
  extends Omit<Menu.SubmenuTrigger.Props, "className">,
    StringClassName {
  inset?: boolean;
}

function DropdownMenuSubTrigger({ className, inset, children, ...props }: DropdownMenuSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(
        rowBase,
        "group/dropdown-menu-sub mx-1.5 px-2.5 py-2 font-semibold text-secondary-foreground data-highlighted:bg-accent data-popup-open:bg-accent",
        inset && "ps-8",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon
        aria-hidden="true"
        className="ms-auto text-text-quaternary transition-transform duration-150 group-data-popup-open/dropdown-menu-sub:translate-x-0.5 rtl:rotate-180"
      />
    </Menu.SubmenuTrigger>
  );
}

/* Static pieces */

export interface DropdownMenuLabelProps
  extends Omit<Menu.GroupLabel.Props, "className">,
    StringClassName {
  inset?: boolean;
}

function DropdownMenuLabel({ className, inset, ...props }: DropdownMenuLabelProps) {
  const inGroup = React.useContext(InGroupContext);
  const classes = cn(
    "px-4 py-2 text-xs font-medium tracking-wider text-text-quaternary uppercase",
    inset && "ps-8",
    className,
  );
  if (!inGroup) {
    const { render: _render, style, ...rest } = props;
    return (
      <div
        data-slot="dropdown-menu-label"
        role="presentation"
        className={classes}
        style={typeof style === "function" ? undefined : style}
        {...(rest as React.HTMLAttributes<HTMLDivElement>)}
      />
    );
  }
  return <Menu.GroupLabel data-slot="dropdown-menu-label" className={classes} {...props} />;
}

export type DropdownMenuSeparatorProps = React.HTMLAttributes<HTMLDivElement>;

function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return (
    <Menu.Separator
      data-slot="dropdown-menu-separator"
      className={cn("my-1 h-px bg-surface-2", className)}
      {...props}
    />
  );
}

export type DropdownMenuItemsProps = React.HTMLAttributes<HTMLDivElement>;

function DropdownMenuItems({ className, ...props }: DropdownMenuItemsProps) {
  return <div data-slot="dropdown-menu-items" className={cn("py-1", className)} {...props} />;
}

export interface DropdownMenuHeaderProps extends React.ComponentProps<"div"> {
  avatar?: React.ReactNode;
  title?: string;
  subtitle?: string;
}

function DropdownMenuHeader({
  className,
  avatar,
  title,
  subtitle,
  children,
  ...props
}: DropdownMenuHeaderProps) {
  return (
    <div
      data-slot="dropdown-menu-header"
      className={cn("border-b border-border px-4 py-3", className)}
      {...props}
    >
      {children ?? (
        <div className="flex items-center gap-3">
          {avatar}
          <div className="flex min-w-0 flex-col">
            {title ? (
              <span className="truncate text-sm font-semibold text-foreground">{title}</span>
            ) : null}
            {subtitle ? (
              <span className="truncate text-sm text-muted-foreground">{subtitle}</span>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ms-auto text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function DropdownMenuShortcutBadge({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="dropdown-menu-shortcut-badge"
      className={cn(
        "ms-auto inline-flex h-5 min-w-5 items-center justify-center rounded border border-border px-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-150",
        className,
      )}
      {...props}
    />
  );
}

/* Simple wrapper: a root plus a trigger rendered from an element prop. Using
   render keeps a Button trigger from nesting a button inside a button. */

export interface SimpleDropdownMenuProps {
  trigger: React.ReactElement;
  children?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function SimpleDropdownMenu({ trigger, open, onOpenChange, children }: SimpleDropdownMenuProps) {
  return (
    <DropdownMenuRoot open={open} onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}>
      <DropdownMenuTrigger render={trigger} />
      {children}
    </DropdownMenuRoot>
  );
}

/* Compound export */

export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Root: DropdownMenuRoot,
  Portal: DropdownMenuPortal,
  Trigger: DropdownMenuTrigger,
  Popup: DropdownMenuPopup,
  Group: DropdownMenuGroup,
  Label: DropdownMenuLabel,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem,
  Separator: DropdownMenuSeparator,
  Shortcut: DropdownMenuShortcut,
  ShortcutBadge: DropdownMenuShortcutBadge,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubPopup: DropdownMenuSubPopup,
  Header: DropdownMenuHeader,
  Items: DropdownMenuItems,
  Simple: SimpleDropdownMenu,
});
