"use client";

import { Tooltip as Base } from "@base-ui/react/tooltip";
import { cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "../lib/utils";

export type TooltipVariant = "primary" | "secondary" | "info" | "success" | "warning" | "destructive";
export type TooltipShape = "default" | "rounded";
export type TooltipPosition = "top" | "bottom" | "left" | "right" | "none";

export const tooltipVariants = cva(
  "z-50 w-fit max-w-xs origin-(--transform-origin) px-3 py-1.5 text-xs shadow-md transition-[opacity,scale] duration-100 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none motion-reduce:transition-none",
  {
    variants: {
      variant: {
        primary: "bg-foreground text-background",
        secondary: "border border-border bg-secondary text-secondary-foreground shadow-sm",
        info: "bg-info text-primary-foreground",
        success: "bg-success text-primary-foreground",
        warning: "bg-warning text-primary-foreground",
        destructive: "bg-destructive text-primary-foreground",
      },
      shape: {
        default: "rounded-md",
        rounded: "rounded-full",
      },
    },
    defaultVariants: { variant: "primary", shape: "default" },
  },
);

/* The arrow is a small rotated square that shares the popup color. */
export const arrowVariants = cva(
  "size-2.5 rotate-45 rounded-[2px] data-[side=bottom]:-top-1 data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-1",
  {
    variants: {
      variant: {
        primary: "bg-foreground",
        secondary: "border-border bg-secondary",
        info: "bg-info",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

function TooltipProvider({ delay = 0, ...props }: Base.Provider.Props) {
  return <Base.Provider delay={delay} {...props} />;
}

function TooltipRoot(props: Base.Root.Props) {
  return <Base.Root {...props} />;
}

function TooltipTrigger(props: Base.Trigger.Props) {
  return <Base.Trigger data-slot="tooltip-trigger" {...props} />;
}

export interface TooltipPopupProps
  extends Omit<Base.Popup.Props, "className">,
    Pick<Base.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> {
  className?: string;
  variant?: TooltipVariant;
  shape?: TooltipShape;
  hideArrow?: boolean;
}

function TooltipPopup({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  variant = "primary",
  shape = "default",
  hideArrow = false,
  children,
  ...props
}: TooltipPopupProps) {
  return (
    <Base.Portal>
      <Base.Positioner
        className="isolate z-50"
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
      >
        <Base.Popup
          data-slot="tooltip-popup"
          className={cn(tooltipVariants({ variant, shape }), className)}
          {...props}
        >
          {children}
          {hideArrow ? null : <Base.Arrow className={arrowVariants({ variant })} />}
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  );
}

type Slot = { children?: React.ReactNode; className?: string };

function TooltipIcon({ children, className }: Slot) {
  return (
    <span data-slot="tooltip-icon" className={cn("shrink-0 [&>svg]:size-4", className)}>
      {children}
    </span>
  );
}

function TooltipAvatar({ src, alt, children, className }: Slot & { src?: string; alt: string }) {
  if (children) {
    return (
      <span data-slot="tooltip-avatar" className={cn("shrink-0", className)}>
        {children}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-slot="tooltip-avatar"
      src={src}
      alt={alt}
      className={cn("size-4 shrink-0 rounded-full object-cover", className)}
    />
  );
}

function TooltipContent({ children, className }: Slot) {
  return (
    <div data-slot="tooltip-content" className={cn("flex flex-col gap-0.5", className)}>
      {children}
    </div>
  );
}

function TooltipTitle({ children, className }: Slot) {
  return (
    <span data-slot="tooltip-title" className={cn("text-xs leading-4 font-semibold", className)}>
      {children}
    </span>
  );
}

function TooltipSubtitle({ children, className, variant = "primary" }: Slot & { variant?: TooltipVariant }) {
  return (
    <span
      data-slot="tooltip-subtitle"
      className={cn(
        "text-xs leading-4 font-medium",
        variant === "secondary" ? "text-muted-foreground" : "opacity-70",
        className,
      )}
    >
      {children}
    </span>
  );
}

function TooltipBadge({ children, className }: Slot) {
  return (
    <span data-slot="tooltip-badge" className={cn("shrink-0", className)}>
      {children}
    </span>
  );
}

function TooltipImage({
  src,
  alt,
  layout = "vertical",
  className,
}: {
  src: string;
  alt: string;
  layout?: "vertical" | "horizontal";
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      data-slot="tooltip-image"
      src={src}
      alt={alt}
      className={cn(
        "rounded-md object-cover",
        layout === "vertical" ? "h-20 w-full" : "h-14 w-20 shrink-0",
        className,
      )}
    />
  );
}

export interface TooltipProps {
  /** Element that shows the tooltip on hover and focus. */
  trigger: React.ReactElement;
  /** Main text. */
  content: React.ReactNode;
  variant?: TooltipVariant;
  shape?: TooltipShape;
  /** Side to show on. "none" means top without an arrow. */
  position?: TooltipPosition;
  align?: "start" | "center" | "end";
  /** Open delay in ms. */
  delayDuration?: number;
  sideOffset?: number;
  icon?: React.ReactNode;
  /** Image URL or a custom node. */
  avatar?: string | React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  image?: string;
  imageLayout?: "vertical" | "horizontal";
  /** Replaces the generated body. */
  children?: React.ReactNode;
}

function plainText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  return "";
}

function TooltipSimple({
  trigger,
  content,
  variant = "primary",
  shape = "default",
  position = "top",
  align = "center",
  delayDuration,
  sideOffset = 6,
  icon,
  avatar,
  subtitle,
  badge,
  image,
  imageLayout = "vertical",
  children,
}: TooltipProps) {
  const rich = Boolean(icon || avatar || subtitle || badge || image);
  const alt = plainText(content);
  const sub = subtitle ? <TooltipSubtitle variant={variant}>{subtitle}</TooltipSubtitle> : null;

  let body: React.ReactNode = content;
  if (children) {
    body = children;
  } else if (image) {
    body = (
      <div className={cn("flex gap-1.5", imageLayout === "vertical" ? "flex-col" : "flex-row items-center")}>
        <TooltipImage src={image} alt={alt} layout={imageLayout} />
        <TooltipContent>
          <TooltipTitle>{content}</TooltipTitle>
          {sub}
        </TooltipContent>
      </div>
    );
  } else if (rich) {
    body = (
      <div className="flex items-center gap-1.5">
        {avatar ? (
          typeof avatar === "string" ? (
            <TooltipAvatar src={avatar} alt={alt} />
          ) : (
            <TooltipAvatar alt={alt}>{avatar}</TooltipAvatar>
          )
        ) : null}
        {icon ? <TooltipIcon>{icon}</TooltipIcon> : null}
        <TooltipContent>
          <TooltipTitle>{content}</TooltipTitle>
          {sub}
        </TooltipContent>
        {badge ? <TooltipBadge>{badge}</TooltipBadge> : null}
      </div>
    );
  }

  return (
    <TooltipProvider delay={delayDuration}>
      <TooltipRoot>
        <TooltipTrigger render={trigger} />
        <TooltipPopup
          side={position === "none" ? "top" : position}
          align={align}
          sideOffset={sideOffset}
          variant={variant}
          shape={shape}
          hideArrow={position === "none"}
          className={rich ? "p-2" : undefined}
        >
          {body}
        </TooltipPopup>
      </TooltipRoot>
    </TooltipProvider>
  );
}

export const Tooltip = Object.assign(TooltipSimple, {
  Root: TooltipRoot,
  Provider: TooltipProvider,
  Trigger: TooltipTrigger,
  Popup: TooltipPopup,
  Icon: TooltipIcon,
  Avatar: TooltipAvatar,
  Content: TooltipContent,
  Title: TooltipTitle,
  Subtitle: TooltipSubtitle,
  Badge: TooltipBadge,
  Image: TooltipImage,
});

export {
  TooltipAvatar,
  TooltipBadge,
  TooltipContent,
  TooltipIcon,
  TooltipImage,
  TooltipPopup,
  TooltipProvider,
  TooltipRoot,
  TooltipSubtitle,
  TooltipTitle,
  TooltipTrigger,
};
