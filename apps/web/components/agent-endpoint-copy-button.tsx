"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/clipboard";

interface AgentEndpointCopyButtonProps {
  label: string;
  value: string;
}

export function AgentEndpointCopyButton({
  label,
  value,
}: AgentEndpointCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const accessibleLabel = copied ? `${label} copied` : `Copy ${label}`;

  return (
    <button
      aria-label={accessibleLabel}
      className="portal-agent-secondary-button portal-agent-endpoint-copy"
      onClick={async () => {
        await copyText(value);
        setCopied(true);
      }}
      title={accessibleLabel}
      type="button"
    >
      {copied ? (
        <Check aria-hidden="true" size={16} />
      ) : (
        <Copy aria-hidden="true" size={16} />
      )}
    </button>
  );
}
