"use client";
import { cn } from "./index2.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarHeader.tsx
function CalendarHeader({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "calendar-header",
		role: "toolbar",
		"aria-label": "Calendar controls",
		className: cn("flex min-h-[116px] flex-col items-start gap-4 border-b border-border bg-background px-4 py-4 @[768px]:min-h-[120px] @[768px]:px-6 @[768px]:py-5", className),
		children
	});
}
CalendarHeader.displayName = "CalendarHeader";
//#endregion
export { CalendarHeader };

//# sourceMappingURL=index81.js.map