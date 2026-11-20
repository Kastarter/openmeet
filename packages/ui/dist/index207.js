"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { DropdownMenu } from "./index176.js";
import { usePanelExpansion } from "./index201.js";
import { AppShellContent } from "./index202.js";
import { EllipsisVertical, Maximize2, Minimize2 } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/templates/AppShellCard/AppShellCard.tsx
var HEADER_TYPE = "AppShellCard.Header";
var TOOLBAR_TYPE = "AppShellCard.Toolbar";
var ACTIONS_TYPE = "AppShellCard.Actions";
var MENU_TYPE = "AppShellCard.Menu";
var TITLE_TYPE = "AppShellCard.Title";
function getAppShellCardType(child) {
	if (!child.type || typeof child.type === "string") return;
	return child.type.__appShellCardType;
}
function assignAppShellCardType(component, type) {
	component.__appShellCardType = type;
	return component;
}
function getNodeText(node) {
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(getNodeText).join("");
	if (React.isValidElement(node)) return getNodeText(node.props.children);
	return "";
}
function getTitleText(node) {
	let titleText = "";
	React.Children.forEach(node, (child) => {
		if (titleText || !React.isValidElement(child)) return;
		if (getAppShellCardType(child) === TITLE_TYPE) {
			titleText = getNodeText(child.props.children).trim();
			return;
		}
		titleText = getTitleText(child.props.children);
	});
	return titleText;
}
var appShellCardBodyPaddingClasses = {
	none: "",
	md: "p-4 sm:p-6"
};
var appShellCardElevationClasses = {
	none: "shadow-none",
	"2xs": "shadow-2xs",
	xs: "shadow-xs",
	sm: "shadow-sm",
	md: "shadow-md",
	lg: "shadow-lg",
	xl: "shadow-xl",
	"2xl": "shadow-2xl"
};
var appShellCardToolbarClassName = "flex shrink-0 items-center gap-4 overflow-hidden border-b border-border px-4 py-3 sm:gap-6 sm:p-6";
var AppShellCardRoot = React.forwardRef(function AppShellCardRoot({ className, bodyPadding = "md", elevation = "md", bodyClassName, bodyAriaLabel, inset = false, children, ...props }, ref) {
	const expansion = usePanelExpansion();
	const menuId = React.useId();
	const bodyRef = React.useRef(null);
	React.useEffect(() => {
		const el = bodyRef.current;
		if (!el) return;
		const update = () => {
			const hasOverflow = el.scrollHeight > el.clientHeight;
			const top = hasOverflow && el.scrollTop > 0 ? "1" : "0";
			const bottom = hasOverflow && el.scrollTop + el.clientHeight < el.scrollHeight - 1 ? "1" : "0";
			if (el.style.getPropertyValue("--scroll-t") !== top) el.style.setProperty("--scroll-t", top);
			if (el.style.getPropertyValue("--scroll-b") !== bottom) el.style.setProperty("--scroll-b", bottom);
		};
		el.addEventListener("scroll", update, { passive: true });
		const observer = new ResizeObserver(update);
		observer.observe(el);
		update();
		return () => {
			el.removeEventListener("scroll", update);
			observer.disconnect();
		};
	}, []);
	let toolbarSlot = null;
	let headerSlot = null;
	let actionsSlot = null;
	let menuSlot = null;
	const toolbarChildren = [];
	const bodyChildren = [];
	for (const child of React.Children.toArray(children)) {
		if (!React.isValidElement(child)) {
			bodyChildren.push(child);
			continue;
		}
		const type = getAppShellCardType(child);
		if (type === HEADER_TYPE) headerSlot = child;
		else if (type === TOOLBAR_TYPE) toolbarSlot = child;
		else if (type === ACTIONS_TYPE) actionsSlot = child;
		else if (type === MENU_TYPE) menuSlot = child;
		else bodyChildren.push(child);
	}
	if (toolbarSlot) for (const child of React.Children.toArray(toolbarSlot.props.children)) {
		if (!React.isValidElement(child)) {
			toolbarChildren.push(child);
			continue;
		}
		const type = getAppShellCardType(child);
		if (type === HEADER_TYPE) headerSlot = child;
		else if (type === ACTIONS_TYPE) actionsSlot = child;
		else if (type === MENU_TYPE) menuSlot = child;
		else toolbarChildren.push(child);
	}
	const hasToolbar = toolbarSlot || headerSlot || actionsSlot || menuSlot || toolbarChildren.length > 0 || expansion?.onExpandedChange;
	const titleText = headerSlot ? getTitleText(headerSlot) : "";
	const resolvedBodyAriaLabel = bodyAriaLabel ?? (titleText ? `${titleText} content` : "Card content");
	const { children: _toolbarSlotChildren, className: toolbarClassName, ...toolbarProps } = toolbarSlot?.props ?? {};
	return /* @__PURE__ */ jsxs(AppShellContent, {
		ref,
		"data-slot": "app-shell-card",
		className: cn(appShellCardElevationClasses[elevation], "transition-[margin] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", inset && !expansion?.expanded ? "mx-5 my-10" : "m-0", className),
		...props,
		children: [hasToolbar && /* @__PURE__ */ jsxs("div", {
			role: "toolbar",
			"aria-label": "Card actions",
			...toolbarProps,
			"data-slot": "app-shell-card-toolbar",
			className: cn(appShellCardToolbarClassName, toolbarClassName),
			children: [
				headerSlot,
				toolbarChildren,
				actionsSlot,
				menuSlot && /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenu.Trigger, { render: /* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					size: "icon",
					"aria-label": "More options",
					children: /* @__PURE__ */ jsx(EllipsisVertical, { className: "size-5" })
				}) }), /* @__PURE__ */ jsx(DropdownMenu.Popup, {
					id: `${menuId}-popup`,
					align: "end",
					sideOffset: 4,
					children: menuSlot.props.children
				})] }),
				expansion?.onExpandedChange && /* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					size: "icon",
					onClick: () => expansion.onExpandedChange?.(!expansion.expanded),
					"aria-label": expansion.expanded ? "Minimize panel" : "Maximize panel",
					children: /* @__PURE__ */ jsx("span", {
						className: "delight-fade-in inline-flex",
						children: expansion.expanded ? /* @__PURE__ */ jsx(Minimize2, { className: "size-5" }) : /* @__PURE__ */ jsx(Maximize2, { className: "size-5" })
					}, String(expansion.expanded))
				})
			]
		}), /* @__PURE__ */ jsx("section", {
			ref: bodyRef,
			"data-slot": "app-shell-card-body",
			"aria-label": resolvedBodyAriaLabel || "Card content",
			tabIndex: 0,
			className: cn("delight-scroll-shadow flex-1 min-h-0 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-b-[inherit]", appShellCardBodyPaddingClasses[bodyPadding], bodyClassName),
			children: bodyChildren
		})]
	});
});
AppShellCardRoot.displayName = "AppShellCard";
function AppShellCardToolbar({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "app-shell-card-toolbar",
		role: "toolbar",
		"aria-label": "Card actions",
		className: cn(appShellCardToolbarClassName, className),
		...props,
		children
	});
}
AppShellCardToolbar.displayName = "AppShellCard.Toolbar";
assignAppShellCardType(AppShellCardToolbar, TOOLBAR_TYPE);
function AppShellCardHeader({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "app-shell-card-header",
		className: cn("flex min-w-0 flex-1 flex-col justify-center", className),
		...props,
		children
	});
}
AppShellCardHeader.displayName = "AppShellCard.Header";
assignAppShellCardType(AppShellCardHeader, HEADER_TYPE);
function AppShellCardTitle({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("h3", {
		"data-slot": "app-shell-card-title",
		className: cn("text-lg font-semibold leading-7 text-foreground", className),
		...props,
		children
	});
}
AppShellCardTitle.displayName = "AppShellCard.Title";
assignAppShellCardType(AppShellCardTitle, TITLE_TYPE);
function AppShellCardSubtitle({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "app-shell-card-subtitle",
		className: cn("text-sm leading-5 text-secondary-foreground", className),
		...props,
		children
	});
}
AppShellCardSubtitle.displayName = "AppShellCard.Subtitle";
function AppShellCardActions({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "app-shell-card-actions",
		className: cn("flex shrink-0 items-center gap-2", className),
		...props,
		children
	});
}
AppShellCardActions.displayName = "AppShellCard.Actions";
assignAppShellCardType(AppShellCardActions, ACTIONS_TYPE);
function AppShellCardMenu({ children }) {
	return children;
}
AppShellCardMenu.displayName = "AppShellCard.Menu";
assignAppShellCardType(AppShellCardMenu, MENU_TYPE);
var AppShellCard = Object.assign(AppShellCardRoot, {
	Toolbar: AppShellCardToolbar,
	Header: AppShellCardHeader,
	Title: AppShellCardTitle,
	Subtitle: AppShellCardSubtitle,
	Actions: AppShellCardActions,
	Menu: AppShellCardMenu
});
//#endregion
export { AppShellCard };

//# sourceMappingURL=index207.js.map