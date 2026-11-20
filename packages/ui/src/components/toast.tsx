"use client";

import { isValidElement, type ReactElement, type ReactNode } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, TriangleAlert } from "lucide-react";
import { Toaster as SonnerToaster, toast as sonner, type ExternalToast, type ToasterProps } from "sonner";
import { cn } from "../lib/utils";
import { useThemeOptional } from "../theme/theme";

export type { ToasterProps };

type ToastKind = "default" | "success" | "error" | "warning" | "info" | "loading";

/** A plain title, or a title with a second line. */
export type ToastMessage = ReactNode | { title: ReactNode; description?: ReactNode };

export interface ToastOptions {
  /** Second line under the title. */
  description?: ReactNode;
  /** Milliseconds before it closes. Infinity keeps it open. */
  duration?: number;
  /** Reuse an id to replace a toast instead of stacking a new one. */
  id?: string | number;
  onDismiss?: () => void;
  onAutoClose?: () => void;
  /** One text button on the right. */
  action?: { label: string; onClick: () => void };
}

const DEFAULT_DURATION = 4000;

/* -------------------------------------------------------------------------- */
/* Toaster                                                                    */
/* -------------------------------------------------------------------------- */

function documentDirection(): ToasterProps["dir"] {
  if (typeof document === "undefined") return undefined;
  const dir = document.documentElement.dir || document.body?.dir;
  return dir === "rtl" ? "rtl" : dir === "ltr" ? "ltr" : undefined;
}

/**
 * Mount once near the root. Follows the app theme and puts toasts in the
 * bottom corner on the reading side unless `position` says otherwise.
 */
export function Toaster({ theme, dir, toastOptions, ...props }: ToasterProps) {
  const themeContext = useThemeOptional();
  const direction = dir ?? documentDirection();

  return (
    <SonnerToaster
      theme={theme ?? themeContext?.resolvedTheme ?? "light"}
      dir={direction}
      position={direction === "rtl" ? "bottom-left" : "bottom-right"}
      className="toaster group"
      {...props}
      toastOptions={{
        unstyled: true,
        ...toastOptions,
        classNames: { toast: "w-full", ...toastOptions?.classNames },
      }}
    />
  );
}
Toaster.displayName = "Toaster";

/* -------------------------------------------------------------------------- */
/* Toast card                                                                 */
/* -------------------------------------------------------------------------- */

const KIND_ICON: Partial<Record<ToastKind, ReactElement>> = {
  success: <CircleCheck aria-hidden className="size-5 text-success" />,
  error: <CircleAlert aria-hidden className="size-5 text-destructive" />,
  warning: <TriangleAlert aria-hidden className="size-5 text-warning" />,
  loading: <LoaderCircle aria-hidden className="size-5 animate-spin" />,
};

interface ToastCardProps {
  kind: ToastKind;
  title: ReactNode;
  description?: ReactNode;
  action?: ToastOptions["action"];
}

function ToastCard({ kind, title, description, action }: ToastCardProps) {
  const icon = KIND_ICON[kind];

  return (
    <div
      data-slot="toast"
      data-kind={kind}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border border-black/8 bg-background px-3.5 py-4 shadow-lg",
        "dark:border-white/10",
      )}
    >
      {icon ? <span className="shrink-0 text-muted-foreground">{icon}</span> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? <p className="text-xs text-muted-foreground/90">{description}</p> : null}
      </div>
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className={cn(
            "relative shrink-0 cursor-pointer rounded-xl px-2 py-1 text-xs font-medium text-secondary-foreground",
            "transition-colors hover:bg-secondary",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none",
            // Grow the hit area without changing the look.
            "before:absolute before:-inset-2 before:content-['']",
          )}
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* toast()                                                                    */
/* -------------------------------------------------------------------------- */

function splitMessage(message: ToastMessage): { title: ReactNode; description?: ReactNode } {
  if (message !== null && typeof message === "object" && !isValidElement(message) && "title" in message) {
    return message as { title: ReactNode; description?: ReactNode };
  }
  return { title: message as ReactNode };
}

function show(kind: ToastKind, message: ToastMessage, options: ToastOptions = {}) {
  const { title, description } = splitMessage(message);
  const data: ExternalToast = {
    id: options.id,
    duration: options.duration ?? (kind === "loading" ? Number.POSITIVE_INFINITY : DEFAULT_DURATION),
    onDismiss: options.onDismiss ? () => options.onDismiss?.() : undefined,
    onAutoClose: options.onAutoClose ? () => options.onAutoClose?.() : undefined,
  };

  return sonner.custom(
    () => (
      <ToastCard
        kind={kind}
        title={title}
        description={options.description ?? description}
        action={kind === "loading" ? undefined : options.action}
      />
    ),
    data,
  );
}

type PromiseMessages<T> = {
  loading: ToastMessage;
  success: ToastMessage | ((data: T) => ToastMessage);
  error: ToastMessage | ((error: unknown) => ToastMessage);
};

/**
 * Show a short notice. Use the variants for status:
 *   toast("Saved")  toast.success("Copied")  toast.error("Could not send")
 * Pass `{ id }` to replace an existing toast, and `toast.dismiss(id)` to close it.
 */
function toast(message: ToastMessage, options?: ToastOptions) {
  return show("default", message, options);
}

toast.success = (message: ToastMessage, options?: ToastOptions) => show("success", message, options);
toast.error = (message: ToastMessage, options?: ToastOptions) => show("error", message, options);
toast.warning = (message: ToastMessage, options?: ToastOptions) => show("warning", message, options);
toast.info = (message: ToastMessage, options?: ToastOptions) => show("info", message, options);
toast.loading = (message: ToastMessage, options?: ToastOptions) => show("loading", message, options);

/** Shows a spinner while the promise runs, then swaps in the success or error toast. */
toast.promise = <T,>(
  promise: Promise<T> | (() => Promise<T>),
  messages: PromiseMessages<T>,
  options?: ToastOptions,
) => {
  const id = show("loading", messages.loading, options);
  const settled = { ...options, id };
  const running = typeof promise === "function" ? promise() : promise;

  running.then(
    (data) => {
      const next = typeof messages.success === "function" ? messages.success(data) : messages.success;
      show("success", next, settled);
    },
    (error: unknown) => {
      const next = typeof messages.error === "function" ? messages.error(error) : messages.error;
      show("error", next, settled);
    },
  );

  return id;
};

/** Close one toast by id, or all of them with no id. */
toast.dismiss = (id?: string | number) => sonner.dismiss(id);

/** Render your own content inside the toast frame. */
toast.custom = (render: (id: string | number) => ReactElement, data?: ExternalToast) =>
  sonner.custom(render, data);

export { toast };
