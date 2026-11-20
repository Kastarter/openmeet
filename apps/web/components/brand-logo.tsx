import type { SVGProps } from "react";
import { cn } from "@openmeet/ui";

/**
 * OpenMeet mark: an open speech ring with a center dot.
 * Drawn on a 64x64 grid with an 8-unit stroke so it stays legible at 16px.
 * Colors come from `currentColor`; callers set it with a text-* class.
 */
const MARK_PATH =
  "M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27";

type OpenMeetMarkProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  "data-testid"?: string;
};

export function OpenMeetMark({
  className,
  "aria-label": ariaLabel,
  ...props
}: OpenMeetMarkProps) {
  const a11yProps = ariaLabel
    ? { role: "img" as const, "aria-label": ariaLabel }
    : { "aria-hidden": true as const };

  return (
    <svg
      fill="none"
      height={32}
      viewBox="0 0 64 64"
      width={32}
      xmlns="http://www.w3.org/2000/svg"
      {...a11yProps}
      {...props}
      className={cn("shrink-0", className)}
      data-slot="icon"
    >
      <path
        d={MARK_PATH}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={8}
      />
      <circle cx={32} cy={32} fill="currentColor" r={5.5} />
    </svg>
  );
}

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span
      aria-label="OpenMeet"
      className={cn("inline-flex items-center gap-2 text-foreground", className)}
      data-testid="brand-logo"
    >
      <OpenMeetMark className="text-primary" />
      <span className="inline-flex items-baseline gap-1.5">
        <span className="text-sm font-semibold leading-none text-foreground">
          OpenMeet
        </span>
      </span>
    </span>
  );
}

export function BrandWordmark({ className }: BrandLogoProps) {
  return (
    <span
      aria-label="OpenMeet"
      className={cn("inline-flex items-baseline gap-1.5", className)}
      data-testid="brand-wordmark"
    >
      <span className="text-foreground" style={{ fontWeight: 600 }}>
        OpenMeet
      </span>
    </span>
  );
}

interface BrandSymbolProps {
  className?: string;
}

export function BrandSymbol({ className }: BrandSymbolProps) {
  return (
    <OpenMeetMark
      aria-label="OpenMeet"
      className={cn("text-primary", className)}
      data-testid="brand-symbol"
    />
  );
}
