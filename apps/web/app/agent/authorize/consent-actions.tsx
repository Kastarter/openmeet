"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@openmeet/ui";

/**
 * Both consent buttons submit the same form: Allow uses the form's action and
 * Deny overrides it with `formAction`. Only the clicked button shows a pending
 * label, and Deny keeps `formNoValidate` so the acknowledgement checkbox never
 * blocks a refusal.
 */
export function ConsentActions({
  denyAction,
}: {
  denyAction: (formData: FormData) => void | Promise<void>;
}) {
  const { pending } = useFormStatus();
  const [selected, setSelected] = useState<"allow" | "deny" | null>(null);

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        appearance="solid"
        className="min-h-11"
        disabled={pending}
        onClick={() => setSelected("allow")}
        shape="rounded"
        size="md"
        type="submit"
        variant="primary"
      >
        {pending && selected === "allow" ? "Allowing…" : "Allow Access"}
      </Button>
      <Button
        appearance="outline"
        className="min-h-11"
        disabled={pending}
        formAction={denyAction}
        formNoValidate
        onClick={() => setSelected("deny")}
        shape="rounded"
        size="md"
        type="submit"
        variant="secondary"
      >
        {pending && selected === "deny" ? "Denying…" : "Deny"}
      </Button>
    </div>
  );
}
