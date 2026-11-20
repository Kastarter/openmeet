import { cn } from "./index2.js";
import { Button } from "./index6.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlertDialog } from "@base-ui/react/alert-dialog";
//#region src/components/organisms/overlays/AlertDialog/AlertDialog.tsx
var Root = React.forwardRef(function Root({ ...props }, _ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Root, {
		"data-slot": "alert-dialog",
		...props
	});
});
Root.displayName = "AlertDialog.Root";
var Trigger = React.forwardRef(function Trigger({ ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Trigger, {
		ref,
		"data-slot": "alert-dialog-trigger",
		...props
	});
});
Trigger.displayName = "AlertDialog.Trigger";
function Portal({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog.Portal, {
		"data-slot": "alert-dialog-portal",
		...props
	});
}
Portal.displayName = "AlertDialog.Portal";
var Backdrop = React.forwardRef(function Backdrop({ className, disableAnimation, disableBackdropBlur, ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Backdrop, {
		ref,
		"data-slot": "alert-dialog-backdrop",
		className: cn("bg-background/80/10 fixed inset-0 isolate z-50", !disableAnimation && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !disableBackdropBlur && "supports-backdrop-filter:backdrop-blur-xs", className),
		...props
	});
});
Backdrop.displayName = "AlertDialog.Backdrop";
var Viewport = React.forwardRef(function Viewport({ className, children, ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Viewport, {
		ref,
		"data-slot": "alert-dialog-viewport",
		className: cn("fixed inset-0 z-50 flex items-center justify-center p-4", className),
		...props,
		children
	});
});
Viewport.displayName = "AlertDialog.Viewport";
var Popup = React.forwardRef(function Popup({ className, size = "default", disableAnimation, disableBackdropBlur, ...props }, ref) {
	return /* @__PURE__ */ jsxs(Portal, { children: [/* @__PURE__ */ jsx(Backdrop, {
		disableAnimation,
		disableBackdropBlur
	}), /* @__PURE__ */ jsx(AlertDialog.Popup, {
		ref,
		"data-slot": "alert-dialog-popup",
		"data-size": size,
		className: cn("bg-background ring-foreground/10 flex w-[calc(100%-2rem)] max-w-[483px] flex-col items-start gap-4 rounded-xl p-6 ring-1 shadow-lg sm:w-[483px] data-[size=sm]:sm:max-w-sm group/alert-dialog-content fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none", !disableAnimation && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", className),
		...props
	})] });
});
Popup.displayName = "AlertDialog.Popup";
var alertDialogFooterActionClassName = "gap-2 rounded-xl px-4";
var Header = React.forwardRef(function Header({ className, align = "start", ...props }, ref) {
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-slot": "alert-dialog-header",
		"data-align": align,
		className: cn("flex w-full flex-col gap-2", align === "center" ? "items-center text-center" : "items-start text-left", className),
		...props
	});
});
Header.displayName = "AlertDialog.Header";
var Footer = React.forwardRef(function Footer({ className, align = "start", ...props }, ref) {
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-slot": "alert-dialog-footer",
		"data-align": align,
		className: cn("flex w-full flex-row items-center gap-3", align === "center" ? "justify-center" : "justify-end", className),
		...props
	});
});
Footer.displayName = "AlertDialog.Footer";
var Media = React.forwardRef(function Media({ className, ...props }, ref) {
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-slot": "alert-dialog-media",
		className: cn("bg-muted mb-2 inline-flex size-16 items-center justify-center rounded-md *:[svg:not([class*='size-'])]:size-8", className),
		...props
	});
});
Media.displayName = "AlertDialog.Media";
var Title = React.forwardRef(function Title({ className, ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Title, {
		ref,
		"data-slot": "alert-dialog-title",
		className: cn("text-lg leading-7 font-semibold", className),
		...props
	});
});
Title.displayName = "AlertDialog.Title";
var Description = React.forwardRef(function Description({ className, ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Description, {
		ref,
		"data-slot": "alert-dialog-description",
		className: cn("text-muted-foreground *:[a]:hover:text-foreground text-sm leading-5 *:[a]:underline *:[a]:underline-offset-3", className),
		...props
	});
});
Description.displayName = "AlertDialog.Description";
var FooterActionButton = React.forwardRef(function FooterActionButton({ className, dataSlot, shape = "rounded", size = "default", ...props }, ref) {
	return /* @__PURE__ */ jsx(Button, {
		ref,
		"data-slot": dataSlot,
		size,
		shape,
		className: cn(alertDialogFooterActionClassName, className),
		...props
	});
});
FooterActionButton.displayName = "AlertDialog.FooterActionButton";
var Action = React.forwardRef(function Action({ className, appearance = "solid", variant = "primary", size = "default", shape = "rounded", ...props }, ref) {
	return /* @__PURE__ */ jsx(FooterActionButton, {
		ref,
		dataSlot: "alert-dialog-action",
		appearance,
		variant,
		size,
		shape,
		className,
		...props
	});
});
Action.displayName = "AlertDialog.Action";
var Cancel = React.forwardRef(function Cancel({ className, appearance = "outline", variant = "secondary", size = "default", shape = "rounded", ...props }, ref) {
	return /* @__PURE__ */ jsx(AlertDialog.Close, {
		ref,
		"data-slot": "alert-dialog-cancel",
		className,
		render: /* @__PURE__ */ jsx(FooterActionButton, {
			dataSlot: "alert-dialog-cancel",
			appearance,
			variant,
			size,
			shape
		}),
		...props
	});
});
Cancel.displayName = "AlertDialog.Cancel";
var AlertDialog$1 = Object.assign(Root, {
	Root,
	Trigger,
	Portal,
	Backdrop,
	Viewport,
	Popup,
	Header,
	Footer,
	Title,
	Description,
	Action,
	Cancel,
	Media
});
//#endregion
export { Action, AlertDialog$1 as AlertDialog, Backdrop, Cancel, Description, Footer, Header, Media, Popup, Portal, Root, Title, Trigger, Viewport };

//# sourceMappingURL=index190.js.map