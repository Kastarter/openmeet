"use client";
import { useCalendarContext } from "./index61.js";
import { getEventDuration, parseEventDate } from "./index62.js";
import { CurrentTimeMarker } from "./index63.js";
import { TimeGrid } from "./index65.js";
import { DragProvider } from "./index67.js";
import { DayColumn } from "./index72.js";
import { EventDetailPanel } from "./index73.js";
import { MiniMonthCalendar } from "./index74.js";
import { useCurrentTime } from "./index75.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { isSameDay } from "date-fns";
//#region src/components/molecules/data/Calendar/DayView.tsx
function DayView({ startHour = 0, endHour = 24, onEventClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, snapInterval = 15, autoScrollToNow = true, initialScrollHour, currentTime, showCurrentTimeMarker = true }) {
	const { events, selectedDate, selectedEventId, selectEvent } = useCalendarContext();
	const { now, top: timeMarkerTop, visible: showMarker } = useCurrentTime(startHour, endHour, showCurrentTimeMarker && isSameDay(selectedDate, currentTime ?? /* @__PURE__ */ new Date()), currentTime);
	const dragEnabled = Boolean(onEventCreate || onEventDrag || onEventResize);
	const dayEvents = React.useMemo(() => events.filter((event) => isSameDay(parseEventDate(event.start), selectedDate)), [events, selectedDate]);
	const defaultSelectedEvent = React.useMemo(() => {
		if (dayEvents.length === 0) return null;
		const referenceTime = currentTime ?? /* @__PURE__ */ new Date();
		if (!isSameDay(referenceTime, selectedDate)) return dayEvents[0];
		const referenceMs = referenceTime.getTime();
		const activeEvent = dayEvents.find((event) => {
			const start = parseEventDate(event.start);
			const end = event.end ? parseEventDate(event.end) : new Date(start.getTime() + getEventDuration(event.start) * 60 * 60 * 1e3);
			return start.getTime() <= referenceMs && end.getTime() >= referenceMs;
		});
		if (activeEvent) return activeEvent;
		return [...dayEvents].filter((event) => parseEventDate(event.start).getTime() <= referenceMs).sort((a, b) => parseEventDate(b.start).getTime() - parseEventDate(a.start).getTime())[0] ?? dayEvents[0];
	}, [
		currentTime,
		dayEvents,
		selectedDate
	]);
	React.useEffect(() => {
		if (selectedEventId && dayEvents.some((event) => event.id === selectedEventId)) return;
		if (defaultSelectedEvent) selectEvent(defaultSelectedEvent.id);
	}, [
		dayEvents,
		defaultSelectedEvent,
		selectEvent,
		selectedEventId
	]);
	function handleEventClick(event) {
		selectEvent(event.id);
		onEventClick?.(event);
	}
	const timeGrid = /* @__PURE__ */ jsxs(TimeGrid, {
		startHour,
		endHour,
		autoScrollToNow,
		initialScrollHour,
		children: [/* @__PURE__ */ jsx(DayColumn, {
			date: selectedDate,
			events,
			dayEvents,
			startHour,
			endHour,
			onEventClick: handleEventClick,
			columnIndex: 0
		}), showMarker && /* @__PURE__ */ jsx(CurrentTimeMarker, {
			top: timeMarkerTop,
			now
		})]
	});
	return /* @__PURE__ */ jsxs("section", {
		"data-slot": "day-view",
		"aria-label": "Day calendar",
		className: "flex flex-col @[768px]:flex-row",
		children: [/* @__PURE__ */ jsx("div", {
			className: "min-w-0 flex-1",
			children: dragEnabled ? /* @__PURE__ */ jsx(DragProvider, {
				events,
				startHour,
				snapInterval,
				onEventCreate,
				onEventDrag,
				onEventResize,
				children: timeGrid
			}) : timeGrid
		}), /* @__PURE__ */ jsxs("section", {
			"aria-label": "Day sidebar",
			className: "flex shrink-0 flex-col overflow-y-auto border-t border-border @[768px]:w-80 @[768px]:border-s @[768px]:border-t-0 @[1024px]:w-96",
			children: [/* @__PURE__ */ jsx(MiniMonthCalendar, { showHeader: false }), /* @__PURE__ */ jsx(EventDetailPanel, {
				onEventCopy,
				onEventDelete,
				onEventEdit
			})]
		})]
	});
}
DayView.displayName = "DayView";
//#endregion
export { DayView };

//# sourceMappingURL=index76.js.map