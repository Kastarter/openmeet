"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { Button, toast } from "@openmeet/ui";
import { Check, Copy } from "lucide-react";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";

type ButtonProps = ComponentProps<typeof Button>;

interface CopyLinkButtonProps {
  appearance?: ButtonProps["appearance"];
  className?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  label?: string;
  path: string;
  size?: ButtonProps["size"];
  variant?: ButtonProps["variant"];
}

export function CopyLinkButton({
  appearance = "outline",
  className,
  copiedLabel = "Copied",
  iconOnly = false,
  label = "Copy link",
  path,
  size = "sm",
  variant = "secondary",
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = window.setTimeout(() => setCopied(false), 1800);

    return () => window.clearTimeout(timeout);
  }, [copied]);

  const icon = copied ? <Check className="size-4" /> : <Copy className="size-4" />;

  return (
    <Button
      appearance={appearance}
      aria-label={copied ? copiedLabel : label}
      className={className}
      iconOnly={iconOnly}
      onClick={async () => {
        await copyText(absolutePortalUrl(path));
        setCopied(true);
        toast.success("Meeting link copied", { duration: 1600 });
      }}
      size={size}
      startIcon={iconOnly ? undefined : icon}
      type="button"
      variant={variant}
    >
      {iconOnly ? icon : copied ? copiedLabel : label}
    </Button>
  );
}
