"use client";

import { Button } from "@openmeet/ui";
import { useEffect } from "react";
import { StatusHomeButton, StatusPage } from "@/components/connect/status-page";

export default function RouteError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      actions={
        <>
          <Button className="w-full" onClick={() => unstable_retry()} size="lg">
            Try again
          </Button>
          <StatusHomeButton appearance="outline" />
        </>
      }
      description="This page hit a problem while loading. Try again, and if it keeps happening, let your workspace admin know."
      title="Something went wrong"
    />
  );
}
