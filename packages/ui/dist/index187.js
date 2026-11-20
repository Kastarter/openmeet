"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { ButtonGroupCompound } from "./index9.js";
import { Input } from "./index31.js";
import { Separator } from "./index49.js";
import { Tabs } from "./index128.js";
import { Search } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/layout/SectionHeader/SectionHeader.tsx
var controlTouchTargetClassName = "min-h-11 min-w-11 shrink-0";
function getHeadingTag(headingLevel) {
	return `h${headingLevel}`;
}
function SectionHeaderTouchTargetControl({ control }) {
	if (React.isValidElement(control)) return React.cloneElement(control, { className: cn(control.props.className, controlTouchTargetClassName) });
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex items-center justify-center", controlTouchTargetClassName),
		children: control
	});
}
function getSectionHeaderActionKey(action, index, prefix = "section-header-action") {
	return typeof action.label === "string" ? `${action.label}-${index}` : `${prefix}-${index}`;
}
function SectionHeaderActionButton({ action, className }) {
	const { label, className: actionClassName, ...buttonProps } = action;
	return /* @__PURE__ */ jsx(Button, {
		appearance: "solid",
		size: "default",
		shape: "rounded",
		className: cn("h-10 rounded-xl px-2 text-xs font-medium", actionClassName, className),
		...buttonProps,
		children: label
	});
}
function SectionHeaderButtonGroup({ actions }) {
	return /* @__PURE__ */ jsx(ButtonGroupCompound, {
		"aria-label": "Section header controls",
		shape: "rounded",
		className: "overflow-hidden rounded-xl",
		children: actions.map((action, index) => {
			const { label, className, ...buttonProps } = action;
			return /* @__PURE__ */ jsx(Button, {
				appearance: buttonProps.appearance ?? "soft",
				variant: buttonProps.variant ?? "primary",
				size: "md",
				shape: "rounded",
				className: cn("border-transparent px-3 text-xs font-medium shadow-none", className),
				...buttonProps,
				children: label
			}, getSectionHeaderActionKey(action, index, "section-header-group-action"));
		})
	});
}
function getTabValue(tab, index) {
	if (tab.value !== void 0) return tab.value;
	if (typeof tab.label === "string") return `${tab.label}-${index}`;
	return `section-header-tab-${index}`;
}
function SectionHeaderTabs({ tabs }) {
	const tabValues = tabs.map((tab, index) => getTabValue(tab, index));
	const tabListKey = JSON.stringify(tabValues);
	const activeIndex = tabs.findIndex((tab) => tab.active);
	const activeValue = activeIndex >= 0 ? tabValues[activeIndex] : void 0;
	return /* @__PURE__ */ jsx(Tabs, {
		value: activeValue,
		defaultValue: activeValue ?? tabValues[0],
		className: "w-full",
		children: /* @__PURE__ */ jsx(Tabs.List, {
			variant: "boxed",
			size: "sm",
			align: "stretch",
			"aria-label": "Section header tabs",
			className: "w-full overflow-x-auto overflow-y-hidden rounded-[8px] border border-border bg-card p-1 shadow-sm",
			children: tabs.map((tab, index) => {
				const value = tabValues[index];
				return /* @__PURE__ */ jsx(Tabs.Trigger, {
					value,
					icon: tab.leadingIcon,
					className: "min-w-max flex-1 rounded-[10px] px-3 py-1",
					onClick: tab.onClick,
					children: /* @__PURE__ */ jsx("span", {
						className: "whitespace-nowrap",
						children: tab.label
					})
				}, value);
			})
		})
	}, tabListKey);
}
function SectionHeaderControls({ actions, buttonGroup, search }) {
	return /* @__PURE__ */ jsxs(React.Fragment, { children: [
		search ? /* @__PURE__ */ jsx(SectionHeaderSearchField, { search }) : null,
		buttonGroup?.length ? /* @__PURE__ */ jsx(SectionHeaderButtonGroup, { actions: buttonGroup }) : null,
		actions?.length ? /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap items-center gap-3 md:flex-nowrap",
			children: actions.map((action, index) => /* @__PURE__ */ jsx(SectionHeaderActionButton, { action }, getSectionHeaderActionKey(action, index)))
		}) : null
	] });
}
function SectionHeaderSearchField({ search }) {
	const { className: searchClassName, placeholder, ariaLabel, filterButton, ...searchProps } = search;
	const searchInput = /* @__PURE__ */ jsx(Input, {
		size: "md",
		shape: "rounded",
		"aria-label": ariaLabel ?? "Search",
		placeholder: placeholder ?? "Search",
		startIcon: /* @__PURE__ */ jsx(Search, { className: "size-4" }),
		className: cn(filterButton ? "min-w-0 flex-1" : "w-full max-w-[320px]", searchClassName),
		...searchProps
	});
	if (filterButton) return /* @__PURE__ */ jsxs("div", {
		"data-slot": "section-header-search",
		className: "flex w-full max-w-[376px] items-center gap-2",
		children: [searchInput, /* @__PURE__ */ jsx(SectionHeaderTouchTargetControl, { control: filterButton })]
	});
	return searchInput;
}
var SectionHeader = React.forwardRef(({ title, supportingText, size = "md", headingLevel = 2, actions, buttonGroup, search, tabs, menuButton = null, showDivider = true, className, ...props }, ref) => {
	const hasSearch = Boolean(search);
	const hasButtonGroup = Boolean(buttonGroup?.length);
	const hasActions = Boolean(actions?.length);
	const hasInlineControls = hasSearch || hasButtonGroup || hasActions;
	const hasHeaderControls = hasInlineControls || Boolean(menuButton);
	const HeadingTag = getHeadingTag(headingLevel);
	return /* @__PURE__ */ jsxs("header", {
		ref,
		"data-slot": "section-header",
		className: cn("relative flex w-full flex-col gap-4", className),
		...props,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("col-start-1 row-start-1 flex min-w-0 flex-col justify-center gap-0.5", menuButton ? "pe-8 md:pe-0" : null),
					children: [/* @__PURE__ */ jsx(HeadingTag, {
						className: cn("line-clamp-2 w-full break-words font-semibold text-foreground", size === "sm" ? "text-[14px] leading-5" : "text-[18px] leading-7"),
						children: title
					}), supportingText ? /* @__PURE__ */ jsx("p", {
						className: "line-clamp-2 w-full break-words text-sm leading-5 text-secondary-foreground",
						children: supportingText
					}) : null]
				}), hasHeaderControls ? /* @__PURE__ */ jsxs("div", {
					className: cn("col-span-2 row-start-2 flex flex-wrap items-center gap-3 md:col-span-1 md:col-start-2 md:row-start-1 md:flex-nowrap md:justify-end", !hasInlineControls && "contents md:flex"),
					children: [/* @__PURE__ */ jsx(SectionHeaderControls, {
						actions,
						buttonGroup,
						search
					}), menuButton ? /* @__PURE__ */ jsx("div", {
						className: "absolute end-0 top-0 md:static",
						children: /* @__PURE__ */ jsx(SectionHeaderTouchTargetControl, { control: menuButton })
					}) : null]
				}) : null]
			}),
			tabs?.length ? /* @__PURE__ */ jsx(SectionHeaderTabs, { tabs }) : null,
			showDivider ? /* @__PURE__ */ jsx(Separator, { "aria-hidden": "true" }) : null
		]
	});
});
SectionHeader.displayName = "SectionHeader";
//#endregion
export { SectionHeader };

//# sourceMappingURL=index187.js.map