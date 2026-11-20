"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

/* Shared overlay classes. Dialog, AlertDialog and CommandMenu all use these
   so every modal surface fades and scales the same way. */

export const overlayBackdropClass =
  "fixed inset-0 isolate z-50 backdrop-blur-xs transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";

export const overlayPopupMotionClass =
  "transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

type StringClassName = { className?: string };

/* Root, trigger, portal, close */

export type DialogRootProps = Base.Root.Props;

function DialogRoot(props: DialogRootProps) {
  return <Base.Root data-slot="dialog" {...props} />;
}

export type DialogTriggerProps = Base.Trigger.Props;

const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger(props, ref) {
    return <Base.Trigger ref={ref} data-slot="dialog-trigger" {...props} />;
  },
);

export type DialogPortalProps = Base.Portal.Props;

function DialogPortal(props: DialogPortalProps) {
  return <Base.Portal data-slot="dialog-portal" {...props} />;
}

export type DialogCloseProps = Base.Close.Props;

const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>(
  function DialogClose(props, ref) {
    return <Base.Close ref={ref} data-slot="dialog-close" {...props} />;
  },
);

/* Backdrop and viewport */

export interface DialogBackdropProps
  extends Omit<Base.Backdrop.Props, "className">,
    StringClassName {
  disableAnimation?: boolean;
  disableBackdropBlur?: boolean;
}

const DialogBackdrop = React.forwardRef<HTMLDivElement, DialogBackdropProps>(
  function DialogBackdrop(
    { className, disableAnimation, disableBackdropBlur, ...props },
    ref,
  ) {
    return (
      <Base.Backdrop
        ref={ref}
        data-slot="dialog-backdrop"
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

export interface DialogViewportProps
  extends Omit<Base.Viewport.Props, "className">,
    StringClassName {}

const DialogViewport = React.forwardRef<HTMLDivElement, DialogViewportProps>(
  function DialogViewport({ className, ...props }, ref) {
    return (
      <Base.Viewport
        ref={ref}
        data-slot="dialog-viewport"
        className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", className)}
        {...props}
      />
    );
  },
);

/* Popup */

export const dialogPopupVariants = cva(
  // A column that never grows past the viewport. Dialog.Body scrolls when content is tall.
  "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-xl border border-border bg-card p-6 text-sm text-card-foreground shadow-lg outline-none",
  {
    variants: {
      size: {
        sm: "overflow-hidden sm:max-w-[430px]",
        md: "overflow-hidden sm:max-w-[500px]",
        lg: "overflow-hidden sm:max-w-[560px]",
        xl: "overflow-hidden sm:max-w-[640px]",
        full: "overflow-hidden sm:max-w-[calc(100vw-2rem)]",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export interface DialogPopupProps
  extends Omit<Base.Popup.Props, "className" | "initialFocus">,
    VariantProps<typeof dialogPopupVariants>,
    StringClassName {
  /** Show the corner close button. Defaults to true. */
  showCloseButton?: boolean;
  /** Shorthand for showCloseButton={false}. */
  hideCloseButton?: boolean;
  /** false skips auto focus, a ref focuses that element. */
  initialFocus?: boolean | React.RefObject<HTMLElement | null>;
  /** Turns off both the animation and the backdrop blur. */
  disableEffects?: boolean;
  disableAnimation?: boolean;
  disableBackdropBlur?: boolean;
}

function DialogPopup({
  className,
  children,
  size,
  showCloseButton = true,
  hideCloseButton = false,
  disableEffects,
  disableAnimation,
  disableBackdropBlur,
  ...props
}: DialogPopupProps) {
  const noMotion = disableAnimation ?? disableEffects;
  const noBlur = disableBackdropBlur ?? disableEffects;
  const withClose = showCloseButton && !hideCloseButton;

  return (
    <DialogPortal>
      <DialogBackdrop disableAnimation={noMotion} disableBackdropBlur={noBlur} />
      <Base.Popup
        data-slot="dialog-popup"
        className={cn(
          dialogPopupVariants({ size }),
          !noMotion && overlayPopupMotionClass,
          className,
        )}
        {...props}
      >
        {children}
        {withClose ? (
          <Base.Close
            data-slot="dialog-close"
            render={
              <Button
                appearance="ghost"
                variant="secondary"
                size="icon-sm"
                aria-label="Close"
                className="absolute end-2 top-2"
              />
            }
          >
            <XIcon aria-hidden="true" />
          </Base.Close>
        ) : null}
      </Base.Popup>
    </DialogPortal>
  );
}

/* Icon badge */

export const dialogIconVariants = cva(
  "flex shrink-0 items-center justify-center rounded-xl",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary",
        info: "bg-primary/10 text-primary",
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
        destructive: "bg-destructive/10 text-destructive",
      },
      size: {
        sm: "size-8 [&_svg]:size-4",
        md: "size-10 [&_svg]:size-5",
        lg: "size-12 [&_svg]:size-6",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface DialogIconProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogIconVariants> {
  children: React.ReactNode;
}

function DialogIcon({ className, variant, size, ...props }: DialogIconProps) {
  return (
    <div
      data-slot="dialog-icon"
      className={cn(dialogIconVariants({ variant, size }), className)}
      {...props}
    />
  );
}

/* Header */

export const dialogHeaderVariants = cva("group/dialog-header flex w-full gap-4", {
  variants: {
    layout: {
      stacked: "flex-col items-start text-start",
      horizontal: "flex-col items-start text-start sm:flex-row",
      centered: "flex-col items-center text-center",
    },
  },
  defaultVariants: { layout: "stacked" },
});

export interface DialogHeaderProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogHeaderVariants> {
  /** Draws a rule under the header. */
  divider?: boolean;
  /** Adds bottom padding without a rule. */
  paddingBottom?: boolean;
}

function DialogHeader({
  className,
  layout,
  divider = false,
  paddingBottom = false,
  ...props
}: DialogHeaderProps) {
  const resolved = layout ?? "stacked";
  return (
    <div
      data-slot="dialog-header"
      data-layout={resolved}
      className={cn(
        dialogHeaderVariants({ layout: resolved }),
        divider && "border-b border-border",
        (divider || paddingBottom) && "pb-4",
        className,
      )}
      {...props}
    />
  );
}

export type DialogHeaderContentProps = React.HTMLAttributes<HTMLDivElement>;

function DialogHeaderContent({ className, ...props }: DialogHeaderContentProps) {
  return (
    <div
      data-slot="dialog-header-content"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col gap-1",
        "group-data-[layout=centered]/dialog-header:items-center group-data-[layout=centered]/dialog-header:text-center",
        "group-data-[layout=horizontal]/dialog-header:sm:w-auto",
        className,
      )}
      {...props}
    />
  );
}

/* Title and description */

export type DialogTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <Base.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-7 font-semibold text-foreground", className)}
      {...props}
    />
  );
}

export type DialogDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <Base.Description
      data-slot="dialog-description"
      className={cn("text-sm leading-5 text-secondary-foreground", className)}
      {...props}
    />
  );
}

/* Body and footer */

export type DialogBodyProps = React.HTMLAttributes<HTMLDivElement>;

function DialogBody({ className, ...props }: DialogBodyProps) {
  // The negative margin and matching padding keep focus rings visible inside the scroll area.
  return (
    <div
      data-slot="dialog-body"
      className={cn("-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1", className)}
      {...props}
    />
  );
}

export const dialogFooterVariants = cva("w-full gap-3", {
  variants: {
    layout: {
      horizontal: "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
      "horizontal-fill":
        "flex flex-col-reverse sm:flex-row sm:items-center *:w-full sm:*:flex-1",
      "horizontal-right": "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
      stacked: "flex flex-col *:w-full",
      "vertical-fill": "flex flex-col *:w-full",
      wizard: "flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between",
    },
  },
  defaultVariants: { layout: "horizontal-fill" },
});

export interface DialogFooterProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogFooterVariants> {
  /** Draws a rule above the footer. */
  divider?: boolean;
}

function DialogFooter({ className, layout, divider = false, ...props }: DialogFooterProps) {
  const resolved = layout ?? "horizontal-fill";
  return (
    <div
      data-slot="dialog-footer"
      data-layout={resolved}
      className={cn(
        dialogFooterVariants({ layout: resolved }),
        divider && "border-t border-border pt-4",
        className,
      )}
      {...props}
    />
  );
}

/* Footer buttons */

export type DialogActionProps = ButtonProps;

const DialogAction = React.forwardRef<HTMLButtonElement, DialogActionProps>(
  function DialogAction(
    { className, appearance = "solid", variant = "primary", shape = "rounded", ...props },
    ref,
  ) {
    return (
      <Button
        ref={ref}
        data-slot="dialog-action"
        appearance={appearance}
        variant={variant}
        shape={shape}
        className={cn("rounded-xl", className)}
        {...props}
      />
    );
  },
);

type ButtonLook = Pick<ButtonProps, "appearance" | "variant" | "size" | "shape">;

export interface DialogCancelProps
  extends Omit<Base.Close.Props, "className" | "render">,
    ButtonLook,
    StringClassName {}

const DialogCancel = React.forwardRef<HTMLButtonElement, DialogCancelProps>(
  function DialogCancel(
    { className, appearance = "outline", variant = "secondary", size, shape = "rounded", ...props },
    ref,
  ) {
    return (
      <Base.Close
        ref={ref}
        data-slot="dialog-cancel"
        render={
          <Button
            appearance={appearance}
            variant={variant}
            size={size}
            shape={shape}
            className={cn("rounded-xl", className)}
          />
        }
        {...props}
      />
    );
  },
);

/* Compound export */

export const Dialog = Object.assign(DialogRoot, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Backdrop: DialogBackdrop,
  Viewport: DialogViewport,
  Popup: DialogPopup,
  Header: DialogHeader,
  HeaderContent: DialogHeaderContent,
  Body: DialogBody,
  Footer: DialogFooter,
  Action: DialogAction,
  Cancel: DialogCancel,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
  Icon: DialogIcon,
});

export {
  DialogAction,
  DialogBackdrop,
  DialogBody,
  DialogCancel,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogHeaderContent,
  DialogIcon,
  DialogPopup,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  DialogViewport,
};
