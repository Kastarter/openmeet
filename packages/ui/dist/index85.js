"use client";
import { cn } from "./index2.js";
import { SelectItem, SelectPopup, SelectRoot, SelectTrigger, SelectValue } from "./index34.js";
import { useCalendarContext } from "./index61.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarViewSwitcher.tsx
var VIEW_OPTIONS = [
	{
		value: "month",
		label: "Month"
	},
	{
		value: "week",
		label: "Week"
	},
	{
		value: "day",
		label: "Day"
	}
];
var VIEW_ITEMS = Object.fromEntries(VIEW_OPTIONS.map((option) => [option.value, option.label]));
function CalendarViewSwitcher({ view: viewProp, onViewChange: onViewChangeProp, className }) {
	const ctx = useCalendarContext();
	const view = viewProp ?? ctx.view;
	const handleChange = onViewChangeProp ?? ctx.onViewChange;
	const selectedLabel = VIEW_OPTIONS.find((option) => option.value === view)?.label ?? "Month";
	return /* @__PURE__ */ jsxs(SelectRoot, {
		"data-slot": "calendar-view-switcher",
		value: view,
		onValueChange: (nextView) => handleChange(nextView),
		items: VIEW_ITEMS,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			"aria-label": "Calendar view",
			size: "sm",
			shape: "rounded",
			className: cn("h-9 w-auto min-w-[72px] rounded-xl border-border bg-transparent px-3 text-sm font-medium text-foreground shadow-none backdrop-blur-[2px]", className),
			children: /* @__PURE__ */ jsx(SelectValue, { children: selectedLabel })
		}), /* @__PURE__ */ jsx(SelectPopup, {
			align: "start",
			sideOffset: 4,
			className: "min-w-[100px] rounded-xl border border-border p-1 shadow-sm",
			children: VIEW_OPTIONS.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: option.value,
				className: "rounded-lg text-sm font-medium",
				children: option.label
			}, option.value))
		})]
	});
}
CalendarViewSwitcher.displayName = "CalendarViewSwitcher";
//#endregion
export { CalendarViewSwitcher };

//# sourceMappingURL=index85.js.map