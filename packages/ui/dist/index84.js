"use client";
import { cn } from "./index2.js";
import { useCalendarContext } from "./index61.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
import { format } from "date-fns";
//#region src/components/molecules/data/Calendar/CalendarTitle.tsx
function CalendarTitle({ className }) {
	const { selectedDate } = useCalendarContext();
	const title = React.useMemo(() => {
		return format(selectedDate, "MMMM d, yyyy");
	}, [selectedDate]);
	return /* @__PURE__ */ jsx("h2", {
		"data-slot": "calendar-title",
		className: cn("text-xl font-semibold leading-7 text-foreground", className),
		children: title
	});
}
CalendarTitle.displayName = "CalendarTitle";
//#endregion
export { CalendarTitle };

//# sourceMappingURL=index84.js.map