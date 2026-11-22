"use client";

import { Check, Copy } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { Tabs, TabsList, TabsTrigger } from "./tabs";

/* ------------------------------------------------------------------------ */
/* CopyButton                                                               */
/* ------------------------------------------------------------------------ */

export interface CopyButtonProps {
  value: string;
  /** Accessible name, such as "Copy MCP server URL". */
  label: string;
  /** Visible text next to the icon. Icon only when omitted. */
  children?: React.ReactNode;
  className?: string;
}

/** Copies a value and swaps to a check for 1.5 seconds. 44px hit area. */
export function CopyButton({ value, label, children, className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1_500);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <button
      aria-label={copied ? "Copied" : label}
      className={cn(
        "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-sm text-secondary-foreground",
        "transition-[color,background-color] duration-150 ease-out hover:bg-surface-2 hover:text-foreground",
        "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.96]",
        className,
      )}
      data-slot="copy-button"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => setCopied(true));
      }}
      type="button"
    >
      {copied ? <Check aria-hidden="true" className="size-4 text-success" /> : <Copy aria-hidden="true" className="size-4" />}
      {children ? <span>{copied ? "Copied" : children}</span> : null}
    </button>
  );
}

/* ------------------------------------------------------------------------ */
/* CopyField                                                                */
/* ------------------------------------------------------------------------ */

export interface CopyFieldProps {
  label: React.ReactNode;
  value: string;
  /** Muted line under the value. */
  hint?: React.ReactNode;
  /** Extra controls after the copy button, such as an open link. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * A labelled read-only value (URL, id) with a copy button. On wide screens the
 * label sits to the left; under 640px it stacks.
 */
export function CopyField({ label, value, hint, actions, className }: CopyFieldProps) {
  const labelText = typeof label === "string" ? label : "value";
  return (
    <div
      className={cn("grid min-w-0 gap-1 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)] sm:items-center sm:gap-4", className)}
      data-slot="copy-field"
    >
      <span className="text-sm text-secondary-foreground">{label}</span>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1 rounded-lg border border-border bg-surface-1 ps-3">
          <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-foreground" title={value}>
            {value}
          </code>
          {actions}
          <CopyButton label={`Copy ${labelText}`} value={value} />
        </div>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* CodeBlock                                                                */
/* ------------------------------------------------------------------------ */

export interface CodeSample {
  id: string;
  /** Tab text, such as "curl" or "Node". */
  label: string;
  code: string;
}

export interface CodeBlockProps {
  /** One sample, or several shown as tabs. */
  samples: CodeSample[];
  /** Text before the tabs when there is one sample, such as a file name. */
  title?: React.ReactNode;
  defaultSampleId?: string;
  /** Caps the height; the code scrolls inside. */
  maxHeight?: number;
  className?: string;
}

/** Monospace code with optional language tabs and a copy button. */
export function CodeBlock({ samples, title, defaultSampleId, maxHeight, className }: CodeBlockProps) {
  const [active, setActive] = React.useState(defaultSampleId ?? samples[0]?.id ?? "");
  const current = samples.find((sample) => sample.id === active) ?? samples[0];
  if (!current) return null;
  return (
    <div
      className={cn("min-w-0 overflow-clip rounded-xl border border-border bg-surface-1", className)}
      data-slot="code-block"
    >
      <div className="flex min-h-11 items-center gap-2 border-b border-border ps-3 pe-1">
        {samples.length > 1 ? (
          <Tabs className="min-w-0 flex-1" onValueChange={(value) => setActive(String(value))} value={current.id}>
            <div className="min-w-0 overflow-x-auto">
              <TabsList className="h-11 gap-4 after:hidden" size="sm" variant="bordered">
                {samples.map((sample) => (
                  <TabsTrigger key={sample.id} value={sample.id}>
                    {sample.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          </Tabs>
        ) : (
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-secondary-foreground">{title ?? current.label}</span>
        )}
        <CopyButton label={`Copy ${current.label}`} value={current.code} />
      </div>
      <pre
        className="overflow-auto p-3 font-mono text-[12.5px] leading-5 text-foreground"
        style={maxHeight ? { maxHeight } : undefined}
        tabIndex={0}
      >
        <code>{current.code}</code>
      </pre>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* StepList                                                                 */
/* ------------------------------------------------------------------------ */

export interface StepListProps {
  steps: string[];
  /** Zero-based index of the current step. */
  current: number;
  className?: string;
}

/** Compact progress for a multi-step flow: numbered dots with labels. */
export function StepList({ steps, current, className }: StepListProps) {
  return (
    <ol aria-label="Steps" className={cn("flex min-w-0 flex-wrap items-center gap-x-1 gap-y-2", className)} data-slot="step-list">
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "current" : "todo";
        return (
          <li
            aria-current={state === "current" ? "step" : undefined}
            className="flex items-center gap-1 text-sm"
            data-state={state}
            key={step}
          >
            <span
              className={cn(
                "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums",
                state === "done" && "bg-soft-primary text-primary",
                state === "current" && "bg-primary text-primary-foreground",
                state === "todo" && "bg-surface-2 text-muted-foreground",
              )}
            >
              {state === "done" ? <Check aria-hidden="true" className="size-3.5" /> : index + 1}
            </span>
            <span className={cn("pe-2", state === "todo" ? "text-muted-foreground" : "text-foreground", state !== "current" && "max-sm:sr-only")}>
              {step}
            </span>
            {index < steps.length - 1 ? <span aria-hidden="true" className="me-1 h-px w-4 bg-border sm:w-6" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
