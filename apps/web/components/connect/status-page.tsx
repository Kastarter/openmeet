"use client";

import { AuthPageLayout, Button } from "@openmeet/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { ConnectLogo } from "@/components/connect/connect-logo";

/** Branded full-page state for 404 and error boundaries outside the portal shell. */
export function StatusPage({
  actions,
  description,
  title,
}: {
  actions: ReactNode;
  description: string;
  title: string;
}) {
  return (
    <AuthPageLayout
      formClassName="[&_[data-slot=auth-page-logo]]:mb-2 [&_[data-slot=auth-page-logo]]:h-auto"
      logo={
        <div className="flex items-center gap-3 text-3xl font-semibold leading-none">
          <ConnectLogo className="size-[60px]" />
          OpenMeet
        </div>
      }
      title={title}
      description={description}
    >
      <div className="flex flex-col gap-3">{actions}</div>
    </AuthPageLayout>
  );
}

export function StatusHomeButton({ appearance = "solid" }: { appearance?: "outline" | "solid" }) {
  return (
    <Button
      appearance={appearance}
      className="w-full"
      nativeButton={false}
      render={<Link href="/" />}
      size="lg"
      variant={appearance === "solid" ? "primary" : "secondary"}
    >
      Go to Home
    </Button>
  );
}
