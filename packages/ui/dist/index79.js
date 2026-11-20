"use client";
import { cn } from "./index2.js";
import { useCalendarContext } from "./index61.js";
import { getEventsForDate, groupEventsByDate } from "./index62.js";
import { CurrentTimeMarker } from "./index63.js";
import { TimeGrid } from "./index65.js";
import { DragProvider } from "./index67.js";
import "./index68.js";
import { DayColumn } from "./index72.js";
import { useCurrentTime } from "./index75.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { addDays, differenceInCalendarDays, format, isSameDay, isToday, isWeekend, startOfWeek } from "date-fns";
//#region src/components/molecules/data/Calendar/WeekView.tsx
function WeekView({ startHour = 0, endHour = 24, onEventClick, onEventCreate, onEventDrag, onEventResize, snapInterval = 15, autoScrollToNow = true, initialScrollHour, currentTime, showCurrentTimeMarker = true }) {
	const { events, selectedDate, weekStartsOn } = useCalendarContext();
	const weekStart = startOfWeek(selectedDate, { weekStartsOn });
	const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
	const eventsByDate = React.useMemo(() => groupEventsByDate(events), [events]);
	const markerTime = currentTime ?? /* @__PURE__ */ new Date();
	const { now, top: timeMarkerTop, visible: showMarker } = useCurrentTime(startHour, endHour, showCurrentTimeMarker && days.some((day) => isSameDay(day, markerTime)), currentTime);
	const dragEnabled = Boolean(onEventCreate || onEventDrag || onEventResize);
	const timeGrid = /* @__PURE__ */ jsxs(TimeGrid, {
		startHour,
		endHour,
		autoScrollToNow,
		initialScrollHour,
		children: [/* @__PURE__ */ jsx("div", {
			className: "grid h-full [grid-template-columns:repeat(3,1fr)] @[640px]:[grid-template-columns:repeat(5,1fr)] @[768px]:[grid-template-columns:repeat(7,1fr)]",
			children: days.map((day, columnIndex) => {
				const isWeekendDay = isWeekend(day);
				const isSelectedDay = isSameDay(day, selectedDate);
				const isThreeDayMobileDay = Math.abs(differenceInCalendarDays(day, selectedDate)) <= 1;
				return /* @__PURE__ */ jsx(DayColumn, {
					date: day,
					events,
					dayEvents: getEventsForDate(eventsByDate, day),
					startHour,
					endHour,
					onEventClick,
					columnIndex,
					className: cn(isSelectedDay && "bg-surface-1 hover:bg-surface-1", !isThreeDayMobileDay && "@max-[640px]:hidden", isWeekendDay && "@[640px]:@max-[768px]:hidden @[768px]:block")
				}, day.toISOString());
			})
		}), showMarker && /* @__PURE__ */ jsx(CurrentTimeMarker, {
			top: timeMarkerTop,
			now
		})]
	});
	return /* @__PURE__ */ jsxs("section", {
		"data-slot": "week-view",
		"aria-label": "Week calendar",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid [grid-template-columns:72px_repeat(3,1fr)] @[640px]:[grid-template-columns:72px_repeat(5,1fr)] @[768px]:[grid-template-columns:72px_repeat(7,1fr)]",
			children: [/* @__PURE__ */ jsx("div", { className: "border-b border-border" }), days.map((day) => {
				const isTodayDate = isToday(day);
				const isSelectedDay = isSameDay(day, selectedDate);
				const isWeekendDay = isWeekend(day);
				return /* @__PURE__ */ jsxs("div", {
					className: cn("flex min-h-10 items-center justify-center gap-1 border-b border-s border-border bg-background p-2 @max-[768px]:flex-col @max-[768px]:gap-1.5", !(Math.abs(differenceInCalendarDays(day, selectedDate)) <= 1) && "@max-[640px]:hidden", isWeekendDay && "@[640px]:@max-[768px]:hidden @[768px]:flex"),
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-xs font-medium text-muted-foreground",
						children: format(day, "EEE")
					}), /* @__PURE__ */ jsx("span", {
						className: cn("flex size-6 items-center justify-center text-xs font-semibold", isSelectedDay && `rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]`, !isSelectedDay && isTodayDate && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !isSelectedDay && !isTodayDate && "text-secondary-foreground"),
						children: format(day, "d")
					})]
				}, day.toISOString());
			})]
		}), dragEnabled ? /* @__PURE__ */ jsx(DragProvider, {
			events,
			startHour,
			snapInterval,
			onEventCreate,
			onEventDrag,
			onEventResize,
			children: timeGrid
		}) : timeGrid]
	});
}
WeekView.displayName = "WeekView";
//#endregion
export { WeekView };

//# sourceMappingURL=index79.js.map