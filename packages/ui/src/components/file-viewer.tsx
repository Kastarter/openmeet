"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, Minus, Plus, XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { overlayPopupMotionClass } from "./dialog";

/*
 * File viewer: a dark full-window frame for previewing a file (Slack's file
 * viewer). It owns the chrome: a header with who shared the file, a large
 * stage, an optional side panel (thread, details), a bottom toolbar, and
 * previous/next with the arrow keys. The app renders the preview itself as
 * children. The frame is always dark, whatever the app theme.
 */

export interface FileViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** First header line: the sender's name, or the file name. */
  title: React.ReactNode;
  /** Second header line: "Today at 2:14 PM in #general · report.pdf". */
  description?: React.ReactNode;
  /** Leading visual in the header: the sender's avatar or a file icon. */
  icon?: React.ReactNode;
  /** Buttons at the end of the header, before Close. */
  actions?: React.ReactNode;
  /** Side panel beside the stage (thread, details). Hidden under 1024px. */
  aside?: React.ReactNode;
  /**
   * Under 1024px the side panel is hidden. Set this to show it over the
   * whole viewer instead (put a way back to the file in its header).
   */
  asideCompactOpen?: boolean;
  /** Text direction; the viewer is portalled, so it does not inherit one. */
  dir?: "ltr" | "rtl";
  /** Bottom toolbar under the stage: zoom, page count, download. */
  toolbar?: React.ReactNode;
  onPrevious?: () => void;
  onNext?: () => void;
  previousLabel?: string;
  nextLabel?: string;
  closeLabel?: string;
  /**
   * Float large previous/next buttons over the stage. Good for images and
   * video; leave off for text and tables so they do not cover content.
   */
  overlayNav?: boolean;
  children?: React.ReactNode;
}

const navButtonClass =
  "absolute top-1/2 max-sm:hidden z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white outline-none transition-colors hover:bg-black/70 focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5";

export function FileViewer({
  open,
  onOpenChange,
  title,
  description,
  icon,
  actions,
  aside,
  asideCompactOpen = false,
  dir,
  toolbar,
  onPrevious,
  onNext,
  previousLabel = "Previous file",
  nextLabel = "Next file",
  closeLabel = "Close",
  overlayNav = false,
  children,
}: FileViewerProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable=true], video, audio, [role=tab]")) return;
    if (event.key === "ArrowLeft" && onPrevious) {
      event.preventDefault();
      onPrevious();
    } else if (event.key === "ArrowRight" && onNext) {
      event.preventDefault();
      onNext();
    }
  };

  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Base.Portal>
        <Base.Backdrop
          data-slot="file-viewer-backdrop"
          className="fixed inset-0 z-50 bg-black/70 transition-opacity duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none"
        />
        <Base.Popup
          data-slot="file-viewer"
          dir={dir}
          onKeyDown={handleKeyDown}
          className={cn(
            "dark fixed inset-0 z-50 flex flex-col bg-background text-foreground outline-none sm:inset-6 sm:rounded-xl sm:border sm:border-border sm:shadow-(--shadow-dialog)",
            "overflow-clip",
            overlayPopupMotionClass,
          )}
        >
          <div className="relative flex min-h-0 flex-1">
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border ps-3 pe-2 sm:ps-4">
                {icon ? <span className="flex shrink-0 items-center">{icon}</span> : null}
                <div className="min-w-0 flex-1">
                  <Base.Title className="truncate text-[15px] font-bold leading-5" dir="auto">
                    {title}
                  </Base.Title>
                  {description ? (
                    <Base.Description className="truncate text-[13px] leading-[18px] text-secondary-foreground">
                      {description}
                    </Base.Description>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {onPrevious || onNext ? (
                    <>
                      <FileViewerIconButton disabled={!onPrevious} label={previousLabel} onClick={onPrevious}>
                        <ChevronLeft aria-hidden="true" className="rtl:-scale-x-100" />
                      </FileViewerIconButton>
                      <FileViewerIconButton disabled={!onNext} label={nextLabel} onClick={onNext}>
                        <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                      </FileViewerIconButton>
                    </>
                  ) : null}
                  {actions}
                  {/* With a side panel, Close sits in the panel; under 1024px the panel is hidden. */}
                  <FileViewerClose className={aside ? "lg:hidden" : undefined} label={closeLabel} />
                </div>
              </header>
              <div className="relative min-h-0 flex-1 bg-surface-1">
                {children}
                {overlayNav && onPrevious ? (
                  <button
                    aria-label={previousLabel}
                    className={cn(navButtonClass, "start-3")}
                    onClick={onPrevious}
                    title={previousLabel}
                    type="button"
                  >
                    <ChevronLeft aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                ) : null}
                {overlayNav && onNext ? (
                  <button
                    aria-label={nextLabel}
                    className={cn(navButtonClass, "end-3")}
                    onClick={onNext}
                    title={nextLabel}
                    type="button"
                  >
                    <ChevronRight aria-hidden="true" className="rtl:-scale-x-100" />
                  </button>
                ) : null}
              </div>
              {toolbar ? (
                <div
                  className="flex h-12 shrink-0 items-center gap-1 border-t border-border px-2 pb-[env(safe-area-inset-bottom)] sm:px-3"
                  data-slot="file-viewer-toolbar"
                >
                  {toolbar}
                </div>
              ) : null}
            </div>
            {aside ? (
              <div
                className={cn(
                  "flex w-full max-w-[380px] shrink-0 flex-col border-s border-border bg-background",
                  asideCompactOpen
                    ? "max-lg:absolute max-lg:inset-0 max-lg:z-20 max-lg:max-w-none max-lg:border-s-0 max-lg:pb-[env(safe-area-inset-bottom)]"
                    : "max-lg:hidden",
                )}
                data-slot="file-viewer-aside"
              >
                {aside}
              </div>
            ) : null}
          </div>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}

/** Close button for the viewer. Put one in a custom side panel header. */
export function FileViewerClose({ label = "Close", className }: { label?: string; className?: string }) {
  return (
    <Base.Close
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11 [&_svg]:size-5",
        className,
      )}
    >
      <XIcon aria-hidden="true" />
    </Base.Close>
  );
}

export interface FileViewerStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

/** Centered message inside the viewer: loading, unsupported, failed. */
export function FileViewerState({
  icon,
  title,
  description,
  action,
  className,
  ...rest
}: FileViewerStateProps) {
  return (
    <div
      data-slot="file-viewer-state"
      className={cn("flex h-full flex-col items-center justify-center gap-3 p-6 text-center", className)}
      {...rest}
    >
      {icon ? <div className="text-muted-foreground [&_svg]:size-8">{icon}</div> : null}
      <p className="text-[15px] font-semibold text-foreground">{title}</p>
      {description ? <p className="max-w-sm text-[13px] text-muted-foreground">{description}</p> : null}
      {action}
    </div>
  );
}

export interface FileViewerIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  ref?: React.Ref<HTMLButtonElement>;
}

/** Icon button for the viewer header and toolbar: 36px, 44px on touch screens. */
export function FileViewerIconButton({ label, className, ref, ...rest }: FileViewerIconButtonProps) {
  return (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      type="button"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-11 [&_svg]:size-[18px]",
        className,
      )}
      {...rest}
    />
  );
}

/** Zoom control for the toolbar: minus, the current percent (reset on click), plus. */
export function FileViewerZoom({
  percent,
  onZoomOut,
  onZoomIn,
  onReset,
  zoomOutLabel = "Zoom out",
  zoomInLabel = "Zoom in",
  resetLabel = "Fit to screen",
  canZoomOut = true,
  canZoomIn = true,
}: {
  percent: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onReset: () => void;
  zoomOutLabel?: string;
  zoomInLabel?: string;
  resetLabel?: string;
  canZoomOut?: boolean;
  canZoomIn?: boolean;
}) {
  return (
    <div className="flex items-center rounded-md border border-border" data-slot="file-viewer-zoom">
      <FileViewerIconButton className="rounded-e-none" disabled={!canZoomOut} label={zoomOutLabel} onClick={onZoomOut}>
        <Minus aria-hidden="true" />
      </FileViewerIconButton>
      <button
        aria-label={`${resetLabel} (${percent}%)`}
        className="h-9 min-w-14 border-x border-border px-2 text-[13px] font-medium tabular-nums text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
        onClick={onReset}
        title={resetLabel}
        type="button"
      >
        {percent}%
      </button>
      <FileViewerIconButton className="rounded-s-none" disabled={!canZoomIn} label={zoomInLabel} onClick={onZoomIn}>
        <Plus aria-hidden="true" />
      </FileViewerIconButton>
    </div>
  );
}
