"use client";

import { Tabs as Base } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "../lib/utils";

type StringClassName = { className?: string };

/* List */

export const tabsListVariants = cva(
  "inline-flex w-fit items-center justify-center data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col",
  {
    variants: {
      variant: {
        boxed: "overflow-clip rounded-lg bg-muted p-[3px] data-[orientation=vertical]:gap-1",
        pill: "overflow-clip rounded-full bg-muted p-[3px] data-[orientation=vertical]:gap-1",
        bordered:
          "relative w-full gap-3 overflow-x-auto rounded-none bg-transparent after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border",
        lifted:
          "relative w-full gap-0 overflow-x-auto rounded-none bg-transparent after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-border",
      },
      size: { sm: "", md: "", lg: "" },
      align: { start: "", center: "", end: "", stretch: "" },
      borderPosition: { bottom: "", top: "" },
    },
    compoundVariants: [
      { variant: ["boxed", "pill"], size: "sm", className: "data-[orientation=horizontal]:h-[38px]" },
      { variant: ["boxed", "pill"], size: "md", className: "data-[orientation=horizontal]:h-[42px]" },
      { variant: ["boxed", "pill"], size: "lg", className: "data-[orientation=horizontal]:h-[46px]" },
      { variant: ["bordered", "lifted"], align: ["start", "stretch"], className: "justify-start" },
      { variant: ["bordered", "lifted"], align: "center", className: "justify-center" },
      { variant: ["bordered", "lifted"], align: "end", className: "justify-end" },
      { variant: ["bordered", "lifted"], borderPosition: "top", className: "after:top-0 after:bottom-auto" },
    ],
    defaultVariants: { variant: "boxed", size: "md", align: "start", borderPosition: "bottom" },
  },
);

type ListLook = {
  variant: "boxed" | "pill" | "bordered" | "lifted";
  size: "sm" | "md" | "lg";
  align: "start" | "center" | "end" | "stretch";
  borderPosition: "bottom" | "top";
  gradient: boolean;
};

const ListLookContext = React.createContext<ListLook>({
  variant: "boxed",
  size: "md",
  align: "start",
  borderPosition: "bottom",
  gradient: false,
});

/* Trigger classes are picked from the list look in JS, so each tab only
   carries the classes for its own variant. */

// Touch screens get 44px tall tabs whatever the size.
const triggerSize = {
  sm: "h-9 px-2 py-1 text-sm pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  md: "h-10 px-2.5 py-[5px] text-sm pointer-coarse:h-11 pointer-coarse:min-w-11 pointer-coarse:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  lg: "h-11 px-3 py-2 text-base [&_svg:not([class*='size-'])]:size-5",
} as const;

function triggerLook({ variant, align, borderPosition, gradient }: ListLook) {
  switch (variant) {
    case "boxed":
      return cn(
        "h-[calc(100%-1px)] flex-1 rounded-[10px] hover:bg-primary-foreground dark:hover:bg-input/30",
        "data-active:bg-secondary data-active:text-foreground data-active:shadow-sm",
        gradient &&
          "data-active:bg-[linear-gradient(100deg,color-mix(in_oklab,var(--primary)_6%,transparent),color-mix(in_oklab,var(--primary)_12%,transparent))] data-active:text-primary",
      );
    case "pill":
      return cn(
        "h-[calc(100%-1px)] flex-1 rounded-full hover:bg-primary-foreground dark:hover:bg-input/30",
        "data-active:bg-background data-active:text-foreground data-active:shadow-sm",
        "dark:data-active:border-input dark:data-active:bg-accent dark:data-active:text-accent-foreground",
        gradient && "data-active:bg-primary data-active:text-primary-foreground",
      );
    case "bordered":
      return cn(
        "rounded-none bg-transparent",
        borderPosition === "top" ? "pt-2.5" : "pb-2.5",
        align === "stretch" ? "flex-1" : "flex-initial",
        "data-active:text-primary",
        "after:absolute after:inset-x-0 after:z-10 after:h-0.5 after:bg-primary/90 after:opacity-0 after:transition-opacity after:duration-200",
        borderPosition === "top" ? "after:top-0" : "after:bottom-0",
        "hover:after:bg-primary/20 hover:after:opacity-100 data-active:after:bg-primary/90 data-active:after:opacity-100",
      );
    case "lifted":
      return cn(
        "rounded-t-md border-b border-b-border",
        align === "stretch" ? "flex-1" : "flex-initial",
        "data-active:z-10 data-active:-mb-px data-active:rounded-t-[10px] data-active:border data-active:border-border data-active:border-b-background data-active:bg-background data-active:text-primary",
      );
  }
}

export interface TabsListProps
  extends Omit<Base.List.Props, "className">,
    VariantProps<typeof tabsListVariants>,
    StringClassName {
  /** Tinted active tab for boxed and pill lists. */
  gradient?: boolean;
}

function TabsList({
  className,
  variant,
  size,
  align,
  borderPosition,
  gradient = false,
  ...props
}: TabsListProps) {
  const look: ListLook = {
    variant: variant ?? "boxed",
    size: size ?? "md",
    align: align ?? "start",
    borderPosition: borderPosition ?? "bottom",
    gradient,
  };
  return (
    <ListLookContext.Provider value={look}>
      <Base.List
        data-slot="tabs-list"
        data-variant={look.variant}
        data-size={look.size}
        data-align={look.align}
        className={cn(
          "group/tabs-list",
          tabsListVariants(look),
          className,
        )}
        {...props}
      />
    </ListLookContext.Provider>
  );
}

/* Trigger */

export const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center gap-1.5 border border-transparent font-medium whitespace-nowrap text-foreground transition-[color,background-color,border-color,box-shadow,opacity] duration-200 ease-out outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 group-data-[variant=bordered]/tabs-list:focus-visible:ring-inset group-data-[variant=lifted]/tabs-list:focus-visible:ring-inset disabled:pointer-events-none disabled:text-muted-foreground disabled:opacity-70 data-disabled:pointer-events-none data-disabled:opacity-70 data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
);

export interface TabsTriggerProps extends Omit<Base.Tab.Props, "className">, StringClassName {
  icon?: React.ReactNode;
  iconPosition?: "start" | "top";
  /** Small unread dot in the corner. */
  dot?: boolean;
  /** Rendered after the label, for counts or status. */
  badge?: React.ReactNode;
}

function TabsTrigger({
  className,
  icon,
  iconPosition = "start",
  dot,
  badge,
  children,
  ...props
}: TabsTriggerProps) {
  const look = React.useContext(ListLookContext);
  const iconOnly = Boolean(icon) && !children;
  return (
    <Base.Tab
      data-slot="tabs-trigger"
      data-icon-only={iconOnly || undefined}
      className={cn(
        tabsTriggerVariants(),
        triggerSize[look.size],
        triggerLook(look),
        iconPosition === "top" && "flex-col gap-1 pb-6",
        iconOnly && "px-2",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          data-slot="tabs-trigger-icon"
          className={cn(
            "shrink-0 [&_svg:not([class*='size-'])]:size-4",
            iconPosition === "top" && "[&_svg:not([class*='size-'])]:size-[18px]",
          )}
        >
          {icon}
        </span>
      ) : null}
      {children}
      {badge}
      {dot ? (
        <span
          data-slot="tabs-trigger-dot"
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary"
        />
      ) : null}
    </Base.Tab>
  );
}

export interface TabsTriggerWithCountProps extends TabsTriggerProps {
  count?: number;
  /** Highlights the count badge. */
  isActive?: boolean;
}

function TabsTriggerWithCount({ children, count, isActive, className, ...props }: TabsTriggerWithCountProps) {
  return (
    <TabsTrigger
      className={cn("gap-2", className)}
      badge={
        count === undefined ? undefined : (
          <span
            className={cn(
              "inline-flex h-5 min-w-[18px] items-center justify-center rounded-full px-1.5 text-xs font-medium",
              isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
            )}
          >
            {count}
          </span>
        )
      }
      {...props}
    >
      {children}
    </TabsTrigger>
  );
}

/* Panel and indicator */

export type TabsContentProps = Omit<Base.Panel.Props, "className"> & StringClassName;

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <Base.Panel
      data-slot="tabs-content"
      className={cn("flex-1 outline-none focus-visible:outline-none", className)}
      {...props}
    />
  );
}

export type TabsIndicatorProps = Omit<Base.Indicator.Props, "className"> & StringClassName;

function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  return (
    <Base.Indicator
      data-slot="tabs-indicator"
      className={cn(
        "absolute bottom-0 left-(--active-tab-left) z-10 h-0.5 w-(--active-tab-width) bg-primary/90 transition-[left,width] duration-300 ease-out motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

/* Root */

export interface TabsProps
  extends Omit<Base.Root.Props, "onValueChange" | "value" | "defaultValue" | "className">,
    StringClassName {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

function TabsRoot({ className, orientation = "horizontal", onValueChange, ...props }: TabsProps) {
  return (
    <Base.Root
      data-slot="tabs"
      orientation={orientation}
      onValueChange={
        onValueChange
          ? (next) => {
              if (next !== null && next !== undefined) onValueChange(String(next));
            }
          : undefined
      }
      className={cn("group/tabs flex gap-2 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  );
}

export const Tabs = Object.assign(TabsRoot, {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
  Indicator: TabsIndicator,
  TriggerWithCount: TabsTriggerWithCount,
});

export { TabsContent, TabsIndicator, TabsList, TabsTrigger, TabsTriggerWithCount };
