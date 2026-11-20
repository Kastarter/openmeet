import type * as React from "react";

import { cn } from "../lib/utils";

// The OpenMeet mark: an open speech bubble with a dot in the middle.
// Same geometry as components/connect/connect-logo.tsx in the web app.
function MarkGlyph() {
  return (
    <>
      <path
        d="M51.73 24.82A21 21 0 0 1 26.57 52.28L12 56L11.72 37.43A21 21 0 0 1 39.18 12.27"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={8}
      />
      <circle cx={32} cy={32} r={5.5} fill="currentColor" />
    </>
  );
}

export const BRAND_ICONS = {
  mark: { viewBox: "4 5.5 56 56", ratio: 1, Glyph: MarkGlyph },
} as const;

export type IconName = keyof typeof BRAND_ICONS;

export const SIZE_MAP = { sm: 16, md: 24, lg: 32, xl: 48, "2xl": 96 } as const;
export type Size = keyof typeof SIZE_MAP | "fluid";

export interface BrandIconProps extends React.SVGAttributes<SVGSVGElement> {
  icon: IconName;
  /** Height in px from SIZE_MAP, or "fluid" for 1em. */
  size?: Size;
  ref?: React.Ref<SVGSVGElement>;
}

export function BrandIcon({ icon, size = "md", className, style, ref, ...rest }: BrandIconProps) {
  const { viewBox, ratio, Glyph } = BRAND_ICONS[icon];
  const label = rest["aria-label"];
  const dims =
    size === "fluid"
      ? { style: { height: "1em", width: "auto", ...style } }
      : { width: Math.round(SIZE_MAP[size] * ratio), height: SIZE_MAP[size], style };

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      data-slot="icon"
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0 transition-colors duration-200", className)}
      {...rest}
      {...dims}
    >
      <Glyph />
    </svg>
  );
}
