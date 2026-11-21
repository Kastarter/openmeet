"use client";

import { Popover as Base } from "@base-ui/react/popover";
import * as React from "react";

import { cn } from "../lib/utils";
import { anchoredPopupMotionClass } from "./dropdown-menu";

type StringClassName = { className?: string };

function PopoverRoot(props: Base.Root.Props) {
  return <Base.Root data-slot="popover" {...props} />;
}

export type PopoverTriggerProps = Base.Trigger.Props;

function PopoverTrigger(props: PopoverTriggerProps) {
  return <Base.Trigger data-slot="popover-trigger" {...props} />;
}

type PositionProps = Pick<
  Base.Positioner.Props,
  "align" | "alignOffset" | "side" | "sideOffset" | "anchor" | "collisionAvoidance" | "positionMethod"
>;

export type PopoverPopupProps = Omit<Base.Popup.Props, "className"> &
  PositionProps &
  StringClassName;

function PopoverPopup({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  alignOffset = 0,
  anchor,
  collisionAvoidance,
  positionMethod,
  initialFocus,
  ...props
}: PopoverPopupProps) {
  const popupRef = React.useRef<HTMLDivElement>(null);
  // A pointer open focuses the popup itself, so no focus ring flashes on the
  // first control. A keyboard open still moves to the first tabbable element.
  const pointerAwareFocus = React.useCallback(
    (openType: string) => (openType === "keyboard" ? true : popupRef.current),
    [],
  );
  return (
    <Base.Portal>
      <Base.Positioner
        className="isolate z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionAvoidance={collisionAvoidance}
        positionMethod={positionMethod}
      >
        <Base.Popup
          ref={popupRef}
          initialFocus={initialFocus ?? pointerAwareFocus}
          data-slot="popover-popup"
          className={cn(
            "z-50 flex max-h-(--available-height) w-72 flex-col gap-4 overflow-y-auto overscroll-contain rounded-md bg-popover p-4 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none",
            anchoredPopupMotionClass,
            className,
          )}
          {...props}
        />
      </Base.Positioner>
    </Base.Portal>
  );
}

export type PopoverHeaderProps = React.ComponentProps<"div">;

function PopoverHeader({ className, ...props }: PopoverHeaderProps) {
  return (
    <div data-slot="popover-header" className={cn("flex flex-col gap-1 text-sm", className)} {...props} />
  );
}

export type PopoverTitleProps = Omit<Base.Title.Props, "className"> & StringClassName;

function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return <Base.Title data-slot="popover-title" className={cn("font-medium", className)} {...props} />;
}

export type PopoverDescriptionProps = Omit<Base.Description.Props, "className"> & StringClassName;

function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return (
    <Base.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface PopoverProps
  extends Omit<Base.Root.Props, "onOpenChange" | "children" | "open" | "defaultOpen"> {
  /** Element that opens the popover. Rendered through Base UI render. */
  trigger: React.ReactElement;
  /** Usually a Popover.Popup. */
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function PopoverSimple({ trigger, open, defaultOpen = false, onOpenChange, children, ...props }: PopoverProps) {
  return (
    <PopoverRoot
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
      {...props}
    >
      <PopoverTrigger render={trigger} />
      {children}
    </PopoverRoot>
  );
}

export const Popover = Object.assign(PopoverSimple, {
  Root: PopoverRoot,
  Trigger: PopoverTrigger,
  Popup: PopoverPopup,
  Header: PopoverHeader,
  Title: PopoverTitle,
  Description: PopoverDescription,
});

export {
  PopoverDescription,
  PopoverHeader,
  PopoverPopup,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
};
