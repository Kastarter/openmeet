"use client";

import { Button } from "@openmeet/ui";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * Foundation's Button is a client component, so rendering it directly from a
 * server page (auth, join and agent-consent pages must stay server components
 * to run session checks and redirect) throws "useState only works in Client
 * Components". Those pages only ever need a button-shaped link, so this is the
 * whole client boundary they require.
 */
export function AuthLinkButton({
  appearance = "solid",
  children,
  className = "w-full",
  href,
  shape,
  size = "lg",
  startIcon,
  variant = "primary",
}: {
  appearance?: ComponentProps<typeof Button>["appearance"];
  children: ReactNode;
  className?: string;
  href: string;
  shape?: ComponentProps<typeof Button>["shape"];
  size?: ComponentProps<typeof Button>["size"];
  startIcon?: ReactNode;
  variant?: ComponentProps<typeof Button>["variant"];
}) {
  return (
    <Button
      appearance={appearance}
      className={className}
      nativeButton={false}
      render={<Link href={href} />}
      shape={shape}
      size={size}
      startIcon={startIcon}
      variant={variant}
    >
      {children}
    </Button>
  );
}
