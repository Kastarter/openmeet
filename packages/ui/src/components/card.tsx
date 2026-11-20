import type * as React from "react";

import { cn } from "../lib/utils";

export type CardPadding = "none" | "md";
export type CardAppearance = "default" | "glass" | "glass-shadow" | "glass-elevated";

export interface CardProps extends React.ComponentProps<"div"> {
  size?: "default" | "sm";
  padding?: CardPadding;
  appearance?: CardAppearance;
}

const appearanceClass: Record<CardAppearance, string> = {
  default: "shadow-xs",
  glass: "shadow-none ring-0 backdrop-blur-[5px]",
  "glass-shadow": "shadow-[0_2px_12px_rgba(0,0,0,0.04)] ring-0 backdrop-blur-[5px]",
  "glass-elevated": "shadow-[0_4px_32px_rgba(0,0,0,0.10)] ring-0 backdrop-blur-[5px]",
};

function CardRoot({
  size = "default",
  padding = "md",
  appearance = "default",
  className,
  ...rest
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-appearance={appearance}
      className={cn(
        "group/card flex flex-col gap-6 overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10",
        "has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        size === "sm" && "gap-4",
        padding === "md" && (size === "sm" ? "py-4" : "py-6"),
        appearanceClass[appearance],
        className,
      )}
      {...rest}
    />
  );
}

function CardHeader({ className, ...rest }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header group/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-6 group-data-[size=sm]/card:px-4",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        "[.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4",
        className,
      )}
      {...rest}
    />
  );
}

function CardTitle({ className, ...rest }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("text-base font-medium leading-normal group-data-[size=sm]/card:text-sm", className)}
      {...rest}
    />
  );
}

function CardDescription({ className, ...rest }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-description" className={cn("text-sm text-muted-foreground", className)} {...rest} />
  );
}

function CardAction({ className, ...rest }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...rest}
    />
  );
}

export interface CardContentProps extends React.ComponentProps<"div"> {
  padding?: CardPadding;
}

function CardContent({ padding = "md", className, ...rest }: CardContentProps) {
  return (
    <div
      data-slot="card-content"
      className={cn(padding === "md" && "px-6 group-data-[size=sm]/card:px-4", className)}
      {...rest}
    />
  );
}

function CardFooter({ className, ...rest }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl px-6 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4",
        className,
      )}
      {...rest}
    />
  );
}

/** Card with its parts attached, e.g. <Card.Header>, <Card.Content>. */
export const Card = Object.assign(CardRoot, {
  Root: CardRoot,
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Action: CardAction,
  Content: CardContent,
  Footer: CardFooter,
});

export type CardHeaderProps = React.ComponentProps<typeof CardHeader>;
export type CardTitleProps = React.ComponentProps<typeof CardTitle>;
export type CardDescriptionProps = React.ComponentProps<typeof CardDescription>;
export type CardActionProps = React.ComponentProps<typeof CardAction>;
export type CardFooterProps = React.ComponentProps<typeof CardFooter>;
