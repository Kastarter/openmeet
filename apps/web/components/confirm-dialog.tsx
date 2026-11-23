"use client";

import { AlertDialog } from "@openmeet/ui";
import { useCallback, useRef, useState, type ReactNode } from "react";

export interface ConfirmOptions {
  cancelLabel?: string;
  confirmLabel: string;
  description?: ReactNode;
  /** Destructive confirms use the destructive button, never the primary one. */
  destructive?: boolean;
  title: ReactNode;
}

/**
 * In-app replacement for `window.confirm`: `await confirm({...})` resolves
 * true on confirm and false on cancel, Escape or a backdrop click. Render the
 * returned element once in the component that calls it.
 */
export function useConfirmDialog() {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const settle = useCallback((value: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setOptions(null);
    resolve?.(value);
  }, []);

  const confirm = useCallback(
    (next: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        setOptions(next);
      }),
    [],
  );

  const element = (
    <AlertDialog
      onOpenChange={(open) => {
        if (!open) settle(false);
      }}
      open={options !== null}
    >
      <AlertDialog.Popup size="sm">
        <AlertDialog.Header>
          <AlertDialog.Title>{options?.title}</AlertDialog.Title>
          {options?.description ? (
            <AlertDialog.Description>{options.description}</AlertDialog.Description>
          ) : null}
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
            {options?.cancelLabel ?? "Cancel"}
          </AlertDialog.Cancel>
          <AlertDialog.Action
            appearance="solid"
            onClick={() => settle(true)}
            size="md"
            variant={options?.destructive ? "destructive" : "primary"}
          >
            {options?.confirmLabel}
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Popup>
    </AlertDialog>
  );

  return [confirm, element] as const;
}
