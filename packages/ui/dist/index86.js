"use client";
import { cn } from "./index2.js";
import { CalendarActions } from "./index60.js";
import { CalendarContext } from "./index61.js";
import { CalendarContent } from "./index80.js";
import { CalendarHeader } from "./index81.js";
import { CalendarNavigation } from "./index82.js";
import { CalendarSearch } from "./index83.js";
import { CalendarTitle } from "./index84.js";
import { CalendarViewSwitcher } from "./index85.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { addDays, addMonths, addWeeks, format, subMonths, subWeeks } from "date-fns";
//#region src/components/molecules/data/Calendar/Calendar.tsx
function Calendar({ events = [], selectedDate: controlledDate, onDateSelect, view: controlledView, onViewChange, weekStartsOn = 1, className, children, onEventClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, searchQuery, onSearchChange, onOpenPicker, onAddEvent, onExpand, onClose, snapInterval, autoScrollToNow, initialScrollHour, currentTime, showCurrentTimeMarker }) {
	const [internalView, setInternalView] = React.useState("month");
	const [internalDate, setInternalDate] = React.useState(/* @__PURE__ */ new Date());
	const [selectedEventId, setSelectedEventId] = React.useState(null);
	const view = controlledView ?? internalView;
	const selectedDate = controlledDate ?? internalDate;
	const handleDateSelect = React.useCallback((date) => {
		setInternalDate(date);
		onDateSelect?.(date);
	}, [onDateSelect]);
	const handleViewChange = React.useCallback((newView) => {
		setInternalView(newView);
		onViewChange?.(newView);
	}, [onViewChange]);
	const idPrefix = React.useId();
	const selectEvent = React.useCallback((id) => {
		setSelectedEventId(id);
	}, []);
	const clearSelectedEvent = React.useCallback(() => {
		setSelectedEventId(null);
	}, []);
	const navigateNext = React.useCallback(() => {
		switch (view) {
			case "month":
				handleDateSelect(addMonths(selectedDate, 1));
				break;
			case "week":
				handleDateSelect(addWeeks(selectedDate, 1));
				break;
			case "day":
				handleDateSelect(addDays(selectedDate, 1));
				break;
		}
	}, [
		view,
		selectedDate,
		handleDateSelect
	]);
	const navigatePrev = React.useCallback(() => {
		switch (view) {
			case "month":
				handleDateSelect(subMonths(selectedDate, 1));
				break;
			case "week":
				handleDateSelect(subWeeks(selectedDate, 1));
				break;
			case "day":
				handleDateSelect(addDays(selectedDate, -1));
				break;
		}
	}, [
		view,
		selectedDate,
		handleDateSelect
	]);
	const goToToday = React.useCallback(() => {
		handleDateSelect(/* @__PURE__ */ new Date());
	}, [handleDateSelect]);
	const contextValue = React.useMemo(() => ({
		events,
		selectedDate,
		view,
		weekStartsOn,
		idPrefix,
		selectedEventId,
		selectEvent,
		clearSelectedEvent,
		onDateSelect: handleDateSelect,
		onViewChange: handleViewChange,
		navigateNext,
		navigatePrev,
		goToToday
	}), [
		events,
		selectedDate,
		view,
		weekStartsOn,
		idPrefix,
		selectedEventId,
		selectEvent,
		clearSelectedEvent,
		handleDateSelect,
		handleViewChange,
		navigateNext,
		navigatePrev,
		goToToday
	]);
	const navLabel = React.useMemo(() => {
		switch (view) {
			case "month": return format(selectedDate, "MMMM yyyy");
			case "week": return `Week of ${format(selectedDate, "MMMM d, yyyy")}`;
			case "day": return format(selectedDate, "EEEE, MMMM d, yyyy");
		}
	}, [view, selectedDate]);
	const hasChildren = React.Children.count(children) > 0;
	return /* @__PURE__ */ jsx(CalendarContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsxs("section", {
			"data-slot": "calendar",
			"aria-label": "Calendar",
			className: cn("@container w-full overflow-hidden border border-border-subtle bg-background", className),
			children: [/* @__PURE__ */ jsx("div", {
				className: "sr-only",
				"aria-live": "polite",
				role: "status",
				children: navLabel
			}), hasChildren ? children : /* @__PURE__ */ jsx(DefaultCalendarLayout, {
				onEventClick,
				onEventCopy,
				onEventDelete,
				onEventEdit,
				onEventCreate,
				onEventDrag,
				onEventResize,
				searchQuery,
				onSearchChange,
				onOpenPicker,
				onAddEvent,
				onExpand,
				onClose,
				snapInterval,
				autoScrollToNow,
				initialScrollHour,
				currentTime,
				showCurrentTimeMarker
			})]
		})
	});
}
Calendar.displayName = "Calendar";
function DefaultCalendarLayout({ onEventClick, onEventCopy, onEventDelete, onEventEdit, onEventCreate, onEventDrag, onEventResize, searchQuery, onSearchChange, onOpenPicker, onAddEvent, onExpand, onClose, snapInterval, autoScrollToNow, initialScrollHour, currentTime, showCurrentTimeMarker }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(CalendarHeader, { children: [/* @__PURE__ */ jsxs("div", {
		className: "flex w-full items-start justify-between gap-3",
		children: [/* @__PURE__ */ jsx(CalendarTitle, {}), Boolean(onExpand || onClose) && /* @__PURE__ */ jsx(CalendarActions, {
			onExpand,
			onClose,
			className: "shrink-0"
		})]
	}), /* @__PURE__ */ jsxs("div", {
		className: "flex w-full flex-col gap-3 @[768px]:flex-row @[768px]:items-center @[768px]:gap-9",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex shrink-0 items-center gap-2.5",
			children: [/* @__PURE__ */ jsx(CalendarViewSwitcher, {}), /* @__PURE__ */ jsx(CalendarNavigation, { onOpenPicker })]
		}), Boolean(onSearchChange || onAddEvent) && /* @__PURE__ */ jsxs("div", {
			className: "flex w-full min-w-0 items-center gap-3 @[768px]:ms-auto @[768px]:justify-end",
			children: [onSearchChange && /* @__PURE__ */ jsx(CalendarSearch, {
				value: searchQuery,
				onChange: onSearchChange
			}), onAddEvent && /* @__PURE__ */ jsx(CalendarActions, {
				onAddEvent,
				className: "shrink-0"
			})]
		})]
	})] }), /* @__PURE__ */ jsx(CalendarContent, {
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
	})] });
}
//#endregion
export { Calendar };

//# sourceMappingURL=index86.js.map