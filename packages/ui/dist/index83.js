"use client";
import { cn } from "./index2.js";
import { Input } from "./index31.js";
import { Search } from "lucide-react";
import { jsx } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarSearch.tsx
function CalendarSearch({ value, onChange, placeholder = "Search events", className }) {
	function handleChange(event) {
		onChange?.(event.target.value);
	}
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "calendar-search",
		className: cn("min-w-0 flex-1 @[768px]:max-w-80", className),
		children: /* @__PURE__ */ jsx(Input, {
			size: "md",
			placeholder,
			value: value ?? "",
			onChange: handleChange,
			startIcon: /* @__PURE__ */ jsx(Search, { className: "size-4" }),
			"aria-label": "Search events"
		})
	});
}
CalendarSearch.displayName = "CalendarSearch";
//#endregion
export { CalendarSearch };

//# sourceMappingURL=index83.js.map