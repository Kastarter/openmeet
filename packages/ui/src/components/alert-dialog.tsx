"use client";

import { AlertDialog as Base } from "@base-ui/react/alert-dialog";
import * as React from "react";

import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { overlayBackdropClass, overlayPopupMotionClass } from "./dialog";

type StringClassName = { className?: string };
type Alignment = "start" | "center";

/* Root, trigger, portal */

export type AlertDialogProps = Base.Root.Props;

function AlertDialogRoot(props: AlertDialogProps) {
  return <Base.Root data-slot="alert-dialog" {...props} />;
}

export type AlertDialogTriggerProps = Base.Trigger.Props;

const AlertDialogTrigger = React.forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  function AlertDialogTrigger(props, ref) {
    return <Base.Trigger ref={ref} data-slot="alert-dialog-trigger" {...props} />;
  },
);

export type AlertDialogPortalProps = Base.Portal.Props;

function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <Base.Portal data-slot="alert-dialog-portal" {...props} />;
}

/* Backdrop and viewport */

export interface AlertDialogBackdropProps
  extends Omit<Base.Backdrop.Props, "className">,
    StringClassName {
  disableAnimation?: boolean;
  disableBackdropBlur?: boolean;
}

const AlertDialogBackdrop = React.forwardRef<HTMLDivElement, AlertDialogBackdropProps>(
  function AlertDialogBackdrop(
    { className, disableAnimation, disableBackdropBlur, ...props },
    ref,
  ) {
    return (
      <Base.Backdrop
        ref={ref}
        data-slot="alert-dialog-backdrop"
        className={cn(
          overlayBackdropClass,
          disableAnimation && "transition-none",
          disableBackdropBlur && "backdrop-blur-none",
          className,
        )}
        {...props}
      />
    );
  },
);

export interface AlertDialogViewportProps
  extends Omit<Base.Viewport.Props, "className">,
    StringClassName {}

const AlertDialogViewport = React.forwardRef<HTMLDivElement, AlertDialogViewportProps>(
  function AlertDialogViewport({ className, ...props }, ref) {
    return (
      <Base.Viewport
        ref={ref}
        data-slot="alert-dialog-viewport"
        className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", className)}
        {...props}
      />
    );
  },
);

/* Popup. It brings its own portal and backdrop. */

export interface AlertDialogPopupProps
  extends Omit<Base.Popup.Props, "className">,
    StringClassName {
  size?: "default" | "sm";
  disableAnimation?: boolean;
  disableBackdropBlur?: boolean;
}

const AlertDialogPopup = React.forwardRef<HTMLDivElement, AlertDialogPopupProps>(
  function AlertDialogPopup(
    { className, size = "default", disableAnimation, disableBackdropBlur, ...props },
    ref,
  ) {
    return (
      <AlertDialogPortal>
        <AlertDialogBackdrop
          disableAnimation={disableAnimation}
          disableBackdropBlur={disableBackdropBlur}
        />
        <Base.Popup
          ref={ref}
          data-slot="alert-dialog-popup"
          data-size={size}
          className={cn(
            "group/alert-dialog fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain max-w-[483px] -translate-x-1/2 -translate-y-1/2 flex-col items-start gap-4 rounded-xl bg-background p-6 shadow-lg ring-1 ring-foreground/10 outline-none sm:w-[483px]",
            size === "sm" && "sm:max-w-sm",
            !disableAnimation && overlayPopupMotionClass,
            className,
          )}
          {...props}
        />
      </AlertDialogPortal>
    );
  },
);

/* Layout pieces */

export interface AlertDialogHeaderProps extends React.ComponentProps<"div"> {
  align?: Alignment;
}

const AlertDialogHeader = React.forwardRef<HTMLDivElement, AlertDialogHeaderProps>(
  function AlertDialogHeader({ className, align = "start", ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="alert-dialog-header"
        className={cn(
          "flex w-full flex-col gap-2",
          align === "center" ? "items-center text-center" : "items-start text-start",
          className,
        )}
        {...props}
      />
    );
  },
);

export interface AlertDialogFooterProps extends React.ComponentProps<"div"> {
  align?: Alignment;
}

const AlertDialogFooter = React.forwardRef<HTMLDivElement, AlertDialogFooterProps>(
  function AlertDialogFooter({ className, align = "start", ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="alert-dialog-footer"
        className={cn(
          // Wraps when the actions do not fit: three buttons pushed Cancel
          // past the dialog edge (Regenerate notes with a download option).
          "flex w-full flex-row flex-wrap items-center gap-3",
          align === "center" ? "justify-center" : "justify-end",
          className,
        )}
        {...props}
      />
    );
  },
);

export type AlertDialogMediaProps = React.ComponentProps<"div">;

const AlertDialogMedia = React.forwardRef<HTMLDivElement, AlertDialogMediaProps>(
  function AlertDialogMedia({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="alert-dialog-media"
        className={cn(
          "mb-2 inline-flex size-16 items-center justify-center rounded-md bg-muted [&>svg:not([class*='size-'])]:size-8",
          className,
        )}
        {...props}
      />
    );
  },
);

export interface AlertDialogTitleProps
  extends Omit<Base.Title.Props, "className">,
    StringClassName {}

const AlertDialogTitle = React.forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  function AlertDialogTitle({ className, ...props }, ref) {
    return (
      <Base.Title
        ref={ref}
        data-slot="alert-dialog-title"
        className={cn("text-lg leading-7 font-semibold text-foreground", className)}
        {...props}
      />
    );
  },
);

export interface AlertDialogDescriptionProps
  extends Omit<Base.Description.Props, "className">,
    StringClassName {}

const AlertDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  AlertDialogDescriptionProps
>(function AlertDialogDescription({ className, ...props }, ref) {
  return (
    <Base.Description
      ref={ref}
      data-slot="alert-dialog-description"
      className={cn(
        "text-sm leading-5 text-muted-foreground [&_a]:underline [&_a]:underline-offset-3 [&_a:hover]:text-foreground",
        className,
      )}
      {...props}
    />
  );
});

/* Buttons. The confirm button is a plain Button: the caller decides when to
   close, which lets async confirms keep the dialog open while they run.
   Destructive styling (outline at rest, solid on hover) comes from Button. */

export type AlertDialogActionProps = ButtonProps;

const AlertDialogAction = React.forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  function AlertDialogAction(
    { className, appearance = "solid", variant = "primary", shape = "rounded", ...props },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        data-slot="alert-dialog-action"
        appearance={appearance}
        variant={variant}
        shape={shape}
        className={cn("gap-2 rounded-xl px-4", className)}
        {...props}
      />
    );
  },
);

type ButtonLook = Pick<ButtonProps, "appearance" | "variant" | "size" | "shape">;

export interface AlertDialogCancelProps
  extends Omit<Base.Close.Props, "className" | "render">,
    ButtonLook,
    StringClassName {}

const AlertDialogCancel = React.forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  function AlertDialogCancel(
    { className, appearance = "outline", variant = "secondary", size, shape = "rounded", ...props },
    ref,
  ) {
    return (
      <Base.Close
        ref={ref}
        data-slot="alert-dialog-cancel"
        render={
          <Button
            appearance={appearance}
            variant={variant}
            size={size}
            shape={shape}
            className={cn("gap-2 rounded-xl px-4", className)}
          />
        }
        {...props}
      />
    );
  },
);

/* Compound export */

export const AlertDialog = Object.assign(AlertDialogRoot, {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Portal: AlertDialogPortal,
  Backdrop: AlertDialogBackdrop,
  Viewport: AlertDialogViewport,
  Popup: AlertDialogPopup,
  Header: AlertDialogHeader,
  Footer: AlertDialogFooter,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Action: AlertDialogAction,
  Cancel: AlertDialogCancel,
  Media: AlertDialogMedia,
});

export {
  AlertDialogAction,
  AlertDialogBackdrop,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertDialogViewport,
};
