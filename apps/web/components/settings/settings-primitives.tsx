"use client";

import { useId, type ReactNode } from "react";
import { Switch } from "@openmeet/ui";

/**
 * Foundation's form controls do accept `label`/`description` at runtime, but the
 * published `.d.ts` files import `FieldProps` through an unresolvable `@/` alias,
 * so those props are not visible to consumers of the package. Labelling is done
 * here instead of relying on a prop TypeScript cannot see.
 */
export function Field({
  children,
  hint,
  htmlFor,
  label,
}: {
  children: ReactNode;
  hint?: ReactNode;
  htmlFor?: string;
  label: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        className="text-sm font-medium text-secondary-foreground"
        htmlFor={htmlFor}
      >
        {label}
      </label>
      {children}
      {hint ? <span className="text-sm text-muted-foreground">{hint}</span> : null}
    </div>
  );
}

/**
 * A labelled control that is not a native form element (Foundation's Select
 * renders a button trigger), wired with `aria-labelledby` so the label is still
 * announced.
 */
export function LabelledControl({
  children,
  hint,
  label,
}: {
  children: (labelId: string) => ReactNode;
  hint?: ReactNode;
  label: string;
}) {
  const labelId = useId();

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span
        className="text-sm font-medium text-secondary-foreground"
        id={labelId}
      >
        {label}
      </span>
      {children(labelId)}
      {hint ? <span className="text-sm text-muted-foreground">{hint}</span> : null}
    </div>
  );
}

export function ToggleRow({
  checked,
  description,
  disabled,
  icon,
  onCheckedChange,
  title,
}: {
  checked: boolean;
  description: string;
  disabled?: boolean;
  icon?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  title: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-secondary-foreground">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          <p className="text-sm text-secondary-foreground">{description}</p>
        </div>
      </div>
      <Switch
        aria-label={title}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next: boolean) => onCheckedChange?.(next)}
      />
    </div>
  );
}
