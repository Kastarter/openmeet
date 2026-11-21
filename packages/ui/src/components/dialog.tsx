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
  "fixed inset-0 isolate z-50 bg-black/15 backdrop-blur-[2px] transition-opacity duration-200 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:transition-none dark:bg-black/45";

// Enter: 160ms ease-out from 97% scale. Exit is a touch faster so closing feels snappy.
export const overlayPopupMotionClass =
  "transition-[opacity,scale,translate] duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-120 motion-reduce:transition-none";

// Bottom sheet motion under 640px for the sectioned layout: slide up instead of scaling.
const sheetMotionClass =
  "max-sm:duration-240 max-sm:ease-[cubic-bezier(0.32,0.72,0,1)] max-sm:data-starting-style:scale-100 max-sm:data-starting-style:opacity-100 max-sm:data-starting-style:translate-y-full max-sm:data-ending-style:scale-100 max-sm:data-ending-style:opacity-100 max-sm:data-ending-style:translate-y-full max-sm:data-ending-style:duration-200";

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
  "group/dialog fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-border bg-dialog text-sm text-card-foreground shadow-(--shadow-dialog) outline-none",
  {
    variants: {
      // overflow-clip, not overflow-hidden: a hidden box can still be scrolled by
      // scrollIntoView, which would slide the header out of a centered target's way.
      size: {
        sm: "overflow-clip sm:max-w-[430px]",
        md: "overflow-clip sm:max-w-[500px]",
        lg: "overflow-clip sm:max-w-[560px]",
        xl: "overflow-clip sm:max-w-[640px]",
        form: "overflow-clip sm:max-w-[640px]",
        full: "overflow-clip sm:max-w-[calc(100vw-2rem)]",
      },
      layout: {
        // Original layout: one padded column with gaps between header, body and footer.
        padded: "gap-4 p-6",
        // Edge to edge sections: sticky header and footer with their own padding,
        // only Dialog.Body scrolls. Becomes a bottom sheet under 640px.
        sectioned:
          // --dialog-keyboard-inset lifts the sheet above an on-screen keyboard (see SheetGrabber).
          "gap-0 p-0 max-sm:top-auto max-sm:bottom-[var(--dialog-keyboard-inset,0px)] max-sm:left-0 max-sm:max-h-[calc(100dvh-0.75rem-env(safe-area-inset-top)-var(--dialog-keyboard-inset,0px))] max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0",
      },
    },
    defaultVariants: { size: "sm", layout: "padded" },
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
  /**
   * "padded" (default) is the original single padded column. "sectioned" gives
   * Dialog.Header, Dialog.Body and Dialog.Footer their own padding, keeps the
   * header and footer fixed while the body scrolls, and turns the dialog into a
   * bottom sheet under 640px. Use it with size="form" (640px) for form dialogs.
   */
  layout?: "padded" | "sectioned";
  /** Turns off both the animation and the backdrop blur. */
  disableEffects?: boolean;
  disableAnimation?: boolean;
  disableBackdropBlur?: boolean;
}

function DialogPopup({
  className,
  children,
  size,
  layout = "padded",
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
  const { onKeyDown } = props;

  // Sectioned form dialogs submit their form with Cmd+Enter or Ctrl+Enter.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event as Parameters<NonNullable<typeof onKeyDown>>[0]);
    if (
      layout !== "sectioned" ||
      event.defaultPrevented ||
      event.key !== "Enter" ||
      !(event.metaKey || event.ctrlKey) ||
      event.nativeEvent.isComposing
    ) {
      return;
    }
    // The first form that is not inside a collapsed section.
    const form = Array.from(event.currentTarget.querySelectorAll("form")).find(
      (candidate) => !candidate.closest("[hidden]"),
    );
    if (!form) return;
    event.preventDefault();
    // Respect a disabled submit button (saving, still loading).
    const submitter = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitter?.disabled) return;
    form.requestSubmit(submitter ?? undefined);
  };

  return (
    <DialogPortal>
      <DialogBackdrop disableAnimation={noMotion} disableBackdropBlur={noBlur} />
      <Base.Popup
        data-slot="dialog-popup"
        data-layout={layout}
        className={cn(
          dialogPopupVariants({ size, layout }),
          !noMotion && overlayPopupMotionClass,
          !noMotion && layout === "sectioned" && sheetMotionClass,
          className,
        )}
        {...props}
        onKeyDown={handleKeyDown}
      >
        {layout === "sectioned" ? <SheetGrabber /> : null}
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
                className={cn(
                  "absolute end-2 top-2 text-muted-foreground hover:text-foreground",
                  // 32px button with an invisible 44px hit area.
                  "after:absolute after:-inset-1.5 after:content-['']",
                  layout === "sectioned" && "end-3 top-3 sm:end-4 sm:top-4",
                )}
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

/* Bottom sheet grabber and keyboard inset */

/**
 * Grabber so the phone layout reads as a sheet. It also keeps the sheet above
 * an on-screen keyboard: mobile browsers shrink only the visual viewport when
 * the keyboard opens, so 100dvh and bottom: 0 would sit behind it.
 */
function SheetGrabber() {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const popup = ref.current?.parentElement;
    const viewport = window.visualViewport;
    if (!popup || !viewport) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Only phones get the sheet layout; the grabber is display: none above 640px.
        const sheet = ref.current?.offsetParent !== null;
        const inset = sheet
          ? Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
          : 0;
        if (inset > 0) popup.style.setProperty("--dialog-keyboard-inset", `${inset}px`);
        else popup.style.removeProperty("--dialog-keyboard-inset");
      });
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="mx-auto mt-2 h-1 w-9 shrink-0 touch-none rounded-full bg-border sm:hidden"
    />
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
        // Sectioned dialogs: fixed header strip. Leaves room for the close button.
        "group-data-[layout=sectioned]/dialog:shrink-0 group-data-[layout=sectioned]/dialog:gap-3 group-data-[layout=sectioned]/dialog:px-5 group-data-[layout=sectioned]/dialog:pt-3 group-data-[layout=sectioned]/dialog:pe-14 group-data-[layout=sectioned]/dialog:pb-4 sm:group-data-[layout=sectioned]/dialog:px-6 sm:group-data-[layout=sectioned]/dialog:pt-5 sm:group-data-[layout=sectioned]/dialog:pe-16",
        // A hairline appears under the fixed header once the body scrolls under it.
        "group-data-[layout=sectioned]/dialog:border-b group-data-[layout=sectioned]/dialog:border-transparent group-data-[layout=sectioned]/dialog:transition-[border-color] group-data-[layout=sectioned]/dialog:duration-150 group-data-[scrolled]/dialog:border-border motion-reduce:transition-none",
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

export type DialogTitleProps = React.HTMLAttributes<HTMLHeadingElement> & {
  ref?: React.Ref<HTMLHeadingElement>;
};

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <Base.Title
      data-slot="dialog-title"
      className={cn(
        "text-lg leading-7 font-semibold text-foreground",
        "group-data-[layout=sectioned]/dialog:text-base group-data-[layout=sectioned]/dialog:leading-6 group-data-[layout=sectioned]/dialog:tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

export type DialogDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <Base.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm leading-5 text-secondary-foreground",
        "group-data-[layout=sectioned]/dialog:text-muted-foreground max-sm:group-data-[layout=sectioned]/dialog:line-clamp-1",
        className,
      )}
      {...props}
    />
  );
}

/* Body and footer */

export type DialogBodyProps = React.HTMLAttributes<HTMLDivElement> & {
  ref?: React.Ref<HTMLDivElement>;
};

/**
 * Marks the body and its popup while content is hidden above or below the fold:
 * data-overflow-top / data-overflow-bottom on the body (drives the edge fades),
 * data-scrolled / data-scroll-more on the popup (drives the header and footer
 * hairlines). Also publishes the scrollbar width so padding stays symmetric.
 */
function useScrollEdges(ref: React.RefObject<HTMLDivElement | null>) {
  React.useLayoutEffect(() => {
    const body = ref.current;
    if (!body) return;
    const popup = body.closest<HTMLElement>("[data-slot=dialog-popup]");
    let frame = 0;
    let scrollbar = -1;
    const measure = () => {
      const max = body.scrollHeight - body.clientHeight;
      const top = body.scrollTop > 1;
      const bottom = max - body.scrollTop > 1;
      body.toggleAttribute("data-overflow-top", top);
      body.toggleAttribute("data-overflow-bottom", bottom);
      popup?.toggleAttribute("data-scrolled", top);
      popup?.toggleAttribute("data-scroll-more", bottom);
      // scrollbar-gutter: stable keeps this constant, so it only changes with the
      // user's scrollbar setting. Overlay scrollbars measure 0.
      const style = getComputedStyle(body);
      const width =
        body.offsetWidth -
        body.clientWidth -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth);
      if (width !== scrollbar) {
        scrollbar = width;
        body.style.setProperty("--dialog-scrollbar", `${Math.max(0, width)}px`);
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    body.addEventListener("scroll", measure, { passive: true });
    // Content can grow without the body resizing (a Disclosure opening, rows
    // loading), so watch the children too.
    const resize = new ResizeObserver(schedule);
    const observeChildren = () => {
      resize.disconnect();
      resize.observe(body);
      for (const child of Array.from(body.children)) resize.observe(child);
      schedule();
    };
    observeChildren();
    const mutations = new MutationObserver(observeChildren);
    mutations.observe(body, { childList: true });
    return () => {
      cancelAnimationFrame(frame);
      body.removeEventListener("scroll", measure);
      resize.disconnect();
      mutations.disconnect();
      popup?.removeAttribute("data-scrolled");
      popup?.removeAttribute("data-scroll-more");
    };
  }, [ref]);
}

function DialogBody({ className, ref, ...props }: DialogBodyProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null);
  useScrollEdges(bodyRef);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      bodyRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.RefObject<HTMLDivElement | null>).current = node;
    },
    [ref],
  );
  return (
    <div
      ref={setRef}
      data-slot="dialog-body"
      className={cn(
        // The negative margin and matching padding keep focus rings visible inside the scroll area.
        // The end margin also absorbs a classic scrollbar so content width never changes.
        "-m-1 -me-[calc(0.25rem+var(--dialog-scrollbar,0px))] flex min-h-0 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-gutter:stable]",
        // Edge fades: content dissolves into the dialog only on a side that has more to scroll to.
        "[mask-image:linear-gradient(to_bottom,transparent,#000_var(--dialog-fade-top),#000_calc(100%-var(--dialog-fade-bottom)),transparent)] transition-[--dialog-fade-top,--dialog-fade-bottom] duration-150 ease-out data-overflow-top:[--dialog-fade-top:1rem] data-overflow-bottom:[--dialog-fade-bottom:1.5rem] motion-reduce:transition-none",
        // scrollIntoView and keyboard focus keep targets clear of the fades.
        "scroll-py-6",
        // Sectioned dialogs: the only scrolling region, padded edge to edge. The end
        // padding gives back whatever a classic scrollbar takes.
        "group-data-[layout=sectioned]/dialog:m-0 group-data-[layout=sectioned]/dialog:flex-1 group-data-[layout=sectioned]/dialog:px-5 group-data-[layout=sectioned]/dialog:pe-[max(0.5rem,calc(1.25rem-var(--dialog-scrollbar,0px)))] group-data-[layout=sectioned]/dialog:pt-2 group-data-[layout=sectioned]/dialog:pb-5 sm:group-data-[layout=sectioned]/dialog:px-6 sm:group-data-[layout=sectioned]/dialog:pe-[max(0.5rem,calc(1.5rem-var(--dialog-scrollbar,0px)))]",
        className,
      )}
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
        // Sectioned dialogs: fixed footer strip with safe-area padding. Its hairline
        // shows only while there is more body content below it.
        "group-data-[layout=sectioned]/dialog:shrink-0 group-data-[layout=sectioned]/dialog:border-t group-data-[layout=sectioned]/dialog:border-transparent group-data-[layout=sectioned]/dialog:transition-[border-color] group-data-[layout=sectioned]/dialog:duration-150 group-data-[scroll-more]/dialog:border-border group-data-[layout=sectioned]/dialog:px-5 group-data-[layout=sectioned]/dialog:py-3 group-data-[layout=sectioned]/dialog:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:group-data-[layout=sectioned]/dialog:px-6 sm:group-data-[layout=sectioned]/dialog:py-4",
        // 44px footer buttons on phones.
        "max-sm:group-data-[layout=sectioned]/dialog:[&>button]:min-h-11",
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
            className={cn(
              "rounded-xl",
              appearance === "ghost" && "text-muted-foreground hover:text-foreground",
              className,
            )}
          />
        }
        {...props}
      />
    );
  },
);

/* Submit shortcut hint */

const subscribeNoop = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

export interface DialogSubmitHintProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Text before the shortcut, such as "Invitations go out when you schedule." */
  children?: React.ReactNode;
}

const kbdClass =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-foreground/[0.04] px-1 font-sans text-[11px] leading-none font-medium text-muted-foreground dark:bg-white/6";

/**
 * Quiet footer hint at the start of a sectioned dialog footer, with the
 * Cmd+Enter (Ctrl+Enter) shortcut that submits the dialog's form. Hidden on phones.
 */
function DialogSubmitHint({ className, children, ...props }: DialogSubmitHintProps) {
  const apple = React.useSyncExternalStore(subscribeNoop, isApplePlatform, () => true);
  return (
    <p
      data-slot="dialog-submit-hint"
      className={cn("me-auto hidden min-w-0 items-center gap-2 text-xs text-muted-foreground sm:flex", className)}
      {...props}
    >
      {children ? <span className="min-w-0 truncate">{children}</span> : null}
      <span className="inline-flex shrink-0 items-center gap-1">
        <span className="sr-only">{apple ? "Command Enter submits." : "Control Enter submits."}</span>
        <kbd aria-hidden="true" className={kbdClass}>{apple ? "⌘" : "Ctrl"}</kbd>
        <kbd aria-hidden="true" className={kbdClass}>↵</kbd>
      </span>
    </p>
  );
}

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
  SubmitHint: DialogSubmitHint,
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
  DialogSubmitHint,
  DialogTitle,
  DialogTrigger,
  DialogViewport,
};
