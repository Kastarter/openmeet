import * as React from "react";

import { cn } from "../lib/utils";
import { BrandIcon } from "./brand-icon";

export type AuthPageBackgroundPattern = "dots" | "grid" | "none";

export interface AuthPageLayoutProps extends Omit<React.ComponentProps<"main">, "title"> {
  logo?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Content for the side panel, for example a product promo. */
  aside?: React.ReactNode;
  showAside?: boolean;
  /** Stack the aside under the form on small screens instead of hiding it. */
  showAsideOnMobile?: boolean;
  formMaxWidthClassName?: string;
  formClassName?: string;
  asideClassName?: string;
  backgroundPattern?: AuthPageBackgroundPattern;
}

const patternStyles: Record<Exclude<AuthPageBackgroundPattern, "none">, React.CSSProperties> = {
  dots: {
    backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
  },
  grid: {
    backgroundImage:
      "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
    backgroundSize: "32px 32px",
  },
};

export function AuthPageLayout({
  logo,
  title,
  description,
  aside,
  showAside = true,
  showAsideOnMobile = false,
  formMaxWidthClassName = "max-w-[520px]",
  formClassName,
  asideClassName,
  backgroundPattern = "none",
  className,
  children,
  ...props
}: AuthPageLayoutProps) {
  const hasAside = showAside && aside != null;
  const stack = hasAside && showAsideOnMobile;

  return (
    <main
      {...props}
      data-slot="auth-page-layout"
      className={cn(
        "relative isolate flex min-h-screen overflow-hidden bg-surface-1 text-foreground",
        stack ? "flex-col lg:flex-row" : "flex-row",
        className,
      )}
    >
      {backgroundPattern !== "none" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
          style={patternStyles[backgroundPattern]}
        />
      ) : null}

      <section
        aria-label="Authentication form"
        data-slot="auth-page-form-pane"
        className={cn(
          "flex min-w-0 items-center justify-center px-6 py-12 sm:px-8 lg:min-h-screen lg:py-24",
          hasAside ? "flex-1 lg:w-1/2 lg:flex-none" : "flex-1",
          stack ? "min-h-[50vh]" : "min-h-screen",
        )}
      >
        <div className={cn("flex w-full min-w-0 flex-col gap-6", formMaxWidthClassName, formClassName)}>
          <div data-slot="auth-page-logo" className="flex h-8 items-center px-6 text-foreground">
            {logo ?? <BrandIcon icon="mark" size="lg" aria-label="OpenMeet" />}
          </div>
          {title || description ? (
            <header className="flex flex-col gap-2 px-6">
              {title ? <h1 className="text-2xl font-semibold leading-tight text-foreground">{title}</h1> : null}
              {description ? <p className="text-base leading-normal text-secondary-foreground">{description}</p> : null}
            </header>
          ) : null}
          <div data-slot="auth-page-form-content" className="px-6">
            {children}
          </div>
        </div>
      </section>

      {hasAside ? (
        <section
          aria-label="Authentication context"
          data-slot="auth-page-aside-pane"
          className={cn(
            "min-w-0 flex-1 bg-muted p-5 lg:min-h-screen lg:w-1/2 lg:flex-none",
            stack ? "min-h-[50vh]" : "min-h-screen",
            showAsideOnMobile ? "flex" : "hidden lg:flex",
            asideClassName,
          )}
        >
          {aside}
        </section>
      ) : null}
    </main>
  );
}
AuthPageLayout.displayName = "AuthPageLayout";
