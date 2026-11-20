import type * as React from "react";

import { cn } from "../lib/utils";

export type SkeletonProps = React.ComponentProps<"div">;

/**
 * Loading placeholder. A soft highlight sweeps across it using the `shimmer`
 * keyframes from styles.css; with reduced motion it pulses instead.
 */
export function Skeleton({ className, ...rest }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-md bg-muted",
        "before:absolute before:inset-0 before:-translate-x-full before:bg-linear-to-r before:from-transparent before:via-foreground/[0.04] before:to-transparent",
        "motion-safe:before:animate-[shimmer_2s_infinite] motion-reduce:animate-pulse",
        className,
      )}
      {...rest}
    />
  );
}
