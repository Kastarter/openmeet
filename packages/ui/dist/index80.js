"use client";
import { useCalendarContext } from "./index61.js";
import { DayView } from "./index76.js";
import { MonthView } from "./index78.js";
import { WeekView } from "./index79.js";
import { jsx } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/CalendarContent.tsx
function CalendarContent({ view: viewProp, onEventClick, onMoreEventsClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, startHour = 0, endHour = 24, maxEventsPerCell = 2, snapInterval = 15, autoScrollToNow = true, initialScrollHour, currentTime, showCurrentTimeMarker = true }) {
	const ctx = useCalendarContext();
	const view = viewProp ?? ctx.view;
	let viewContent = null;
	switch (view) {
		case "month":
			viewContent = /* @__PURE__ */ jsx(MonthView, {
				onEventClick,
				onMoreEventsClick,
				maxEventsPerCell
			});
			break;
		case "week":
			viewContent = /* @__PURE__ */ jsx(WeekView, {
				startHour,
				endHour,
				onEventClick,
				onEventCreate,
				onEventDrag,
				onEventResize,
				snapInterval,
				autoScrollToNow,
				initialScrollHour,
				currentTime,
				showCurrentTimeMarker
			});
			break;
		case "day":
			viewContent = /* @__PURE__ */ jsx(DayView, {
				startHour,
				endHour,
				onEventClick,
				onEventCopy,
				onEventDelete,
				onEventEdit,
				onEventCreate,
				onEventDrag,
				onEventResize,
				snapInterval,
				autoScrollToNow,
				initialScrollHour,
				currentTime,
				showCurrentTimeMarker
			});
			break;
	}
	return /* @__PURE__ */ jsx("section", {
		"data-slot": "calendar-content",
		"aria-label": `${view} calendar view`,
		className: "min-h-0",
		children: viewContent
	});
}
CalendarContent.displayName = "CalendarContent";
//#endregion
export { CalendarContent };

//# sourceMappingURL=index80.js.map