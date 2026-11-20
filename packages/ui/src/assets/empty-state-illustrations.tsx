import type * as React from "react";

/*
 * Original line illustrations for EmptyState.
 * Each one draws on a 160 x 120 canvas. Outlines use currentColor so the
 * parent sets the tone; surfaces use the card token so they work in both themes.
 */

type ShapeProps = React.SVGProps<SVGSVGElement>;

const surface = "var(--card, #fff)";
const line = { stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const detail = { ...line, strokeOpacity: 0.35 } as const;

function Canvas({ children, ...props }: ShapeProps) {
  return (
    <svg viewBox="0 0 160 120" fill="none" aria-hidden="true" focusable="false" {...props}>
      {children}
    </svg>
  );
}

/** Two sheets of paper, the front one with text lines and a folded corner. */
export function DocumentsIllustration(props: ShapeProps) {
  return (
    <Canvas {...props}>
      <g transform="rotate(-8 64 60)">
        <rect x="38" y="22" width="56" height="72" rx="6" fill={surface} {...line} strokeOpacity={0.5} />
      </g>
      <path d="M66 18h34l16 16v62a6 6 0 0 1-6 6H66a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6Z" fill={surface} {...line} />
      <path d="M100 18v10a6 6 0 0 0 6 6h10" {...line} />
      <path d="M70 46h30M70 56h36M70 66h24M70 76h32" {...detail} />
    </Canvas>
  );
}

/** An open parcel with its flaps folded out. */
export function BoxIllustration(props: ShapeProps) {
  return (
    <Canvas {...props}>
      <path d="M44 50 80 62l36-12v42l-36 14-36-14Z" fill={surface} {...line} />
      <path d="M80 62v44" {...line} />
      <path d="M44 50 80 38l36 12" {...detail} />
      <path d="M44 50 32 64l36 12 12-14" fill={surface} {...line} />
      <path d="M116 50l12 14-36 12-12-14" fill={surface} {...line} />
      <path d="M52 92l16 6M54 86l10 4" {...detail} />
    </Canvas>
  );
}

/** A cloud with an upward arrow. */
export function CloudIllustration(props: ShapeProps) {
  return (
    <Canvas {...props}>
      <path
        d="M50 92a20 20 0 0 1-2-39.9A28 28 0 0 1 102 44a22 22 0 0 1 10 48Z"
        fill={surface}
        {...line}
      />
      <path d="M80 82V58M70 67l10-10 10 10" {...line} />
      <path d="M58 92h44" {...detail} />
    </Canvas>
  );
}

/** A payment card with a chip and number lines. */
export function CreditCardIllustration(props: ShapeProps) {
  return (
    <Canvas {...props}>
      <g transform="rotate(-6 80 60)">
        <rect x="34" y="28" width="92" height="60" rx="8" fill={surface} {...line} strokeOpacity={0.5} />
      </g>
      <rect x="38" y="36" width="92" height="60" rx="8" fill={surface} {...line} />
      <path d="M38 50h92" {...line} strokeWidth={6} strokeOpacity={0.15} />
      <rect x="48" y="60" width="16" height="12" rx="2.5" {...line} />
      <path d="M48 84h18M72 84h18M96 84h10" {...detail} />
    </Canvas>
  );
}

export const emptyStateIllustrations = {
  cloud: CloudIllustration,
  box: BoxIllustration,
  documents: DocumentsIllustration,
  "credit-card": CreditCardIllustration,
} as const;
