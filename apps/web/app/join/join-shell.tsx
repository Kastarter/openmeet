import type { ReactNode } from "react";

import { ConnectLogo } from "@/components/connect/connect-logo";

/**
 * The join funnel lives outside the portal shell (like /login) so a guest never
 * sees sidebar navigation they cannot use.
 */
export function JoinShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 py-16 text-foreground">
      <div className="flex items-center gap-3 text-3xl font-semibold leading-none">
        <ConnectLogo className="size-8" />
        OpenMeet
      </div>
      {children}
      {footer}
    </main>
  );
}
