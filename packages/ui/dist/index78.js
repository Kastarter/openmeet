"use client";
import { cn } from "./index2.js";
import { useCalendarContext } from "./index61.js";
import { buildCalendarGrid, getEventsForDate, groupEventsByDate } from "./index62.js";
import { ARROW_OFFSETS, DAY_LETTERS_MONDAY, DAY_LETTERS_SUNDAY, DAY_NAMES_MONDAY, DAY_NAMES_SUNDAY, FOCUS_RING, TOUCH_TARGET_44 } from "./index68.js";
import { EventPill } from "./index77.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { addDays, format, isSameDay, isSameMonth, isToday } from "date-fns";
//#region src/components/molecules/data/Calendar/MonthView.tsx
var DEFAULT_MAX_EVENTS_PER_CELL = 2;
function getMaxEventsPerCell(maxEventsPerCell) {
	return Number.isFinite(maxEventsPerCell) && maxEventsPerCell >= 0 ? Math.floor(maxEventsPerCell) : DEFAULT_MAX_EVENTS_PER_CELL;
}
function MonthView({ onEventClick, onMoreEventsClick, maxEventsPerCell = DEFAULT_MAX_EVENTS_PER_CELL }) {
	const { events, selectedDate, weekStartsOn, onDateSelect } = useCalendarContext();
	const weeks = React.useMemo(() => buildCalendarGrid(selectedDate, weekStartsOn), [selectedDate, weekStartsOn]);
	const dayNames = weekStartsOn === 0 ? DAY_NAMES_SUNDAY : DAY_NAMES_MONDAY;
	const dayLetters = weekStartsOn === 0 ? DAY_LETTERS_SUNDAY : DAY_LETTERS_MONDAY;
	const eventsByDate = React.useMemo(() => groupEventsByDate(events), [events]);
	const eventLimit = getMaxEventsPerCell(maxEventsPerCell);
	const gridRef = React.useRef(null);
	return /* @__PURE__ */ jsxs("div", {
		ref: gridRef,
		role: "grid",
		"aria-label": "Calendar",
		"data-slot": "month-view",
		className: "flex min-h-[640px] flex-col @[768px]:min-h-[720px]",
		children: [/* @__PURE__ */ jsx("div", {
			role: "row",
			className: "grid grid-cols-7",
			children: dayNames.map((name, i) => {
				return /* @__PURE__ */ jsxs("div", {
					role: "columnheader",
					className: cn("border-b border-e border-border bg-background p-2 text-center text-xs font-medium text-muted-foreground last:border-e-0"),
					children: [/* @__PURE__ */ jsx("span", {
						className: "hidden @[640px]:inline",
						children: name
					}), /* @__PURE__ */ jsx("span", {
						className: "@[640px]:hidden",
						children: dayLetters[i]
					})]
				}, name);
			})
		}), weeks.map((week, weekIndex) => /* @__PURE__ */ jsx("div", {
			role: "row",
			className: "grid flex-1 grid-cols-7 border-b border-border last:border-b-0",
			children: week.map((dayDate) => {
				const dayEvents = getEventsForDate(eventsByDate, dayDate);
				const isCurrentMonth = isSameMonth(dayDate, selectedDate);
				const isSelected = isSameDay(dayDate, selectedDate);
				const isTodayDate = isToday(dayDate);
				const visibleEvents = dayEvents.slice(0, eventLimit);
				const overflowCount = Math.max(0, dayEvents.length - eventLimit);
				return /* @__PURE__ */ jsxs("div", {
					role: "gridcell",
					"aria-selected": isSelected || void 0,
					tabIndex: -1,
					className: cn("min-h-[120px] border-e border-border bg-background p-1.5 last:border-e-0 @[640px]:p-2", !isCurrentMonth && "bg-secondary"),
					children: [/* @__PURE__ */ jsx("div", {
						className: "mb-1",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => onDateSelect(dayDate),
							"aria-label": `Select ${format(dayDate, "MMMM d, yyyy")}`,
							"aria-current": isTodayDate ? "date" : void 0,
							"data-date": dayDate.toISOString(),
							tabIndex: isSameDay(dayDate, selectedDate) ? 0 : -1,
							onKeyDown: (e) => {
								const offset = ARROW_OFFSETS[e.key];
								if (offset !== void 0) {
									e.preventDefault();
									const newDate = addDays(dayDate, offset);
									const target = gridRef.current?.querySelector(`[data-date="${newDate.toISOString()}"]`);
									if (target) target.focus();
									else onDateSelect(newDate);
								}
							},
							className: cn("relative flex size-6 items-center justify-center rounded-full text-xs font-semibold transition-[background-color,color,transform] duration-200 ease-smooth active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100", TOUCH_TARGET_44, FOCUS_RING, isSelected && `rounded-md bg-primary text-primary-foreground shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]`, isTodayDate && !isSelected && "rounded-md bg-primary/10 text-primary ring-1 ring-primary/30", !isSelected && isCurrentMonth && "text-secondary-foreground hover:bg-accent", !isCurrentMonth && "text-muted-foreground"),
							children: format(dayDate, "d")
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col items-start gap-1 pl-1 @[640px]:pl-0",
						children: [visibleEvents.map((event) => /* @__PURE__ */ jsx(EventPill, {
							event,
							onClick: onEventClick,
							className: cn(!isCurrentMonth && "opacity-60")
						}, event.id)), overflowCount > 0 && /* @__PURE__ */ jsxs("button", {
							type: "button",
							"aria-label": `${overflowCount} more events on ${format(dayDate, "MMMM d")}`,
							onClick: (e) => {
								e.stopPropagation();
								onMoreEventsClick?.(dayDate, dayEvents);
							},
							className: cn("relative min-h-[44px] rounded-md bg-background px-2 py-1 text-start text-xs font-medium text-card-foreground transition-colors hover:bg-accent", "@max-[640px]:w-[50px]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"),
							children: [overflowCount, " more.."]
						})]
					})]
				}, dayDate.toISOString());
			})
		}, weekIndex))]
	});
}
MonthView.displayName = "MonthView";
//#endregion
export { MonthView };

//# sourceMappingURL=index78.js.map