"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { useCalendarContext } from "./index61.js";
import { Calendar, CalendarCheck2, ChevronLeft, ChevronRight } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarNavigation.tsx
function getNavigationUnit(view) {
	switch (view) {
		case "month": return "month";
		case "week": return "week";
		case "day": return "day";
	}
}
function CalendarNavigation({ onOpenPicker, className }) {
	const { navigatePrev, navigateNext, goToToday, view } = useCalendarContext();
	const unit = getNavigationUnit(view);
	const prevLabel = `Previous ${unit}`;
	const nextLabel = `Next ${unit}`;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "calendar-navigation",
		className: cn("flex items-center gap-2", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center overflow-hidden rounded-xl bg-secondary/60",
			children: [
				/* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					variant: "secondary",
					size: "icon-sm",
					shape: "rounded",
					className: "size-9 rounded-none",
					onClick: navigatePrev,
					"aria-label": prevLabel,
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "size-4" })
				}),
				onOpenPicker && /* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					variant: "secondary",
					size: "icon-sm",
					shape: "rounded",
					className: "size-9 rounded-none",
					onClick: onOpenPicker,
					"aria-label": "Open calendar picker",
					children: /* @__PURE__ */ jsx(Calendar, { className: "size-4" })
				}),
				/* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					variant: "secondary",
					size: "icon-sm",
					shape: "rounded",
					className: "size-9 rounded-none",
					onClick: navigateNext,
					"aria-label": nextLabel,
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "size-4" })
				})
			]
		}), /* @__PURE__ */ jsx(Button, {
			appearance: "soft",
			variant: "primary",
			size: "icon-sm",
			shape: "rounded",
			className: "size-9 rounded-xl border-transparent",
			onClick: goToToday,
			"aria-label": "Go to today",
			children: /* @__PURE__ */ jsx(CalendarCheck2, { className: "size-4" })
		})]
	});
}
CalendarNavigation.displayName = "CalendarNavigation";
//#endregion
export { CalendarNavigation };

//# sourceMappingURL=index82.js.map