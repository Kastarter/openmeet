"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

interface AgentSubmitButtonProps {
  children: ReactNode;
  className: string;
  formAction?: (formData: FormData) => void | Promise<void>;
  formNoValidate?: boolean;
  pendingLabel: string;
}

export function AgentSubmitButton({
  children,
  className,
  formAction,
  formNoValidate,
  pendingLabel,
}: AgentSubmitButtonProps) {
  const { pending } = useFormStatus();
  const [selected, setSelected] = useState(false);

  return (
    <button
      className={className}
      disabled={pending}
      formAction={formAction}
      formNoValidate={formNoValidate}
      onClick={() => setSelected(true)}
      type="submit"
    >
      {pending && selected ? pendingLabel : children}
    </button>
  );
}
