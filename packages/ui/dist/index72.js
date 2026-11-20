"use client";
import { cn } from "./index2.js";
import { getEventDuration, getEventHour, parseEventDate } from "./index62.js";
import { useDragContext } from "./index67.js";
import { EventBlock } from "./index70.js";
import { resolveOverlaps } from "./index71.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { isSameDay } from "date-fns";
//#region src/components/molecules/data/Calendar/_shared/DayColumn.tsx
function DayColumn({ date, events, dayEvents: dayEventsProp, startHour, endHour, onEventClick, columnIndex = 0, className }) {
	const dayEvents = React.useMemo(() => dayEventsProp ?? events.filter((event) => isSameDay(parseEventDate(event.start), date)), [
		date,
		dayEventsProp,
		events
	]);
	const positioned = React.useMemo(() => resolveOverlaps(dayEvents), [dayEvents]);
	const drag = useDragContext();
	const handleCreateStart = React.useCallback((e) => {
		if (!drag?.canCreate) return;
		if (e.button !== 0 || e.target !== e.currentTarget) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const top = Math.max(0, e.clientY - rect.top);
		drag.onDragStart("create", null, e, columnIndex, top, 0, date);
	}, [
		columnIndex,
		date,
		drag
	]);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "day-column",
		"data-calendar-column-index": columnIndex,
		"data-calendar-column-date": date.toISOString(),
		onPointerDown: handleCreateStart,
		className: cn("relative h-full border-s border-border/50 bg-background transition-colors duration-200 ease-smooth hover:bg-muted/20 motion-reduce:transition-none", className),
		children: [positioned.map(({ event, column, totalColumns }) => {
			const eventStart = getEventHour(event.start);
			const duration = getEventDuration(event.start, event.end);
			if (eventStart >= endHour || eventStart + duration <= startHour) return null;
			const top = Math.max(0, (eventStart - startHour) * 96);
			const height = Math.min(duration * 96, (endHour - Math.max(eventStart, startHour)) * 96);
			const width = `${100 / totalColumns}%`;
			const insetInlineStart = `${column / totalColumns * 100}%`;
			return /* @__PURE__ */ jsx(EventBlock, {
				event,
				top,
				height,
				onClick: onEventClick,
				onMoveStart: drag?.canMove ? (e) => drag.onDragStart("move", event.id, e, columnIndex, top, height, date) : void 0,
				onResizeStart: drag?.canResize ? (e) => drag.onDragStart("resize", event.id, e, columnIndex, top, height, date) : void 0,
				className: "mx-1",
				style: {
					width,
					insetInlineStart
				}
			}, event.id);
		}), drag?.ghostPosition?.column === columnIndex && /* @__PURE__ */ jsx("div", {
			"data-slot": "event-drag-preview",
			className: "pointer-events-none absolute start-1 end-1 z-20 rounded-md border border-primary/40 bg-primary/10 shadow-sm",
			style: {
				top: `${drag.ghostPosition.top}px`,
				height: `${drag.ghostPosition.height}px`
			}
		})]
	});
}
DayColumn.displayName = "DayColumn";
//#endregion
export { DayColumn };

//# sourceMappingURL=index72.js.map