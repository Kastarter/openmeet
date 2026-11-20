"use client";
import { cn } from "./index2.js";
import { formatEventTime } from "./index62.js";
import { FOCUS_RING, TOUCH_TARGET_44_VERTICAL } from "./index68.js";
import { EVENT_COLOR_CLASSES, EVENT_DOT_COLORS } from "./index69.js";
import { cva } from "class-variance-authority";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/data/Calendar/_shared/EventPill.tsx
var eventPillVariants = cva([
	"relative cursor-pointer rounded-md px-2 py-1 text-xs font-semibold opacity-80 transition-[background-color,opacity,transform] duration-200 ease-smooth hover:opacity-100 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
	TOUCH_TARGET_44_VERTICAL,
	FOCUS_RING
].join(" "), {
	variants: { color: EVENT_COLOR_CLASSES },
	defaultVariants: { color: "brand" }
});
function EventPill({ event, onClick, className, style }) {
	const timeLabel = formatEventTime(event.start);
	const color = event.color ?? "brand";
	function handleClick(e) {
		e.stopPropagation();
		onClick?.(event);
	}
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"data-slot": "event-pill",
		"aria-label": `${event.title}, ${timeLabel}`,
		onClick: handleClick,
		className: cn(eventPillVariants({ color }), "flex w-full items-center gap-1 text-start @max-[640px]:w-[50px]", className),
		style,
		children: [
			event.showDot && /* @__PURE__ */ jsx("span", {
				"data-slot": "event-dot",
				className: cn("size-1.5 shrink-0 rounded-full", EVENT_DOT_COLORS[color])
			}),
			/* @__PURE__ */ jsx("span", {
				className: "truncate",
				children: event.title
			}),
			/* @__PURE__ */ jsx("span", {
				className: "ms-auto shrink-0 text-xs font-normal opacity-70 @max-[640px]:hidden",
				children: timeLabel
			})
		]
	});
}
EventPill.displayName = "EventPill";
//#endregion
export { EventPill };

//# sourceMappingURL=index77.js.map