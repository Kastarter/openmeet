import type * as React from "react";

import { cn } from "../lib/utils";

export interface SeparatorProps extends React.ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical";
}

/** A thin divider line between groups of content. */
export function Separator({ orientation = "horizontal", className, ...rest }: SeparatorProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      data-slot="separator"
      data-orientation={orientation}
      className={cn(
        "shrink-0 bg-border transition-[background-color] duration-200",
        orientation === "horizontal" ? "h-px w-full" : "h-4 w-px",
        className,
      )}
      {...rest}
    />
  );
}
