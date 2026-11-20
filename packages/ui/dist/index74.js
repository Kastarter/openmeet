"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { useCalendarContext } from "./index61.js";
import { buildCalendarGrid, getEventsForDate, groupEventsByDate } from "./index62.js";
import { ARROW_OFFSETS, DAY_FULL_MONDAY, DAY_FULL_SUNDAY, DAY_LETTERS_MONDAY, DAY_LETTERS_SUNDAY, FOCUS_RING, TOUCH_TARGET_44 } from "./index68.js";
import { EVENT_DOT_COLORS } from "./index69.js";
import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { addDays, addMonths, format, isSameDay, isSameMonth, isToday, startOfMonth, subMonths } from "date-fns";
//#region src/components/molecules/data/Calendar/_shared/MiniMonthCalendar.tsx
function MiniMonthCalendar({ className, showHeader = true }) {
	const { events, selectedDate, weekStartsOn, onDateSelect } = useCalendarContext();
	const [displayMonth, setDisplayMonth] = React.useState(startOfMonth(selectedDate));
	React.useEffect(() => {
		const newMonth = startOfMonth(selectedDate);
		setDisplayMonth((prev) => prev.getTime() === newMonth.getTime() ? prev : newMonth);
	}, [selectedDate]);
	const weeks = React.useMemo(() => buildCalendarGrid(displayMonth, weekStartsOn), [displayMonth, weekStartsOn]);
	const eventsByDate = React.useMemo(() => groupEventsByDate(events), [events]);
	const dayLetters = weekStartsOn === 0 ? DAY_LETTERS_SUNDAY : DAY_LETTERS_MONDAY;
	const dayFull = weekStartsOn === 0 ? DAY_FULL_SUNDAY : DAY_FULL_MONDAY;
	const gridRef = React.useRef(null);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "mini-month-calendar",
		className: cn("p-4", className),
		children: [showHeader && /* @__PURE__ */ jsxs("div", {
			className: "mb-3 flex items-center justify-between",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-sm font-semibold text-foreground",
				children: format(displayMonth, "MMMM yyyy")
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1",
				children: [/* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					variant: "secondary",
					size: "icon-xs",
					"aria-label": "Previous month",
					onClick: () => setDisplayMonth(subMonths(displayMonth, 1)),
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "size-3.5" })
				}), /* @__PURE__ */ jsx(Button, {
					appearance: "ghost",
					variant: "secondary",
					size: "icon-xs",
					"aria-label": "Next month",
					onClick: () => setDisplayMonth(addMonths(displayMonth, 1)),
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "size-3.5" })
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			ref: gridRef,
			role: "grid",
			"aria-label": "Mini month calendar",
			children: [/* @__PURE__ */ jsx("div", {
				role: "row",
				className: "grid grid-cols-7",
				children: dayLetters.map((letter, i) => /* @__PURE__ */ jsx("div", {
					role: "columnheader",
					"aria-label": dayFull[i],
					className: "flex h-8 items-center justify-center border-b border-e border-border bg-background text-xs font-medium text-muted-foreground last:border-e-0",
					children: letter
				}, `${letter}-${i}`))
			}), weeks.map((week, weekIndex) => /* @__PURE__ */ jsx("div", {
				role: "row",
				className: "grid grid-cols-7",
				children: week.map((dayDate) => {
					const isCurrentMonth = isSameMonth(dayDate, displayMonth);
					const isSelected = isSameDay(dayDate, selectedDate);
					const isTodayDate = isToday(dayDate);
					const dayEvents = getEventsForDate(eventsByDate, dayDate);
					return /* @__PURE__ */ jsx("div", {
						role: "gridcell",
						"aria-selected": isSelected || void 0,
						tabIndex: -1,
						children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onDateSelect(dayDate),
							"aria-label": format(dayDate, "MMMM d, yyyy"),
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
							className: cn("relative flex h-11 w-full flex-col items-center justify-center border-b border-e border-border text-xs transition-colors duration-200 motion-reduce:transition-none last:border-e-0", TOUCH_TARGET_44, FOCUS_RING, isSelected && "rounded-sm bg-primary text-primary-foreground shadow-sm", !isSelected && isTodayDate && "rounded-sm bg-primary/10 text-primary font-semibold ring-1 ring-primary/30", !isSelected && !isTodayDate && isCurrentMonth && "text-foreground hover:bg-accent", !isCurrentMonth && "text-muted-foreground/50"),
							children: [/* @__PURE__ */ jsx("span", { children: format(dayDate, "d") }), dayEvents.length > 0 && /* @__PURE__ */ jsx("span", {
								className: "absolute bottom-0.5 flex max-w-5 gap-0.5 overflow-hidden",
								children: dayEvents.slice(0, 3).map((event) => /* @__PURE__ */ jsx("span", { className: cn("size-1 rounded-full", EVENT_DOT_COLORS[event.color ?? "brand"], !isCurrentMonth && "opacity-60") }, event.id))
							})]
						})
					}, dayDate.toISOString());
				})
			}, weekIndex))]
		})]
	});
}
MiniMonthCalendar.displayName = "MiniMonthCalendar";
//#endregion
export { MiniMonthCalendar };

//# sourceMappingURL=index74.js.map