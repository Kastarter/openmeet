import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Dialog } from "@base-ui/react/dialog";
//#region src/components/organisms/overlays/Dialog/Dialog.tsx
var closeButtonVariants = cva("", {
	variants: { size: {
		sm: "",
		md: "",
		lg: ""
	} },
	defaultVariants: { size: "sm" }
});
var buttonSizeMap = {
	sm: "icon-sm",
	md: "icon",
	lg: "icon-lg"
};
var CloseButton = React.forwardRef(({ className, size = "sm", "aria-label": ariaLabel = "Close", ...props }, ref) => {
	return /* @__PURE__ */ jsxs(Button, {
		ref,
		"data-slot": "close-button",
		appearance: "ghost",
		variant: "secondary",
		size: buttonSizeMap[size ?? "sm"],
		className: cn(closeButtonVariants({ size }), className),
		"aria-label": ariaLabel,
		...props,
		children: [/* @__PURE__ */ jsx(X, {}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: ariaLabel
		})]
	});
});
CloseButton.displayName = "CloseButton";
var Root = React.forwardRef(function Root({ ...props }, _ref) {
	return /* @__PURE__ */ jsx(Dialog.Root, {
		"data-slot": "dialog",
		...props
	});
});
Root.displayName = "Dialog.Root";
var Trigger = React.forwardRef(function Trigger({ ...props }, ref) {
	return /* @__PURE__ */ jsx(Dialog.Trigger, {
		ref,
		"data-slot": "dialog-trigger",
		...props
	});
});
Trigger.displayName = "Dialog.Trigger";
function Portal({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Portal, {
		"data-slot": "dialog-portal",
		...props
	});
}
Portal.displayName = "Dialog.Portal";
var Close = React.forwardRef(function Close({ ...props }, ref) {
	return /* @__PURE__ */ jsx(Dialog.Close, {
		ref,
		"data-slot": "dialog-close",
		...props
	});
});
Close.displayName = "Dialog.Close";
var Backdrop = React.forwardRef(function Backdrop({ className, disableAnimation, disableBackdropBlur, ...props }, ref) {
	return /* @__PURE__ */ jsx(Dialog.Backdrop, {
		ref,
		"data-slot": "dialog-backdrop",
		className: cn("bg-background/80/10 fixed inset-0 isolate z-50", !disableAnimation && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 duration-100 motion-reduce:animate-none", !disableBackdropBlur && "supports-backdrop-filter:backdrop-blur-xs", className),
		...props
	});
});
Backdrop.displayName = "Dialog.Backdrop";
var Viewport = React.forwardRef(function Viewport({ className, children, ...props }, ref) {
	return /* @__PURE__ */ jsx(Dialog.Viewport, {
		ref,
		"data-slot": "dialog-viewport",
		className: cn("fixed inset-0 z-50 flex items-center justify-center p-4", className),
		...props,
		children
	});
});
Viewport.displayName = "Dialog.Viewport";
function PopupBase({ className, children, showCloseButton = true, initialFocus, disableAnimation, disableBackdropBlur, ...props }) {
	return /* @__PURE__ */ jsxs(Portal, { children: [/* @__PURE__ */ jsx(Backdrop, {
		disableAnimation,
		disableBackdropBlur
	}), /* @__PURE__ */ jsxs(Dialog.Popup, {
		"data-slot": "dialog-popup",
		initialFocus,
		className: cn("fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border bg-card p-6 text-sm text-card-foreground shadow-lg outline-none", !disableAnimation && "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 duration-150 motion-reduce:animate-none", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog.Close, { render: /* @__PURE__ */ jsx(CloseButton, { className: "absolute top-2 end-2" }) })]
	})] });
}
PopupBase.displayName = "PopupBase";
function HeaderBase({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-header",
		className: cn("flex w-full", className),
		...props
	});
}
HeaderBase.displayName = "HeaderBase";
function FooterBase({ className, showCloseButton = false, children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "dialog-footer",
		className: cn("flex", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog.Close, {
			render: /* @__PURE__ */ jsx(Button, {
				appearance: "outline",
				variant: "secondary"
			}),
			children: "Close"
		})]
	});
}
FooterBase.displayName = "FooterBase";
function TitleBase({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Title, {
		"data-slot": "dialog-title",
		className: cn("leading-none font-medium", className),
		...props
	});
}
TitleBase.displayName = "TitleBase";
function DescriptionBase({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Description, {
		"data-slot": "dialog-description",
		className: cn("text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3", className),
		...props
	});
}
DescriptionBase.displayName = "DescriptionBase";
var popupVariants = cva("", {
	variants: { size: {
		sm: "sm:max-w-[430px] overflow-hidden",
		md: "sm:max-w-[500px] overflow-hidden",
		lg: "sm:max-w-[560px] overflow-hidden",
		xl: "sm:max-w-[640px] overflow-hidden",
		full: "sm:max-w-[calc(100vw-2rem)] overflow-hidden"
	} },
	defaultVariants: { size: "sm" }
});
function Popup({ className, children, size, showCloseButton = true, hideCloseButton = false, initialFocus, disableEffects, disableAnimation, disableBackdropBlur, ...props }) {
	const shouldDisableAnimation = disableAnimation ?? disableEffects;
	const shouldDisableBackdropBlur = disableBackdropBlur ?? disableEffects;
	const shouldShowCloseButton = showCloseButton && !hideCloseButton;
	return /* @__PURE__ */ jsx(PopupBase, {
		className: cn(popupVariants({ size }), className),
		showCloseButton: shouldShowCloseButton,
		initialFocus,
		disableAnimation: shouldDisableAnimation,
		disableBackdropBlur: shouldDisableBackdropBlur,
		...props,
		children
	});
}
Popup.displayName = "Dialog.Popup";
var iconVariants = cva("flex shrink-0 items-center justify-center rounded-xl", {
	variants: {
		variant: {
			default: "bg-primary/10 text-primary",
			success: "bg-success/10 text-success",
			warning: "bg-warning/10 text-warning",
			destructive: "bg-destructive/10 text-destructive",
			info: "bg-primary/10 text-primary"
		},
		size: {
			sm: "size-8 [&_svg]:size-4",
			md: "size-10 [&_svg]:size-5",
			lg: "size-12 [&_svg]:size-6"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "md"
	}
});
function Icon({ className, variant, size, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-icon",
		className: cn(iconVariants({
			variant,
			size
		}), className),
		...props,
		children
	});
}
Icon.displayName = "Dialog.Icon";
var headerVariants = cva("group/dialog-header flex w-full gap-4", {
	variants: { layout: {
		stacked: "flex-col items-start text-left",
		horizontal: "flex-col items-start text-left sm:flex-row",
		centered: "flex flex-col items-center text-center"
	} },
	defaultVariants: { layout: "stacked" }
});
function Header({ className, layout, children, divider = false, paddingBottom = false, ...props }) {
	const resolvedLayout = layout ?? "stacked";
	return /* @__PURE__ */ jsx(HeaderBase, {
		"data-layout": resolvedLayout,
		className: cn(headerVariants({ layout: resolvedLayout }), divider && "border-b border-border", (divider || paddingBottom) && "pb-4", className),
		...props,
		children
	});
}
Header.displayName = "Dialog.Header";
function HeaderContent({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-header-content",
		className: cn("flex min-w-0 flex-1 flex-col gap-1", "group-data-[layout=stacked]/dialog-header:w-full", "group-data-[layout=centered]/dialog-header:w-full group-data-[layout=centered]/dialog-header:items-center group-data-[layout=centered]/dialog-header:text-center", "group-data-[layout=horizontal]/dialog-header:w-full group-data-[layout=horizontal]/dialog-header:sm:w-auto", className),
		...props,
		children
	});
}
HeaderContent.displayName = "Dialog.HeaderContent";
function Title({ className, ...props }) {
	return /* @__PURE__ */ jsx(TitleBase, {
		className: cn("text-lg font-semibold leading-7 text-foreground", className),
		...props
	});
}
Title.displayName = "Dialog.Title";
function Description({ className, ...props }) {
	return /* @__PURE__ */ jsx(DescriptionBase, {
		className: cn("text-sm leading-5 text-secondary-foreground", className),
		...props
	});
}
Description.displayName = "Dialog.Description";
var footerVariants = cva("w-full gap-3", {
	variants: { layout: {
		horizontal: "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
		"horizontal-fill": "flex flex-col-reverse sm:flex-row sm:items-center [&>*]:w-full [&>*]:sm:flex-1",
		"horizontal-right": "flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end",
		stacked: "flex flex-col [&>*]:w-full",
		"vertical-fill": "flex flex-col [&>*]:w-full",
		wizard: "flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between"
	} },
	defaultVariants: { layout: "horizontal-fill" }
});
function Footer({ className, layout, children, divider = false, ...props }) {
	const resolvedLayout = layout ?? "horizontal-fill";
	return /* @__PURE__ */ jsx(FooterBase, {
		"data-layout": resolvedLayout,
		className: cn(footerVariants({ layout: resolvedLayout }), divider && "border-t border-border pt-4", className),
		...props,
		children
	});
}
Footer.displayName = "Dialog.Footer";
var Action = React.forwardRef(function Action({ className, appearance = "solid", variant = "primary", size = "default", shape = "rounded", ...props }, ref) {
	return /* @__PURE__ */ jsx(Button, {
		ref,
		"data-slot": "dialog-action",
		appearance,
		variant,
		size,
		shape,
		className: cn("rounded-xl", className),
		...props
	});
});
Action.displayName = "Dialog.Action";
var Cancel = React.forwardRef(function Cancel({ className, appearance = "outline", variant = "secondary", size = "default", shape = "rounded", ...props }, ref) {
	return /* @__PURE__ */ jsx(Dialog.Close, {
		ref,
		"data-slot": "dialog-cancel",
		className: cn("rounded-xl", className),
		render: /* @__PURE__ */ jsx(Button, {
			appearance,
			variant,
			size,
			shape
		}),
		...props
	});
});
Cancel.displayName = "Dialog.Cancel";
function Body({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-body",
		className: cn("flex flex-col gap-4", className),
		...props,
		children
	});
}
Body.displayName = "Dialog.Body";
var Dialog$1 = Object.assign(Root, {
	Root,
	Trigger,
	Portal,
	Backdrop,
	Viewport,
	Popup,
	Header,
	HeaderContent,
	Body,
	Footer,
	Action,
	Cancel,
	Title,
	Description,
	Close,
	Icon
});
//#endregion
export { Action, Backdrop, Body, Cancel, Close, Description, Dialog$1 as Dialog, Footer, Header, HeaderContent, Icon, Popup, Portal, Root, Title, Trigger, Viewport, footerVariants, headerVariants, iconVariants, popupVariants };

//# sourceMappingURL=index191.js.map